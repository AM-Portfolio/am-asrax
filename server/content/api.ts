/**
 * The keyed publish API and the public addresses of what it publishes.
 *
 *   PUT|PATCH|DELETE /content-api/articles/{section}/{slug}   key required
 *   PUT              /content-api/media/{sha256}.{jpg|mp4}    key required
 *   GET              /content-api/articles                    public JSON list
 *   GET              /content-media/{sha256}.{jpg|mp4}        public file
 *
 * Everything else, including every marketing page, is left to the rest of the app. A database that
 * is down answers 503 here and nowhere else.
 */
import { createHash, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { normalizePath } from '../site';
import { describe, SITE } from './head';
import { notifyIndexNow } from './indexnow';
import { createPagesHandler } from './routes';
import {
  type Block,
  CATEGORIES,
  type Category,
  ContentError,
  type ContentStore,
  type ListQuery,
  MongoStore,
  type PublicArticle,
  SECTIONS,
  type Section,
  type Source,
  driverConnect,
} from './store';

const WRITE_METHODS = new Set(['PUT', 'PATCH', 'DELETE', 'POST']);

const WRITES_PER_MINUTE = 30;
const ARTICLE_LIMIT = 200_000;
const PATCH_LIMIT = 2_000;
const MEDIA_LIMITS = { jpg: 200_000, mp4: 5_000_000 } as const;
type Kind = keyof typeof MEDIA_LIMITS;

const MEDIA_NAME = /^([0-9a-f]{64})\.(jpg|mp4)$/;
const MEDIA_TYPES: Record<Kind, string> = { jpg: 'image/jpeg', mp4: 'video/mp4' };

/** A field a publisher sent that cannot be shown to readers. */
class Invalid extends ContentError {
  constructor(
    readonly field: string,
    message: string,
    code = 'invalid',
  ) {
    super(code, 400, message);
  }
}

// ---------------------------------------------------------------- validation

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Characters counted as people and Python count them, not as UTF-16 units. */
const length = (text: string) => [...text].length;
const LONE_SURROGATE = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/;
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const LINE_BREAK = /[\r\n\u2028\u2029]/;

function text(value: unknown, field: string, o: { min?: number; max: number; multiline?: boolean }): string {
  if (typeof value !== 'string') throw new Invalid(field, `${field} must be text`);
  if (LONE_SURROGATE.test(value) || CONTROL.test(value)) throw new Invalid(field, `${field} holds characters that cannot be shown`);
  if (!o.multiline && LINE_BREAK.test(value)) throw new Invalid(field, `${field} must be one line`);
  const min = o.min ?? 0;
  if (min > 0 && !value.trim()) throw new Invalid(field, `${field} must not be empty`);
  if (length(value) > o.max) throw new Invalid(field, `${field} is over ${o.max} characters`);
  return value;
}

function integer(value: unknown, field: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new Invalid(field, `${field} must be a whole number from ${min} to ${max}`);
  }
  return value;
}

/** Seconds since 1970 between the years 2000 and 2100; milliseconds are refused. */
function seconds(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 946_684_800 || value > 4_102_444_800) {
    throw new Invalid(field, `${field} must be seconds since 1970`);
  }
  return value;
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugOk = (slug: string) => slug.length <= 70 && SLUG.test(slug);

function urlOf(value: unknown): string {
  const fail = () => new Invalid('sources', 'a source address must be a plain http or https address');
  if (typeof value !== 'string' || value.length > 2000 || !/^https?:\/\/[^\s\u0000-\u001f\u007f]+$/.test(value)) throw fail();
  try {
    const parsed = new URL(value);
    if (!parsed.hostname || parsed.username || parsed.password) throw fail();
  } catch {
    throw fail();
  }
  return value;
}

function mediaName(value: unknown, field: 'cover' | 'reel'): string | null {
  if (value === undefined || value === null) return null;
  const found = typeof value === 'string' ? MEDIA_NAME.exec(value) : null;
  if (!found || found[2] !== (field === 'cover' ? 'jpg' : 'mp4')) {
    throw new Invalid(field, `${field} must be the file name of stored ${field === 'cover' ? 'jpg' : 'mp4'} media`);
  }
  return value as string;
}

function blocks(value: unknown): Block[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 200) throw new Invalid('body', 'body needs 1 to 200 blocks');
  const out = value.map((block): Block => {
    if (!isObject(block)) throw new Invalid('body', 'every block must be an object');
    const keys = Object.keys(block);
    if (block.type === 'h2' || block.type === 'p') {
      if (keys.length !== 2 || !('text' in block)) throw new Invalid('body', `a ${block.type} block holds only its text`);
      const multiline = block.type === 'p';
      return { type: block.type, text: text(block.text, 'body', { min: 1, max: multiline ? 3000 : 300, multiline }) };
    }
    if (block.type === 'ul') {
      if (keys.length !== 2 || !Array.isArray(block.items) || block.items.length < 1 || block.items.length > 50) {
        throw new Invalid('body', 'a ul block holds 1 to 50 items');
      }
      return { type: 'ul', items: block.items.map((item) => text(item, 'body', { min: 1, max: 500 })) };
    }
    throw new Invalid('body', 'a block is h2, p or ul');
  });
  if (!out.some((block) => block.type !== 'h2')) throw new Invalid('body', 'body needs a paragraph or a list');
  return out;
}

function sources(value: unknown): Source[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 20) throw new Invalid('sources', 'sources needs 1 to 20 entries');
  return value.map((entry) => {
    if (!isObject(entry)) throw new Invalid('sources', 'every source must be an object');
    return {
      url: urlOf(entry.url),
      publisher: text(entry.publisher, 'sources', { min: 1, max: 100 }),
      // Whatever else a source carried (the page text) is not stored.
      title: entry.title === undefined ? '' : text(entry.title, 'sources', { max: 300 }),
    };
  });
}

/** Everything a page will show, checked. Unknown fields are left out, not refused. */
function article(raw: unknown): PublicArticle {
  if (!isObject(raw)) throw new Invalid('body', 'the body must be a JSON object', 'invalid_json');
  const has = (field: string) => raw[field] !== undefined;
  const need = (field: string) => {
    if (!has(field)) throw new Invalid(field, `${field} is required`);
    return raw[field];
  };

  const id = need('id');
  if (typeof id !== 'string' || !/^[^\s\u0000-\u001f\u007f]{1,200}$/u.test(id) || LONE_SURROGATE.test(id)) throw new Invalid('id', 'id must be 1 to 200 characters without spaces');
  const hash = need('hash');
  if (typeof hash !== 'string' || !/^[A-Za-z0-9._:-]{1,128}$/.test(hash)) throw new Invalid('hash', 'hash must be 1 to 128 letters, digits or . _ : -');
  const section = need('section');
  if (!SECTIONS.includes(section as Section)) throw new Invalid('section', 'section is blog or news');
  const slug = need('slug');
  if (typeof slug !== 'string' || !slugOk(slug)) throw new Invalid('slug', 'slug is lower-case words joined by hyphens, up to 70 characters');
  const category = need('category');
  if (!CATEGORIES.includes(category as Category)) throw new Invalid('category', `category is one of ${CATEGORIES.join(', ')}`);

  const takeaways = has('takeaways') ? raw.takeaways : [];
  if (!Array.isArray(takeaways) || takeaways.length > 3) throw new Invalid('takeaways', 'takeaways is up to 3 lines');

  const publishedAt = seconds(need('publishedAt'), 'publishedAt');
  const updatedAt = seconds(need('updatedAt'), 'updatedAt');
  if (updatedAt < publishedAt) throw new Invalid('updatedAt', 'updatedAt is not before publishedAt');
  const pinned = has('pinned') ? raw.pinned : false;
  if (typeof pinned !== 'boolean') throw new Invalid('pinned', 'pinned is true or false');

  return {
    id,
    revision: integer(need('revision'), 'revision', 1, 1_000_000_000),
    hash,
    section: section as Section,
    slug,
    category: category as Category,
    title: text(need('title'), 'title', { min: 1, max: 150 }),
    description: text(need('description'), 'description', { min: 1, max: 300 }),
    takeaways: takeaways.map((line) => text(line, 'takeaways', { min: 1, max: 200 })),
    body: blocks(need('body')),
    sources: sources(need('sources')),
    cover: mediaName(raw.cover, 'cover'),
    reel: mediaName(raw.reel, 'reel'),
    alt: has('alt') ? text(raw.alt, 'alt', { max: 300 }) : '',
    author: text(need('author'), 'author', { min: 1, max: 100 }),
    reviewedBy: has('reviewedBy') ? text(raw.reviewedBy, 'reviewedBy', { max: 100 }) : '',
    readingMinutes: integer(need('readingMinutes'), 'readingMinutes', 1, 120),
    publishedAt,
    updatedAt,
    note: has('note') ? text(raw.note, 'note', { max: 500 }) : '',
    pinned,
  };
}

function change(raw: unknown): { pinned?: boolean; category?: Category } {
  if (!isObject(raw)) throw new Invalid('body', 'the body must be a JSON object', 'invalid_json');
  const keys = Object.keys(raw);
  if (!keys.length || keys.some((key) => key !== 'pinned' && key !== 'category')) {
    throw new Invalid('body', 'a change holds pinned and/or category, nothing else');
  }
  const out: { pinned?: boolean; category?: Category } = {};
  if ('pinned' in raw) {
    if (typeof raw.pinned !== 'boolean') throw new Invalid('pinned', 'pinned is true or false');
    out.pinned = raw.pinned;
  }
  if ('category' in raw) {
    if (!CATEGORIES.includes(raw.category as Category)) throw new Invalid('category', `category is one of ${CATEGORIES.join(', ')}`);
    out.category = raw.category as Category;
  }
  return out;
}

const REAL_DATE = /^\d{4}-\d{2}-\d{2}$/;

function listQuery(search: string): ListQuery {
  const params = new URLSearchParams(search);
  const value = (name: string) => params.get(name) || undefined;

  const section = value('section');
  if (section && !SECTIONS.includes(section as Section)) throw new Invalid('section', 'section is blog or news', 'invalid_query');
  const category = value('category');
  if (category && !CATEGORIES.includes(category as Category)) throw new Invalid('category', 'unknown category', 'invalid_query');
  const q = value('q');
  if (q !== undefined) {
    try {
      text(q, 'q', { max: 100 });
    } catch {
      throw new Invalid('q', 'q is up to 100 plain characters', 'invalid_query');
    }
  }
  const date = (name: 'from' | 'to') => {
    const given = value(name);
    if (given === undefined) return undefined;
    const parsed = new Date(`${given}T00:00:00Z`);
    const real = REAL_DATE.test(given) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(given);
    if (!real) throw new Invalid(name, `${name} is a date as YYYY-MM-DD`, 'invalid_query');
    return given;
  };
  const number = (name: string, fallback: number, min: number, max: number) => {
    const given = value(name);
    if (given === undefined) return fallback;
    if (!/^\d{1,9}$/.test(given) || Number(given) < min || Number(given) > max) {
      throw new Invalid(name, `${name} is a whole number from ${min} to ${max}`, 'invalid_query');
    }
    return Number(given);
  };

  return {
    section: section as Section | undefined,
    category: category as Category | undefined,
    q,
    from: date('from'),
    to: date('to'),
    page: number('page', 1, 1, 1_000_000),
    perPage: number('perPage', 12, 1, 50),
  };
}

// ----------------------------------------------------------------- responses

function send(res: Response, status: number, body: unknown, headers: Record<string, string> = {}) {
  res.status(status);
  res.setHeader('Cache-Control', 'no-store');
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
  res.json(body);
}

/**
 * Answers before the request body was read. The whole answer is sent at once, but the response is
 * only ended once the upload has been thrown away (or went quiet): closing the connection under a
 * client that is still sending would reset it before it could read the answer.
 */
function refuse(req: Request, res: Response, status: number, body: unknown, headers: Record<string, string> = {}) {
  const payload = Buffer.from(JSON.stringify(body));
  res.status(status);
  res.setHeader('Cache-Control', 'no-store');
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Length', payload.length);
  res.write(payload);

  let seen = 0;
  let idle: NodeJS.Timeout;
  const finish = () => {
    clearTimeout(idle);
    if (!res.writableEnded) res.end();
  };
  const wait = () => {
    clearTimeout(idle);
    idle = setTimeout(finish, 3000);
    idle.unref();
  };
  wait();
  req.on('data', (chunk: Buffer) => {
    seen += chunk.length;
    if (seen > 64_000_000) req.destroy(); // nobody is owed an endless upload
    else wait();
  });
  req.on('end', finish);
  req.on('close', finish);
}

function fail(res: Response, error: unknown) {
  if (res.headersSent) return void res.destroy();
  if (error instanceof Invalid) return send(res, 400, { code: error.code, field: error.field, message: error.message });
  if (error instanceof ContentError) return send(res, error.status, { code: error.code, message: error.message });
  console.error(`content: ${describe(error)}`);
  send(res, 503, { code: 'unavailable', message: 'the content store is not available' }, { 'Retry-After': '30' });
}

// ------------------------------------------------------------------- request

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Reads the body, or answers 4xx and gives null. Never reads past `limit` bytes. */
function readBody(req: Request, res: Response, limit: number): Promise<Buffer | null> {
  const encoding = req.headers['content-encoding'];
  if (encoding && encoding.toLowerCase() !== 'identity') {
    refuse(req, res, 415, { code: 'unsupported_encoding', message: 'send the body uncompressed' });
    return Promise.resolve(null);
  }
  const declared = req.headers['content-length'];
  if (declared !== undefined) {
    if (!/^\d+$/.test(declared)) {
      refuse(req, res, 400, { code: 'invalid', field: 'body', message: 'bad Content-Length' });
      return Promise.resolve(null);
    }
    if (Number(declared) > limit) {
      refuse(req, res, 413, { code: 'too_large', message: `the limit is ${limit} bytes` });
      return Promise.resolve(null);
    }
  }
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let over = false;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (over) {
        if (total > limit + 32_000_000) req.destroy(); // nobody is owed an endless upload
        return;
      }
      if (total > limit) {
        over = true;
        chunks.length = 0;
        refuse(req, res, 413, { code: 'too_large', message: `the limit is ${limit} bytes` });
        return resolve(null);
      }
      chunks.push(chunk);
    });
    req.on('end', () => !over && resolve(Buffer.concat(chunks)));
    req.on('error', () => !over && resolve(null));
    req.on('aborted', () => !over && resolve(null));
  });
}

function parseJson(buffer: Buffer): unknown {
  try {
    return JSON.parse(buffer.toString('utf8'));
  } catch {
    throw new Invalid('body', 'the body is not valid JSON', 'invalid_json');
  }
}

const isJpeg = (bytes: Buffer) => bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
const isMp4 = (bytes: Buffer) => bytes.length >= 8 && bytes.subarray(4, 8).toString('latin1') === 'ftyp';

export interface ContentOptions {
  store: ContentStore;
  /** The publish key. Empty means no write is accepted. */
  token: string;
  /** Milliseconds; replaced in tests. */
  now?: () => number;
  /** Whether PUT/PATCH/DELETE are enabled on this router (false on public ingress). */
  allowWrites?: boolean;
}

export function createContentRouter({ store, token, now = Date.now, allowWrites = true }: ContentOptions): RequestHandler {
  const wanted = digest(token);
  const writes: number[] = [];

  const authorised = (req: Request) => {
    const header = req.headers.authorization ?? '';
    const given = header.startsWith('Bearer ') ? header.slice(7) : null;
    // Both sides are hashed, so the comparison takes the same time whatever was sent.
    return Boolean(token) && given !== null && timingSafeEqual(digest(given), wanted);
  };

  /** One slot of the per-minute write allowance, or a 429. */
  const allowWrite = (req: Request, res: Response) => {
    const t = now();
    while (writes.length && writes[0] <= t - 60_000) writes.shift();
    if (writes.length >= WRITES_PER_MINUTE) {
      const wait = Math.ceil((writes[0] + 60_000 - t) / 1000);
      refuse(req, res, 429, { code: 'rate_limited', message: 'too many writes' }, { 'Retry-After': String(wait) });
      return false;
    }
    writes.push(t);
    return true;
  };

  async function putArticle(req: Request, res: Response, section: string, slug: string) {
    if (!SECTIONS.includes(section as Section)) throw new Invalid('section', 'section is blog or news');
    if (!slugOk(slug)) throw new Invalid('slug', 'slug is lower-case words joined by hyphens, up to 70 characters');
    const buffer = await readBody(req, res, ARTICLE_LIMIT);
    if (!buffer) return;
    const stored = article(parseJson(buffer));
    if (stored.section !== section || stored.slug !== slug) {
      throw new Invalid('slug', 'the address and the article disagree', 'address_mismatch');
    }
    const status = await store.put(stored);
    void notifyIndexNow([`${SITE}/${section}/${slug}`, `${SITE}/${section}`]);
    send(res, status === 'created' ? 201 : 200, { status, path: `/${section}/${slug}`, revision: stored.revision });
  }

  async function patchArticle(req: Request, res: Response, section: string, slug: string) {
    if (!SECTIONS.includes(section as Section)) throw new Invalid('section', 'section is blog or news');
    const buffer = await readBody(req, res, PATCH_LIMIT);
    if (!buffer) return;
    const after = await store.patch(section as Section, slug, change(parseJson(buffer)));
    send(res, 200, { status: 'updated', path: `/${section}/${slug}`, category: after.category, pinned: after.pinned });
  }

  async function deleteArticle(res: Response, section: string, slug: string) {
    if (!SECTIONS.includes(section as Section)) throw new Invalid('section', 'section is blog or news');
    if (!(await store.remove(section as Section, slug))) {
      return send(res, 404, { code: 'not_found', message: 'nothing was published at this address' });
    }
    void notifyIndexNow([`${SITE}/${section}/${slug}`, `${SITE}/${section}`]);
    send(res, 200, { status: 'removed', path: `/${section}/${slug}` });
  }

  async function putMedia(req: Request, res: Response, name: string) {
    const found = MEDIA_NAME.exec(name);
    if (!found) throw new Invalid('name', 'the name is <sha256>.jpg or <sha256>.mp4');
    const kind = found[2] as Kind;
    const buffer = await readBody(req, res, MEDIA_LIMITS[kind]);
    if (!buffer) return;
    if (!buffer.length) throw new Invalid('body', 'the file is empty');
    if (createHash('sha256').update(buffer).digest('hex') !== found[1]) {
      throw new Invalid('name', 'the name is not the sha256 of the file', 'hash_mismatch');
    }
    if (!(kind === 'jpg' ? isJpeg(buffer) : isMp4(buffer))) {
      return send(res, 415, { code: 'unsupported_media', message: `the file is not a ${kind}` });
    }
    const status = await store.putMedia(name, buffer);
    send(res, status === 'created' ? 201 : 200, { status, file: name });
  }

  async function listArticles(req: Request, res: Response) {
    const at = req.url.indexOf('?');
    const search = at === -1 ? '' : req.url.slice(at + 1).split('#')[0];
    const query = listQuery(search);
    const { items, total } = await store.list(query);
    res.status(200);
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json({
      items: items.map(({ body, hash, ...card }) => card),
      total,
      page: query.page,
      perPage: query.perPage,
    });
  }

  /** `next` means: not ours, the site answers. */
  async function serveMedia(req: Request, res: Response, next: NextFunction, name: string) {
    const found = MEDIA_NAME.exec(name);
    if ((req.method !== 'GET' && req.method !== 'HEAD') || !found) return next();
    const bytes = await store.getMedia(name);
    if (!bytes) return next();

    const etag = `"${found[1]}"`;
    const size = bytes.length;
    const caching = { 'Cache-Control': 'public, max-age=31536000, immutable, no-transform', ETag: etag };
    res.setHeader('Content-Type', MEDIA_TYPES[found[2] as Kind]);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');

    // If-Match comes first (RFC 9110): strong comparison, so a weak tag never matches.
    const must = req.headers['if-match'];
    if (must && must.trim() !== '*' && !must.split(',').some((tag) => tag.trim() === etag)) {
      return void res.status(412).end();
    }

    const none = req.headers['if-none-match'];
    if (none && (none.trim() === '*' || none.split(',').some((tag) => tag.trim().replace(/^W\//, '') === etag))) {
      for (const [header, value] of Object.entries(caching)) res.setHeader(header, value);
      return void res.status(304).end();
    }

    let start = 0;
    let end = size - 1;
    let partial = false;
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
    const ifRange = req.headers['if-range'];
    // Range applies to GET only: HEAD reports the whole file.
    if (req.method === 'GET' && range && (range[1] || range[2]) && (!ifRange || ifRange === etag)) {
      const [first, last] = [range[1], range[2]];
      if (!first) {
        const wanted = Number(last);
        start = Math.max(0, size - wanted);
        partial = wanted > 0;
        if (!partial) return void res.status(416).setHeader('Content-Range', `bytes */${size}`).end();
      } else {
        start = Number(first);
        const stop = last ? Number(last) : size - 1;
        if (last && stop < start) {
          partial = false; // not a range at all: send the whole file
          start = 0;
        } else if (start >= size) {
          return void res.status(416).setHeader('Content-Range', `bytes */${size}`).end();
        } else {
          end = Math.min(stop, size - 1);
          partial = true;
        }
      }
    }

    for (const [header, value] of Object.entries(caching)) res.setHeader(header, value);
    if (partial) {
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
    }
    const body = partial ? bytes.subarray(start, end + 1) : bytes;
    res.setHeader('Content-Length', body.length);
    res.end(body); // Node leaves the body out for HEAD
  }

  async function route(req: Request, res: Response, next: NextFunction) {
    const pathname: string | null = res.locals.pathname ?? normalizePath(req.url);
    if (pathname === null) return next();

    if (pathname.startsWith('/content-media/')) return serveMedia(req, res, next, pathname.slice('/content-media/'.length));
    if (!pathname.startsWith('/content-api/')) return next();

    const parts = pathname.slice('/content-api/'.length).split('/');
    const present = parts.every(Boolean);
    const allowed =
      parts.length === 1 && parts[0] === 'articles' ? ['GET', 'HEAD']
      : parts.length === 3 && parts[0] === 'articles' && present ? ['PUT', 'PATCH', 'DELETE']
      : parts.length === 2 && parts[0] === 'media' && present ? ['PUT']
      : null;

    // The key comes first for every write, whatever it is aimed at.
    const write = WRITE_METHODS.has(req.method);
    if (write && !allowWrites) {
      return send(res, 404, { code: 'not_found', message: 'no such address' });
    }
    if (write && !authorised(req)) {
      return refuse(req, res, 401, { code: 'unauthorized', message: 'a valid key is required' }, { 'WWW-Authenticate': 'Bearer' });
    }
    if (!allowed) return send(res, 404, { code: 'not_found', message: 'no such address' });
    if (!allowed.includes(req.method)) {
      return send(res, 405, { code: 'method_not_allowed', message: `use ${allowed.join(', ')}` }, { Allow: allowed.join(', ') });
    }

    if (req.method === 'GET' || req.method === 'HEAD') return listArticles(req, res);
    if (!allowWrite(req, res)) return;

    if (parts[0] === 'media') return putMedia(req, res, parts[1]);
    const [, section, slug] = parts;
    if (req.method === 'PUT') return putArticle(req, res, section, slug);
    if (req.method === 'PATCH') return patchArticle(req, res, section, slug);
    return deleteArticle(res, section, slug);
  }

  return (req, res, next) => {
    route(req, res, next).catch((error) => fail(res, error));
  };
}

/** The store used when the database address is missing: every call is a 503. */
function unavailable(): ContentStore {
  return new Proxy({} as ContentStore, {
    get: () => async () => {
      throw new Error('MONGO_URI is not set');
    },
  });
}

/**
 * The content routes, or undefined (no routes at all) unless CONTENT_ENABLED is exactly 1.
 * Without a database address the routes answer 503; without a key every write is refused.
 */
export function contentServersFromEnv(
  env: Record<string, string | undefined> = process.env,
  distDir?: string,
): { publicHandler?: RequestHandler; internalHandler?: RequestHandler } {
  if (env.CONTENT_ENABLED !== '1') return {};
  const token = (env.PUBLISH_TOKEN ?? '').trim();
  const uri = (env.MONGO_URI ?? '').trim();
  if (!token) console.warn('content: PUBLISH_TOKEN is not set; no write will be accepted');
  if (!uri) console.warn('content: MONGO_URI is not set; content answers 503');
  const store = uri ? new MongoStore(uri, driverConnect(env.MONGO_DB?.trim()), env.CONTENT_COLLECTION_PREFIX?.trim() ?? '') : unavailable();
  const internalHandler = createContentRouter({ store, token, allowWrites: true });
  const publicApi = createContentRouter({ store, token, allowWrites: false });
  if (!distDir) return { publicHandler: publicApi, internalHandler };
  const pages = createPagesHandler({ store, distDir });
  const publicHandler: RequestHandler = (req, res, next) =>
    publicApi(req, res, (error) => (error ? next(error) : pages(req, res, next)));
  return { publicHandler, internalHandler };
}

export function contentFromEnv(env: Record<string, string | undefined> = process.env, distDir?: string): RequestHandler | undefined {
  if (env.CONTENT_ENABLED !== '1') return undefined;
  const token = (env.PUBLISH_TOKEN ?? '').trim();
  const uri = (env.MONGO_URI ?? '').trim();
  if (!token) console.warn('content: PUBLISH_TOKEN is not set; no write will be accepted');
  if (!uri) console.warn('content: MONGO_URI is not set; content answers 503');
  const store = uri ? new MongoStore(uri, driverConnect(env.MONGO_DB?.trim()), env.CONTENT_COLLECTION_PREFIX?.trim() ?? '') : unavailable();
  const api = createContentRouter({ store, token });
  if (!distDir) return api;
  // The API first; whatever it does not own may be a blog or news page.
  const pages = createPagesHandler({ store, distDir });
  return (req, res, next) => api(req, res, (error?: unknown) => (error ? next(error) : pages(req, res, next)));
}
