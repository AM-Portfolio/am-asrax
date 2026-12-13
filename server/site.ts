/**
 * The marketing site's rules, ported from nginx.conf (kept in the repo as the reference;
 * server/test/site.test.ts reads it). The origin never compresses: Cloudflare does.
 */
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { ErrorRequestHandler, RequestHandler, Response } from 'express';

/** nginx-security-headers.conf, copied exactly. Sent on every response. */
const SECURITY_HEADERS: [string, string][] = [
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'SAMEORIGIN'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()'],
  // No includeSubDomains: am.asrax.in is a separate app with its own policy
  ['Strict-Transport-Security', 'max-age=31536000'],
  [
    'Content-Security-Policy-Report-Only',
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com; font-src 'self'; media-src 'self'; connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self' https://am.asrax.in",
  ],
];

/** The types of nginx's mime.types for what a Vite build can contain. */
const TYPES: Record<string, string> = {
  html: 'text/html', htm: 'text/html', css: 'text/css', xml: 'text/xml', txt: 'text/plain',
  js: 'application/javascript', json: 'application/json', pdf: 'application/pdf',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', ico: 'image/x-icon',
  svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif',
  mp4: 'video/mp4', webm: 'video/webm', woff: 'font/woff', woff2: 'font/woff2',
};

const STATIC_MEDIA = /\.(js|css|png|jpg|jpeg|gif|ico|svg|webp|mp4|webm|woff2)$/i;
const DISCOVERY = new Set(['/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt']);

const DAY = 86400;

/** Stands in for the 50x.html that the nginx image ships. */
const ERROR_PAGE = `<!DOCTYPE html>
<html>
<head>
<title>Error</title>
<style>
html { color-scheme: light dark; }
body { width: 35em; margin: 0 auto;
font-family: Tahoma, Verdana, Arial, sans-serif; }
</style>
</head>
<body>
<h1>An error occurred.</h1>
<p>Sorry, the page you are looking for is currently unavailable.<br/>
Please try again later.</p>
</body>
</html>
`;

function sendHtml(res: Response, status: number, body: string | Buffer) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Content-Length', Buffer.byteLength(body));
  res.end(body); // Node leaves the body out for HEAD
}

/** The short page nginx sends with redirects and errors. */
function sendStatus(res: Response, status: number, reason: string) {
  const title = `${status} ${reason}`;
  sendHtml(res, status, `<html>\r\n<head><title>${title}</title></head>\r\n<body>\r\n<center><h1>${title}</h1></center>\r\n</body>\r\n</html>\r\n`);
}

/**
 * nginx's URI normalisation: decode %XX (including %2F), merge slashes, resolve dot segments.
 * Returns null where nginx answers 400.
 */
export function normalizePath(target: string): string | null {
  let raw = target.replace(/^https?:\/\/[^/?#]*/i, '').split(/[?#]/)[0];
  if (!raw.startsWith('/')) return null;
  if (/%(?![0-9a-f]{2})|%00/i.test(raw)) return null;
  // Node gives header bytes as latin1: decode to bytes first, then read them as UTF-8.
  raw = raw.replace(/%([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  const segments = Buffer.from(raw, 'latin1').toString('utf8').split('/');
  const out: string[] = [];
  for (const segment of segments) {
    if (segment === '..') {
      if (!out.length) return null;
      out.pop();
    } else if (segment !== '.' && segment !== '') {
      out.push(segment);
    }
  }
  const last = segments[segments.length - 1];
  const directory = last === '' || last === '.' || last === '..';
  return `/${out.join('/')}${directory && out.length ? '/' : ''}`;
}

/** Headers for every response, the 400 for bad paths, and the two exact redirects. */
export function siteRules(noindex: boolean): RequestHandler {
  return (req, res, next) => {
    for (const [name, value] of SECURITY_HEADERS) res.setHeader(name, value);
    if (noindex) res.setHeader('X-Robots-Tag', 'noindex');

    const pathname = normalizePath(req.url);
    if (pathname === null) return sendStatus(res, 400, 'Bad Request');
    res.locals.pathname = pathname;

    if (pathname === '/download') {
      const query = req.url.indexOf('?');
      const args = query === -1 ? '' : req.url.slice(query + 1);
      res.setHeader('Location', `https://am.asrax.in/login${args ? `?${args}` : ''}`);
      return sendStatus(res, 302, 'Found');
    }
    if (pathname === '/pricing') {
      res.setHeader('Location', '/subscription');
      return sendStatus(res, 301, 'Moved Permanently');
    }
    next();
  };
}

/** Which nginx location serves a path: its cache lifetime and its try_files candidates. */
function location(pathname: string): { maxAge?: number; control?: string; index?: boolean } {
  if (DISCOVERY.has(pathname)) return { control: 'public, max-age=3600' };
  if (pathname.startsWith('/.well-known/')) return {};
  // A regex location beats the /assets/ and /fonts/ prefixes.
  if (STATIC_MEDIA.test(pathname)) return { maxAge: 7 * DAY, control: 'public, no-transform' };
  if (pathname.startsWith('/assets/') || pathname.startsWith('/fonts/')) {
    return { maxAge: 365 * DAY, control: 'public, max-age=31536000, immutable' };
  }
  return { index: true };
}

async function findFile(distDir: string, candidate: string) {
  // No file name holds a backslash; on Windows it would act as a separator.
  if (candidate.endsWith('/') || candidate.includes('\\')) return null;
  try {
    const info = await stat(path.join(distDir, candidate));
    return info.isFile() ? { file: candidate.replace(/^\/+/, ''), info } : null;
  } catch {
    return null;
  }
}

/** Serves distDir as nginx did: try_files, cache headers, error_page 404 /index.html. */
export function staticSite(distDir: string): RequestHandler {
  const root = path.resolve(distDir);

  async function notFound(res: Response) {
    sendHtml(res, 404, await readFile(path.join(root, 'index.html')));
  }

  return async (req, res, next) => {
    try {
      const pathname: string = res.locals.pathname;
      const rule = location(pathname);
      let found = await findFile(root, pathname);
      if (!found && rule.index) found = await findFile(root, path.posix.join(pathname, 'index.html'));
      const readOnly = req.method === 'GET' || req.method === 'HEAD';

      if (!found) {
        if (pathname === '/50x.html' && readOnly) return sendHtml(res, 200, ERROR_PAGE);
        return await notFound(res);
      }
      if (!readOnly) return sendStatus(res, 405, 'Not Allowed');

      const { file, info } = found;
      const ext = path.extname(file).slice(1).toLowerCase();
      res.setHeader('Content-Type', TYPES[ext] ?? 'application/octet-stream');
      // nginx's format: hex mtime in seconds, hex size
      res.setHeader('ETag', `"${Math.floor(info.mtimeMs / 1000).toString(16)}-${info.size.toString(16)}"`);
      if (rule.maxAge) {
        res.setHeader('Cache-Control', [`max-age=${rule.maxAge}`, rule.control!]);
        res.setHeader('Expires', new Date(Date.now() + rule.maxAge * 1000).toUTCString());
      } else if (rule.control) {
        res.setHeader('Cache-Control', rule.control);
      }

      res.sendFile(file, { root, etag: false, cacheControl: false, dotfiles: 'allow' }, (error) => {
        const failure = error as (Error & { status?: number; headers?: Record<string, string> }) | undefined;
        if (!failure) return;
        if (res.headersSent) {
          // the first bytes are out: a client that left needs nothing; anything else closes the connection
          if ((failure as { code?: string }).code !== 'ECONNABORTED') next(failure);
          return;
        }
        if (failure.status !== 412 && failure.status !== 416) return next(failure);
        // nginx adds cache headers to successful responses only
        res.removeHeader('Cache-Control');
        res.removeHeader('Expires');
        for (const [name, value] of Object.entries(failure.headers ?? {})) res.setHeader(name, value);
        sendStatus(res, failure.status, failure.status === 416 ? 'Requested Range Not Satisfiable' : 'Precondition Failed');
      });
    } catch (error) {
      next(error);
    }
  };
}

/** error_page 500 502 503 504 /50x.html */
export const serverError: ErrorRequestHandler = (error, req, res, next) => {
  console.error(`${req.method} ${res.locals.pathname}:`, error);
  if (res.headersSent) return next(error);
  const status = (error as { status?: number }).status;
  // Client errors from a route or body parser keep their own status.
  if (status && status >= 400 && status < 500) return sendStatus(res, status, 'Request Error');
  res.removeHeader('Cache-Control');
  res.removeHeader('Expires');
  sendHtml(res, 500, ERROR_PAGE);
};
