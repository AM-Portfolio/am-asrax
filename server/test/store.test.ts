/**
 * The content store's rules, run against MemoryStore and against MongoStore.
 * No MongoDB server is available here, so MongoStore talks to a fake of the driver
 * calls it makes: documents go through real BSON, the unique indexes are enforced,
 * and a query operator the fake does not know fails the test.
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BSON } from 'mongodb';
import { ContentError, type ContentStore, MemoryStore, MongoStore } from '../content/store';
import { PUBLISHED, article, jpeg, mp4 } from './fixtures';

type Doc = Record<string, any>;

function matches(doc: Doc, filter: Doc): boolean {
  return Object.entries(filter).every(([key, want]) => {
    if (key === '$or') return (want as Doc[]).some((part) => matches(doc, part));
    assert.ok(!key.startsWith('$'), `fake driver: unknown operator ${key}`);
    const have = doc[key];
    if (want === null) return have === null || have === undefined;
    if (typeof want !== 'object') return have === want;
    return Object.entries(want as Doc).every(([op, value]) => {
      if (op === '$ne') return have !== value;
      if (op === '$gte') return have >= (value as number);
      if (op === '$lt') return have < (value as number);
      if (op === '$options') return true;
      if (op === '$regex') {
        const pattern = new RegExp(value as string, (want as Doc).$options);
        return (Array.isArray(have) ? have : [have]).some((item) => pattern.test(item));
      }
      return assert.fail(`fake driver: unknown operator ${op}`);
    });
  });
}

class FakeCollection {
  rows: Uint8Array[] = [];
  unique: string[][] = [['_id']];
  private ids = 0;

  private docs = () => this.rows.map((row) => BSON.deserialize(row) as Doc);

  private assertUnique(doc: Doc, skip = -1) {
    for (const keys of this.unique) {
      const clash = this.docs().some((other, i) => i !== skip && keys.every((key) => other[key] === doc[key]));
      if (clash) throw Object.assign(new Error('E11000 duplicate key'), { code: 11000 });
    }
  }

  private project(doc: Doc, projection?: Doc) {
    for (const [key, include] of Object.entries(projection ?? {})) {
      assert.equal(include, 0, 'fake driver: only exclusions');
      delete doc[key];
    }
    return doc;
  }

  async createIndex(spec: Doc, options?: { unique?: boolean }) {
    if (options?.unique) this.unique.push(Object.keys(spec));
    return 'index';
  }

  async findOne(filter: Doc, options?: { projection?: Doc }) {
    const found = this.docs().find((doc) => matches(doc, filter));
    return found ? this.project(found, options?.projection) : null;
  }

  async insertOne(doc: Doc) {
    doc._id ??= `generated-${++this.ids}`; // the driver adds _id to the object it is given
    this.assertUnique(doc);
    this.rows.push(BSON.serialize(doc));
    return { acknowledged: true };
  }

  async replaceOne(filter: Doc, doc: Doc) {
    const at = this.docs().findIndex((other) => matches(other, filter));
    if (at < 0) return { matchedCount: 0 };
    const next = { _id: this.docs()[at]._id, ...doc };
    this.assertUnique(next, at);
    this.rows[at] = BSON.serialize(next);
    return { matchedCount: 1 };
  }

  async updateOne(filter: Doc, update: { $set: Doc }) {
    const at = this.docs().findIndex((other) => matches(other, filter));
    if (at < 0) return { matchedCount: 0 };
    this.rows[at] = BSON.serialize({ ...this.docs()[at], ...update.$set });
    return { matchedCount: 1 };
  }

  async deleteOne(filter: Doc) {
    const at = this.docs().findIndex((doc) => matches(doc, filter));
    if (at >= 0) this.rows.splice(at, 1);
    return { deletedCount: at >= 0 ? 1 : 0 };
  }

  async countDocuments(filter: Doc) {
    return this.docs().filter((doc) => matches(doc, filter)).length;
  }

  find(filter: Doc, options?: { projection?: Doc }) {
    let out = this.docs().filter((doc) => matches(doc, filter));
    let from = 0;
    let count = Infinity;
    const cursor = {
      sort: (spec: Record<string, 1 | -1>) => {
        out.sort((a, b) => {
          for (const [key, way] of Object.entries(spec)) {
            if (a[key] !== b[key]) return (a[key] < b[key] ? -1 : 1) * way;
          }
          return 0;
        });
        return cursor;
      },
      skip: (n: number) => ((from = n), cursor),
      limit: (n: number) => ((count = n), cursor),
      toArray: async () => out.slice(from, from + count).map((doc) => this.project(doc, options?.projection)),
    };
    return cursor;
  }
}

function fakeDb() {
  const collections = new Map<string, FakeCollection>();
  return {
    collection(name: string) {
      if (!collections.has(name)) collections.set(name, new FakeCollection());
      return collections.get(name)!;
    },
  };
}

const mongo = () => {
  const db = fakeDb();
  return new MongoStore('mongodb://unused', async () => db as never);
};

const refused = (code: string, status = 409) => (error: unknown) => {
  assert.ok(error instanceof ContentError, String(error));
  assert.equal(error.code, code);
  assert.equal(error.status, status);
  return true;
};

const day = 86_400;
const numbered = (n: number, over = {}) =>
  article({ id: `id-${n}`, slug: `slug-${n}`, publishedAt: PUBLISHED + n * day, updatedAt: PUBLISHED + n * day, ...over });

for (const [name, make] of [['MemoryStore', () => new MemoryStore()], ['MongoStore', mongo]] as const) {
  describe(name, () => {
    const store = (): ContentStore => make();

    test('the same revision and hash is accepted once', async () => {
      const s = store();
      assert.equal(await s.put(article()), 'created');
      assert.equal(await s.put(article({ title: 'Ignored' })), 'unchanged');
      assert.equal((await s.list({ page: 1, perPage: 12 })).total, 1);
      assert.deepEqual(await s.get('blog', 'rbi-holds-the-rate'), article());
    });

    test('same revision with another hash, or an older revision, is refused', async () => {
      const s = store();
      await s.put(article({ revision: 2 }));
      await assert.rejects(s.put(article({ revision: 2, hash: 'other' })), refused('hash_mismatch'));
      await assert.rejects(s.put(article({ revision: 1 })), refused('stale_revision'));
      assert.equal(await s.put(article({ revision: 3, hash: 'hash-3', title: 'New' })), 'updated');
      assert.equal((await s.get('blog', 'rbi-holds-the-rate') as { title: string }).title, 'New');
    });

    test('a slug is held by one id, per section, and an id keeps its address', async () => {
      const s = store();
      await s.put(article());
      await assert.rejects(s.put(article({ id: 'other' })), refused('slug_taken'));
      await assert.rejects(s.put(article({ revision: 2, slug: 'moved' })), refused('address_changed'));
      await assert.rejects(s.put(article({ revision: 2, section: 'news' })), refused('address_changed'));
      assert.equal(await s.put(article({ id: 'news-1', section: 'news' })), 'created');
    });

    test('an article may only name media that is stored', async () => {
      const s = store();
      await assert.rejects(s.put(article({ cover: jpeg().name })), refused('missing_media', 422));
      assert.equal(await s.get('blog', 'rbi-holds-the-rate'), null);
    });

    test('media is kept byte for byte, once', async () => {
      const s = store();
      const { name: file, bytes } = jpeg();
      assert.equal(await s.putMedia(file, bytes), 'created');
      assert.equal(await s.putMedia(file, bytes), 'unchanged');
      assert.deepEqual(await s.getMedia(file), bytes);
      assert.equal(await s.getMedia(jpeg('none').name), null);
    });

    test('remove leaves a 410 marker, drops the article from lists and deletes its media', async () => {
      const s = store();
      const [cover, reel] = [jpeg(), mp4()];
      await s.putMedia(cover.name, cover.bytes);
      await s.putMedia(reel.name, reel.bytes);
      await s.put(article({ cover: cover.name, reel: reel.name }));
      assert.equal(await s.remove('blog', 'rbi-holds-the-rate'), true);
      assert.equal(await s.remove('blog', 'rbi-holds-the-rate'), true); // again is fine
      assert.equal(await s.remove('blog', 'never'), false);
      assert.equal(await s.get('blog', 'rbi-holds-the-rate'), 'removed');
      assert.equal((await s.list({ page: 1, perPage: 12 })).total, 0);
      assert.deepEqual(await s.latest(null, 5), []);
      assert.equal(await s.getMedia(cover.name), null);
      assert.equal(await s.getMedia(reel.name), null);
    });

    test('a removed article comes back only with a newer revision, and nobody else gets its address', async () => {
      const s = store();
      await s.put(article());
      await s.remove('blog', 'rbi-holds-the-rate');
      await assert.rejects(s.put(article()), refused('removed'));
      await assert.rejects(s.put(article({ id: 'other' })), refused('slug_taken'));
      await assert.rejects(s.patch('blog', 'rbi-holds-the-rate', { pinned: true }), refused('removed', 410));
      assert.equal(await s.put(article({ revision: 2, hash: 'hash-2' })), 'updated');
      assert.notEqual(await s.get('blog', 'rbi-holds-the-rate'), 'removed');
    });

    test('media another live article uses is kept', async () => {
      const s = store();
      const cover = jpeg();
      await s.putMedia(cover.name, cover.bytes);
      await s.put(numbered(1, { cover: cover.name }));
      await s.put(numbered(2, { cover: cover.name }));
      await s.remove('blog', 'slug-1');
      assert.deepEqual(await s.getMedia(cover.name), cover.bytes);
    });

    test('a new cover replaces the old file', async () => {
      const s = store();
      const [old, next] = [jpeg('old'), jpeg('new')];
      await s.putMedia(old.name, old.bytes);
      await s.put(article({ cover: old.name }));
      await s.putMedia(next.name, next.bytes);
      await s.put(article({ revision: 2, hash: 'hash-2', cover: next.name }));
      assert.equal(await s.getMedia(old.name), null);
      assert.deepEqual(await s.getMedia(next.name), next.bytes);
    });

    test('at most three pins in a section, by put or patch', async () => {
      const s = store();
      for (const n of [1, 2, 3]) await s.put(numbered(n, { pinned: true }));
      await assert.rejects(s.put(numbered(4, { pinned: true })), refused('pin_limit'));
      await s.put(numbered(4));
      await assert.rejects(s.patch('blog', 'slug-4', { pinned: true }), refused('pin_limit'));
      assert.equal(await s.put(numbered(1, { pinned: true, revision: 2, hash: 'h2' })), 'updated'); // already pinned
      assert.equal(await s.put(numbered(5, { section: 'news', pinned: true })), 'created');
      await s.patch('blog', 'slug-1', { pinned: false });
      assert.equal((await s.patch('blog', 'slug-4', { pinned: true })).pinned, true);
    });

    test('two patches to different fields both stay', async () => {
      const s = store();
      await s.put(article());
      await Promise.all([
        s.patch('blog', 'rbi-holds-the-rate', { category: 'tax' }),
        s.patch('blog', 'rbi-holds-the-rate', { pinned: true }),
      ]);
      const row = (await s.get('blog', 'rbi-holds-the-rate')) as { category: string; pinned: boolean };
      assert.deepEqual([row.category, row.pinned], ['tax', true]);
    });

    test('patch changes the category and keeps the rest', async () => {
      const s = store();
      await s.put(article());
      const after = await s.patch('blog', 'rbi-holds-the-rate', { category: 'tax' });
      assert.deepEqual(after, article({ category: 'tax' }));
      assert.equal(await s.put(article()), 'unchanged');
      await assert.rejects(s.patch('news', 'rbi-holds-the-rate', { pinned: true }), refused('not_found', 404));
    });

    test('list: pinned first, then newest, in pages; latest ignores pins', async () => {
      const s = store();
      for (const n of [1, 2, 3, 4]) await s.put(numbered(n, { pinned: n === 1 }));
      await s.put(numbered(9, { section: 'news' }));
      const slugs = async (query: object) => (await s.list({ page: 1, perPage: 12, ...query })).items.map((a) => a.slug);
      assert.deepEqual(await slugs({ section: 'blog' }), ['slug-1', 'slug-4', 'slug-3', 'slug-2']);
      assert.deepEqual(await slugs({ section: 'blog', perPage: 2, page: 2 }), ['slug-3', 'slug-2']);
      assert.equal((await s.list({ section: 'blog', page: 9, perPage: 2 })).total, 4);
      assert.deepEqual((await s.latest('blog', 2)).map((a) => a.slug), ['slug-4', 'slug-3']);
      assert.deepEqual((await s.latest(null, 2)).map((a) => a.slug), ['slug-9', 'slug-4']);
    });

    test('list: category, search and India-time dates', async () => {
      const s = store();
      const at = (iso: string) => ({ publishedAt: Date.parse(iso) / 1000, updatedAt: Date.parse(iso) / 1000 });
      await s.put(numbered(1, { ...at('2026-12-09T23:59:59+05:30'), title: 'Gold (24k) price' }));
      await s.put(numbered(2, { ...at('2026-12-10T00:00:00+05:30'), category: 'tax', takeaways: ['New SLAB rates'] }));
      await s.put(numbered(3, { ...at('2026-12-10T23:59:59+05:30'), description: 'सोना महंगा' }));
      await s.put(numbered(4, at('2026-12-11T00:00:00+05:30')));
      const slugs = async (query: object) => (await s.list({ page: 1, perPage: 12, ...query })).items.map((a) => a.slug);
      assert.deepEqual(await slugs({ from: '2026-12-10', to: '2026-12-10' }), ['slug-3', 'slug-2']);
      assert.deepEqual(await slugs({ to: '2026-12-09' }), ['slug-1']);
      assert.deepEqual(await slugs({ from: '2026-12-11' }), ['slug-4']);
      assert.deepEqual(await slugs({ category: 'tax' }), ['slug-2']);
      assert.deepEqual(await slugs({ q: 'slab' }), ['slug-2']);
      assert.deepEqual(await slugs({ q: 'सोना' }), ['slug-3']);
      assert.deepEqual(await slugs({ q: '(24k)' }), ['slug-1']); // not read as a pattern
      assert.deepEqual(await slugs({ q: '.*' }), []);
    });
  });
}

describe('MongoStore connection', () => {
  test('connects on first use, once, and again after a failure', async () => {
    let attempts = 0;
    const db = fakeDb();
    const s = new MongoStore('mongodb://unused', async () => {
      if (++attempts === 1) throw new Error('down');
      return db as never;
    });
    assert.equal(attempts, 0);
    await assert.rejects(s.list({ page: 1, perPage: 12 }), /down/);
    await s.put(article());
    await s.list({ page: 1, perPage: 12 });
    assert.equal(attempts, 2);
    assert.deepEqual(db.collection('articles').unique, [['_id'], ['id'], ['section', 'slug']]);
  });

  test('a write that loses a race to another process is a conflict, not a second row', async () => {
    const db = fakeDb();
    const s = new MongoStore('mongodb://unused', async () => db as never);
    await s.put(article());
    const articles = db.collection('articles');
    const findOne = articles.findOne.bind(articles);
    articles.findOne = async () => null; // as if the other pod's row appeared after the read
    await assert.rejects(s.put(article({ id: 'other' })), refused('concurrent_change'));
    articles.findOne = findOne;
    articles.replaceOne = async () => ({ matchedCount: 0 });
    await assert.rejects(s.put(article({ revision: 2 })), refused('concurrent_change'));
    assert.equal(articles.rows.length, 1);
  });
});
