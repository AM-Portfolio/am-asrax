/** RSS and sitemaps. Everything shown is escaped as XML; addresses always use the canonical host. */
import { SITE, articlePath, iso, xml } from './head';
import type { ContentStore, PublicArticle, Section } from './store';

const PAGE = 50;
/** Stops a sitemap at 2,000 addresses until it is split into several files. */
const MAX_PAGES = 40;
const NEWS_WINDOW_HOURS = 48;

export async function rss(store: ContentStore): Promise<string> {
  const items = await store.latest(null, 20);
  const newest = items.reduce((t, a) => Math.max(t, a.updatedAt), 0);
  const rows = items
    .map((a) => {
      const link = `${SITE}${articlePath(a)}`;
      return `    <item>
      <title>${xml(a.title)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${new Date(a.publishedAt * 1000).toUTCString()}</pubDate>
      <category>${xml(a.section)}</category>
      <description>${xml(a.description)}</description>
    </item>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>ASRAX Blog and News</title>
    <link>${SITE}/blog</link>
    <description>Guides and sourced reports on markets, money, tax and the economy.</description>
    <language>en-IN</language>${newest ? `\n    <lastBuildDate>${new Date(newest * 1000).toUTCString()}</lastBuildDate>` : ''}
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
${rows}
  </channel>
</rss>
`;
}

async function sitemapXml(store: ContentStore, section?: Section): Promise<string> {
  const roots = section ? [{ loc: `${SITE}/${section}` }] : [{ loc: `${SITE}/blog` }, { loc: `${SITE}/news` }];
  const urls: { loc: string; lastmod?: string }[] = [...roots];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { items, total } = await store.list({ section, page, perPage: PAGE });
    for (const a of items) urls.push({ loc: `${SITE}${articlePath(a)}`, lastmod: iso(a.updatedAt) });
    if (page * PAGE >= total) break;
  }
  const rows = urls.map((u) => `  <url><loc>${xml(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</urlset>
`;
}

export async function articleSitemap(store: ContentStore): Promise<string> {
  return sitemapXml(store);
}

export async function blogSitemap(store: ContentStore): Promise<string> {
  return sitemapXml(store, 'blog');
}

/** Only the last 48 hours of news: that is all a news sitemap may hold. */
export async function newsSitemap(store: ContentStore, nowMs: number): Promise<string> {
  const since = nowMs / 1000 - NEWS_WINDOW_HOURS * 3600;
  const { items } = await store.list({ section: 'news', page: 1, perPage: PAGE });
  const fresh: PublicArticle[] = items.filter((a) => a.publishedAt >= since);
  const rows = fresh
    .map(
      (a) => `  <url>
    <loc>${xml(`${SITE}${articlePath(a)}`)}</loc>
    <news:news>
      <news:publication><news:name>ASRAX</news:name><news:language>en</news:language></news:publication>
      <news:publication_date>${iso(a.publishedAt)}</news:publication_date>
      <news:title>${xml(a.title)}</news:title>
    </news:news>
  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${rows}
</urlset>
`;
}
