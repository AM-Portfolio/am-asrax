import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { HOME_FAQS, type FaqItem } from '../content/faq';
import { YMYL_DISCLAIMER } from '../content/intentPages';

/** Frequently asked questions for the home page, with matching FAQPage JSON-LD. */
export default function FaqSection({
  faqs = HOME_FAQS,
  intro = 'Quick answers about ASRAX and AM Investment.',
}: { faqs?: FaqItem[]; intro?: string } = {}) {
  const { hash } = useLocation();

  // Deep link /#faq: wait for the pinned landing layout to settle, then scroll.
  useEffect(() => {
    if (hash !== '#faq') return;
    const t = window.setTimeout(() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }), 700);
    return () => window.clearTimeout(t);
  }, [hash]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 border-t border-white/5 bg-navy-950 text-white">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-20 lg:px-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-electric-sky">FAQ</p>
        <h2 id="faq-heading" className="font-display text-3xl font-bold sm:text-4xl">
          Frequently asked questions
        </h2>
        <p className="mt-3 max-w-2xl text-slate-300">{intro}</p>

        <div className="mt-6 space-y-3 sm:mt-10">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition open:border-electric-sky/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <Plus size={18} aria-hidden="true" className="shrink-0 text-electric-sky transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-3 leading-7 text-slate-300">{faq.answer}</p>
            </details>
          ))}
        </div>

        <p className="mt-8 text-sm leading-6 text-slate-400">{YMYL_DISCLAIMER}</p>
      </div>
    </section>
  );
}
