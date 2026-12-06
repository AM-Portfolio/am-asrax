import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight } from 'lucide-react';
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

      <header className="mx-auto max-w-7xl px-4 pb-10 pt-28 sm:px-6 lg:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-sky">Features</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-black tracking-tight text-white sm:text-6xl">What you can do in AM Investment</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
          Portfolio, market, trades and journal in one financial intelligence workspace. Pick a feature to see it as it looks in the app.
        </p>
        <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex rounded-full bg-electric-sky px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-soft-cyan">
          Open AM Investment
        </a>
      </header>

      <div className="mx-auto max-w-7xl space-y-14 px-4 pb-20 sm:px-6 lg:px-10">
        {FEATURE_GROUPS.map((g) => (
          <section key={g.id} aria-labelledby={`group-${g.id}`}>
            <h2 id={`group-${g.id}`} className="mb-5 font-display text-2xl font-bold text-white">{g.label}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SHOWCASE_FEATURES.filter((f) => f.group === g.id).map((f) => (
                <Link key={f.id} to={featurePath(f.id)} className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-electric-sky/40">
                  <div className="aspect-[16/8] overflow-hidden border-b border-white/10 bg-navy-900">
                    <img src={f.image} srcSet={hdSrcSet(f.image)} alt={f.alt} loading="lazy" decoding="async" className="h-full w-full object-cover object-left-top transition duration-500 group-hover:scale-[1.03]" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-bold text-white">{f.name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-slate-400">{featureSummary(f)}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-electric-sky">View feature <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden /></span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <SubpageFaqs />
      <Footer />
    </>
  );
}
