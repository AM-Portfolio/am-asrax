/**
 * Parity tests for the Node site server. nginx.conf and nginx-security-headers.conf
 * are the source of truth: rules, header values and cache values are read from them.
 */
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from '../app';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const nginxConf = readFileSync(path.join(repo, 'nginx.conf'), 'utf8');
const headersConf = readFileSync(path.join(repo, 'nginx-security-headers.conf'), 'utf8');

const SECURITY = [...headersConf.matchAll(/^add_header (\S+) "([^"]*)" always;/gm)].map(
  (m) => [m[1].toLowerCase(), m[2]] as const,
);

/** Body of one `location ... { }` block of nginx.conf. */
function block(location: string): string {
  const start = nginxConf.indexOf(`location ${location} {`);
  assert.notEqual(start, -1, `nginx.conf has no location ${location}`);
  return nginxConf.slice(start, nginxConf.indexOf('}', start));
}
const cacheOf = (location: string) => /add_header Cache-Control "([^"]*)"/.exec(block(location))![1];
const STATIC_LOCATION = '~* \\.(js|css|png|jpg|jpeg|gif|ico|svg|webp|mp4|webm|woff2)$';
const STATIC_EXTENSIONS = /\((.*)\)/.exec(STATIC_LOCATION)![1].split('|');

const SPA = '<!doctype html><title>app shell</title>';
const VIDEO = Buffer.from(Array.from({ length: 1000 }, (_, i) => i % 251));
const FILES: Record<string, string | Buffer> = {
  'index.html': SPA,
  'about/index.html': '<!doctype html><title>about</title>',
  'subscription/index.html': '<!doctype html><title>plans</title>',
  'privacy-policy.html': '<!doctype html><title>privacy</title>',
  'robots.txt': 'User-agent: *\nAllow: /\n',
  'sitemap.xml': '<?xml version="1.0"?><urlset/>',
  'llms.txt': '# ASRAX\n',
  'llms-full.txt': '# ASRAX full\n',
  '.well-known/thing.json': '{}',
  'assets/index-abc.js': 'console.log(1)',
  'assets/index-abc.css': 'body{}',
  'assets/data.json': '{}',
  'assets/products/demo.mp4': VIDEO,
  'fonts/a.woff2': 'font',
  'fonts/LICENSE.txt': 'licence',
  'videos/clip.webm': 'webm',
  'legal-document.css': 'p{}',
  'key.txt': 'abc',
  'blob.bin': 'bin',
  ...Object.fromEntries(STATIC_EXTENSIONS.map((ext) => [`media/file.${ext}`, ext])),
};

const root = mkdtempSync(path.join(tmpdir(), 'asrax-site-'));
const distDir = path.join(root, 'dist');
const MTIME = new Date('2026-12-01T10:00:00Z');

interface Reply {
  status: number;
  headers: http.IncomingHttpHeaders;
  raw: string[];
  body: Buffer;
  text: string;
}

function listen(app: express.Express) {
  const server = app.listen(0, '127.0.0.1');
  return new Promise<http.Server>((resolve) => server.once('listening', () => resolve(server)));
}

/** Sends the request target exactly as given (no client-side normalisation). */
function send(server: http.Server, target: string, method = 'GET', headers: Record<string, string> = {}) {
  const { port } = server.address() as AddressInfo;
  return new Promise<Reply>((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: target, method, headers, agent: false }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => {
        const body = Buffer.concat(chunks);
        resolve({ status: res.statusCode!, headers: res.headers, raw: res.rawHeaders, body, text: body.toString() });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

let server: http.Server;
let staging: http.Server;
const get = (target: string, headers?: Record<string, string>) => send(server, target, 'GET', headers);

function assertSecurity(res: Reply, label = '') {
  for (const [name, value] of SECURITY) assert.equal(res.headers[name], value, `${label} ${name}`);
}
function assertAppNotFound(res: Reply, label: string) {
  assert.equal(res.status, 404, label);
  assert.equal(res.text, SPA, label);
  assert.equal(res.headers['content-type'], 'text/html', label);
  assert.equal(res.headers['cache-control'], undefined, label);
  assert.equal(res.headers.expires, undefined, label);
  assertSecurity(res, label);
}

before(async () => {
  for (const [name, content] of Object.entries(FILES)) {
    const file = path.join(distDir, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
    utimesSync(file, MTIME, MTIME);
  }
  // Files beside dist/ stand in for the server bundle and the repo: they must stay unreachable.
  mkdirSync(path.join(root, 'dist-server'));
  writeFileSync(path.join(root, 'dist-server/index.cjs'), 'SERVER-SECRET');
  writeFileSync(path.join(root, 'package.json'), 'SERVER-SECRET');
  server = await listen(createApp({ distDir, noindex: false }));
  staging = await listen(createApp({ distDir, noindex: true }));
});

after(() => {
  server?.close();
  staging?.close();
  rmSync(root, { recursive: true, force: true });
});

test('every nginx.conf location is one this file covers', () => {
  const locations = [...nginxConf.matchAll(/^\s*location (.+?) \{/gm)].map((m) => m[1]);
  assert.deepEqual(locations, [
    '= /download',
    '= /robots.txt',
    '= /sitemap.xml',
    '= /llms.txt',
    '= /llms-full.txt',
    '^~ /.well-known/',
    '/assets/',
    '/fonts/',
    STATIC_LOCATION,
    '= /pricing',
    '/',
    '= /50x.html',
  ]);
  assert.match(nginxConf, /error_page 404 \/index\.html;/);
  assert.match(nginxConf, /error_page 500 502 503 504 \/50x\.html;/);
  assert.match(nginxConf, /listen 8080;/);
  assert.doesNotMatch(nginxConf, /^\s*gzip\s+on/m);
});

describe('security headers', () => {
  test('there are six of them', () => assert.equal(SECURITY.length, 6));

  for (const [target, status] of [
    ['/about', 200],
    ['/pricing', 301],
    ['/download', 302],
    ['/nope', 404],
    ['/robots.txt', 200],
    ['/assets/index-abc.js', 200],
    ['/fonts/a.woff2', 200],
    ['/.well-known/x', 404],
    ['/50x.html', 200],
    ['/%zz', 400],
  ] as const) {
    test(`copied exactly on ${status} ${target}`, async () => {
      const res = await get(target);
      assert.equal(res.status, status);
      assertSecurity(res);
      assert.equal(res.headers['x-powered-by'], undefined);
    });
  }

  test('copied on 405, 304, 206 and 416 too', async () => {
    const etag = (await get('/about')).headers.etag!;
    for (const [res, status] of [
      [await send(server, '/about', 'POST'), 405],
      [await get('/about', { 'if-none-match': etag }), 304],
      [await get('/assets/products/demo.mp4', { range: 'bytes=0-1' }), 206],
      [await get('/assets/products/demo.mp4', { range: 'bytes=5000-' }), 416],
    ] as const) {
      assert.equal(res.status, status);
      assertSecurity(res, String(status));
    }
  });
});

describe('location = /download', () => {
  for (const [target, location] of [
    ['/download', 'https://am.asrax.in/login'],
    ['/download?', 'https://am.asrax.in/login'],
    ['/download?ref=X', 'https://am.asrax.in/login?ref=X'],
    ['/download?ref=a%20b&u=%2F1', 'https://am.asrax.in/login?ref=a%20b&u=%2F1'],
    ['/%64ownload?ref=X', 'https://am.asrax.in/login?ref=X'],
    ['//download', 'https://am.asrax.in/login'],
    ['/x/../download', 'https://am.asrax.in/login'],
  ]) {
    test(`302 ${target}`, async () => {
      for (const method of ['GET', 'HEAD', 'POST']) {
        const res = await send(server, target, method);
        assert.equal(res.status, 302, method);
        assert.equal(res.headers.location, location, method);
        assert.equal(res.headers['cache-control'], undefined);
      }
    });
  }

  test('is an exact match: trailing slash and other case are not redirected', async () => {
    assertAppNotFound(await get('/download/'), '/download/');
    assertAppNotFound(await get('/Download'), '/Download');
  });
});

describe('location = /pricing', () => {
  test('301 to a relative /subscription, query dropped, any method', async () => {
    for (const [target, method] of [['/pricing', 'GET'], ['/pricing?x=1', 'GET'], ['/pricing', 'HEAD'], ['//pricing', 'POST']]) {
      const res = await send(server, target, method);
      assert.equal(res.status, 301, target);
      assert.equal(res.headers.location, '/subscription', target);
    }
  });
  test('/pricing/ is not redirected', async () => assertAppNotFound(await get('/pricing/'), '/pricing/'));
});

describe('discovery files', () => {
  for (const [name, type] of [
    ['robots.txt', 'text/plain'],
    ['sitemap.xml', 'text/xml'], // nginx mime.types wins over the location default_type
    ['llms.txt', 'text/plain'],
    ['llms-full.txt', 'text/plain'],
  ]) {
    test(`/${name} is served with an hour of cache`, async () => {
      for (const method of ['GET', 'HEAD']) {
        const res = await send(server, `/${name}`, method);
        assert.equal(res.status, 200);
        assert.equal(res.headers['content-type'], type);
        assert.equal(res.headers['cache-control'], cacheOf(`= /${name}`));
        assert.equal(res.headers['content-length'], String(Buffer.byteLength(FILES[name] as string)));
        assert.equal(res.text, method === 'HEAD' ? '' : FILES[name]);
      }
    });
    test(`/${name} missing is a real 404 without cache`, async () => {
      const bare = path.join(root, 'bare');
      mkdirSync(bare, { recursive: true });
      writeFileSync(path.join(bare, 'index.html'), SPA);
      const app = await listen(createApp({ distDir: bare, noindex: false }));
      const res = await send(app, `/${name}`);
      app.close();
      assertAppNotFound(res, name);
    });
  }
  test('a trailing slash is a 404', async () => assertAppNotFound(await get('/robots.txt/'), '/robots.txt/'));
});

describe('location ^~ /.well-known/', () => {
  test('existing file has no cache headers, even with a static extension', async () => {
    const res = await get('/.well-known/thing.json');
    assert.equal(res.status, 200);
    assert.equal(res.headers['content-type'], 'application/json');
    assert.equal(res.headers['cache-control'], undefined);
  });
  test('missing is a real 404, never a 200', async () => {
    for (const target of ['/.well-known/x', '/.well-known/x.js', '/.well-known/', '/.well-known']) {
      assertAppNotFound(await get(target), target);
    }
  });
});

function assertExpiring(res: Reply, seconds: number, extra: string) {
  assert.equal(res.headers['cache-control'], `max-age=${seconds}, ${extra}`);
  const drift = (Date.parse(res.headers.expires!) - Date.parse(res.headers.date!)) / 1000 - seconds;
  assert.ok(Math.abs(drift) <= 2, `expires drift ${drift}`);
}

describe('location /assets/ and /fonts/', () => {
  test('files outside the static regex get one year, immutable', async () => {
    assertExpiring(await get('/assets/data.json'), 31536000, cacheOf('/assets/'));
    assertExpiring(await get('/fonts/LICENSE.txt'), 31536000, cacheOf('/fonts/'));
  });
  test('the static regex wins over the prefix, as in nginx (7 days)', async () => {
    for (const target of ['/assets/index-abc.js', '/assets/index-abc.css', '/fonts/a.woff2']) {
      assertExpiring(await get(target), 604800, cacheOf(STATIC_LOCATION));
    }
  });
  test('missing files and directories are 404, never a redirect', async () => {
    for (const target of ['/assets/nope.js', '/assets/nope', '/assets/', '/assets', '/fonts/', '/fonts/nope.woff2']) {
      assertAppNotFound(await get(target), target);
    }
  });
});

describe('location ~* static media', () => {
  const TYPES: Record<string, string> = {
    js: 'application/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
    gif: 'image/gif', ico: 'image/x-icon', svg: 'image/svg+xml', webp: 'image/webp', mp4: 'video/mp4',
    webm: 'video/webm', woff2: 'font/woff2',
  };
  for (const ext of STATIC_EXTENSIONS) {
    test(`.${ext}: type and 7 day cache`, async () => {
      const res = await get(`/media/file.${ext}`);
      assert.equal(res.status, 200);
      assert.equal(res.headers['content-type'], TYPES[ext]);
      assertExpiring(res, 604800, cacheOf(STATIC_LOCATION));
      assert.equal(res.headers['accept-ranges'], 'bytes');
    });
  }
  test('sends two Cache-Control headers, as expires plus add_header does', async () => {
    const res = await get('/legal-document.css');
    assert.equal(res.raw.filter((h) => h.toLowerCase() === 'cache-control').length, 2);
  });
  test('missing or trailing slash is a 404 without cache', async () => {
    assertAppNotFound(await get('/nope.png'), '/nope.png');
    assertAppNotFound(await get('/legal-document.css/'), '/legal-document.css/');
  });
});

describe('video ranges', () => {
  const video = '/assets/products/demo.mp4';
  test('206 for a range and for a suffix range', async () => {
    const first = await get(video, { range: 'bytes=0-99' });
    assert.equal(first.status, 206);
    assert.equal(first.headers['content-range'], 'bytes 0-99/1000');
    assert.equal(first.headers['content-type'], 'video/mp4');
    assert.deepEqual(first.body, VIDEO.subarray(0, 100));
    assertExpiring(first, 604800, cacheOf(STATIC_LOCATION));
    const last = await get(video, { range: 'bytes=-10' });
    assert.equal(last.headers['content-range'], 'bytes 990-999/1000');
    assert.deepEqual(last.body, VIDEO.subarray(990));
  });
  test('416 past the end, without cache headers', async () => {
    const res = await get(video, { range: 'bytes=5000-' });
    assert.equal(res.status, 416);
    assert.equal(res.headers['content-range'], 'bytes */1000');
    assert.equal(res.headers['cache-control'], undefined);
    assert.equal(res.headers.expires, undefined);
  });
  test('a range on the 404 page is ignored', async () => {
    assertAppNotFound(await get('/nope', { range: 'bytes=0-3' }), 'range on 404');
  });
  test('a stale If-Range returns the whole file', async () => {
    const res = await get(video, { range: 'bytes=0-9', 'if-range': '"0-0"' });
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 1000);
  });
});

describe('validators and compression', () => {
  test('ETag in nginx format, Last-Modified, 304 on either', async () => {
    const res = await get('/about');
    assert.equal(res.headers.etag, `"${(MTIME.getTime() / 1000).toString(16)}-${(FILES['about/index.html'] as string).length.toString(16)}"`);
    assert.equal(res.headers['last-modified'], MTIME.toUTCString());
    for (const headers of [{ 'if-none-match': res.headers.etag! }, { 'if-modified-since': MTIME.toUTCString() }]) {
      const again = await get('/about', headers);
      assert.equal(again.status, 304);
      assert.equal(again.body.length, 0);
    }
  });
  test('nothing is compressed at the origin', async () => {
    for (const target of ['/about', '/legal-document.css', '/sitemap.xml', '/nope']) {
      const res = await get(target, { 'accept-encoding': 'gzip, deflate, br' });
      assert.equal(res.headers['content-encoding'], undefined, target);
    }
  });
});

describe('location / (try_files $uri $uri/index.html =404)', () => {
  for (const target of ['/about', '/about/', '/about?x=1', '//about', '/%61bout', '/about%2F', '/features/../about', '/./about', '/about/index.html', '/about#top']) {
    test(`200 without redirect: ${target}`, async () => {
      const res = await get(target);
      assert.equal(res.status, 200);
      assert.equal(res.text, FILES['about/index.html']);
      assert.equal(res.headers['content-type'], 'text/html');
      assert.equal(res.headers['cache-control'], undefined);
      assert.equal(res.headers.location, undefined);
    });
  }
  test('home, plain .html files, unknown extensions', async () => {
    assert.equal((await get('/')).text, SPA);
    assert.equal((await get('/privacy-policy.html')).headers['content-type'], 'text/html');
    assert.equal((await get('/key.txt')).headers['content-type'], 'text/plain');
    assert.equal((await get('/blob.bin')).headers['content-type'], 'application/octet-stream');
  });
  test('HEAD has the GET headers and no body', async () => {
    const full = await get('/about');
    const head = await send(server, '/about', 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(head.body.length, 0);
    for (const name of ['content-type', 'content-length', 'etag', 'last-modified']) {
      assert.equal(head.headers[name], full.headers[name], name);
    }
  });
  test('unknown paths are 404 with the app page', async () => {
    for (const target of ['/nope', '/nope/', '/nope.html', '/privacy-policy', '/%E2%82%B9', '/nope?x=1']) {
      assertAppNotFound(await get(target), target);
    }
    const head = await send(server, '/nope', 'HEAD');
    assert.equal(head.status, 404);
    assert.equal(head.body.length, 0);
  });
  test('other methods: 405 on a file that exists, 404 page otherwise', async () => {
    for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH']) {
      const res = await send(server, '/about', method);
      assert.equal(res.status, 405, method);
      assert.equal(res.headers['cache-control'], undefined);
      assert.equal((await send(server, '/nope', method)).status, 404, method);
    }
  });
});

describe('error_page 500 502 503 504 /50x.html', () => {
  test('/50x.html is reachable, as the nginx image ships one', async () => {
    const res = await get('/50x.html');
    assert.equal(res.status, 200);
    assert.equal(res.headers['content-type'], 'text/html');
    assert.match(res.text, /An error occurred/);
  });
  test('a failing content route gets that page with 500 and no detail', async () => {
    const content = express.Router();
    content.get('/blog', () => {
      throw new Error('mongo://secret');
    });
    const app = await listen(createApp({ distDir, noindex: false, content }));
    const res = await send(app, '/blog');
    app.close();
    assert.equal(res.status, 500);
    assert.match(res.text, /An error occurred/);
    assert.doesNotMatch(res.text, /secret/);
    assertSecurity(res);
  });
  test('a client error from a content route keeps its status', async () => {
    const content = express.Router();
    content.put('/content-api/x', (_req, _res, next) => next(Object.assign(new Error('too large'), { status: 413 })));
    const app = await listen(createApp({ distDir, noindex: false, content }));
    const res = await send(app, '/content-api/x', 'PUT');
    app.close();
    assert.equal(res.status, 413);
    assertSecurity(res);
  });
});

describe('paths cannot leave dist', () => {
  for (const target of [
    '/%2e%2e/%2e%2e/etc/passwd', '/..%2f..%2fpackage.json', '/assets/..%2f..%2f..%2fpackage.json',
    '/../dist-server/index.cjs', '/..', '/%00', '/about%00.png', '/%zz', '/%2',
  ]) {
    test(`400 ${target}`, async () => {
      const res = await get(target);
      assert.equal(res.status, 400);
      assert.doesNotMatch(res.text, /SERVER-SECRET/);
    });
  }
  test('server files are not downloadable', async () => {
    for (const target of [
      '/server.cjs', '/index.cjs', '/dist-server/index.cjs', '/server/index.ts', '/package.json',
      '/nginx.conf', '/.env', '/%5c..%5cpackage.json', '/..%5cdist-server%5cindex.cjs',
    ]) {
      assertAppNotFound(await get(target), target);
    }
  });
  test('the server bundle is built outside dist', () => {
    const pkg = JSON.parse(readFileSync(path.join(repo, 'package.json'), 'utf8'));
    assert.match(pkg.scripts['build:server'], /--outfile=dist-server\//);
  });
});

describe('noindex', () => {
  test('off by default in production', async () => {
    for (const target of ['/about', '/nope']) assert.equal((await get(target)).headers['x-robots-tag'], undefined);
  });
  test('on every response when set', async () => {
    for (const target of ['/about', '/nope', '/pricing', '/download', '/robots.txt', '/assets/index-abc.js', '/%zz']) {
      const res = await send(staging, target);
      assert.equal(res.headers['x-robots-tag'], 'noindex', target);
      assertSecurity(res, target);
    }
  });
});

describe('content router', () => {
  test('is mounted before the static catch-all and falls through', async () => {
    const content = express.Router();
    content.get('/blog', (_req, res) => void res.send('blog list'));
    content.get('/content-media/x.jpg', (_req, res) => void res.send('media'));
    content.put('/content-api/x', (_req, res) => void res.status(201).end());
    const app = await listen(createApp({ distDir, noindex: false, content }));
    const blog = await send(app, '/blog');
    const media = await send(app, '/content-media/x.jpg');
    const put = await send(app, '/content-api/x', 'PUT');
    const about = await send(app, '/about');
    const missing = await send(app, '/nope');
    app.close();
    assert.equal(blog.text, 'blog list');
    assertSecurity(blog);
    assert.equal(media.text, 'media');
    assert.equal(put.status, 201);
    assert.equal(about.text, FILES['about/index.html']);
    assertAppNotFound(missing, 'fall through');
  });
  test('without it, /blog is today\'s 404', async () => assertAppNotFound(await get('/blog'), '/blog'));
});
