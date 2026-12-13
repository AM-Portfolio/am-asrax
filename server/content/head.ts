/** Escaping and the shared facts every public page and feed needs. */
import type { PublicArticle } from './store';

/** The one canonical host; nothing else is ever put in a canonical, feed or sitemap address. */
export const SITE = 'https://asrax.in';
export const DEFAULT_IMAGE = `${SITE}/videos/asrax-handshake-poster.jpg`;

const HTML: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Text or attribute value, for HTML and for XML. */
export const esc = (text: string) => text.replace(/[&<>"']/g, (c) => HTML[c]);

/** XML cannot hold most control characters at all. */
export const xml = (text: string) => esc(text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, ''));

/** JSON for inside a <script>: no `</script>`, no comment openers, no line separators. */
export const json = (value: unknown) =>
  JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

export const iso = (seconds: number) => new Date(seconds * 1000).toISOString();

const DAY = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' });
/** "10 December 2026", in India time. */
export const day = (seconds: number) => DAY.format(new Date(seconds * 1000));

export const mediaUrl = (name: string) => `${SITE}/content-media/${name}`;
export const articlePath = (a: Pick<PublicArticle, 'section' | 'slug'>) => `/${a.section}/${a.slug}`;

/** What a list or a sliding row needs; the text and the hash stay on the server. */
export function toCard({ body: _body, hash: _hash, ...card }: PublicArticle) {
  return card;
}
export type Card = ReturnType<typeof toCard>;

/** Error text for the log, without an address that may carry a password. */
export function describe(error: unknown): string {
  const e = error as { name?: string; code?: string | number; message?: string };
  const message = String(e?.message ?? error)
    .replace(/[a-z][a-z0-9+.-]*:\/\/\S+/gi, '<address>')
    .slice(0, 200);
  return `${e?.name ?? 'Error'}${e?.code ? ` ${e.code}` : ''}: ${message}`;
}
