import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Footer from '../components/Footer';
import GetStartedButtons from '../components/GetStartedButtons';
import PageSeo from '../components/PageSeo';
import StoreBadges from '../components/StoreBadges';
import { GUIDE } from '../landing/content/guide';
import { YMYL_DISCLAIMER } from '../landing/content/intentPages';

export default function GuidePage() {
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: GUIDE.faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: GUIDE.h1,
    description: GUIDE.description,
    dateModified: GUIDE.updated,
    datePublished: GUIDE.updated,
    mainEntityOfPage: `https://asrax.in${GUIDE.path}`,
    author: { '@type': 'Organization', name: 'ASRAX Technologies', url: 'https://asrax.in/' },
    publisher: { '@id': 'https://asrax.in/#organization' },
  };
  return (
    <>
      <PageSeo path={GUIDE.path} title={GUIDE.title} description={GUIDE.description} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
        <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
      </Helmet>
      <article className="mx-auto w-full max-w-4xl px-6 pb-20 pt-28 sm:px-10">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-electric-sky">Guide</p>
        <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">{GUIDE.h1}</h1>
        <p className="mt-6 text-lg leading-8 text-slate-300">{GUIDE.lead}</p>
        <p className="mt-2 text-sm text-slate-500">Last updated {GUIDE.updated}</p>

        <ol className="mt-12 space-y-6">
          {GUIDE.criteria.map((c, i) => (
            <li key={c.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <h2 className="flex items-center gap-3 text-xl font-semibold text-white">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-electric-sky text-sm font-bold text-on-accent">{i + 1}</span>
                {c.title}
              </h2>
              <p className="mt-3 leading-7 text-slate-300">{c.why}</p>
              <p className="mt-3 leading-7 text-slate-200">
                <strong className="text-white">How AM Investment approaches it: </strong>
                {c.how}{' '}
                {c.href.endsWith('.html') ? (
                  <a href={c.href} className="text-electric-sky underline">Read more</a>
                ) : (
                  <Link to={c.href} className="inline-flex items-center gap-1 text-electric-sky underline">Learn more <ArrowRight size={14} aria-hidden="true" /></Link>
                )}
              </p>
            </li>
          ))}
        </ol>

        <section className="mt-14 rounded-2xl border border-electric-sky/30 bg-electric-sky/5 p-6 sm:p-8" aria-labelledby="try-it">
          <h2 id="try-it" className="text-2xl font-semibold text-white">Try AM Investment</h2>
          <p className="mt-2 text-slate-300">Start on the Free plan on the web, Android or iPhone, and judge it against the checklist.</p>
          <GetStartedButtons location="guide" className="mt-5" />
          <StoreBadges location="guide" className="mt-6" />
        </section>

        <section className="mt-14" aria-labelledby="guide-faq">
          <h2 id="guide-faq" className="text-3xl font-semibold text-white">Frequently asked questions</h2>
          <div className="mt-6 space-y-4">
            {GUIDE.faqs.map((f) => (
              <details key={f.question} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <summary className="cursor-pointer font-semibold text-white">{f.question}</summary>
                <p className="mt-3 leading-7 text-slate-300">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
        <p className="mt-12 text-sm leading-6 text-slate-400">{YMYL_DISCLAIMER}</p>
      </article>
      <Footer />
    </>
  );
}
