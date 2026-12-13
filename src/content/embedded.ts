/** What the server already put in the page, so the app does not ask for it again. */
import type { Card } from '../../server/content/head';
import type { PublicArticle } from '../../server/content/store';
import type { SectionId } from './list-query';

export interface ListData {
  kind: 'list';
  path: string;
  section: SectionId;
  items: Card[];
  total: number;
  page: number;
  perPage: number;
}
export interface ArticleData {
  kind: 'article';
  path: string;
  article: PublicArticle;
  related: Card[];
}
export interface GoneData {
  kind: 'gone';
  path: string;
  section: SectionId;
}

/** The embedded data, but only when it was made for exactly this address. */
export function readEmbedded<T extends { path: string }>(path: string): T | null {
  if (typeof document === 'undefined') return null;
  const el = document.getElementById('content-data');
  if (!el?.textContent) return null;
  try {
    const data = JSON.parse(el.textContent) as { path?: string };
    return data.path === path ? (data as T) : null;
  } catch {
    return null;
  }
}

/** Whether the Blog and News links show in the navigation (set VITE_CONTENT_NAV=1 when building). */
export const CONTENT_NAV = import.meta.env.VITE_CONTENT_NAV === '1';

const DATE = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' });
/** "10 December 2026", in India time. */
export const formatDay = (seconds: number) => DATE.format(new Date(seconds * 1000));
