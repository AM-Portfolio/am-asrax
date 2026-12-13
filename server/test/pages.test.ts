import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import { createApp } from '../app';
import { createPagesHandler } from '../content/routes';
import { notifyIndexNow } from '../content/indexnow';
import { MemoryStore, type ContentStore, type PublicArticle } from '../content/store';
import { article, jpeg } from './fixtures';

const SHELL = `<!doctype html><html><head>
  <title>ASRAX home</title>
  <meta name="description" content="home description" />
  <link rel="canonical" href="https://asrax.in/" />
  <meta property="og:title" content="home" />
  <meta name="twitter:card" content="summary" />
  <script type="application/ld+json">{"@type":"Organization"}</script>
  <script type="module" src="/assets/index.js"></script>
  <script type="application/ld+json" id="seo-faq-jsonld">{"@type":"FAQPage"}</script>
</head><body>
  <article id="seo-static"><h1>Home headline</h1></article>
  <div id="root"></div></body></html>`;

const distDir = mkdtempSync(path.join(tmpdir(), 'asrax-pages-'));
const NOW = Date.parse('2026-12-13T12:00:00+05:30');
const hoursAgo = (h: number) => Math.floor(NOW / 1000) - h * 3600;

let store: ContentStore;
let base = '';
let close: () => void;
let failing = false;

const guard = (inner: ContentStore): ContentStore =>
  new Proxy(inner, {
    get: (target, key) => (failing && typeof (target as never)[key] === 'function' ? async () => { throw new Error('mongodb://u:secret@db/x refused'); } : (target as never)[key]),
  });

/** fetch() will not send a chosen Host header. */
const withHost = (url: string, host: string) =>
  new Promise<http.IncomingMessage>((resolve, reject) => {
    const { port } = new URL(base);
    http.get({ host: '127.0.0.1', port, path: url, headers: { host } }, resolve).on('error', reject);
  });

const get = (url: string, init: RequestInit = {}) => fetch(base + url, { redirect: 'manual', ...init });
const text = async (url: string, init?: RequestInit) => {
  const res = await get(url, init);
  return { res, body: await res.text() };
};

before(async () => {
  writeFileSync(path.join(distDir, 'index.html'), SHELL);
  mkdirSync(path.join(distDir, 'about'));
  writeFileSync(path.join(distDir, 'about/index.html'), '<html><title>About</title></html>');
  const server = createApp({ distDir, noindex: false, content: (req, res, next) => createPagesHandler({ store: guard(store), distDir, now: () => NOW })(req, res, next) }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => server.close();
});
after(() => {
  close();
  rmSync(distDir, { recursive: true, force: true });
});
beforeEach(async () => {
  failing = false;
  store = new MemoryStore();
  await store.put(article());
});

const meta = (html: string, pattern: RegExp) => pattern.exec(html)?.[1];
const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).filter((l) => l['@type'] !== 'Organization'); // the site's own block stays

describe('article page', () => {
  it('holds the navigation, the full text and the head tags, hides sources, and replaces the home shell', async () => {
    const { res, body } = await text('/blog/rbi-holds-the-rate');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type')!, /^text\/html/);
    assert.equal(res.headers.get('cache-control'), 'public, max-age=60');
    assert.match(body, /<title>RBI holds the rate \| ASRAX<\/title>/);
    assert.equal(meta(body, /<link rel="canonical" href="([^"]+)"/), 'https://asrax.in/blog/rbi-holds-the-rate');
    assert.equal(meta(body, /<meta name="description" content="([^"]+)"/), 'What the decision means for savers.');
    for (const part of ['<nav aria-label="Site">', '<h1>RBI holds the rate</h1>', '<h2>What happened</h2>', '<p>The bank kept the rate unchanged.</p>', '<li>Deposits</li>', 'not investment advice']) {
      assert.ok(body.includes(part), part);
    }
    assert.ok(!body.includes('<h2>Sources</h2>'), 'sources heading is hidden');
    assert.ok(!body.includes('https://www.rbi.org.in/press'), 'source url is hidden');
    assert.ok(!body.includes('Home headline'), 'home block is gone');
    assert.ok(!body.includes('FAQPage'), 'home FAQ data is gone');
    assert.ok(!body.includes('home description') && !body.includes('ASRAX home'));
    assert.ok(body.includes('<script type="module" src="/assets/index.js">'), 'app script kept');
    assert.ok(!/opacity:\s*0/.test(body), 'no hidden text');
    assert.ok(body.indexOf('id="seo-static"') < body.indexOf('<div id="root">'));
  });

  it('uses the right JSON-LD type for each section, and the cover as an absolute share picture', async () => {
    const cover = jpeg('c');
    await store.putMedia(cover.name, cover.bytes);
    await store.put(article({ id: 'n1', section: 'news', slug: 'rupee-moves', title: 'Rupee moves', cover: cover.name }));
    const blog = await text('/blog/rbi-holds-the-rate');
    assert.deepEqual(jsonLd(blog.body).map((l) => l['@type']), ['BlogPosting', 'BreadcrumbList']);
    assert.equal(meta(blog.body, /<meta property="og:image" content="([^"]+)"/), 'https://asrax.in/videos/asrax-handshake-poster.jpg');
    assert.ok(!blog.body.includes('og:image:width'));

    const news = await text('/news/rupee-moves');
    assert.equal(jsonLd(news.body)[0]['@type'], 'NewsArticle');
    assert.equal(meta(news.body, /<meta property="og:image" content="([^"]+)"/), `https://asrax.in/content-media/${cover.name}`);
    assert.equal(meta(news.body, /<meta property="og:image:width" content="(\d+)"/), '1600');
    assert.equal(meta(news.body, /<meta property="og:image:height" content="(\d+)"/), '900');
    assert.equal(meta(news.body, /<meta name="twitter:card" content="([^"]+)"/), 'summary_large_image');
    assert.equal(meta(news.body, /<meta property="og:type" content="([^"]+)"/), 'article');
    assert.equal(jsonLd(news.body)[0].datePublished, '2026-12-10T06:30:00.000Z');
  });

  it('escapes markup in every place a title appears: HTML, attributes, JSON-LD and the data block', async () => {
    const evil = `</title><script>alert("x")</script> & "q"`;
    await store.put(article({ id: 'e', slug: 'evil', title: evil, description: evil, takeaways: [evil], body: [{ type: 'p', text: evil }] }));
    const { body } = await text('/blog/evil');
    assert.ok(!body.includes('<script>alert'), 'raw script tag present');
    assert.ok(!body.includes('</title><script'));
    assert.equal((body.match(/<script/g) ?? []).length, (body.match(/<\/script>/g) ?? []).length);
    const ld = jsonLd(body)[0];
    assert.equal(ld.headline, evil, 'JSON-LD round-trips the exact text');
    const data = JSON.parse(meta(body, /<script type="application\/json" id="content-data">([\s\S]*?)<\/script>/)!);
    assert.equal(data.article.title, evil);
  });

  it('shows up to three others of its category, fewer when there are fewer', async () => {
    for (let i = 0; i < 5; i++) await store.put(article({ id: `o${i}`, slug: `other-${i}`, title: `Other ${i}`, publishedAt: hoursAgo(i + 1), updatedAt: hoursAgo(i + 1) }));
    await store.put(article({ id: 'x', slug: 'tax-one', category: 'tax', title: 'Tax one' }));
    const many = await text('/blog/rbi-holds-the-rate');
    assert.equal((many.body.match(/<h3>/g) ?? []).length, 3);
    assert.ok(!many.body.includes('Tax one'));
    const few = await text('/blog/tax-one');
    assert.equal((few.body.match(/<h3>/g) ?? []).length, 0);
  });

  it('301 for www and for a trailing slash; the site 404 for an unknown or malformed slug; 410 for a removed one', async () => {
    const www = await withHost('/blog/rbi-holds-the-rate?x=1', 'www.asrax.in');
    assert.equal(www.statusCode, 301);
    assert.equal(www.headers.location, 'https://asrax.in/blog/rbi-holds-the-rate?x=1');
    www.resume();
    const slash = await get('/blog/rbi-holds-the-rate/');
    assert.equal(slash.status, 301);
    assert.equal(slash.headers.get('location'), '/blog/rbi-holds-the-rate');
    assert.equal((await get('/blog/nothing-here')).status, 404);
    assert.equal((await get('/blog/Not_A_Slug')).status, 404);
    assert.equal((await get('/news/rbi-holds-the-rate')).status, 404, 'wrong section');
    await store.remove('blog', 'rbi-holds-the-rate');
    const gone = await text('/blog/rbi-holds-the-rate');
    assert.equal(gone.res.status, 410);
    assert.match(gone.body, /<meta name="robots" content="noindex,follow"/);
  });

  it('answers HEAD without a body, and leaves other pages to the site', async () => {
    const head = await get('/blog/rbi-holds-the-rate', { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
    assert.equal((await text('/about')).body.includes('About'), true);
    assert.equal((await get('/blog-not-a-section')).status, 404);
  });
});

describe('list pages', () => {
  it('lists the section with real links, a canonical and no noindex', async () => {
    await store.put(article({ id: 'n1', section: 'news', slug: 'a-news-item', title: 'A news item' }));
    const { res, body } = await text('/blog');
    assert.equal(res.status, 200);
    assert.match(body, /<title>Blog \| ASRAX<\/title>/);
    assert.ok(body.includes('<a href="/blog/rbi-holds-the-rate">RBI holds the rate</a>'));
    assert.ok(!body.includes('A news item'));
    assert.equal(meta(body, /<link rel="canonical" href="([^"]+)"/), 'https://asrax.in/blog');
    assert.ok(!body.includes('name="robots"'));
    assert.ok((await text('/news')).body.includes('A news item'));
  });

  it('an empty section says so', async () => {
    const { res, body } = await text('/news');
    assert.equal(res.status, 200);
    assert.match(body, /No articles match yet\./);
  });

  it('filtered views are noindex and point at the plain list; a bad date is ignored', async () => {
    const cat = await text('/blog?category=economy');
    assert.match(cat.body, /<meta name="robots" content="noindex,follow"/);
    assert.equal(meta(cat.body, /<link rel="canonical" href="([^"]+)"/), 'https://asrax.in/blog');
    assert.match(cat.body, /<title>Economy blog \| ASRAX<\/title>/);
    assert.ok(cat.body.includes('RBI holds the rate'));
    const search = await text('/blog?q=savers');
    assert.ok(search.body.includes('RBI holds the rate'));
    assert.match(search.body, /noindex/);
    assert.ok((await text('/blog?q=zzz-nothing')).body.includes('No articles match yet.'));
    const bad = await text('/blog?from=2026-13-45&category=bogus&page=abc');
    assert.ok(bad.body.includes('RBI holds the rate'));
    assert.ok(!bad.body.includes('name="robots"'), 'nothing valid was filtered');
  });

  it('both ends of a date range are included, in India time; from after to is empty', async () => {
    const day = (iso: string) => Date.parse(iso) / 1000;
    await store.put(article({ id: 'd1', slug: 'late-night', title: 'Late night', publishedAt: day('2026-12-05T23:30:00+05:30'), updatedAt: day('2026-12-05T23:30:00+05:30') }));
    const inRange = await text('/blog?from=2026-12-05&to=2026-12-05');
    assert.ok(inRange.body.includes('href="/blog/late-night"') && !inRange.body.includes('href="/blog/rbi-holds-the-rate"'));
    assert.ok((await text('/blog?from=2026-12-10&to=2026-12-10')).body.includes('href="/blog/rbi-holds-the-rate"'));
    assert.ok((await text('/blog?from=2026-12-12&to=2026-12-01')).body.includes('No articles match yet.'));
  });

  it('12 a page with real previous and next links; a page past the end is a 404', async () => {
    for (let i = 0; i < 13; i++) await store.put(article({ id: `p${i}`, slug: `post-${i}`, title: `Post ${i}`, publishedAt: hoursAgo(i + 1), updatedAt: hoursAgo(i + 1) }));
    const first = await text('/blog');
    assert.equal((first.body.match(/<h3>/g) ?? []).length, 12);
    assert.ok(first.body.includes('href="/blog?page=2" rel="next"'));
    const second = await text('/blog?page=2');
    assert.equal(second.res.status, 200);
    assert.equal((second.body.match(/<h3>/g) ?? []).length, 2);
    assert.ok(second.body.includes('href="/blog" rel="prev"'));
    assert.equal(meta(second.body, /<link rel="canonical" href="([^"]+)"/), 'https://asrax.in/blog?page=2');
    assert.ok(!second.body.includes('name="robots"'));
    assert.equal((await get('/blog?page=3')).status, 404);
  });
});

describe('feeds', () => {
  it('RSS lists the newest of both sections with absolute links and escaped text', async () => {
    await store.put(article({ id: 'n1', section: 'news', slug: 'tags', title: 'Tom & <b>Jerry</b>' }));
    const { res, body } = await text('/rss.xml');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type')!, /^application\/rss\+xml/);
    assert.ok(body.includes('<link>https://asrax.in/blog/rbi-holds-the-rate</link>'));
    assert.ok(body.includes('<title>Tom &amp; &lt;b&gt;Jerry&lt;/b&gt;</title>'));
    assert.ok(!body.includes('<b>Jerry</b>'));
  });

  it('the article sitemap holds both lists and every live article, and drops a removed one', async () => {
    await store.put(article({ id: 'g', slug: 'going', title: 'Going' }));
    await store.remove('blog', 'going');
    const { body } = await text('/sitemap-articles.xml');
    for (const loc of ['https://asrax.in/blog<', 'https://asrax.in/news<', 'https://asrax.in/blog/rbi-holds-the-rate<']) assert.ok(body.includes(`<loc>${loc}/loc>`), loc);
    assert.ok(!body.includes('/blog/going'));
    assert.ok(body.includes('<lastmod>2026-12-10T06:30:00.000Z</lastmod>'));
  });

  it('the news sitemap keeps the last 48 hours and drops older news', async () => {
    await store.put(article({ id: 'a', section: 'news', slug: 'fresh', title: 'Fresh', publishedAt: hoursAgo(47), updatedAt: hoursAgo(47) }));
    await store.put(article({ id: 'b', section: 'news', slug: 'stale', title: 'Stale', publishedAt: hoursAgo(49), updatedAt: hoursAgo(49) }));
    await store.put(article({ id: 'c', section: 'blog', slug: 'a-blog-post', title: 'A blog post', publishedAt: hoursAgo(1), updatedAt: hoursAgo(1) }));
    const { body } = await text('/news-sitemap.xml');
    assert.ok(body.includes('/news/fresh'));
    assert.ok(!body.includes('/news/stale'));
    assert.ok(!body.includes('a-blog-post'), 'blog posts are not news');
    assert.ok(body.includes('<news:title>Fresh</news:title>'));
  });

  it('the blog sitemap holds /blog and blog articles only', async () => {
    await store.put(article({ id: 'n1', section: 'news', slug: 'only-news', title: 'Only news' }));
    const { res, body } = await text('/blog-sitemap.xml');
    assert.equal(res.status, 200);
    assert.ok(body.includes('<loc>https://asrax.in/blog</loc>'));
    assert.ok(body.includes('<loc>https://asrax.in/blog/rbi-holds-the-rate</loc>'));
    assert.ok(!body.includes('/news/only-news'), 'news items are excluded from blog sitemap');
  });

  it('indexnow sends payload and never throws when the endpoint fails', async () => {
    let sent: unknown = null;
    const ok = await notifyIndexNow(['/blog/rbi-holds-the-rate'], {
      fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
        sent = JSON.parse(String(init?.body));
        return new Response(null, { status: 202 });
      }) as typeof fetch,
    });
    assert.equal(ok, true);
    assert.deepEqual((sent as { urlList: string[] }).urlList, ['https://asrax.in/blog/rbi-holds-the-rate']);

    const failed = await notifyIndexNow(['/blog/rbi-holds-the-rate'], {
      fetchImpl: (async () => {
        throw new Error('network down');
      }) as typeof fetch,
    });
    assert.equal(failed, false);
  });
});

describe('when the store is down', () => {
  it('503 with Retry-After and nothing from the error, while other pages stay up', async () => {
    failing = true;
    const logged: string[] = [];
    const original = console.error;
    console.error = (...args: unknown[]) => void logged.push(args.join(' '));
    try {
      for (const url of ['/blog', '/blog/rbi-holds-the-rate', '/rss.xml']) {
        const { res, body } = await text(url);
        assert.equal(res.status, 503, url);
        assert.equal(res.headers.get('retry-after'), '30');
        assert.equal(res.headers.get('cache-control'), 'no-store');
        assert.ok(!body.includes('secret') && !body.includes('mongodb'));
      }
      assert.equal((await get('/about')).status, 200);
    } finally {
      console.error = original;
    }
    assert.ok(logged.length >= 3);
    assert.ok(logged.every((line) => !line.includes('secret')), 'the password is not logged');
  });
});

export type { PublicArticle };
