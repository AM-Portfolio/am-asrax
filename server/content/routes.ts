/**
 * The public pages: /blog, /news, one page per article, and the feeds.
 * Anything else is left to the rest of the site. A store that is down gives 503 on these routes only.
 */
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { CATEGORY_LABELS, PER_PAGE, SECTION_LABELS, isFiltered, listHref, parseListQuery, type SectionId } from '../../src/content/list-query';
import { normalizePath } from '../site';
import { articleSitemap, blogSitemap, newsSitemap, rss } from './feeds';
import { SITE, DEFAULT_IMAGE, articlePath, describe, mediaUrl, toCard } from './head';
import { articleHtml, articleJsonLd, fill, goneHtml, listHtml, unavailableHtml } from './render';
import type { ContentStore } from './store';

const LIST = /^\/(blog|news)\/?$/;
const ARTICLE = /^\/(blog|news)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;
const FEEDS: Record<string, { type: string }> = {
  '/rss.xml': { type: 'application/rss+xml; charset=utf-8' },
  '/sitemap-articles.xml': { type: 'application/xml; charset=utf-8' },
  '/blog-sitemap.xml': { type: 'application/xml; charset=utf-8' },
  '/news-sitemap.xml': { type: 'application/xml; charset=utf-8' },
};

const PAGE_CACHE = 'public, max-age=60';
const FEED_CACHE = 'public, max-age=300';

const LEDE: Record<SectionId, string> = {
  blog: 'Guides and explainers on markets, money, tax and the economy.',
  news: 'Short, sourced reports on what moved in markets and the economy.',
};

export interface PagesOptions {
  store: ContentStore;
  /** The built site; its index.html is the shell every page is made from. */
  distDir: string;
  now?: () => number;
}

export function createPagesHandler({ store, distDir, now = Date.now }: PagesOptions): RequestHandler {
  let cached: { mtime: number; html: string } | null = null;
  async function shell(): Promise<string> {
    const file = path.join(distDir, 'index.html');
    const { mtimeMs } = await stat(file);
    if (!cached || cached.mtime !== mtimeMs) cached = { mtime: mtimeMs, html: await readFile(file, 'utf8') };
    return cached.html;
  }

  function send(res: Response, status: number, html: string, cache: string) {
    res.status(status);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', cache);
    res.end(html); // Node leaves the body out for HEAD
  }

  async function list(req: Request, res: Response, next: NextFunction, section: SectionId, search: string) {
    const filters = parseListQuery(search);
    const { items, total } = await store.list({
      section,
      category: filters.category,
      q: filters.q,
      from: filters.from,
      to: filters.to,
      page: filters.page,
      perPage: PER_PAGE,
    });
    if (filters.page > 1 && !items.length) return next(); // past the last page
    const cards = items.map(toCard);
    const filtered = isFiltered(filters);
    const label = SECTION_LABELS[section];
    const title = filters.category ? `${CATEGORY_LABELS[filters.category]} ${label.toLowerCase()} | ASRAX` : `${label} | ASRAX`;
    // A filtered view points at the plain list; a later page is its own page.
    const canonicalPath = filtered ? `/${section}` : listHref(section, { page: filters.page });
    const html = fill(await shell(), {
      title,
      description: LEDE[section],
      canonicalPath,
      type: 'website',
      noindex: filtered,
      staticHtml: listHtml(section, filters, cards, total, PER_PAGE),
      data: { kind: 'list', path: `/${section}${search ? `?${search}` : ''}`, section, items: cards, total, page: filters.page, perPage: PER_PAGE },
    });
    send(res, 200, html, PAGE_CACHE);
  }

  async function articlePage(res: Response, next: NextFunction, section: SectionId, slug: string, search: string) {
    const found = await store.get(section, slug);
    if (found === null) return next();
    if (found === 'removed') {
      const html = fill(await shell(), {
        title: 'Article removed | ASRAX',
        description: 'This article has been removed.',
        canonicalPath: `/${section}`,
        type: 'website',
        noindex: true,
        staticHtml: goneHtml(section),
        data: { kind: 'gone', path: `/${section}/${slug}${search ? `?${search}` : ''}`, section },
      });
      return send(res, 410, html, PAGE_CACHE);
    }
    const sameCategory = await store.list({ section, category: found.category, page: 1, perPage: 4 });
    const related = sameCategory.items.filter((a) => a.id !== found.id).slice(0, 3).map(toCard);
    const { sources: _sources, ...publicArticle } = found;
    const html = fill(await shell(), {
      title: `${found.title} | ASRAX`,
      description: found.description,
      canonicalPath: articlePath(found),
      image: found.cover ? mediaUrl(found.cover) : DEFAULT_IMAGE,
      imageIsCover: Boolean(found.cover),
      type: 'article',
      jsonLd: articleJsonLd(found),
      staticHtml: articleHtml(found, related),
      data: { kind: 'article', path: `/${section}/${slug}${search ? `?${search}` : ''}`, article: publicArticle, related },
    });
    send(res, 200, html, PAGE_CACHE);
  }

  async function feed(res: Response, pathname: string) {
    const body =
      pathname === '/rss.xml' ? await rss(store)
      : pathname === '/sitemap-articles.xml' ? await articleSitemap(store)
      : pathname === '/blog-sitemap.xml' ? await blogSitemap(store)
      : await newsSitemap(store, now());
    res.status(200);
    res.setHeader('Content-Type', FEEDS[pathname].type);
    res.setHeader('Cache-Control', FEED_CACHE);
    res.end(body);
  }

  async function unavailable(res: Response) {
    let html = unavailableHtml;
    try {
      html = fill(await shell(), { title: 'Temporarily unavailable | ASRAX', description: 'Please try again shortly.', canonicalPath: '/', type: 'website', noindex: true, staticHtml: unavailableHtml, data: { kind: 'unavailable' } });
    } catch {
      /* no shell either: the bare message still goes out */
    }
    res.setHeader('Retry-After', '30');
    send(res, 503, html, 'no-store');
  }

  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const pathname: string | null = res.locals.pathname ?? normalizePath(req.url);
    if (pathname === null) return next();

    const feedRoute = FEEDS[pathname] !== undefined;
    const listMatch = LIST.exec(pathname);
    const articleMatch = ARTICLE.exec(pathname);
    if (!feedRoute && !listMatch && !articleMatch) return next();

    const at = req.url.indexOf('?');
    const search = at === -1 ? '' : req.url.slice(at + 1).split('#')[0];

    // One address per page: the bare host, no trailing slash.
    const host = (req.headers.host ?? '').toLowerCase().split(':')[0];
    const trailing = !feedRoute && pathname.length > 1 && pathname.endsWith('/');
    if (host.startsWith('www.') || trailing) {
      const target = `${host.startsWith('www.') ? SITE : ''}${trailing ? pathname.slice(0, -1) : pathname}${search ? `?${search}` : ''}`;
      res.redirect(301, target || '/');
      return;
    }

    const work = feedRoute
      ? feed(res, pathname)
      : listMatch
        ? list(req, res, next, listMatch[1] as SectionId, search)
        : articlePage(res, next, articleMatch![1] as SectionId, articleMatch![2], search);
    work.catch((error) => {
      if (res.headersSent) return void res.destroy();
      console.error(`content pages: ${describe(error)}`);
      void unavailable(res);
    });
  };
}
