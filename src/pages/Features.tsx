import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight, BarChart3, Briefcase, Globe, Grid3x3, LayoutDashboard, LayoutGrid, NotebookPen, PieChart,
  Repeat, ShoppingBasket, TrendingUp, Wallet, type LucideIcon,
} from 'lucide-react';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import SubpageFaqs from '../components/SubpageFaqs';
import { Blob, ClayMascot, LiveDot, Sparkle } from '../components/ClayArt';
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

/** Pastel clay palette per group: tint (fill), edge (thick border), ink (icon/link colour, 4.5:1+ on white). */
const GROUP_STYLE: Record<string, { tint: string; edge: string; ink: string }> = {
  overview: { tint: '#e7e3ff', edge: '#cfc8ff', ink: '#4f3fc0' },
  portfolio: { tint: '#ffe3ec', edge: '#ffc7d8', ink: '#b4225f' },
  trade: { tint: '#dcf6ee', edge: '#b4e8d6', ink: '#0b7a5e' },
  market: { tint: '#fff0d6', edge: '#ffdca4', ink: '#9a5200' },
};

/** Light-theme captures of the app (1x + @2x). Features without one fall back to their original dark image. */
const STUDIO_IMAGE = new Set([
  'dashboard', 'portfolio-overview', 'portfolio-heatmap', 'smart-baskets', 'trade-journal', 'market-dashboard', 'paper-trading', 'market-heatmap',
]);
const studioSrc = (id: string, fallback: string) => (STUDIO_IMAGE.has(id) ? `/assets/products/studio-${id}.webp` : fallback);

/** Clay look: white body, soft double shadow (outer + inner), thick rounded edge. Fixed hex so the theme tokens cannot recolour it. */
const CLAY = 'rounded-[1.75rem] border-[3px] border-[#ffffff] bg-[#ffffff] text-[#1b1b2f] shadow-[10px_12px_28px_rgba(109,79,209,0.16),inset_-4px_-4px_10px_rgba(109,79,209,0.07),inset_4px_4px_10px_rgba(255,255,255,0.95)]';
/** Soft-bounce easing from the clay style guide. */
const BOUNCE = 'duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none';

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

function ClayTile({ group, children, size = 'h-11 w-11' }: { group: string; children: ReactNode; size?: string }) {
  const s = GROUP_STYLE[group];
  return (
    <span
      aria-hidden
      className={`flex ${size} shrink-0 items-center justify-center rounded-2xl border-[3px] shadow-[3px_4px_8px_rgba(109,79,209,0.18),inset_-2px_-2px_5px_rgba(0,0,0,0.06),inset_2px_2px_5px_rgba(255,255,255,0.9)]`}
      style={{ background: s.tint, borderColor: s.edge, color: s.ink }}
    >
      {children}
    </span>
  );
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
        <div className="relative overflow-clip rounded-[2.25rem] bg-gradient-to-br from-[#e9e6ff] via-[#f6e9f6] to-[#fff0e3] p-3 sm:p-5">
          <Blob className="pointer-events-none absolute -left-16 top-40 h-72 w-72 opacity-60 motion-safe:animate-[spin_60s_linear_infinite]" from="#d9d4ff" to="#ffd9e8" />
          <Blob className="pointer-events-none absolute -right-20 top-[38rem] h-80 w-80 opacity-50 motion-safe:animate-[spin_80s_linear_infinite_reverse]" from="#c8f1e4" to="#fff0d6" />

          <div className="relative lg:grid lg:grid-cols-[6.75rem_minmax(0,1fr)] lg:gap-5">
            {/* Icon rail: every item is a real link (44px+ touch targets) */}
            <nav aria-label="Features" className={`${CLAY} mb-4 flex gap-1.5 overflow-x-auto p-2 lg:sticky lg:top-24 lg:mb-0 lg:h-fit lg:flex-col lg:overflow-visible lg:py-4`}>
              {FEATURE_GROUPS.map((g) => (
                <div key={g.id} className="flex gap-1.5 lg:flex-col lg:border-t lg:border-[#ece9f7] lg:pt-2 lg:first:border-0 lg:first:pt-0">
                  {SHOWCASE_FEATURES.filter((f) => f.group === g.id).map((f) => {
                    const Icon = FEATURE_ICON[f.id] ?? LayoutDashboard;
                    return (
                      <Link
                        key={f.id}
                        to={featurePath(f.id)}
                        className={`flex min-h-11 w-[4.8rem] shrink-0 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-center text-[0.68rem] font-semibold leading-tight text-[#3b3b5c] transition hover:-translate-y-0.5 hover:bg-[#f3f1ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4f3fc0] motion-reduce:hover:translate-y-0 lg:w-full ${BOUNCE}`}
                      >
                        <ClayTile group={g.id} size="h-9 w-9"><Icon className="h-[1.1rem] w-[1.1rem]" /></ClayTile>
                        {f.name}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="min-w-0 space-y-4 sm:space-y-5">
              <header className={`${CLAY} relative flex flex-wrap items-center gap-5 overflow-hidden p-5 sm:p-7`}>
                <Sparkle className="absolute right-[34%] top-5 h-5 w-5 motion-safe:animate-pulse" color="#c4b5fd" />
                <Sparkle className="absolute right-[12%] bottom-6 h-4 w-4 motion-safe:animate-pulse" color="#fbbf24" />
                <div className="min-w-[15rem] flex-1 basis-full sm:basis-0">
                  <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#e7e3ff] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#4f3fc0]">
                    <LiveDot /> Features
                  </p>
                  <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">What you can do in AM Investment</h1>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#4b4b6b]">
                    Portfolio, market, trades and journal in one financial intelligence workspace. Pick a feature to see it as it looks in the app.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                    <span className="rounded-full bg-[#e7e3ff] px-3 py-1 text-[#4f3fc0]">{count} features</span>
                    <span className="rounded-full bg-[#dcf6ee] px-3 py-1 text-[#0b7a5e]">{FEATURE_GROUPS.length} areas</span>
                    <span className="rounded-full bg-[#fff0d6] px-3 py-1 text-[#9a5200]">Informational tools, not advice</span>
                  </div>
                  <a
                    href={APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-5 inline-flex min-h-11 items-center rounded-full border-[3px] border-[#6d5bd9] bg-[#4f46e5] px-6 py-2 text-sm font-bold text-[#ffffff] shadow-[0_6px_0_#3b32b8] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_#3b32b8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f3fc0] motion-reduce:hover:translate-y-0 ${BOUNCE}`}
                  >
                    Open AM Investment
                  </a>
                </div>
                <ClayMascot className="hidden h-40 w-40 shrink-0 motion-safe:animate-[bounce_3.2s_ease-in-out_infinite] sm:block" />
              </header>

              {/* Group tiles */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {FEATURE_GROUPS.map((g) => {
                  const GI = GROUP_ICON[g.id] ?? LayoutDashboard;
                  const n = SHOWCASE_FEATURES.filter((f) => f.group === g.id).length;
                  return (
                    <div key={g.id} className={`${CLAY} flex items-center gap-3 p-4`}>
                      <ClayTile group={g.id} size="h-12 w-12"><GI className="h-6 w-6" /></ClayTile>
                      <div>
                        <p className="font-display text-base font-bold leading-tight">{g.label}</p>
                        <p className="text-xs font-medium text-[#5b5b7a]">{n} {n === 1 ? 'feature' : 'features'}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {FEATURE_GROUPS.map((g) => {
                const s = GROUP_STYLE[g.id];
                return (
                  <section key={g.id} aria-labelledby={`group-${g.id}`} className={`${CLAY} p-5 sm:p-6`}>
                    <h2 id={`group-${g.id}`} className="mb-4 flex items-center gap-3 font-display text-xl font-bold">
                      <span className="h-3 w-3 rounded-full" style={{ background: s.edge }} aria-hidden /> {g.label}
                    </h2>
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                      {SHOWCASE_FEATURES.filter((f) => f.group === g.id).map((f) => {
                        const Icon = FEATURE_ICON[f.id] ?? LayoutDashboard;
                        const src = studioSrc(f.id, f.image);
                        const isStudio = STUDIO_IMAGE.has(f.id);
                        return (
                          <Link
                            key={f.id}
                            to={featurePath(f.id)}
                            className={`group flex flex-col rounded-[1.5rem] border-[3px] p-3 transition hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(109,79,209,0.18)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f3fc0] motion-reduce:hover:translate-y-0 ${BOUNCE}`}
                            style={{ background: s.tint, borderColor: s.edge }}
                          >
                            {/* 3D device frame: tilts at rest, levels out on hover/focus. Decorative only. */}
                            <div className="[perspective:900px]">
                              <div
                                className={`overflow-hidden rounded-2xl border-[3px] bg-[#ffffff] shadow-[6px_8px_16px_rgba(60,40,140,0.20)] [transform:rotateY(-6deg)_rotateX(3deg)] group-hover:[transform:rotateY(0)_rotateX(0)] group-focus-visible:[transform:rotateY(0)_rotateX(0)] motion-reduce:[transform:none] ${BOUNCE}`}
                                style={{ borderColor: '#ffffff' }}
                              >
                                <div className="flex items-center gap-1.5 border-b border-[#eceaf6] bg-[#faf9ff] px-3 py-1.5" aria-hidden>
                                  <span className="h-2 w-2 rounded-full bg-[#ff8fa8]" />
                                  <span className="h-2 w-2 rounded-full bg-[#ffd166]" />
                                  <span className="h-2 w-2 rounded-full bg-[#5fdcb4]" />
                                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#dcf6ee] px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-[#0b7a5e]">
                                    <LiveDot /> App preview
                                  </span>
                                </div>
                                <div className="aspect-[1100/497] overflow-hidden bg-[#f4f3fb]">
                                  <img
                                    src={src}
                                    srcSet={isStudio ? hdSrcSet(src) : hdSrcSet(f.image)}
                                    alt={f.alt}
                                    width={1100}
                                    height={497}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover object-left-top"
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
                              <div className="flex items-center gap-2.5">
                                <ClayTile group={g.id} size="h-9 w-9"><Icon className="h-[1.1rem] w-[1.1rem]" /></ClayTile>
                                <h3 className="font-display text-base font-bold text-[#1b1b2f]">{f.name}</h3>
                              </div>
                              <p className="mt-2 flex-1 text-sm leading-6 text-[#40405e]">{featureSummary(f)}</p>
                              <span className="mt-3 inline-flex min-h-8 items-center gap-1.5 text-sm font-bold" style={{ color: s.ink }}>
                                View feature <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0" aria-hidden />
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <SubpageFaqs />
      <Footer />
    </>
  );
}
