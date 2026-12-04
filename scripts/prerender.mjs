/**
 * Post-build prerender: emit static HTML shells for public marketing routes.
 * Injects unique title/description/canonical + crawlable H1/body outside #root
 * so Google/LLMs see content without JS. React hides #seo-static on hydrate.
 * Docker-safe (no Puppeteer/Chromium).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const SITE = 'https://asrax.in';
const OG_IMAGE = `${SITE}/videos/asrax-handshake-poster.jpg`;

const ROUTES = [
  {
    path: '/',
    file: 'index.html',
    title: 'ASRAX — Financial intelligence. Just ask.',
    description:
      'ASRAX is a financial intelligence workspace — portfolio, market, trade journal, and AI chat in one calm place. Finance, understood. Just ask.',
    h1: 'Connect with intelligence.',
    paragraphs: [
      'ASRAX brings you and AI together around your money — clear, calm, and always on your side.',
      'Portfolio tracking, market insights, trade journaling, and AI chat in one financial intelligence workspace.',
      'Open AM Investment at https://am.asrax.in after you create an account.',
    ],
  },
  {
    path: '/about',
    file: 'about/index.html',
    title: 'About ASRAX — Financial intelligence',
    description:
      'Learn about ASRAX: a calm financial intelligence workspace that helps you see everything, understand what you own, and ask in plain language.',
    h1: 'About ASRAX Technologies',
    paragraphs: [
      'Building the next generation of Fintech applications. We empower businesses with secure, scalable, and innovative financial technology solutions.',
      'Our mission is to democratize access to advanced financial tools with secure, scalable technology.',
      'ASRAX builds AM Investment, a workspace for portfolio tracking, market insights, and trade journaling.',
    ],
  },
  {
    path: '/features',
    file: 'features/index.html',
    title: 'ASRAX Features — Portfolio, market, journal, AI',
    description:
      'Explore ASRAX features: portfolio tracking, market insights, paper trading, dashboard overview, and AI-assisted financial clarity.',
    h1: 'See everything as you scroll',
    paragraphs: [
      'Portfolio, market, paper trading, and AI chat — one financial intelligence workspace.',
      'Track indices and research frames, understand holdings and allocation, practice with paper trading, and see today’s movers on one dashboard.',
      'Open the product at https://am.asrax.in.',
    ],
  },
  {
    path: '/careers',
    file: 'careers/index.html',
    title: 'Careers at ASRAX',
    description:
      'Join ASRAX — growth, ownership, and building financial intelligence tools. See open roles or send your resume to admin@asrax.in.',
    h1: 'Build the Future of Finance',
    paragraphs: [
      'We are looking for passionate builders, thinkers, and innovators to join our mission in Fintech.',
      'Work with modern stacks, flexible remote-first culture, and clear career progression.',
      'Send your resume to admin@asrax.in when roles open.',
    ],
  },
  {
    path: '/subscription',
    file: 'subscription/index.html',
    title: 'ASRAX Subscription plans',
    description:
      'Compare ASRAX Free and Pro plans for portfolio tracking, market data, trade journal, and AI document tools.',
    h1: 'ASRAX subscription plans',
    paragraphs: [
      'Start free with portfolio tracking, end-of-day market data, and a standard trade journal.',
      'Pro unlocks advanced tools for active investors and traders.',
      'See plan details on this page, then continue in the app at https://am.asrax.in.',
    ],
  },
  {
    path: '/am-investment',
    file: 'am-investment/index.html',
    title: 'AM Investment by ASRAX — Portfolio & market workspace',
    description:
      "AM Investment is ASRAX's financial intelligence platform for portfolio tracking, market insights, and trade journaling — open the app at am.asrax.in.",
    h1: 'AM Investment',
    paragraphs: [
      'AM Investment is a financial intelligence platform by ASRAX for tracking investment portfolios, exploring market information, and reviewing trade activity.',
      'It brings portfolio tracking, market insights, and trade journaling together in a single workspace for individual investors.',
      'Open AM Investment at https://am.asrax.in.',
    ],
  },
];

function escapeHtml(s) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function replaceMeta(html, { title, description, canonical }) {
  let out = html;
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  out = out.replace(
    /<meta name="description"\s*content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  out = out.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
  );
  out = out.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );
  out = out.replace(
    /<meta property="og:description"\s*content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );
  out = out.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
  );
  out = out.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  );
  out = out.replace(
    /<meta name="twitter:description"\s*content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );
  return out;
}

function seoBlock({ h1, paragraphs, path }) {
  const paras = paragraphs.map((p) => `    <p>${escapeHtml(p)}</p>`).join('\n');
  const links = `
    <nav aria-label="ASRAX site">
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/about">About</a></li>
        <li><a href="/features">Features</a></li>
        <li><a href="/careers">Careers</a></li>
        <li><a href="/subscription">Subscription</a></li>
        <li><a href="/am-investment">AM Investment</a></li>
        <li><a href="/privacy-policy.html">Privacy Policy</a></li>
        <li><a href="/terms-of-service.html">Terms of Service</a></li>
      </ul>
    </nav>`;
  return `
  <article id="seo-static" data-path="${escapeHtml(path)}" style="max-width:48rem;margin:0 auto;padding:2rem 1.25rem;color:#e2e8f0;font-family:system-ui,sans-serif;background:#06101c;">
    <h1>${escapeHtml(h1)}</h1>
${paras}
${links}
  </article>`;
}

function main() {
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    console.error('prerender: dist/index.html missing — run vite build first');
    process.exit(1);
  }
  const template = fs.readFileSync(templatePath, 'utf8');

  for (const route of ROUTES) {
    const canonical = route.path === '/' ? `${SITE}/` : `${SITE}${route.path}`;
    let html = replaceMeta(template, {
      title: route.title,
      description: route.description,
      canonical,
    });
    if (!html.includes('id="seo-static"')) {
      html = html.replace(
        '<div id="root"></div>',
        `${seoBlock(route)}\n  <div id="root"></div>`,
      );
    }
    const outPath = path.join(distDir, route.file);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
    console.log(`prerender: wrote ${route.file}`);
  }
}

main();
