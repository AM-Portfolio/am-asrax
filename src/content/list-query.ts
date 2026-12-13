/**
 * The address of a blog or news list: `?page=2&category=tax&q=rate&from=2026-12-01&to=2026-12-31`.
 * Shared by the server (what to fetch) and the browser (what to show), so both read it the same way.
 */
export const CATEGORY_LABELS = {
  markets: 'Markets',
  'personal-finance': 'Personal finance',
  tax: 'Tax',
  regulation: 'Regulation',
  economy: 'Economy',
} as const;

export type CategoryId = keyof typeof CATEGORY_LABELS;
export const CATEGORY_IDS = Object.keys(CATEGORY_LABELS) as CategoryId[];

export const SECTION_LABELS = { blog: 'Blog', news: 'News' } as const;
export type SectionId = keyof typeof SECTION_LABELS;

export const PER_PAGE = 12;

export interface ListFilters {
  page: number;
  category?: CategoryId;
  q?: string;
  from?: string;
  to?: string;
}

const REAL_DATE = /^\d{4}-\d{2}-\d{2}$/;

function realDate(value: string | null): string | undefined {
  if (!value || !REAL_DATE.test(value)) return undefined;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value) ? value : undefined;
}

/** Anything that cannot be read is left out, never an error: a bad date is simply no date. */
export function parseListQuery(search: string): ListFilters {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const page = /^\d{1,6}$/.test(params.get('page') ?? '') ? Number(params.get('page')) : 1;
  const category = params.get('category') ?? '';
  const q = (params.get('q') ?? '').replace(/\s+/g, ' ').trim();
  return {
    page: page >= 1 ? page : 1,
    category: category in CATEGORY_LABELS ? (category as CategoryId) : undefined,
    q: q && [...q].length <= 100 ? q : undefined,
    from: realDate(params.get('from')),
    to: realDate(params.get('to')),
  };
}

/** True when the view is narrowed by a filter (such a view is not for search engines). */
export const isFiltered = (f: ListFilters) => Boolean(f.category || f.q || f.from || f.to);

/** `/blog?category=tax&page=2`; page 1 and empty filters are left out. */
export function listHref(section: SectionId, f: Partial<ListFilters>): string {
  const params = new URLSearchParams();
  if (f.category) params.set('category', f.category);
  if (f.q) params.set('q', f.q);
  if (f.from) params.set('from', f.from);
  if (f.to) params.set('to', f.to);
  if (f.page && f.page > 1) params.set('page', String(f.page));
  const text = params.toString();
  return `/${section}${text ? `?${text}` : ''}`;
}
