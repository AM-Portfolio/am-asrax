import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import { Helmet } from 'react-helmet-async';
import SubpageFaqs from '../components/SubpageFaqs';
import FeatureShowcase from '../components/FeatureShowcase';
import { SHOWCASE_FEATURES } from '../landing/content/featureShowcase';
import { APP_URL } from '../landing/content/products';

const ITEM_LIST = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'AM Investment features',
  itemListElement: SHOWCASE_FEATURES.map((f, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: f.name,
    url: `https://asrax.in/features#${f.id}`,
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
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-black tracking-tight text-white sm:text-6xl">
          What you can do in AM Investment
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
          Portfolio, market, trades and journal in one financial intelligence workspace. Here is each part, as it looks in the app.
        </p>
        <a
          href={APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex rounded-full bg-electric-sky px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-soft-cyan"
        >
          Open AM Investment
        </a>
      </header>

      <FeatureShowcase />

      <SubpageFaqs />
      <Footer />
    </>
  );
}
