import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import ArticleCard from './ArticleCard';
import { readEmbedded, type ListData } from './embedded';
import { CATEGORY_IDS, CATEGORY_LABELS, PER_PAGE, SECTION_LABELS, listHref, parseListQuery, type SectionId } from './list-query';

const LEDE: Record<SectionId, string> = {
  blog: 'Guides and explainers on markets, money, tax and the economy.',
  news: 'Short, sourced reports on what moved in markets and the economy.',
};

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: ListData };

export default function ListPage({ section }: { section: SectionId }) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const filters = useMemo(() => parseListQuery(search), [search]);
  const key = pathname + search;
  const [state, setState] = useState<State>(() => {
    const data = readEmbedded<ListData>(key);
    return data ? { status: 'ready', data } : { status: 'loading' };
  });
  const [query, setQuery] = useState(filters.q ?? '');

  useEffect(() => setQuery(filters.q ?? ''), [filters.q]);

  useEffect(() => {
    const embedded = readEmbedded<ListData>(key);
    if (embedded) return setState({ status: 'ready', data: embedded });
    const control = new AbortController();
    const params = new URLSearchParams({ section, perPage: String(PER_PAGE), page: String(filters.page) });
    for (const name of ['category', 'q', 'from', 'to'] as const) if (filters[name]) params.set(name, String(filters[name]));
    setState({ status: 'loading' });
    fetch(`/content-api/articles?${params}`, { signal: control.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => setState({ status: 'ready', data: { kind: 'list', path: key, section, items: d.items, total: d.total, page: d.page, perPage: d.perPage } }))
      .catch(() => !control.signal.aborted && setState({ status: 'error' }));
    return () => control.abort();
  }, [key, section, filters]);

  const label = SECTION_LABELS[section];
  const pages = state.status === 'ready' ? Math.max(1, Math.ceil(state.data.total / state.data.perPage)) : 1;
  const chip = (active: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${active ? 'border-[#4f46e5] bg-[#4f46e5] text-[#ffffff]' : 'border-[#d9dce8] bg-[#ffffff] text-[#3a4058] hover:border-[#4f46e5] hover:text-[#4f46e5]'}`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    navigate(listHref(section, { ...filters, q: query.trim() || undefined, page: 1 }));
  };

  return (
    <>
      <PageSeo path={`/${section}`} title={`${label} | ASRAX`} description={LEDE[section]} />
      <main id="main" className="min-h-[70vh] bg-[#ffffff] text-[#101426]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#4f46e5]">ASRAX {label}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{label}</h1>
          <div className="mt-5 flex flex-wrap gap-3" role="navigation" aria-label="Content sections">
            <Link
              to="/blog"
              aria-current={section === 'blog' ? 'page' : undefined}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${section === 'blog' ? 'border-[#4f46e5] bg-[#4f46e5] text-[#ffffff]' : 'border-[#d9dce8] bg-[#ffffff] text-[#3a4058] hover:border-[#4f46e5] hover:text-[#4f46e5]'}`}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </svg>
              Blog
            </Link>
            <Link
              to="/news"
              aria-current={section === 'news' ? 'page' : undefined}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${section === 'news' ? 'border-[#4f46e5] bg-[#4f46e5] text-[#ffffff]' : 'border-[#d9dce8] bg-[#ffffff] text-[#3a4058] hover:border-[#4f46e5] hover:text-[#4f46e5]'}`}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
                <path d="M18 14h-8" />
                <path d="M15 18h-5" />
                <path d="M10 6h8v4h-8V6Z" />
              </svg>
              News
            </Link>
          </div>

          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <nav aria-label="Categories" className="flex flex-wrap gap-2">
              <Link to={listHref(section, { ...filters, category: undefined, page: 1 })} className={chip(!filters.category)}>All</Link>
              {CATEGORY_IDS.map((id) => (
                <Link key={id} to={listHref(section, { ...filters, category: id, page: 1 })} className={chip(filters.category === id)} aria-current={filters.category === id ? 'true' : undefined}>
                  {CATEGORY_LABELS[id]}
                </Link>
              ))}
            </nav>
            <form onSubmit={submit} role="search" className="flex gap-2">
              <label htmlFor="content-search" className="sr-only">Search {label.toLowerCase()}</label>
              <input id="content-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={100} placeholder={`Search ${label.toLowerCase()}`} className="w-full min-w-[14rem] rounded-full border border-[#d9dce8] bg-[#ffffff] px-4 py-2 text-sm text-[#101426] outline-none focus:border-[#4f46e5]" />
              <button type="submit" className="rounded-full bg-[#101426] px-5 py-2 text-sm font-semibold text-[#ffffff] hover:bg-[#4f46e5]">Search</button>
            </form>
          </div>

          <div className="mt-10" aria-live="polite">
            {state.status === 'loading' && <p className="text-[#5a6078]">Loading…</p>}
            {state.status === 'error' && <p className="text-[#5a6078]">The {label.toLowerCase()} could not be loaded right now. Please try again shortly.</p>}
            {state.status === 'ready' && state.data.items.length === 0 && <p className="text-[#5a6078]">No articles match yet.</p>}
            {state.status === 'ready' && state.data.items.length > 0 && (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {state.data.items.map((a) => (
                  <li key={a.id}><ArticleCard a={a} /></li>
                ))}
              </ul>
            )}
          </div>

          {pages > 1 && (
            <nav aria-label="Pages" className="mt-10 flex items-center justify-between text-sm font-semibold">
              {filters.page > 1 ? <Link rel="prev" to={listHref(section, { ...filters, page: filters.page - 1 })} className="text-[#4f46e5]">← Newer</Link> : <span />}
              <span className="text-[#7a8099]">Page {filters.page} of {pages}</span>
              {filters.page < pages ? <Link rel="next" to={listHref(section, { ...filters, page: filters.page + 1 })} className="text-[#4f46e5]">Older →</Link> : <span />}
            </nav>
          )}
          <p className="mt-12 text-xs text-[#7a8099]">General information, not investment advice.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
