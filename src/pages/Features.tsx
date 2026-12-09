import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight, BarChart3, Briefcase, Globe, Grid3x3, LayoutDashboard, LayoutGrid, NotebookPen, PieChart,
  Repeat, ShoppingBasket, Sparkles, TrendingUp, Wallet, type LucideIcon,
} from 'lucide-react';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import SubpageFaqs from '../components/SubpageFaqs';
import { FEATURE_GROUPS, SHOWCASE_FEATURES, featurePath, featureSummary } from '../landing/content/featureShowcase';
import { hdSrcSet } from '../lib/images';
import { APP_URL } from '../landing/content/products';

const ITEM_LIST = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'AM Investment features',
  itemListElement: SHOWCASE_FEATURES.map((f, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: f.name,
    url: `https://asrax.in${featurePath(f.id)}`,
  })),
}).replaceAll('<', '\\u003c');

const FEATURE_ICON: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  'portfolio-overview': PieChart,
  'portfolio-heatmap': Grid3x3,
  'smart-baskets': ShoppingBasket,
  trades: Repeat,
  'trade-journal': NotebookPen,
  'market-dashboard': TrendingUp,
  'paper-trading': Wallet,
  'stock-analysis': BarChart3,
  'market-heatmap': LayoutGrid,
};
const GROUP_ICON: Record<string, LucideIcon> = { overview: LayoutDashboard, portfolio: Briefcase, trade: Repeat, market: Globe };
const GROUP_TINT: Record<string, string> = {
  overview: 'bg-[#e4e0ff] text-[#4f46e5]',
  portfolio: 'bg-[#ffe1ea] text-[#db2777]',
  trade: 'bg-[#ddf5ee] text-[#0f9b7a]',
  market: 'bg-[#ffeed2] text-[#d97706]',
};

/** Rounded white card used across the studio layout. Fixed colours so it reads the same in light and dark theme. */
const CARD = 'rounded-3xl bg-[#ffffff] text-[#1b1b2f] shadow-[0_10px_30px_rgba(76,60,140,0.10)]';

/** This page alone uses the light theme; restore dark when leaving (the rest of the site is dark-only). */
function useLightPage() {
  useEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    root.dataset.theme = 'light';
    meta?.setAttribute('content', '#f8fafc');
    return () => {
      root.dataset.theme = 'dark';
      meta?.setAttribute('content', '#06101c');
    };
  }, []);
}

export default function Features() {
  useLightPage();
  const count = SHOWCASE_FEATURES.length;
  return (
    <>
      <PageSeo
        path="/features"
        title="ASRAX Features — Portfolio, market, journal, AI"
        description="Explore ASRAX features: portfolio tracking, market insights, paper trading, dashboard overview, and AI-assisted financial clarity."
      />
      <Helmet>
        <script type="application/ld+json">{ITEM_LIST}</script>
      </Helmet>

      <div className="mx-auto max-w-[1500px] px-3 pb-10 pt-20 sm:px-5">
        <div className="rounded-[2rem] bg-gradient-to-br from-[#c9c8ea] via-[#e3d6ee] to-[#f6dccf] p-3 sm:p-5">
          <div className="lg:grid lg:grid-cols-[6.5rem_minmax(0,1fr)] lg:gap-5">
            {/* Icon rail: every item is a real link */}
            <nav aria-label="Features" className={`${CARD} mb-4 flex gap-2 overflow-x-auto p-2 lg:sticky lg:top-24 lg:mb-0 lg:h-fit lg:flex-col lg:overflow-visible lg:py-4`}>
              <span className="hidden self-center rounded-full bg-gradient-to-br from-[#3b82f6] to-[#7c3aed] p-3 text-[#ffffff] lg:block" aria-hidden><Sparkles className="h-5 w-5" /></span>
              {FEATURE_GROUPS.map((g) => (
                <div key={g.id} className="flex gap-2 lg:flex-col lg:border-t lg:border-[#ece9f7] lg:pt-2">
                  {SHOWCASE_FEATURES.filter((f) => f.group === g.id).map((f) => {
                    const Icon = FEATURE_ICON[f.id] ?? LayoutDashboard;
                    return (
                      <Link
                        key={f.id}
                        to={featurePath(f.id)}
                        className="flex w-[4.6rem] shrink-0 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-center text-[0.65rem] font-medium leading-tight text-[#3b3b5c] transition hover:bg-[#f0eefc] hover:text-[#4f46e5] lg:w-full"
                      >
                        <Icon className="h-5 w-5" aria-hidden />
                        {f.name}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="min-w-0 space-y-4 sm:space-y-5">
              <header className={`${CARD} flex flex-wrap items-center gap-5 p-5 sm:p-7`}>
                <span className="hidden h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d9d4ff] to-[#f9d8e6] text-[#4f46e5] sm:flex" aria-hidden><Sparkles className="h-8 w-8" /></span>
                <div className="min-w-[15rem] flex-1 basis-full sm:basis-0">
                  <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">What you can do in AM Investment</h1>
                  <p className="mt-1 max-w-2xl text-sm leading-6 text-[#5b5b7a]">
                    Portfolio, market, trades and journal in one financial intelligence workspace. Pick a feature to see it as it looks in the app.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-[#e4e0ff] px-3 py-1 text-[#4f46e5]">{count} features</span>
                    <span className="rounded-full bg-[#ddf5ee] px-3 py-1 text-[#0f9b7a]">{FEATURE_GROUPS.length} areas</span>
                    <span className="rounded-full bg-[#ffeed2] px-3 py-1 text-[#b45309]">Informational tools, not advice</span>
                  </div>
                </div>
                <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full bg-[#4f46e5] px-5 py-2.5 text-sm font-semibold text-[#ffffff] transition hover:bg-[#4338ca]">
                  Open AM Investment
                </a>
              </header>

              {/* Group tiles */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {FEATURE_GROUPS.map((g) => {
                  const GI = GROUP_ICON[g.id] ?? LayoutDashboard;
                  const n = SHOWCASE_FEATURES.filter((f) => f.group === g.id).length;
                  return (
                    <div key={g.id} className={`${CARD} flex items-center gap-3 p-4`}>
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${GROUP_TINT[g.id]}`} aria-hidden><GI className="h-6 w-6" /></span>
                      <div>
                        <p className="font-display text-base font-bold leading-tight">{g.label}</p>
                        <p className="text-xs text-[#6b6b8a]">{n} {n === 1 ? 'feature' : 'features'}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {FEATURE_GROUPS.map((g) => (
                <section key={g.id} aria-labelledby={`group-${g.id}`} className={`${CARD} p-5 sm:p-6`}>
                  <h2 id={`group-${g.id}`} className="mb-4 font-display text-xl font-bold">{g.label}</h2>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {SHOWCASE_FEATURES.filter((f) => f.group === g.id).map((f) => (
                      <Link key={f.id} to={featurePath(f.id)} className="group flex flex-col overflow-hidden rounded-2xl border border-[#ece9f7] bg-[#faf9ff] transition hover:border-[#a5a0f5] hover:shadow-md">
                        <div className="aspect-[16/8] overflow-hidden bg-[#0a1a2e]">
                          <img src={f.image} srcSet={hdSrcSet(f.image)} alt={f.alt} loading="lazy" decoding="async" className="h-full w-full object-cover object-left-top transition duration-500 group-hover:scale-[1.03]" />
                        </div>
                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-center gap-2.5">
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${GROUP_TINT[g.id]}`} aria-hidden>
                              {(() => { const FI = FEATURE_ICON[f.id] ?? LayoutDashboard; return <FI className="h-[1.15rem] w-[1.15rem]" />; })()}
                            </span>
                            <h3 className="font-display text-base font-bold">{f.name}</h3>
                          </div>
                          <p className="mt-1.5 flex-1 text-sm leading-6 text-[#5b5b7a]">{featureSummary(f)}</p>
                          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4f46e5]">View feature <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden /></span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>

      <SubpageFaqs />
      <Footer />
    </>
  );
}
