import { Link } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck, Sparkles } from 'lucide-react';
import ArtFrame, { FeatureArtStyles } from '../components/ArtFrame';
import { Blob, ClayMascot } from '../components/ClayArt';
import StoreBadges from '../components/StoreBadges';
import Footer from '../components/Footer';
import { track } from '../lib/analytics';
import { APP_URL } from './content/products';
import { SHOWCASE_FEATURES, featurePath, featureSummary } from './content/featureShowcase';
import { YMYL_DISCLAIMER } from './content/intentPages';
import HowItWorksSection from './sections/HowItWorksSection';
import AppDownloadSection from './sections/AppDownloadSection';
import FaqSection from './sections/FaqSection';

/** Four product sections shown in depth on the home page; ids come from the shared feature data. */
const SPOTLIGHT = ['portfolio-overview', 'market-dashboard', 'paper-trading', 'trade-journal'] as const;

const btnPrimary = 'inline-flex min-h-11 items-center gap-2 rounded-full bg-[#4f46e5] px-6 py-2.5 text-sm font-bold text-[#ffffff] shadow-[0_6px_0_#3b32b8] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_2px_0_#3b32b8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none motion-reduce:hover:translate-y-0';

/** White, Groww/Zerodha-style home page. Copy is factual: informational tools, not advice. */
export default function HomeLight() {
  const spotlight = SPOTLIGHT.map((id) => SHOWCASE_FEATURES.find((f) => f.id === id)!);
  return (
    <main id="main">
      <FeatureArtStyles />

      {/* Hero */}
      <section aria-labelledby="home-hero" className="relative overflow-clip bg-gradient-to-b from-[#f1efff] via-[#f8f7ff] to-[#ffffff] px-4 pb-16 pt-28 sm:px-6 lg:px-10 lg:pb-24 lg:pt-36">
        <Blob className="pointer-events-none absolute -right-24 -top-10 h-96 w-96 opacity-60 motion-safe:animate-[spin_90s_linear_infinite]" from="#d9d4ff" to="#ffd9e8" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[#e7e3ff] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#4f3fc0]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> AM Investment by ASRAX
            </p>
            <h1 id="home-hero" className="mt-5 font-display text-4xl font-black leading-[1.08] tracking-tight text-[#14142b] sm:text-5xl lg:text-6xl">
              Your investments, clearly in one place.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#4b4b6b]">
              Track your portfolio, scan the market, practise with paper trading and keep a trade journal. Ask the AI assistant in plain language.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href={APP_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('cta_click', { cta: 'open_app', location: 'home_hero' })} className={btnPrimary}>
                Open AM Investment <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
              <Link to="/features" className="inline-flex min-h-11 items-center gap-2 rounded-full border-[3px] border-[#d9d4ff] bg-[#ffffff] px-6 py-2 text-sm font-bold text-[#4f3fc0] transition hover:border-[#a5a0f5]">
                See all features
              </Link>
            </div>
            <StoreBadges location="home_hero" className="mt-6" />
            <p className="mt-5 flex items-center gap-2 text-sm text-[#5b5b7a]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0b7a5e]" aria-hidden /> Free plan available. Informational tools, not investment advice.
            </p>
          </div>
          <div className="group relative">
            <ArtFrame id="dashboard" label="Dashboard: sample portfolio overview with performance chart and health score" className="mx-auto max-w-[34rem] lg:max-w-none" />
            <ClayMascot className="absolute -bottom-8 -left-6 hidden h-28 w-28 motion-safe:animate-[bounce_3.2s_ease-in-out_infinite] sm:block" />
          </div>
        </div>
      </section>

      {/* Product spotlights, alternating sides */}
      <section aria-labelledby="home-products" className="bg-navy-950 px-4 py-20 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric-sky">What you get</p>
          <h2 id="home-products" className="mt-3 max-w-3xl font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
            Everything you need to follow your money
          </h2>
          <div className="mt-14 space-y-20 lg:space-y-28">
            {spotlight.map((f, i) => (
              <article key={f.id} className="group grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <div className={i % 2 ? 'lg:order-2' : ''}>
                  <h3 className="font-display text-2xl font-black tracking-tight text-white sm:text-3xl">{f.heading}</h3>
                  <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">{f.description}</p>
                  <ul className="mt-5 space-y-2.5">
                    {f.bullets.slice(0, 3).map((b) => (
                      <li key={b} className="flex gap-3 text-sm leading-6 text-slate-300"><Check className="mt-1 h-4 w-4 shrink-0 text-electric-sky" aria-hidden />{b}</li>
                    ))}
                  </ul>
                  <Link to={featurePath(f.id)} className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-electric-sky hover:text-soft-cyan">
                    Explore {f.name} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
                  </Link>
                </div>
                <ArtFrame id={f.id} label={`${f.name}: sample illustration`} className={i % 2 ? 'lg:order-1' : ''} />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* All features grid */}
      <section aria-labelledby="home-all" className="border-t border-white/10 bg-navy-900 px-4 py-20 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <h2 id="home-all" className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">Ten tools, one workspace</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SHOWCASE_FEATURES.map((f) => (
              <li key={f.id}>
                <Link to={featurePath(f.id)} className="group block h-full rounded-2xl border border-white/10 bg-navy-950 p-5 transition hover:border-electric-sky/50 hover:shadow-lg">
                  <h3 className="flex items-center justify-between font-display text-base font-bold text-white">{f.name}<ArrowRight className="h-4 w-4 text-electric-sky transition group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden /></h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{featureSummary(f)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <HowItWorksSection />
      <AppDownloadSection />
      <FaqSection />

      <p className="mx-auto max-w-4xl px-4 pb-12 text-center text-xs leading-5 text-slate-500">{YMYL_DISCLAIMER}</p>
      <Footer />
    </main>
  );
}
