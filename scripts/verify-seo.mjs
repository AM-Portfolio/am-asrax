/**
 * Local post-build checks for SEO 10/10 definition (code side).
 * Ops remaining: Cloudflare robots injection off, deploy, GSC sitemap, live PSI.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
let failed = 0;

function ok(msg) {
  console.log(`OK  ${msg}`);
}
function bad(msg) {
  console.error(`FAIL ${msg}`);
  failed += 1;
}

function mustExist(rel) {
  const p = path.join(dist, rel);
  if (fs.existsSync(p)) ok(rel);
  else bad(`missing ${rel}`);
  return p;
}

function mustContain(rel, needles) {
  const p = mustExist(rel);
  if (!fs.existsSync(p)) return;
  const html = fs.readFileSync(p, 'utf8');
  for (const n of needles) {
    if (html.includes(n)) ok(`${rel} contains ${JSON.stringify(n)}`);
    else bad(`${rel} missing ${JSON.stringify(n)}`);
  }
}

mustExist('robots.txt');
mustExist('sitemap.xml');
mustExist('llms.txt');
mustExist('llms-full.txt');
mustContain('portfolio-tracker-app-guide/index.html', ['canonical" href="https://asrax.in/portfolio-tracker-app-guide"', 'id="seo-static"', '"@type":"FAQPage"']);
if (fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').includes('/portfolio-tracker-app-guide')) ok('sitemap includes guide'); else bad('sitemap missing guide');
mustExist('fonts/plus-jakarta-sans-latin-400-normal.woff2');

const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
if (/^Content-Signal:/m.test(robots)) bad('robots.txt has Content-Signal directive');
else ok('robots.txt has no Content-Signal directive');
if (robots.includes('Sitemap: https://asrax.in/sitemap.xml')) ok('robots Sitemap line');
else bad('robots Sitemap line');
if (/Disallow:\s*\//.test(robots) && !robots.includes('User-agent: *\nAllow: /')) {
  // Allow-all policy: no Disallow blocks expected
}
if (/^User-agent: GPTBot/m.test(robots)) bad('robots still blocks GPTBot (want Allow-all)');
else ok('robots allows AI crawlers (no GPTBot block)');

const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
if (/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(sitemap)) ok('sitemap has lastmod dates');
else bad('sitemap missing lastmod dates');
if (sitemap.includes('am.asrax.in')) bad('sitemap must not list private app host');
else ok('sitemap excludes am.asrax.in');

const p0Paths = [
  'paper-trading',
  'portfolio-tracker',
  'trade-journal',
  'stock-market',
  'stock-analysis',
  'watchlist',
  'ai-investing-assistant',
  'mutual-funds',
  'ipo',
];
for (const slug of p0Paths) {
  mustContain(`${slug}/index.html`, [
    `canonical" href="https://asrax.in/${slug}"`,
    'id="seo-static"',
    'id="seo-faq-jsonld"',
    '"@type":"FAQPage"',
    `href="/${slug}"`,
  ]);
  if (sitemap.includes(`https://asrax.in/${slug}`)) ok(`sitemap includes /${slug}`);
  else bad(`sitemap missing /${slug}`);
}

mustContain('about/index.html', [
  '<h1>About ASRAX Technologies</h1>',
  'canonical" href="https://asrax.in/about"',
  'id="seo-static"',
]);
mustContain('features/index.html', ['<h1>Take a spin through the tools</h1>', 'What you can do in AM Investment', 'href="/portfolio-heatmap"', 'id="seo-static"']);
for (const slug of ['portfolio-dashboard', 'portfolio-overview', 'portfolio-heatmap', 'smart-baskets', 'trade-tracker', 'market-dashboard', 'market-heatmap']) {
  mustContain(`${slug}/index.html`, [`canonical" href="https://asrax.in/${slug}"`, 'id="seo-static"', '<h1>']);
  if (sitemap.includes(`https://asrax.in/${slug}<`)) ok(`sitemap includes /${slug}`); else bad(`sitemap missing /${slug}`);
}
mustContain('am-investment/index.html', ['<h1>AM Investment</h1>', 'id="seo-static"']);
mustContain('index.html', [
  'id="seo-faq-jsonld"',
  '"@type":"FAQPage"',
  'sameAs',
  'asrax-technologies-private-limited',
  'play.google.com/store/apps/details?id=com.asrax.aminvestment',
  'apps.apple.com/in/app/am-portfolio/id6814531859',
  'og:image:width',
  '1920',
]);

const llms = fs.readFileSync(path.join(dist, 'llms.txt'), 'utf8');
if (llms.startsWith('# ASRAX') && llms.includes('[Features]')) ok('llms.txt structure');
else bad('llms.txt structure');
if (llms.includes('play.google.com/store/apps/details?id=com.asrax.aminvestment') && llms.includes('apps.apple.com/in/app/am-portfolio/id6814531859')) ok('llms.txt store links');
else bad('llms.txt store links');
for (const slug of p0Paths) {
  if (llms.includes(`https://asrax.in/${slug}`)) ok(`llms.txt includes /${slug}`);
  else bad(`llms.txt missing /${slug}`);
}

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nAll local SEO verify checks passed.');
console.log('Ops still required after deploy:');
console.log('  1) Cloudflare: disable AI Crawl Control Content-Signal injection for asrax.in');
console.log('  2) Re-run PageSpeed mobile — expect SEO 100, Perf >= 90');
console.log('  3) GSC: submit https://asrax.in/sitemap.xml');
console.log('  4) Optional: Claude Code /seo audit https://asrax.in');
