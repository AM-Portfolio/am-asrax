/** How the process listens and logs, and the build settings CI and Docker depend on. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { configureServer } from '../serve';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file: string) => readFileSync(path.join(repo, file), 'utf8');

const lines: string[] = [];
const server = http.createServer((req, res) => {
  res.statusCode = req.url === '/nope' ? 404 : 200;
  res.end('ok');
});

before(async () => {
  configureServer(server, (line) => lines.push(line));
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
});
after(() => void server.close());

async function logged(target: string, headers: Record<string, string> = {}) {
  lines.length = 0;
  const { port } = server.address() as AddressInfo;
  await new Promise<void>((resolve, reject) => {
    http
      .get({ host: '127.0.0.1', port, path: target, headers, agent: false }, (res) => res.resume().on('end', resolve))
      .on('error', reject);
  });
  await new Promise((resolve) => setImmediate(resolve)); // the server's 'finish'
  return [...lines];
}

test('idle connections outlive the proxy in front', () => {
  assert.equal(server.keepAliveTimeout, 95_000);
  assert.equal(server.headersTimeout, 96_000);
});

describe('access log', () => {
  test('has the visitor address, user agent and referrer', async () => {
    const [line, ...rest] = await logged('/about?x=1', {
      'cf-connecting-ip': '2001:db8::7',
      'user-agent': 'Mozilla/5.0 (X11) "quoted"',
      referer: 'https://www.google.com/',
    });
    assert.deepEqual(rest, []);
    assert.equal(line, 'GET /about?x=1 200 ip=2001:db8::7 ua="Mozilla/5.0 (X11) \\"quoted\\"" ref="https://www.google.com/"');
  });
  test('dashes and empty strings when the headers are absent', async () => {
    assert.deepEqual(await logged('/nope'), ['GET /nope 404 ip=- ua="" ref=""']);
  });
  test('an address header that is not an address cannot forge log fields', async () => {
    const [line] = await logged('/', { 'cf-connecting-ip': '1.2.3.4 ua="x"' });
    assert.match(line, /^GET \/ 200 ip=- ua=""/);
  });
  test('kube health probes are not logged', async () => {
    assert.deepEqual(await logged('/', { 'user-agent': 'kube-probe/1.31' }), []);
  });
  test('a visitor through Cloudflare cannot hide by calling itself a probe', async () => {
    const out = await logged('/', { 'user-agent': 'kube-probe/1.31', 'cf-connecting-ip': '1.2.3.4' });
    assert.equal(out.length, 1);
  });
});

describe('build settings', () => {
  const pkg = JSON.parse(read('package.json'));

  test('npm test runs the server tests (central CI runs `npm test --if-present`)', () => {
    assert.equal(pkg.scripts.test, 'npm run test:server');
  });
  test('the image builds and runs on the Node version the bundle targets', () => {
    const images = [...read('Dockerfile').matchAll(/^FROM (\S+)/gm)].map((m) => m[1]);
    assert.deepEqual(images, ['node:24-alpine', 'node:24-alpine']);
    assert.match(pkg.scripts['build:server'], /--target=node24 /);
  });
  test('the workflow runs when the security headers file changes', () => {
    const paths = read('.github/workflows/asrax-publish.yml').match(/- "nginx-security-headers\.conf"/g);
    assert.equal(paths?.length, 2); // push and pull_request
  });
});
