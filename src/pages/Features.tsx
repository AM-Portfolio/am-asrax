import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight } from 'lucide-react';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import SubpageFaqs from '../components/SubpageFaqs';
import RobotGuide from '../components/RobotGuide';
import RingCarousel from '../components/RingCarousel';
import { Reveal, Stagger, StaggerItem } from '../components/motionKit';
import FeatureArt, { FA_CSS } from '../components/FeatureArt';
import { LiveDot } from '../components/ClayArt';
import { FEATURE_GROUPS, SHOWCASE_FEATURES, featurePath, featureSummary } from '../landing/content/featureShowcase';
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

export default function Features() {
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
      <style>{FA_CSS}</style>

      <main id="main" className="bg-[#ffffff] text-[#101426]">
        <section aria-labelledby="h-ring" className="overflow-hidden bg-gradient-to-b from-[#ffffff] via-[#f4f4ff] to-[#ffffff] pb-10 pt-6 sm:pb-24 sm:pt-28 lg:pt-36">
          <h1 id="h-ring" className="text-center font-display text-2xl font-bold tracking-tight sm:text-3xl">Take a spin through the <span className="text-[#4f46e5]">tools</span></h1>
          <p className="mx-auto mt-2 mb-4 max-w-xl px-4 text-center text-base text-[#5a6078] sm:mt-3 sm:mb-6">Drag, swipe or use the arrows.</p>
          <RingCarousel />
        </section>

        <section aria-labelledby="features-intro" className="px-4 py-8 sm:px-6 sm:py-16 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-[#e6e8ee] px-4 py-1.5 text-sm font-semibold text-[#4f46e5]"><LiveDot /> Features</p>
              <h2 id="features-intro" className="mt-5 max-w-3xl font-display text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.7rem]">What you can do in <span className="text-[#4f46e5]">AM Investment</span></h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#5a6078]">
                Ten tools, one workspace. Scenes use sample data. Informational, not advice.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#4f46e5] px-7 py-3 text-base font-semibold text-[#ffffff] shadow-[0_8px_20px_rgba(79,70,229,0.28)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#4338ca] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  Open AM Investment <ArrowRight className="h-5 w-5" aria-hidden />
                </a>
                <nav aria-label="Jump to an area" className="flex flex-wrap gap-2">
                  {FEATURE_GROUPS.map((g) => (
                    <a key={g.id} href={`#group-${g.id}`} className="inline-flex min-h-11 items-center rounded-full bg-[#f2f3fa] px-5 text-sm font-semibold text-[#3b4160] hover:bg-[#e8eaf7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4f46e5]">{g.label}</a>
                  ))}
                </nav>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl"><Reveal><RobotGuide appUrl={APP_URL} /></Reveal></div>
        </section>

        {FEATURE_GROUPS.map((g, gi) => (
          <section key={g.id} id={`group-${g.id}`} aria-labelledby={`h-${g.id}`} className={`scroll-mt-24 px-4 py-16 sm:px-6 lg:px-10 ${gi % 2 === 0 ? 'bg-[#f6f7fa]' : 'bg-[#ffffff]'}`}>
            <div className="mx-auto max-w-7xl">
              <Reveal><h2 id={`h-${g.id}`} className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{g.label}</h2></Reveal>
              <Stagger className="mt-8 grid gap-6 md:grid-cols-2">
                {SHOWCASE_FEATURES.filter((f) => f.group === g.id).map((f) => (
                  <StaggerItem key={f.id}>
                    <Link
                      to={featurePath(f.id)}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e6e8ee] bg-[#ffffff] transition duration-200 hover:-translate-y-1 hover:border-[#c7c3fb] hover:shadow-[0_18px_40px_rgba(16,20,38,0.10)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      <div className="relative aspect-[440/200] border-b border-[#eef0f4] bg-[#ffffff]">
                        <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#f1f3f7] px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wide text-[#5a6078]"><LiveDot /> Sample data</span>
                        <FeatureArt id={f.id} label={`${f.name}: illustration of the feature`} />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-display text-base font-bold text-[#101426]">{f.name}</h3>
                        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-[#5a6078]">{featureSummary(f)}</p>
                        <span className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[#4f46e5]">
                          View feature <ArrowRight className="h-4 w-4 transition duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
                        </span>
                      </div>
                    </Link>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </section>
        ))}
      </main>

      <SubpageFaqs />
      <Footer />
    </>
  );
}
