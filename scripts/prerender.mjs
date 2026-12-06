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

// Single source of truth: src/landing/content/intentPages.ts (transpiled in-memory, no duplicated copy).
async function loadContent(file) {
  const { transformSync } = await import('esbuild');
  const src = fs.readFileSync(path.resolve(__dirname, '../src/landing/content', file), 'utf8');
  const { code } = transformSync(src, { loader: 'ts', format: 'esm' });
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}

const { P0_INTENTS, YMYL_DISCLAIMER } = await loadContent('intentPages.ts');
const { HOME_FAQS } = await loadContent('faq.ts');
const { GUIDE } = await loadContent('guide.ts');
const { SHOWCASE_FEATURES, SHOWCASE_NOTE, FEATURES_FAQS, FEATURE_GROUPS, sectionFaqs, leftoverFaqs, featurePath, featureSummary, featureMetaDescription, featureTitle, hasOwnPage } =
  await loadContent('featureShowcase.ts');

const FEATURE_POOL = [...FEATURES_FAQS, ...P0_INTENTS.flatMap((i) => i.faqs)];

// /features index: every feature as a real link with its summary.
const FEATURE_INDEX_HTML = FEATURE_GROUPS.map((g) => `
    <section>
      <h2>${escapeHtml(g.label)}</h2>
      <ul>
${SHOWCASE_FEATURES.filter((f) => f.group === g.id).map((f) => `        <li><a href="${featurePath(f.id)}">${escapeHtml(f.name)}</a>: ${escapeHtml(featureSummary(f))}</li>`).join('')}
      </ul>
    </section>`).join('');

// /features/<id>: one crawlable page per feature.
const FEATURE_ROUTES = SHOWCASE_FEATURES.filter((f) => hasOwnPage(f.id)).map((f) => ({
  path: featurePath(f.id),
  file: `${featurePath(f.id).slice(1)}/index.html`,
  title: featureTitle(f),
  description: featureMetaDescription(f),
  image: `${SITE}${f.image}`,
  h1: f.heading,
  paragraphs: [f.description, SHOWCASE_NOTE],
  extraHtml: `
    <ul>${f.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>${f.learnMore ? `
    <p><a href="${f.learnMore.href}">${escapeHtml(f.learnMore.label)}</a></p>` : ''}
    <p><a href="/features">All features</a></p>`,
  faqs: sectionFaqs(f.id, FEATURE_POOL),
}));

const INTENT_ROUTES = P0_INTENTS.map((intent) => ({
  path: intent.path,
  image: `${SITE}${intent.screenshot}`,
  file: `${intent.slug}/index.html`,
  title: intent.title,
  description: intent.description,
  h1: intent.h1,
  paragraphs: [intent.lead, YMYL_DISCLAIMER, 'Open the product at https://am.asrax.in.'],
  faqs: intent.faqs,
}));

const GUIDE_ROUTE = {
  path: GUIDE.path,
  file: `${GUIDE.slug}/index.html`,
  title: GUIDE.title,
  description: GUIDE.description,
  h1: GUIDE.h1,
  paragraphs: [
    GUIDE.lead,
    ...GUIDE.criteria.map((c, i) => `${i + 1}. ${c.title}. ${c.why} How AM Investment approaches it: ${c.how}`),
    YMYL_DISCLAIMER,
  ],
  faqs: GUIDE.faqs,
};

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
      'AM Investment is also available on Google Play for Android and on the App Store for iPhone.',
      'A Free plan is available. Compare plans at https://asrax.in/subscription.',
    ],
    faqs: HOME_FAQS,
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
    h1: 'What you can do in AM Investment',
    paragraphs: [
      'Portfolio, market, trades and journal in one financial intelligence workspace. Pick a feature to see it as it looks in the app.',
      'Open the product at https://am.asrax.in.',
    ],
    extraHtml: FEATURE_INDEX_HTML,
    faqs: leftoverFaqs(FEATURE_POOL),
    jsonLdFaqs: FEATURE_POOL,
  },
  {
    path: '/careers',
    file: 'careers/index.html',
    title: 'Careers at ASRAX — Build Fintech and Financial Intelligence',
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
    title: 'ASRAX Plans — Compare Free and Pro Subscriptions',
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
      'Open AM Investment at https://am.asrax.in. It is also available on Google Play for Android and on the App Store for iPhone.',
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

function replaceMeta(html, { title, description, canonical, image }) {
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
  if (image) {
    out = out.replace(
      /<meta property="og:image" content="[^"]*"\s*\/>/,
      `<meta property="og:image" content="${escapeHtml(image)}" />`,
    );
    out = out.replace(
      /<meta name="twitter:image" content="[^"]*"\s*\/>/,
      `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    );
    // Default dimensions describe the homepage poster, not a page-specific screenshot
    out = out.replace(/\s*<meta property="og:image:width" content="\d+"\s*\/>/, '');
    out = out.replace(/\s*<meta property="og:image:height" content="\d+"\s*\/>/, '');
  }
  return out;
}

const INTENT_LINKS = P0_INTENTS.map(
  (intent) => `        <li><a href="${intent.path}">${escapeHtml(intent.h1)}</a></li>`,
).join('\n');

function faqBlock(faqs) {
  if (!faqs?.length) return '';
  const items = faqs
    .map((f) => `    <h3>${escapeHtml(f.question)}</h3>\n    <p>${escapeHtml(f.answer)}</p>`)
    .join('\n');
  return `\n    <section aria-label="Frequently asked questions">\n    <h2>Frequently asked questions</h2>\n${items}\n    </section>`;
}

function faqJsonLd(faqs) {
  if (!faqs?.length) return '';
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  return `  <script type="application/ld+json" id="seo-faq-jsonld">${json}</script>
`;
}

function seoBlock({ h1, paragraphs, path, faqs, extraHtml = '' }) {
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
        <li><a href="/portfolio-tracker-app-guide">How to choose a portfolio tracker app</a></li>
${INTENT_LINKS}
        <li><a href="https://play.google.com/store/apps/details?id=com.asrax.aminvestment" rel="noopener">AM Investment on Google Play (Android)</a></li>
        <li><a href="https://apps.apple.com/in/app/am-portfolio/id6814531859" rel="noopener">AM Investment on the App Store (iPhone)</a></li>
        <li><a href="/privacy-policy.html">Privacy Policy</a></li>
        <li><a href="/terms-of-service.html">Terms of Service</a></li>
      </ul>
    </nav>`;
  return `
  <article id="seo-static" data-path="${escapeHtml(path)}" style="max-width:48rem;margin:0 auto;padding:2rem 1.25rem;color:#e2e8f0;font-family:system-ui,sans-serif;background:#06101c;">
    <h1>${escapeHtml(h1)}</h1>
${paras}${extraHtml}${faqBlock(faqs)}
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

  for (const route of [...ROUTES, GUIDE_ROUTE, ...INTENT_ROUTES, ...FEATURE_ROUTES]) {
    const canonical = route.path === '/' ? `${SITE}/` : `${SITE}${route.path}`;
    let html = replaceMeta(template, {
      title: route.title,
      description: route.description,
      canonical,
      image: route.image,
    });
    if (!html.includes('id="seo-static"')) {
      html = html.replace(
        '<div id="root"></div>',
        `${seoBlock(route)}\n  <div id="root"></div>`,
      );
    }
    if (route.faqs?.length) {
      html = html.replace('</head>', `${faqJsonLd(route.jsonLdFaqs ?? route.faqs)}</head>`);
    }
    const outPath = path.join(distDir, route.file);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
    console.log(`prerender: wrote ${route.file}`);
  }
}

main();
