import { Helmet } from 'react-helmet-async';
import { P0_INTENTS, YMYL_DISCLAIMER } from '../landing/content/intentPages';
import { FEATURES_FAQS, leftoverFaqs } from '../landing/content/featureShowcase';
import FaqList from './FaqList';

/** Every question that is not shown beside a screenshot (watchlists, AI assistant, IPO, account, advice). */
export const FEATURE_FAQ_POOL = [...FEATURES_FAQS, ...P0_INTENTS.flatMap((p) => p.faqs)];

/** Closing FAQ for the Features page plus one FAQPage JSON-LD covering the section FAQs too. */
export default function SubpageFaqs() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FEATURE_FAQ_POOL.filter((f, i, a) => a.findIndex((g) => g.question === f.question) === i).map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24 border-t border-white/5 text-white">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>
      </Helmet>
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-electric-sky">FAQ</p>
        <h2 id="faq-heading" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">More questions</h2>
        <div className="mt-8"><FaqList faqs={leftoverFaqs(FEATURE_FAQ_POOL)} /></div>
        <p className="mt-8 text-sm leading-6 text-slate-400">{YMYL_DISCLAIMER}</p>
      </div>
    </section>
  );
}
