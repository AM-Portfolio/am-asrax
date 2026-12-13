/**
 * The public copy of published articles, and the pictures and videos they name.
 *
 * Only what a reader may see is stored here: the agent keeps drafts, checks and the pages it read.
 * One set of rules (Store) runs on two backends: MemoryStore for tests and local runs, and
 * MongoStore for the site. A backend only reads and writes rows; it never decides.
 */
import { Binary, type Db, MongoClient } from 'mongodb';

export const SECTIONS = ['blog', 'news'] as const;
export type Section = (typeof SECTIONS)[number];

export const CATEGORIES = ['markets', 'personal-finance', 'tax', 'regulation', 'economy'] as const;
export type Category = (typeof CATEGORIES)[number];

/** At most this many articles of one section are pinned at the top of its list. */
export const PIN_LIMIT = 3;

export type Block = { type: 'h2' | 'p'; text: string } | { type: 'ul'; items: string[] };

export interface Source {
  url: string;
  publisher: string;
  title: string;
}

export interface PublicArticle {
  id: string;
  revision: number;
  hash: string;
  section: Section;
  slug: string;
  category: Category;
  title: string;
  description: string;
  takeaways: string[];
  body: Block[];
  sources: Source[];
  /** File names `<sha256>.jpg` and `<sha256>.mp4`, or null. */
  cover: string | null;
  reel: string | null;
  alt: string;
  author: string;
  reviewedBy: string;
  readingMinutes: number;
  /** Seconds since 1970. */
  publishedAt: number;
  updatedAt: number;
  note: string;
  pinned: boolean;
}

/** What is left of a removed article: its address stays taken and answers 410. */
interface Marker {
  id: string;
  revision: number;
  hash: string;
  section: Section;
  slug: string;
  removed: true;
  removedAt: number;
}

type Row = PublicArticle | Marker;

const isMarker = (row: Row): row is Marker => 'removed' in row && row.removed === true;

export interface ListQuery {
  section?: Section;
  category?: Category;
  /** Matched against title, description and takeaways, as plain text. */
  q?: string;
  /** `YYYY-MM-DD`, India time, both ends included. */
  from?: string;
  to?: string;
  page: number;
  perPage: number;
}

export interface ContentStore {
  put(article: PublicArticle): Promise<'created' | 'updated' | 'unchanged'>;
  get(section: Section, slug: string): Promise<PublicArticle | 'removed' | null>;
  /** False when nothing was ever published there. Removing twice is fine. */
  remove(section: Section, slug: string): Promise<boolean>;
  patch(section: Section, slug: string, change: { pinned?: boolean; category?: Category }): Promise<PublicArticle>;
  list(query: ListQuery): Promise<{ items: PublicArticle[]; total: number }>;
  latest(section: Section | null, n: number): Promise<PublicArticle[]>;
  putMedia(name: string, bytes: Buffer): Promise<'created' | 'unchanged'>;
  getMedia(name: string): Promise<Buffer | null>;
}

/** A refusal the publisher can act on: `code` says why, `status` is the HTTP answer. */
export class ContentError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    message: string = code,
  ) {
    super(message);
    this.name = 'ContentError';
  }
}

const IST = '+05:30';
const DAY = 86_400;

/** The seconds a date filter covers: from the start of `from` to the end of `to`, in India. */
function dateBounds(query: Pick<ListQuery, 'from' | 'to'>): { from?: number; before?: number } {
  const out: { from?: number; before?: number } = {};
  if (query.from) out.from = Date.parse(`${query.from}T00:00:00${IST}`) / 1000;
  if (query.to) out.before = Date.parse(`${query.to}T00:00:00${IST}`) / 1000 + DAY;
  return out;
}

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The rules. Backends supply the row operations below. */
abstract class Store implements ContentStore {
  protected abstract rowById(id: string): Promise<Row | null>;
  protected abstract rowAt(section: Section, slug: string): Promise<Row | null>;
  /** Throws `concurrent_change` when the id or the address was taken meanwhile. */
  protected abstract insert(row: Row): Promise<void>;
  /** Throws `concurrent_change` when `prev` is no longer what is stored. */
  protected abstract replace(prev: Row, next: Row): Promise<void>;
  /** Changes only the named fields, so two edits to different fields both stay. Refused if the row moved on. */
  protected abstract setFields(prev: Row, fields: Partial<Row>): Promise<void>;
  protected abstract livePinned(section: Section, exceptId: string): Promise<number>;
  protected abstract mediaUsed(name: string): Promise<boolean>;
  protected abstract hasMedia(name: string): Promise<boolean>;
  protected abstract dropMedia(name: string): Promise<void>;

  abstract list(query: ListQuery): Promise<{ items: PublicArticle[]; total: number }>;
  abstract latest(section: Section | null, n: number): Promise<PublicArticle[]>;
  abstract putMedia(name: string, bytes: Buffer): Promise<'created' | 'unchanged'>;
  abstract getMedia(name: string): Promise<Buffer | null>;

  async put(article: PublicArticle) {
    const stored = await this.rowById(article.id);
    if (stored) {
      if (stored.section !== article.section || stored.slug !== article.slug) {
        throw new ContentError('address_changed', 409, 'an article keeps its address');
      }
      if (isMarker(stored)) {
        if (article.revision <= stored.revision) throw new ContentError('removed', 409, 'the article was removed');
      } else if (article.revision < stored.revision) {
        throw new ContentError('stale_revision', 409, `revision ${stored.revision} is already stored`);
      } else if (article.revision === stored.revision) {
        if (article.hash === stored.hash) return 'unchanged' as const;
        throw new ContentError('hash_mismatch', 409, 'this revision was stored with other content');
      }
    } else if (await this.rowAt(article.section, article.slug)) {
      throw new ContentError('slug_taken', 409, 'another article holds this address');
    }

    for (const name of [article.cover, article.reel]) {
      if (name && !(await this.hasMedia(name))) {
        throw new ContentError('missing_media', 422, `${name} is not stored; upload it first`);
      }
    }
    const wasPinned = stored && !isMarker(stored) && stored.pinned;
    if (article.pinned && !wasPinned && (await this.livePinned(article.section, article.id)) >= PIN_LIMIT) {
      throw new ContentError('pin_limit', 409, `at most ${PIN_LIMIT} articles can be pinned`);
    }

    if (!stored) {
      await this.insert({ ...article });
      return 'created' as const;
    }
    await this.replace(stored, { ...article });
    if (!isMarker(stored)) await this.dropUnused([stored.cover, stored.reel], [article.cover, article.reel]);
    return 'updated' as const;
  }

  async get(section: Section, slug: string) {
    const row = await this.rowAt(section, slug);
    if (!row) return null;
    return isMarker(row) ? ('removed' as const) : row;
  }

  async remove(section: Section, slug: string) {
    const row = await this.rowAt(section, slug);
    if (!row) return false;
    if (isMarker(row)) return true;
    const marker: Marker = {
      id: row.id, revision: row.revision, hash: row.hash, section: row.section, slug: row.slug,
      removed: true, removedAt: Date.now() / 1000,
    };
    await this.replace(row, marker);
    await this.dropUnused([row.cover, row.reel], []);
    return true;
  }

  async patch(section: Section, slug: string, change: { pinned?: boolean; category?: Category }) {
    const row = await this.rowAt(section, slug);
    if (!row) throw new ContentError('not_found', 404, 'no such article');
    if (isMarker(row)) throw new ContentError('removed', 410, 'the article was removed');
    const next = { ...row };
    if (change.category !== undefined) next.category = change.category;
    if (change.pinned !== undefined) {
      if (change.pinned && !row.pinned && (await this.livePinned(section, row.id)) >= PIN_LIMIT) {
        throw new ContentError('pin_limit', 409, `at most ${PIN_LIMIT} articles can be pinned`);
      }
      next.pinned = change.pinned;
    }
    const fields: Partial<PublicArticle> = {};
    if (change.category !== undefined) fields.category = change.category;
    if (change.pinned !== undefined) fields.pinned = change.pinned;
    await this.setFields(row, fields);
    return next;
  }

  /** Deletes files an article let go of, unless another live article still shows them. */
  private async dropUnused(before: (string | null)[], keep: (string | null)[]) {
    for (const name of before) {
      if (name && !keep.includes(name) && !(await this.mediaUsed(name))) await this.dropMedia(name);
    }
  }
}

/** For tests and for running without a database. */
export class MemoryStore extends Store {
  private rows = new Map<string, Row>();
  private files = new Map<string, Buffer>();

  protected async rowById(id: string) {
    const row = this.rows.get(id);
    return row ? structuredClone(row) : null;
  }

  protected async rowAt(section: Section, slug: string) {
    for (const row of this.rows.values()) {
      if (row.section === section && row.slug === slug) return structuredClone(row);
    }
    return null;
  }

  protected async insert(row: Row) {
    const taken = [...this.rows.values()].some((r) => r.id === row.id || (r.section === row.section && r.slug === row.slug));
    if (taken) throw new ContentError('concurrent_change', 409, 'changed by another request');
    this.rows.set(row.id, structuredClone(row));
  }

  protected async replace(prev: Row, next: Row) {
    const current = this.rows.get(prev.id);
    if (!current || current.revision !== prev.revision || isMarker(current) !== isMarker(prev)) {
      throw new ContentError('concurrent_change', 409, 'changed by another request');
    }
    this.rows.set(next.id, structuredClone(next));
  }

  protected async setFields(prev: Row, fields: Partial<Row>) {
    const current = this.rows.get(prev.id);
    if (!current || current.revision !== prev.revision || isMarker(current)) {
      throw new ContentError('concurrent_change', 409, 'changed by another request');
    }
    Object.assign(current, structuredClone(fields));
  }

  private live(): PublicArticle[] {
    return [...this.rows.values()].filter((row): row is PublicArticle => !isMarker(row));
  }

  protected async livePinned(section: Section, exceptId: string) {
    return this.live().filter((a) => a.section === section && a.pinned && a.id !== exceptId).length;
  }

  protected async mediaUsed(name: string) {
    return this.live().some((a) => a.cover === name || a.reel === name);
  }

  protected async hasMedia(name: string) {
    return this.files.has(name);
  }

  protected async dropMedia(name: string) {
    this.files.delete(name);
  }

  async putMedia(name: string, bytes: Buffer) {
    if (this.files.has(name)) return 'unchanged' as const;
    this.files.set(name, Buffer.from(bytes));
    return 'created' as const;
  }

  async getMedia(name: string) {
    const bytes = this.files.get(name);
    return bytes ? Buffer.from(bytes) : null;
  }

  async list(query: ListQuery) {
    const { from, before } = dateBounds(query);
    const needle = query.q?.toLowerCase();
    const matching = this.live()
      .filter((a) => !query.section || a.section === query.section)
      .filter((a) => !query.category || a.category === query.category)
      .filter((a) => from === undefined || a.publishedAt >= from)
      .filter((a) => before === undefined || a.publishedAt < before)
      .filter((a) => !needle || [a.title, a.description, ...a.takeaways].some((text) => text.toLowerCase().includes(needle)))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedAt - a.publishedAt || a.id.localeCompare(b.id));
    const start = (query.page - 1) * query.perPage;
    return { items: structuredClone(matching.slice(start, start + query.perPage)), total: matching.length };
  }

  async latest(section: Section | null, n: number) {
    const newest = this.live()
      .filter((a) => !section || a.section === section)
      .sort((a, b) => b.publishedAt - a.publishedAt || a.id.localeCompare(b.id));
    return structuredClone(newest.slice(0, n));
  }
}

export type Connect = (uri: string) => Promise<Db>;

/** The real driver. The database is the one named in the address unless `dbName` is given. */
export function driverConnect(dbName?: string): Connect {
  return async (uri) => {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000, maxPoolSize: 5 });
    try {
      await client.connect();
    } catch (error) {
      await client.close().catch(() => {});
      throw error;
    }
    return client.db(dbName || undefined);
  };
}

/** Rows as they are stored: `_id` is the database's own and never leaves this class. */
type Doc = Record<string, any>;
const WITHOUT_ID = { projection: { _id: 0 } };

const duplicate = (error: unknown) => (error as { code?: number } | null)?.code === 11000;
const changed = () => new ContentError('concurrent_change', 409, 'changed by another request');

export class MongoStore extends Store {
  private connection?: Promise<Db>;

  /** Connects on first use, once; after a failure the next call tries again. */
  constructor(
    private readonly uri: string,
    private readonly connect: Connect = driverConnect(),
    /** Put before the collection names, so the site can share a database with other services. */
    private readonly prefix = '',
  ) {
    super();
  }

  private db(): Promise<Db> {
    if (!this.connection) {
      const attempt = (async () => {
        const db = await this.connect(this.uri);
        try {
          await this.createIndexes(db);
        } catch (error) {
          await (db as { client?: { close?: () => Promise<void> } }).client?.close?.().catch(() => {}); // do not leak the connection
          throw error;
        }
        return db;
      })();
      this.connection = attempt;
      attempt.catch(() => {
        if (this.connection === attempt) this.connection = undefined;
      });
    }
    return this.connection;
  }

  private async createIndexes(db: Db) {
    const articles = db.collection(`${this.prefix}articles`);
    await articles.createIndex({ id: 1 }, { unique: true });
    await articles.createIndex({ section: 1, slug: 1 }, { unique: true });
    await articles.createIndex({ section: 1, pinned: -1, publishedAt: -1 });
    await db.collection(`${this.prefix}media`).createIndex({ name: 1 }, { unique: true });
  }

  private async articles() {
    return (await this.db()).collection<Doc>(`${this.prefix}articles`);
  }

  private async media() {
    return (await this.db()).collection<Doc>(`${this.prefix}media`);
  }

  protected async rowById(id: string) {
    return (await (await this.articles()).findOne({ id }, WITHOUT_ID)) as unknown as Row | null;
  }

  protected async rowAt(section: Section, slug: string) {
    return (await (await this.articles()).findOne({ section, slug }, WITHOUT_ID)) as unknown as Row | null;
  }

  protected async insert(row: Row) {
    try {
      await (await this.articles()).insertOne({ ...row });
    } catch (error) {
      throw duplicate(error) ? changed() : error;
    }
  }

  protected async replace(prev: Row, next: Row) {
    const filter = { id: prev.id, revision: prev.revision, removed: isMarker(prev) ? true : null };
    try {
      const result = await (await this.articles()).replaceOne(filter, { ...next });
      if (result.matchedCount === 0) throw changed();
    } catch (error) {
      throw duplicate(error) ? changed() : error;
    }
  }

  protected async setFields(prev: Row, fields: Partial<Row>) {
    const result = await (await this.articles()).updateOne({ id: prev.id, revision: prev.revision, removed: null }, { $set: fields });
    if (result.matchedCount === 0) throw changed();
  }

  protected async livePinned(section: Section, exceptId: string) {
    return (await this.articles()).countDocuments({ section, pinned: true, removed: { $ne: true }, id: { $ne: exceptId } });
  }

  protected async mediaUsed(name: string) {
    const used = await (await this.articles()).countDocuments({ removed: { $ne: true }, $or: [{ cover: name }, { reel: name }] });
    return used > 0;
  }

  protected async hasMedia(name: string) {
    return (await (await this.media()).findOne({ name }, { projection: { _id: 0, bytes: 0 } })) !== null;
  }

  protected async dropMedia(name: string) {
    await (await this.media()).deleteOne({ name });
  }

  async putMedia(name: string, bytes: Buffer) {
    if (await this.hasMedia(name)) return 'unchanged' as const;
    try {
      await (await this.media()).insertOne({ name, size: bytes.length, bytes: new Binary(bytes), createdAt: Date.now() / 1000 });
    } catch (error) {
      if (duplicate(error)) return 'unchanged' as const; // another request stored the same file
      throw error;
    }
    return 'created' as const;
  }

  async getMedia(name: string) {
    const doc = await (await this.media()).findOne({ name }, WITHOUT_ID);
    if (!doc) return null;
    const stored = doc.bytes as Binary | Buffer;
    return Buffer.isBuffer(stored) ? stored : Buffer.from(stored.buffer.subarray(0, stored.length()));
  }

  private filter(query: Pick<ListQuery, 'section' | 'category' | 'q' | 'from' | 'to'>): Doc {
    const filter: Doc = { removed: { $ne: true } };
    if (query.section) filter.section = query.section;
    if (query.category) filter.category = query.category;
    const { from, before } = dateBounds(query);
    if (from !== undefined || before !== undefined) {
      filter.publishedAt = {
        ...(from !== undefined && { $gte: from }),
        ...(before !== undefined && { $lt: before }),
      };
    }
    if (query.q) {
      // The text is searched for as it is typed: never read as a pattern.
      const match = { $regex: escapeRegex(query.q), $options: 'i' };
      filter.$or = [{ title: match }, { description: match }, { takeaways: match }];
    }
    return filter;
  }

  async list(query: ListQuery) {
    const articles = await this.articles();
    const filter = this.filter(query);
    const total = await articles.countDocuments(filter);
    const items = await articles
      .find(filter, WITHOUT_ID)
      .sort({ pinned: -1, publishedAt: -1, id: 1 })
      .skip((query.page - 1) * query.perPage)
      .limit(query.perPage)
      .toArray();
    return { items: items as unknown as PublicArticle[], total };
  }

  async latest(section: Section | null, n: number) {
    const articles = await this.articles();
    const items = await articles
      .find(this.filter({ section: section ?? undefined }), WITHOUT_ID)
      .sort({ publishedAt: -1, id: 1 })
      .limit(n)
      .toArray();
    return items as unknown as PublicArticle[];
  }
}
