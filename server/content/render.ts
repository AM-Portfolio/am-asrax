/**
 * Turns the built app shell (dist/index.html) into a blog or news page: the right title, description,
 * canonical and share tags in the head, and the full text in a crawlable block that the app replaces
 * once it has loaded (the same way the site's other prerendered pages work).
 */
import { CATEGORY_LABELS, SECTION_LABELS, listHref, type CategoryId, type ListFilters, type SectionId } from '../../src/content/list-query';
import { DEFAULT_IMAGE, SITE, type Card, articlePath, day, esc, iso, json, mediaUrl } from './head';
import type { PublicArticle } from './store';

export interface PageMeta {
  title: string;
  description: string;
  /** Path and query, e.g. `/blog/rbi-holds-the-rate`. */
  canonicalPath: string;
  image?: string;
  /** Cover pictures are 1600×900; the default picture's size is not stated. */
  imageIsCover?: boolean;
  type: 'website' | 'article';
  noindex?: boolean;
  jsonLd?: object[];
  /** HTML for people without scripts and for crawlers. Must already be escaped. */
  staticHtml: string;
  /** What the app reads instead of asking for it again. */
  data: object;
}

const HEAD_TAGS: RegExp[] = [
  /<title>[\s\S]*?<\/title>\s*/g,
  /<meta\s+name="description"[^>]*>\s*/g,
  /<meta\s+name="robots"[^>]*>\s*/g,
  /<link\s+rel="canonical"[^>]*>\s*/g,
  /<meta\s+property="og:[^"]*"[^>]*>\s*/g,
  /<meta\s+name="twitter:[^"]*"[^>]*>\s*/g,
  /<script\s+type="application\/ld\+json"\s+id="seo-faq-jsonld">[\s\S]*?<\/script>\s*/g,
  /<article\s+id="seo-static"[\s\S]*?<\/article>\s*/g,
];

export function fill(template: string, m: PageMeta): string {
  let html = template;
  for (const tag of HEAD_TAGS) html = html.replace(tag, '');

  const url = `${SITE}${m.canonicalPath}`;
  const image = m.image ?? DEFAULT_IMAGE;
  const head = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    m.noindex ? '<meta name="robots" content="noindex,follow" />' : '',
    `<link rel="canonical" href="${esc(url)}" />`,
    `<link rel="alternate" type="application/rss+xml" title="ASRAX Blog and News" href="${SITE}/rss.xml" />`,
    `<meta property="og:site_name" content="ASRAX" />`,
    `<meta property="og:type" content="${m.type}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    m.imageIsCover ? '<meta property="og:image:width" content="1600" />\n<meta property="og:image:height" content="900" />' : '',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...(m.jsonLd ?? []).map((ld) => `<script type="application/ld+json">${json(ld)}</script>`),
  ]
    .filter(Boolean)
    .join('\n  ');
  html = html.includes('</head>') ? html.replace('</head>', () => `  ${head}\n</head>`) : head + html;

  const body = `<article id="seo-static" style="max-width:48rem;margin:0 auto;padding:2rem 1.25rem;font-family:system-ui,sans-serif;color:#101426;background:#fff;">\n${m.staticHtml}\n</article>\n<script type="application/json" id="content-data">${json(m.data)}</script>\n`;
  return html.includes('<div id="root">') ? html.replace('<div id="root">', () => `${body}<div id="root">`) : html.replace('</body>', () => `${body}</body>`);
}

// ---------------------------------------------------------------- static blocks

const NAV = `<nav aria-label="Site"><a href="/">Home</a> · <a href="/about">About</a> · <a href="/features">Features</a> · <a href="/blog">Blog</a> · <a href="/news">News</a> · <a href="/careers">Careers</a></nav>`;
const NOT_ADVICE = 'This article is general information and is not investment advice.';

function cardHtml(a: Card): string {
  return `<li><h3><a href="${esc(articlePath(a))}">${esc(a.title)}</a></h3><p>${esc(a.description)}</p><p><small>${esc(CATEGORY_LABELS[a.category])} · ${esc(day(a.publishedAt))} · ${a.readingMinutes} min read</small></p></li>`;
}

export function articleHtml(a: PublicArticle, related: Card[]): string {
  const body = a.body
    .map((b) => (b.type === 'ul' ? `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : `<${b.type}>${esc(b.text)}</${b.type}>`))
    .join('\n');
  const cover = a.cover ? `<img src="/content-media/${esc(a.cover)}" alt="${esc(a.alt)}" width="1600" height="900" style="max-width:100%;height:auto" />` : '';
  return [
    NAV,
    `<p><a href="/${a.section}">${esc(SECTION_LABELS[a.section])}</a> · ${esc(CATEGORY_LABELS[a.category])}</p>`,
    `<h1>${esc(a.title)}</h1>`,
    `<p>${esc(a.description)}</p>`,
    `<p><small>By ${esc(a.author)} · <time datetime="${iso(a.publishedAt)}">${esc(day(a.publishedAt))}</time> · ${a.readingMinutes} min read</small></p>`,
    cover,
    a.takeaways.length ? `<h2>Key takeaways</h2><ul>${a.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '',
    body,
    a.note ? `<p><em>${esc(a.note)}</em></p>` : '',
    `<h2>Sources</h2><ul>${a.sources.map((s) => `<li><a href="${esc(s.url)}" rel="nofollow noopener noreferrer">${esc(s.title || s.publisher)}</a> (${esc(s.publisher)})</li>`).join('')}</ul>`,
    `<p><small>${NOT_ADVICE}</small></p>`,
    related.length ? `<h2>More in ${esc(CATEGORY_LABELS[a.category])}</h2><ul>${related.map(cardHtml).join('')}</ul>` : '',
  ].join('\n');
}

export function listHtml(section: SectionId, f: ListFilters, items: Card[], total: number, perPage: number): string {
  const pages = Math.max(1, Math.ceil(total / perPage));
  const chips = (Object.keys(CATEGORY_LABELS) as CategoryId[])
    .map((c) => `<a href="${esc(listHref(section, { category: c }))}">${esc(CATEGORY_LABELS[c])}</a>`)
    .join(' · ');
  const pager = [
    f.page > 1 ? `<a href="${esc(listHref(section, { ...f, page: f.page - 1 }))}" rel="prev">Newer</a>` : '',
    f.page < pages ? `<a href="${esc(listHref(section, { ...f, page: f.page + 1 }))}" rel="next">Older</a>` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  return [
    NAV,
    `<h1>${esc(SECTION_LABELS[section])}</h1>`,
    `<p>${section === 'blog' ? 'Guides and explainers on markets, money, tax and the economy.' : 'Short, sourced reports on what moved in markets and the economy.'}</p>`,
    `<p>${chips}</p>`,
    items.length ? `<ul>${items.map(cardHtml).join('')}</ul>` : '<p>No articles match yet.</p>',
    pager ? `<p>${pager}</p>` : '',
    `<p><small>${NOT_ADVICE}</small></p>`,
  ].join('\n');
}

export const goneHtml = (section: SectionId) =>
  [NAV, '<h1>This article has been removed</h1>', `<p><a href="/${section}">Back to ${esc(SECTION_LABELS[section])}</a></p>`].join('\n');

export const unavailableHtml = [NAV, '<h1>Temporarily unavailable</h1>', '<p>Please try again in a few minutes.</p>'].join('\n');

// ------------------------------------------------------------------- JSON-LD

export function articleJsonLd(a: PublicArticle): object[] {
  const url = `${SITE}${articlePath(a)}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': a.section === 'news' ? 'NewsArticle' : 'BlogPosting',
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      url,
      headline: a.title,
      description: a.description,
      image: [a.cover ? mediaUrl(a.cover) : DEFAULT_IMAGE],
      datePublished: iso(a.publishedAt),
      dateModified: iso(a.updatedAt),
      articleSection: CATEGORY_LABELS[a.category],
      author: { '@type': 'Organization', name: a.author },
      publisher: { '@type': 'Organization', name: 'ASRAX', logo: { '@type': 'ImageObject', url: `${SITE}/logo.png` } },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: SECTION_LABELS[a.section], item: `${SITE}/${a.section}` },
        { '@type': 'ListItem', position: 3, name: a.title, item: url },
      ],
    },
  ];
}
