/** The keyed publish API and the public content addresses, through the whole app. */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from '../app';
import { contentFromEnv, createContentRouter } from '../content/api';
import { type ContentStore, MemoryStore } from '../content/store';
import { PUBLISHED, article, jpeg, mp4, sha256 } from './fixtures';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TOKEN = 'test-publish-token';
const ABOUT = '<!doctype html><title>about</title>';
const distDir = mkdtempSync(path.join(tmpdir(), 'asrax-content-'));
const servers: http.Server[] = [];

before(() => {
  writeFileSync(path.join(distDir, 'index.html'), '<!doctype html><title>app shell</title>');
  mkdirSync(path.join(distDir, 'about'));
  writeFileSync(path.join(distDir, 'about/index.html'), ABOUT);
});
after(() => {
  for (const server of servers) server.close();
  rmSync(distDir, { recursive: true, force: true });
});

interface Reply {
  status: number;
  headers: http.IncomingHttpHeaders;
  body: Buffer;
  json: any;
}

interface Send {
  method?: string;
  key?: string | null;
  body?: unknown;
  headers?: Record<string, string>;
}

async function listen(content: express.RequestHandler | undefined) {
  const server = createApp({ distDir, noindex: false, content }).listen(0, '127.0.0.1');
  servers.push(server);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;

  /** Sends the request target exactly as given. A Buffer goes raw; anything else as JSON. */
  return (target: string, { method = 'GET', key = null, body, headers = {} }: Send = {}) => {
    const data = body === undefined ? undefined
      : Buffer.isBuffer(body) ? body
      : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    return new Promise<Reply>((resolve, reject) => {
      const all: Record<string, string> = { ...headers };
      if (key !== null) all.authorization = `Bearer ${key}`;
      if (data && !all['transfer-encoding']) all['content-length'] ??= String(data.length);
      const req = http.request({ host: '127.0.0.1', port, path: target, method, headers: all, agent: false }, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => {
          const out = Buffer.concat(chunks);
          let json: unknown;
          try {
            json = JSON.parse(out.toString());
          } catch {
            json = undefined;
          }
          resolve({ status: res.statusCode!, headers: res.headers, body: out, json });
        });
      });
      req.on('error', reject);
      req.end(data);
    });
  };
}

async function setup(options: { store?: ContentStore; token?: string } = {}) {
  const store = options.store ?? new MemoryStore();
  const clock = { now: 1_000_000 };
  const send = await listen(createContentRouter({ store, token: options.token ?? TOKEN, now: () => clock.now }));
  const write = (target: string, method: string, body?: unknown, extra: Send = {}) =>
    send(target, { method, key: TOKEN, body, ...extra });
  const put = (over: Parameters<typeof article>[0] = {}) => {
    const a = article(over);
    return write(`/content-api/articles/${a.section}/${a.slug}`, 'PUT', a);
  };
  const upload = (file: { name: string; bytes: Buffer }) => write(`/content-api/media/${file.name}`, 'PUT', file.bytes);
  const rows = async () => (await store.list({ page: 1, perPage: 50 })).total;
  return { send, write, put, upload, rows, store, clock };
}

const ADDRESS = '/content-api/articles/blog/rbi-holds-the-rate';

describe('the key', () => {
  test('no key, a wrong key or another scheme is 401 on every write', async () => {
    const { send, rows } = await setup();
    for (const method of ['PUT', 'PATCH', 'DELETE', 'POST']) {
      for (const headers of [{}, { authorization: 'Bearer wrong' }, { authorization: TOKEN }, { authorization: `Basic ${TOKEN}` }, { authorization: 'Bearer ' }]) {
        const res = await send(ADDRESS, { method, body: article(), headers: headers as Record<string, string> });
        assert.equal(res.status, 401, `${method} ${JSON.stringify(headers)}`);
        assert.equal(res.headers['cache-control'], 'no-store');
      }
    }
    assert.equal((await send(`/content-api/media/${jpeg().name}`, { method: 'PUT', body: jpeg().bytes })).status, 401);
    assert.equal(await rows(), 0);
  });

  test('with no key configured every write is refused', async () => {
    const { send } = await setup({ token: '' });
    for (const key of [null, '', 'anything', 'undefined']) {
      assert.equal((await send(ADDRESS, { method: 'PUT', key, body: article() })).status, 401, String(key));
    }
    assert.equal((await send('/content-api/articles')).status, 200);
  });

  test('is checked before the body is read', async () => {
    const { send } = await setup();
    // A promised 5 MB that never arrives: an answer means nothing was waited for.
    const res = await send(`/content-api/media/${mp4().name}`, { method: 'PUT', headers: { 'content-length': '5000000' } });
    assert.equal(res.status, 401);
  });

  test('is compared with timingSafeEqual', () => {
    const source = readFileSync(path.join(repo, 'server/content/api.ts'), 'utf8');
    assert.match(source, /timingSafeEqual\(digest\(given\), wanted\)/);
  });
});

describe('publishing', () => {
  test('201 once, then 200 unchanged: one row', async () => {
    const { put, rows } = await setup();
    const first = await put();
    assert.equal(first.status, 201);
    assert.deepEqual(first.json, { status: 'created', path: '/blog/rbi-holds-the-rate', revision: 1 });
    assert.equal(first.headers['cache-control'], 'no-store');
    const again = await put();
    assert.equal(again.status, 200);
    assert.equal(again.json.status, 'unchanged');
    assert.equal(await rows(), 1);
  });

  test('409 for a changed hash, an old revision and a slug held by another id', async () => {
    const { put } = await setup();
    await put({ revision: 2 });
    for (const [over, code] of [
      [{ revision: 2, hash: 'different' }, 'hash_mismatch'],
      [{ revision: 1 }, 'stale_revision'],
      [{ id: 'other' }, 'slug_taken'],
    ] as const) {
      const res = await put(over);
      assert.equal(res.status, 409, code);
      assert.equal(res.json.code, code);
    }
  });

  test('media first, then the article that names it', async () => {
    const { put, upload, rows } = await setup();
    const [cover, reel] = [jpeg(), mp4()];
    const early = await put({ cover: cover.name });
    assert.equal(early.status, 422);
    assert.equal(early.json.code, 'missing_media');
    const first = await upload(cover);
    assert.equal(first.status, 201);
    assert.deepEqual(first.json, { status: 'created', file: cover.name });
    assert.equal((await upload(cover)).status, 200);
    assert.equal((await upload(reel)).status, 201);
    assert.equal((await put({ cover: cover.name, reel: reel.name })).status, 201);
    assert.equal(await rows(), 1);
  });

  test('the address in the URL and in the article must agree', async () => {
    const { write } = await setup();
    for (const target of ['/content-api/articles/news/rbi-holds-the-rate', '/content-api/articles/blog/other']) {
      const res = await write(target, 'PUT', article());
      assert.equal(res.status, 400, target);
      assert.equal(res.json.code, 'address_mismatch');
    }
  });

  const bad: [string, Record<string, unknown>][] = [
    ['id', { id: '' }], ['id', { id: 7 }],
    ['revision', { revision: 0 }], ['revision', { revision: 1.5 }], ['revision', { revision: '1' }],
    ['hash', { hash: '' }], ['hash', { hash: 'a b' }], ['hash', { hash: 'x'.repeat(129) }],
    ['category', { category: 'gossip' }],
    ['title', { title: '' }], ['title', { title: '   ' }], ['title', { title: 'x'.repeat(151) }],
    ['title', { title: null }], ['title', { title: 'a\u0000b' }], ['title', { title: 'a\ud800b' }],
    ['description', { description: 'x'.repeat(301) }], ['description', { description: undefined }],
    ['takeaways', { takeaways: ['a', 'b', 'c', 'd'] }], ['takeaways', { takeaways: 'a' }],
    ['takeaways', { takeaways: [1] }], ['takeaways', { takeaways: ['x'.repeat(201)] }],
    ['body', { body: [] }], ['body', { body: 'text' }], ['body', { body: [null] }],
    ['body', { body: [{ type: 'html', text: '<b>x</b>' }] }], ['body', { body: [{ type: 'h2', text: 'only a heading' }] }],
    ['body', { body: [{ type: 'p', text: '' }] }], ['body', { body: [{ type: 'p', text: 'x'.repeat(3001) }] }],
    ['body', { body: [{ type: 'p', text: 'a', items: ['b'] }] }], ['body', { body: [{ type: 'ul', items: [] }] }],
    ['body', { body: [{ type: 'ul', items: ['x'.repeat(501)] }] }], ['body', { body: [{ type: 'ul', items: [{}] }] }],
    ['body', { body: Array(201).fill({ type: 'p', text: 'a' }) }],
    ['sources', { sources: [] }], ['sources', { sources: {} }],
    ...['javascript:alert(1)', 'data:text/html,x', 'ftp://a.test/x', '//a.test/x', '/x', 'https://', 'http:a.test',
      'https://user:pw@a.test/', 'https://a.test/a b', ' https://a.test/', `https://a.test/${'x'.repeat(2000)}`, 'java\nscript:x']
      .map((url): [string, Record<string, unknown>] => ['sources', { sources: [{ url, publisher: 'a.test', title: '' }] }]),
    ['sources', { sources: [{ url: 'https://a.test/', publisher: '', title: '' }] }],
    ['sources', { sources: [{ url: 'https://a.test/', publisher: 'a.test', title: 5 }] }],
    ['cover', { cover: mp4().name }], ['cover', { cover: '../etc.jpg' }], ['cover', { cover: 'a.jpg' }],
    ['reel', { reel: jpeg().name }],
    ['alt', { alt: 'x'.repeat(301) }], ['author', { author: '' }], ['reviewedBy', { reviewedBy: 1 }],
    ['readingMinutes', { readingMinutes: 0 }], ['readingMinutes', { readingMinutes: 'two' }],
    ['publishedAt', { publishedAt: '2026-12-10' }], ['publishedAt', { publishedAt: PUBLISHED * 1000 }],
    ['updatedAt', { updatedAt: PUBLISHED - 1 }],
    ['note', { note: 'x'.repeat(501) }], ['pinned', { pinned: 'yes' }],
    ['id', { id: 'a\ud800b' }],
  ];

  test('every field a page will show is validated', async () => {
    const { write, rows, clock } = await setup();
    for (const [field, over] of bad) {
      clock.now += 61_000; // stay clear of the rate limit
      const res = await write(ADDRESS, 'PUT', { ...article(), ...over });
      assert.equal(res.status, 400, `${field} ${JSON.stringify(over).slice(0, 120)}`);
      assert.equal(res.json.code, 'invalid', field);
      assert.equal(res.json.field, field);
    }
    for (const [target, field] of [
      ['/content-api/articles/promo/x', 'section'],
      ['/content-api/articles/blog/Upper', 'slug'],
      ['/content-api/articles/blog/under_score', 'slug'],
      [`/content-api/articles/blog/${'a'.repeat(71)}`, 'slug'],
    ]) {
      clock.now += 61_000;
      const res = await write(target, 'PUT', article());
      assert.equal(res.status, 400, target);
      assert.equal(res.json.field, field);
    }
    assert.equal(await rows(), 0);
  });

  test('a body that is not a JSON object is 400, not a crash', async () => {
    const { write } = await setup();
    for (const body of ['{', '[]', '"x"', 'null', '']) {
      assert.equal((await write(ADDRESS, 'PUT', body)).status, 400, body);
    }
    assert.equal((await write(ADDRESS, 'PUT')).status, 400);
    const gzip = await write(ADDRESS, 'PUT', 'x', { headers: { 'content-encoding': 'gzip' } });
    assert.equal(gzip.status, 415);
  });

  test('limits are counted as Python counts them, and unknown fields are not stored', async () => {
    const { put, write, store } = await setup();
    assert.equal((await put({ title: '😀'.repeat(150) })).status, 201);
    const extra = {
      ...article({ id: 'x', slug: 'extra' }),
      read_sources: [{ text: 'a third party page' }],
      sources: [{ url: 'https://a.test/', publisher: 'a.test', title: '', text: 'page text' }],
      $where: '1',
    };
    assert.equal((await write('/content-api/articles/blog/extra', 'PUT', extra)).status, 201);
    const saved = JSON.stringify(await store.get('blog', 'extra'));
    assert.doesNotMatch(saved, /third party|page text|read_sources|\$where/);
  });

  test('only the required fields are required', async () => {
    const { write, store } = await setup();
    const { takeaways, cover, reel, alt, reviewedBy, note, pinned, ...required } = article();
    assert.equal((await write(ADDRESS, 'PUT', required)).status, 201);
    assert.deepEqual(await store.get('blog', 'rbi-holds-the-rate'), article({ takeaways: [], alt: '' }));
  });
});

describe('media', () => {
  test('a file that is not what its name says is refused', async () => {
    const { write } = await setup();
    const video = mp4().bytes;
    const picture = jpeg().bytes;
    for (const [name, bytes] of [
      [`${sha256(video)}.jpg`, video],
      [`${sha256(picture)}.mp4`, picture],
      [`${sha256(Buffer.from('<script>'))}.jpg`, Buffer.from('<script>')],
    ] as const) {
      const res = await write(`/content-api/media/${name}`, 'PUT', bytes);
      assert.equal(res.status, 415, name);
    }
  });

  test('the name must be the sha256 of the bytes', async () => {
    const { write, store } = await setup();
    const name = jpeg('one').name;
    const res = await write(`/content-api/media/${name}`, 'PUT', jpeg('two').bytes);
    assert.equal(res.status, 400);
    assert.equal(res.json.code, 'hash_mismatch');
    assert.equal(await store.getMedia(name), null);
    for (const bad of ['x.jpg', `${'a'.repeat(64)}.png`, `${'A'.repeat(64)}.jpg`]) {
      assert.equal((await write(`/content-api/media/${bad}`, 'PUT', jpeg().bytes)).status, 400, bad);
    }
    assert.equal((await write(`/content-api/media/${name}`, 'PUT')).status, 400);
  });

  test('a 6 MB reel, a cover over 200 kB and an article over 200 kB are 413', async () => {
    const { upload, write } = await setup();
    assert.equal((await upload(mp4('big', 6_000_000))).status, 413);
    assert.equal((await upload(mp4('just over', 5_000_001))).status, 413);
    assert.equal((await upload(mp4('at the limit', 5_000_000))).status, 201);
    const cover = Buffer.concat([jpeg().bytes, Buffer.alloc(200_000)]);
    assert.equal((await write(`/content-api/media/${sha256(cover)}.jpg`, 'PUT', cover)).status, 413);
    const huge = { ...article(), padding: 'x'.repeat(200_000) };
    assert.equal((await write(ADDRESS, 'PUT', huge)).status, 413);
  });

  test('the size limit applies before the file has arrived', async () => {
    const { send } = await setup();
    const res = await send(`/content-api/media/${mp4().name}`, { method: 'PUT', key: TOKEN, headers: { 'content-length': '6000000' } });
    assert.equal(res.status, 413);
  });

  test('and to a body sent without a length', async () => {
    const { write } = await setup();
    const big = mp4('chunked', 5_100_000);
    const res = await write(`/content-api/media/${big.name}`, 'PUT', big.bytes, { headers: { 'transfer-encoding': 'chunked' } });
    assert.equal(res.status, 413);
  });

  test('served with its type, a year of cache, ranges and validators', async () => {
    const { send, upload } = await setup();
    const file = mp4('served', 1000);
    await upload(file);
    const target = `/content-media/${file.name}`;
    const whole = await send(target);
    assert.equal(whole.status, 200);
    assert.deepEqual(whole.body, file.bytes);
    assert.equal(whole.headers['content-type'], 'video/mp4');
    assert.equal(whole.headers['cache-control'], 'public, max-age=31536000, immutable, no-transform');
    assert.equal(whole.headers['accept-ranges'], 'bytes');
    assert.equal(whole.headers['x-content-type-options'], 'nosniff');

    const part = await send(target, { headers: { range: 'bytes=0-99' } });
    assert.equal(part.status, 206);
    assert.equal(part.headers['content-range'], 'bytes 0-99/1000');
    assert.deepEqual(part.body, file.bytes.subarray(0, 100));
    const tail = await send(target, { headers: { range: 'bytes=-10' } });
    assert.equal(tail.headers['content-range'], 'bytes 990-999/1000');

    const past = await send(target, { headers: { range: 'bytes=5000-' } });
    assert.equal(past.status, 416);
    assert.equal(past.headers['content-range'], 'bytes */1000');
    assert.equal(past.headers['cache-control'], undefined);

    for (const headers of [{ range: 'bytes=0-1,5-6' }, { range: 'nonsense' }, { range: 'bytes=0-1', 'if-range': '"other"' }]) {
      const res = await send(target, { headers: headers as Record<string, string> });
      assert.equal(res.status, 200, JSON.stringify(headers));
      assert.equal(res.body.length, 1000);
    }
    const fresh = await send(target, { headers: { 'if-none-match': whole.headers.etag! } });
    assert.equal(fresh.status, 304);
    const head = await send(target, { method: 'HEAD' });
    assert.equal(head.headers['content-length'], '1000');
    assert.equal(head.body.length, 0);
    const headRange = await send(target, { method: 'HEAD', headers: { range: 'bytes=0-99' } });
    assert.equal(headRange.status, 200); // Range is for GET only
    assert.equal(headRange.headers['content-length'], '1000');
    const wrong = await send(target, { headers: { 'if-match': '"other"' } });
    assert.equal(wrong.status, 412);
    for (const ok of [whole.headers.etag!, '*']) assert.equal((await send(target, { headers: { 'if-match': ok } })).status, 200);
  });

  test('unknown media is the site\'s 404', async () => {
    const { send } = await setup();
    for (const target of [`/content-media/${jpeg().name}`, '/content-media/x.jpg', '/content-media/']) {
      const res = await send(target);
      assert.equal(res.status, 404, target);
      assert.match(res.body.toString(), /app shell/);
    }
  });
});

describe('change and removal', () => {
  test('patch pins and recategorises; a fourth pin is refused', async () => {
    const { put, write, store } = await setup();
    for (const n of [1, 2, 3, 4]) await put({ id: `id-${n}`, slug: `slug-${n}` });
    for (const n of [1, 2, 3]) {
      assert.equal((await write(`/content-api/articles/blog/slug-${n}`, 'PATCH', { pinned: true })).status, 200);
    }
    const fourth = await write('/content-api/articles/blog/slug-4', 'PATCH', { pinned: true });
    assert.equal(fourth.status, 409);
    assert.equal(fourth.json.code, 'pin_limit');
    const moved = await write('/content-api/articles/blog/slug-4', 'PATCH', { category: 'tax' });
    assert.deepEqual(moved.json, { status: 'updated', path: '/blog/slug-4', category: 'tax', pinned: false });
    assert.equal((await store.get('blog', 'slug-4') as { category: string }).category, 'tax');
    for (const body of [{}, { pinned: 'yes' }, { category: 'gossip' }, { title: 'x' }, { pinned: true, hash: 'x' }]) {
      assert.equal((await write('/content-api/articles/blog/slug-4', 'PATCH', body)).status, 400, JSON.stringify(body));
    }
    assert.equal((await write('/content-api/articles/blog/none', 'PATCH', { pinned: true })).status, 404);
  });

  test('delete removes the article and its media', async () => {
    const { send, put, upload, write } = await setup();
    const cover = jpeg();
    await upload(cover);
    await put({ cover: cover.name });
    assert.equal((await send(`/content-media/${cover.name}`)).status, 200);
    const res = await write(ADDRESS, 'DELETE');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, { status: 'removed', path: '/blog/rbi-holds-the-rate' });
    assert.equal((await write(ADDRESS, 'DELETE')).status, 200);
    assert.equal((await write('/content-api/articles/blog/none', 'DELETE')).status, 404);
    assert.equal((await send(`/content-media/${cover.name}`)).status, 404);
    assert.equal((await send('/content-api/articles')).json.total, 0);
    assert.equal((await put()).json.code, 'removed');
  });
});

describe('rate limit', () => {
  test('the 31st write in a minute is 429; reads and bad keys do not count', async () => {
    const { send, write, clock } = await setup();
    for (let i = 0; i < 40; i++) await send(ADDRESS, { method: 'DELETE', key: 'wrong' });
    for (let i = 0; i < 30; i++) assert.equal((await write(ADDRESS, 'DELETE')).status, 404, `write ${i + 1}`);
    const res = await write(ADDRESS, 'DELETE');
    assert.equal(res.status, 429);
    assert.equal(res.headers['retry-after'], '60');
    assert.equal((await send('/content-api/articles')).status, 200);
    clock.now += 30_000;
    assert.equal((await write(ADDRESS, 'DELETE')).headers['retry-after'], '30');
    clock.now += 30_000;
    assert.equal((await write(ADDRESS, 'DELETE')).status, 404);
  });
});

describe('GET /content-api/articles', () => {
  test('public list without bodies or hashes, filtered and paged', async () => {
    const { send, put } = await setup();
    await put();
    await put({ id: 'n', section: 'news', slug: 'n-1', category: 'tax', publishedAt: PUBLISHED + 86_400, updatedAt: PUBLISHED + 86_400 });
    const all = await send('/content-api/articles');
    assert.equal(all.status, 200);
    assert.equal(all.headers['cache-control'], 'public, max-age=60');
    assert.match(all.headers['content-type']!, /^application\/json/);
    assert.deepEqual([all.json.total, all.json.page, all.json.perPage], [2, 1, 12]);
    const { body, hash, ...card } = article();
    assert.deepEqual(all.json.items[1], card);
    for (const [query, slugs] of [
      ['section=blog', ['rbi-holds-the-rate']],
      ['category=tax', ['n-1']],
      ['q=SAVERS&section=news', ['n-1']],
      ['from=2026-12-11&to=2026-12-11', ['n-1']],
      ['page=2&perPage=1', ['rbi-holds-the-rate']],
      ['page=9', []],
      ['section=&q=', ['n-1', 'rbi-holds-the-rate']],
    ] as const) {
      const res = await send(`/content-api/articles?${query}`);
      assert.deepEqual(res.json.items.map((a: { slug: string }) => a.slug), slugs, query);
    }
    for (const query of ['section=x', 'category=x', 'page=0', 'page=1.5', 'perPage=51', 'perPage=0', 'from=2026-13-01', 'to=2026-02-30', 'from=yesterday', `q=${'a'.repeat(101)}`]) {
      assert.equal((await send(`/content-api/articles?${query}`)).status, 400, query);
    }
    assert.equal((await send('/content-api/articles', { method: 'HEAD' })).status, 200);
  });
});

describe('addresses are normalised as the site normalises them', () => {
  test('slashes, escapes and dot segments', async () => {
    const { send, put, upload, write } = await setup();
    const cover = jpeg();
    await upload(cover);
    await put();
    for (const target of [
      '//content-api/articles', '/content-api//articles', '/%63ontent-api/articles', '/content-api%2Farticles',
      '/about/../content-api/articles', '/content-api/./articles', '/content-api/articles?x=1#y',
    ]) {
      assert.equal((await send(target)).json?.total, 1, target);
    }
    for (const target of [`//content-media/${cover.name}`, `/content-media%2F${cover.name}`, `/x/..//content-media/${cover.name}`]) {
      assert.deepEqual((await send(target)).body, cover.bytes, target);
    }
    assert.equal((await write('//content-api/articles/blog%2Frbi-holds-the-rate', 'DELETE')).status, 200);
    assert.equal((await send('//content-api/articles', { method: 'PUT', body: article() })).status, 401);
    assert.equal((await send('/content-api/articles/%zz', { method: 'PUT' })).status, 400);
    assert.equal((await send('/content-api/%2e%2e/%2e%2e/x')).status, 400);
  });

  test('unknown API paths and methods answer in JSON; other paths are untouched', async () => {
    const { send, write } = await setup();
    for (const [res, status] of [
      [await send('/content-api/nothing'), 404],
      [await send('/content-api/articles/'), 404],
      [await send(ADDRESS), 405],
      [await send('/content-api/articles', { method: 'OPTIONS' }), 405],
      [await write('/content-api/articles', 'PUT', {}), 405],
      [await write(ADDRESS, 'POST', {}), 405],
      [await write('/content-api/nothing', 'PUT', {}), 404],
    ] as const) {
      assert.equal(res.status, status);
      assert.ok(res.json.code);
    }
    for (const target of ['/about', '//about']) assert.equal((await send(target)).body.toString(), ABOUT);
    for (const target of ['/blog', '/content-api', '/Content-API/articles']) assert.equal((await send(target)).status, 404);
  });
});

/** Every call fails, as with the database down. */
const DOWN = new Proxy({} as ContentStore, {
  get: () => async () => {
    throw new Error('connect ECONNREFUSED mongodb://writer:hunter2@db.internal:27017');
  },
});

describe('database down', () => {
  test('content answers 503 without detail; the site stays 200', async (t) => {
    const logged: string[] = [];
    t.mock.method(console, 'error', (...args: unknown[]) => void logged.push(args.join(' ')));
    const { send, write, upload } = await setup({ store: DOWN });
    for (const res of [
      await send('/content-api/articles'),
      await send(`/content-media/${jpeg().name}`),
      await write(ADDRESS, 'PUT', article()),
      await write(ADDRESS, 'DELETE'),
      await upload(jpeg()),
    ]) {
      assert.equal(res.status, 503);
      assert.equal(res.headers['cache-control'], 'no-store');
      assert.equal(res.headers['retry-after'], '30');
      assert.doesNotMatch(res.body.toString(), /hunter2|ECONNREFUSED/);
    }
    assert.equal((await send('/about')).status, 200);
    assert.ok(logged.length);
    assert.doesNotMatch(logged.join('\n'), /hunter2/);
  });
});

describe('CONTENT_ENABLED', () => {
  test('off unless it is exactly 1: no routes at all', () => {
    const env = { MONGO_URI: 'mongodb://127.0.0.1:1', PUBLISH_TOKEN: TOKEN };
    for (const value of [undefined, '', '0', 'true']) {
      assert.equal(contentFromEnv({ ...env, CONTENT_ENABLED: value }), undefined, String(value));
    }
  });

  // The real driver against a closed port on this machine.
  test('on with an unreachable database: 503 for content, 200 for the site', { timeout: 20_000 }, async (t) => {
    t.mock.method(console, 'error', () => {});
    const send = await listen(contentFromEnv({ CONTENT_ENABLED: '1', MONGO_URI: 'mongodb://127.0.0.1:1', PUBLISH_TOKEN: `${TOKEN}\n` }));
    assert.equal((await send('/about')).status, 200);
    assert.equal((await send('/content-api/articles')).status, 503);
    assert.equal((await send(ADDRESS, { method: 'DELETE', key: TOKEN })).status, 503);
  });

  test('on without MONGO_URI or PUBLISH_TOKEN: nothing is stored or accepted', async (t) => {
    t.mock.method(console, 'error', () => {});
    t.mock.method(console, 'warn', () => {});
    const send = await listen(contentFromEnv({ CONTENT_ENABLED: '1' }));
    assert.equal((await send('/content-api/articles')).status, 503);
    assert.equal((await send(ADDRESS, { method: 'DELETE', key: 'x' })).status, 401);
    assert.equal((await send('/about')).status, 200);
  });

  test('the dev values keep it off and unindexed, and no file holds a secret value', () => {
    const dev = readFileSync(path.join(repo, 'helm/values.dev.yaml'), 'utf8');
    assert.match(dev, /^ {2}NOINDEX: "1"\r?$/m);
    assert.match(dev, /^ {2}CONTENT_ENABLED: "0"\r?$/m);
    assert.doesNotMatch(dev, /MONGO_URI|PUBLISH_TOKEN|mongodb(\+srv)?:\/\//);
    const mappings = readFileSync(path.join(repo, 'helm/vault-mappings.yaml'), 'utf8');
    assert.deepEqual([...mappings.matchAll(/^\s+([A-Z_]+): "([^"]*)"/gm)].map((m) => [m[1], m[2]]), [
      ['MONGO_URI', 'MONGO_URI'],
      ['PUBLISH_TOKEN', 'PUBLISH_TOKEN'],
    ]);
  });

  test('allowWrites=false blocks PUT, PATCH and DELETE even with a valid key while keeping GET', async () => {
    const store = new MemoryStore();
    const send = await listen(createContentRouter({ store, token: TOKEN, allowWrites: false }));
    assert.equal((await send('/content-api/articles')).status, 200);
    assert.equal((await send(ADDRESS, { method: 'PUT', key: TOKEN, json: article() })).status, 404);
    assert.equal((await send(ADDRESS, { method: 'PATCH', key: TOKEN, json: { pinned: true } })).status, 404);
    assert.equal((await send(ADDRESS, { method: 'DELETE', key: TOKEN })).status, 404);
  });
});
