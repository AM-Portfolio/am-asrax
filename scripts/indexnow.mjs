/**
 * Tell IndexNow search engines (Bing, Yandex, Seznam, Naver...) which URLs changed.
 * Run AFTER deploying, from any machine:   node scripts/indexnow.mjs
 * The key file lives at https://asrax.in/<key>.txt (public/<key>.txt) and proves ownership.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const host = 'asrax.in';
const keyFile = fs.readdirSync(path.join(root, 'public')).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('IndexNow key file not found in public/');
const key = keyFile.replace('.txt', '');
const urls = [...fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${keyFile}`, urlList: urls }),
});
console.log(`IndexNow submitted ${urls.length} URLs -> HTTP ${res.status} (200/202 = accepted)`);
