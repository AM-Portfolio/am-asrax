import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, BookOpen, Check, ShieldCheck, TrendingUp, Sparkles } from 'lucide-react';
import ArtFrame, { FeatureArtStyles } from '../components/ArtFrame';
import StoreBadges from '../components/StoreBadges';
import Footer from '../components/Footer';
import { CountUp, EASE, Float, Reveal, Stagger, StaggerItem } from '../components/motionKit';
import { track } from '../lib/analytics';
import { APP_URL } from './content/products';
import { FEATURE_GROUPS, SHOWCASE_FEATURES, featurePath, featureSummary } from './content/featureShowcase';
import { YMYL_DISCLAIMER } from './content/intentPages';
import StepArt from '../components/StepsArt';
import FeatureArt from '../components/FeatureArt';
import { PhoneShot } from '../components/DeviceShots';
import HeroScene from '../components/HeroScene';
import GetStartedButtons from '../components/GetStartedButtons';
import AppDownloadSection from './sections/AppDownloadSection';
import FaqSection from './sections/FaqSection';


const btnPrimary = `inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#4f46e5] px-7 py-3 text-base font-semibold text-[#ffffff] shadow-[0_8px_20px_rgba(79,70,229,0.28)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#4338ca] hover:shadow-[0_12px_26px_rgba(79,70,229,0.34)] active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none motion-reduce:hover:translate-y-0`;
const btnGhost = 'inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#d8dbea] bg-[#ffffff] px-7 py-3 text-base font-semibold text-[#101426] transition duration-200 hover:border-[#4f46e5] hover:text-[#4f46e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none';

/** Small floating "sample" chip used on the hero visual. Values are fictional sample data. */
function Chip({ icon, title, value, tone }: { icon: ReactNode; title: string; value: string; tone: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#eceffa] bg-[#ffffff] px-4 py-3 shadow-[0_14px_34px_rgba(30,30,80,0.14)]">
      <span className="grid h-9 w-9 place-items-center rounded-xl text-[#ffffff]" style={{ background: tone }} aria-hidden>{icon}</span>
      <span className="text-left leading-tight">
        <span className="block text-[0.7rem] font-semibold uppercase tracking-wide text-[#7a8099]">{title}</span>
        <span className="block text-sm font-bold text-[#101426]">{value}</span>
      </span>
    </div>
  );
}

/** Groww-style tabbed product explorer: pick an area, then a tool; the animated scene swaps smoothly. */
function ProductExplorer() {
  const reduce = useReducedMotion();
  const [group, setGroup] = useState(FEATURE_GROUPS[0].id);
  const items = SHOWCASE_FEATURES.filter((f) => f.group === group);
  const [pick, setPick] = useState<Record<string, string>>({});
  const active = items.find((f) => f.id === pick[group]) ?? items[0];

  return (
    <section aria-labelledby="home-explore" className="bg-[#ffffff] px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <h2 id="home-explore" className="max-w-2xl font-display text-3xl font-bold tracking-tight text-[#101426] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            One workspace. Every part of your investing.
          </h2>
          
        </Reveal>

        <div role="tablist" aria-label="Product areas" className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:mt-10 sm:flex-wrap sm:overflow-visible sm:px-0">
          {FEATURE_GROUPS.map((g) => {
            const on = g.id === group;
            return (
              <button
                key={g.id}
                role="tab"
                aria-selected={on}
                onClick={() => setGroup(g.id)}
                className={`relative min-h-11 shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] ${on ? 'text-[#ffffff]' : 'bg-[#f2f3fa] text-[#3b4160] hover:bg-[#e8eaf7]'}`}
              >
                {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-[#4f46e5]" transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className="relative">{g.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0" aria-label="Tools in this area">
            {items.map((f) => {
              const on = f.id === active.id;
              return (
                <li key={f.id} className="shrink-0 lg:shrink">
                  <button
                    onClick={() => setPick((p) => ({ ...p, [group]: f.id }))}
                    aria-pressed={on}
                    className={`w-full whitespace-nowrap rounded-2xl border px-4 py-3 text-left lg:whitespace-normal lg:p-5 transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none ${on ? 'border-[#4f46e5] bg-[#ffffff] shadow-[0_8px_22px_rgba(16,20,38,0.08)]' : 'border-[#eceffa] bg-[#ffffff] hover:border-[#d3d6ec]'}`}
                  >
                    <span className="block font-display text-lg font-bold text-[#101426]">{f.name}</span>
                    
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="rounded-3xl bg-[#f6f7fa] p-4 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={reduce ? false : { opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: EASE }}
                className="group"
              >
                {active.imageMobile ? <PhoneShot src={active.imageMobile} alt={`${active.name} on mobile`} className="sm:hidden" /> : null}
                <div className={active.imageMobile ? "hidden sm:block" : ""}><ArtFrame id={active.id} label={`${active.name}: sample illustration`} /></div>
                <p className="mt-5 line-clamp-2 text-base font-medium leading-7 text-[#171a2b]">{featureSummary(active)}</p>
                <Link to={featurePath(active.id)} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#4f46e5] hover:text-[#3730a3]">
                  Explore {active.name} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/** White home page sample inspired by Groww (soft, motion-led) and Zerodha (plain, educational). Copy is factual: informational tools, not advice. */
export default function HomeGroww() {
  return (
    <main id="main" className="bg-[#ffffff] text-[#101426]">
      <FeatureArtStyles />

      {/* Hero */}
      <section aria-labelledby="home-hero" className="relative overflow-clip bg-[#ffffff] px-4 pb-14 pt-24 sm:px-6 sm:pb-20 sm:pt-28 lg:px-10 lg:pb-28 lg:pt-36">
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 sm:gap-14 lg:grid-cols-[1fr_1.05fr]">
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: EASE }} className="-mb-4 sm:hidden" aria-hidden={false}><HeroScene /></motion.div>
          <div>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="inline-flex items-center gap-2 rounded-full border border-[#e6e8ee] bg-[#ffffff] px-4 py-1.5 text-sm font-semibold text-[#4f46e5]">
              <Sparkles className="h-4 w-4" aria-hidden /> AM Investment by ASRAX
            </motion.p>
            <motion.h1 id="home-hero" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.08 }} className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#101426] sm:text-5xl lg:text-[3.6rem]">
              Your investments, <span className="text-[#4f46e5]">clearly</span> in one place.
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.16 }} className="sr-only mt-6 max-w-xl text-lg leading-8 text-[#5a6078] sm:not-sr-only">
              Portfolio, market, paper trading and a trade journal. One place.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.24 }}>
              <div className="mt-8 flex flex-col items-stretch gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <a href={APP_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('cta_click', { cta: 'open_app', location: 'home_hero' })} className={`${btnPrimary} justify-center`}>
                  Open AM Investment <ArrowRight className="h-5 w-5" aria-hidden />
                </a>
                <Link to="/features" className={`${btnGhost} justify-center`}>See all features</Link>
              </div>
              <StoreBadges location="home_hero" className="mt-7" />
              <p className="mt-6 flex items-center gap-2 text-sm text-[#5a6078]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#0b9f7a]" aria-hidden /> Free plan available. Informational tools, not investment advice.
              </p>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }} className="group relative hidden sm:block">
            <ArtFrame id="dashboard" label="Dashboard: sample portfolio overview with performance chart and health score" className="mx-auto hidden max-w-[36rem] sm:block lg:max-w-none" />
            <Float className="absolute -left-4 bottom-8 hidden sm:block lg:-left-10" delay={0.4}>
              <Chip icon={<TrendingUp className="h-5 w-5" />} title="Sample portfolio" value="+4.2% this month" tone="#0b9f7a" />
            </Float>
            <Float className="absolute -right-2 -top-6 hidden sm:block lg:-right-6" delay={1.2} amount={10}>
              <Chip icon={<ShieldCheck className="h-5 w-5" />} title="Health score" value="82 / 100" tone="#4f46e5" />
            </Float>
          </motion.div>
        </div>
      </section>

      {/* Facts strip */}
      <section aria-label="At a glance" className="border-y border-[#eceffa] bg-[#ffffff] px-4 py-10 sm:px-6 lg:px-10">
        <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-8 text-center sm:grid-cols-4">
          {[
            { n: SHOWCASE_FEATURES.length, s: '', l: 'tools in one workspace' },
            { n: FEATURE_GROUPS.length, s: '', l: 'areas: overview, portfolio, trades, market' },
            { n: 3, s: '', l: 'ways to use it: web, Android, iPhone' },
            { n: 0, s: '', l: 'to start on the Free plan', prefix: '₹' },
          ].map((s) => (
            <div key={s.l}>
              <dt className="sr-only">{s.l}</dt>
              <dd className="font-display text-4xl font-bold text-[#4f46e5] sm:text-5xl">{s.prefix}<CountUp to={s.n} suffix={s.s} /></dd>
              <p className="mt-2 text-sm leading-5 text-[#5a6078]" aria-hidden>{s.l}</p>
            </div>
          ))}
        </dl>
      </section>

      <ProductExplorer />

      {/* All tools */}
      <section aria-labelledby="home-all" className="bg-[#f6f7fa] px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <h2 id="home-all" className="font-display text-3xl font-bold tracking-tight text-[#101426] sm:text-4xl">Ten tools, one workspace</h2>
          </Reveal>
          <Stagger className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:mt-10 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
            {SHOWCASE_FEATURES.map((f) => (
              <StaggerItem key={f.id} className="w-[74%] shrink-0 snap-center sm:w-auto sm:shrink">
                <Link to={featurePath(f.id)} className="group block h-full rounded-2xl bg-[#ffffff] p-5 shadow-[0_1px_2px_rgba(16,20,38,0.04),0_8px_24px_rgba(16,20,38,0.05)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(79,70,229,0.14)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  {f.imageMobile ? <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#f7f8fc] sm:hidden" aria-hidden><img src={f.imageMobile} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top" /></div> : null}
                  <div className={`aspect-[440/200] overflow-hidden rounded-xl bg-[#f7f8fc] ${f.imageMobile ? "hidden sm:block" : ""}`} aria-hidden><FeatureArt id={f.id} label="" /></div>
                  <h3 className="mt-4 flex items-center justify-between font-display text-lg font-bold text-[#101426]">
                    {f.name}
                    <ArrowRight className="h-4 w-4 text-[#4f46e5] transition duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
                  </h3>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* How it works: three animated scenes, a few words each */}
      <section aria-labelledby="home-how" className="bg-[#ffffff] px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal><h2 id="home-how" className="font-display text-3xl font-bold tracking-tight text-[#101426] sm:text-4xl">Start in three steps</h2></Reveal>
          <Stagger className="mt-10 grid gap-6 md:grid-cols-3">
            {([['signin', 'Sign in', 'Web, Android or iPhone'], ['holdings', 'Add your holdings', 'Or practise with paper trading'], ['ask', 'Ask in plain words', 'Informational, not advice']] as const).map(([id, t, sub], i) => (
              <StaggerItem key={id}>
                <div className="h-full rounded-2xl border border-[#e6e8ee] bg-[#ffffff] p-5">
                  <div className="aspect-[300/170] rounded-xl bg-[#f6f7fa]"><StepArt id={id} label={t} /></div>
                  <p className="mt-4 flex items-center gap-3 font-display text-lg font-bold text-[#101426]"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#4f46e5] text-sm text-[#ffffff]">{i + 1}</span>{t}</p>
                  <p className="mt-1 pl-10 text-sm text-[#5a6078]">{sub}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-10 flex flex-wrap items-center gap-3">
            <GetStartedButtons location="how_it_works" />
            <nav aria-label="Guides" className="flex flex-wrap gap-2">
              {[['/portfolio-tracker-app-guide', 'Portfolio tracker guide'], ['/paper-trading', 'Paper trading'], ['/trade-journal', 'Trade journal'], ['/stock-market', 'Market dashboard']].map(([to, t]) => (
                <Link key={to} to={to} className="inline-flex min-h-11 items-center rounded-full bg-[#f2f3fa] px-5 text-sm font-semibold text-[#3b4160] hover:bg-[#e8eaf7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4f46e5]">{t}</Link>
              ))}
            </nav>
          </Reveal>
        </div>
      </section>

      <AppDownloadSection />
      <FaqSection />

      <p className="mx-auto max-w-4xl px-4 pb-12 text-center text-xs leading-5 text-[#6b7190]">{YMYL_DISCLAIMER}</p>
      <Footer />
    </main>
  );
}
