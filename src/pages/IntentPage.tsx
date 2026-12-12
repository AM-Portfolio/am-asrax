import { ArrowRight, Check, LockKeyhole, ExternalLink } from 'lucide-react';
import Collapsible from '../components/Collapsible';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import { P0_INTENTS, YMYL_DISCLAIMER, type IntentPage as IntentPageData } from '../landing/content/intentPages';
import { useEffect } from 'react';
import { track } from '../lib/analytics';
import { hdSrcSet } from '../lib/images';

function JsonLd({ page }: { page: IntentPageData }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
  return <script type="application/ld+json">{JSON.stringify(data)}</script>;
}

export default function IntentPage({ page }: { page: IntentPageData }) {
  const accessLabel = page.access === 'guest_market' ? 'Market information is guest-browsable' : 'Sign-in required for this workspace';
  useEffect(() => {
    track('intent_page_view', { feature: page.slug, access: page.access });
  }, [page.slug, page.access]);
  const related = P0_INTENTS.filter((item) => item.path !== page.path).slice(0, 3);

  return (
    <>
      <PageSeo path={page.path} title={page.title} description={page.description} image={`https://asrax.in${page.screenshot}`} />
      <JsonLd page={page} />
      <article className="mx-auto w-full max-w-6xl px-6 pb-20 pt-28 sm:px-10">
        <header className="grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-electric-sky">AM Investment capability</p>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight text-white sm:text-6xl">{page.h1}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">{page.lead}</p>
            <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">
              {page.access === 'guest_market' ? <ExternalLink size={16} /> : <LockKeyhole size={16} />}
              <span>{accessLabel}</span>
            </div>
            {page.flagNote && <p className="mt-3 max-w-xl text-sm leading-6 text-amber-200/80 light:text-amber-800">{page.flagNote}</p>}
            <a href={`https://am.asrax.in${page.appDeepLink}`} onClick={() => track('app_link_click', { feature: page.slug, location: 'intent_hero', access: page.access })} className="mt-8 inline-flex items-center gap-2 rounded-full bg-electric-sky px-6 py-3 font-semibold text-on-accent transition hover:bg-soft-cyan">
              Open AM Investment <ArrowRight size={18} />
            </a>
          </div>
          <figure className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/20">
            <img src={page.screenshot} srcSet={hdSrcSet(page.screenshot)} alt={page.screenshotAlt} width={1024} height={506} loading="eager" className="h-auto w-full object-cover" />
            <figcaption className="px-5 py-3 text-xs text-slate-500">Illustrative product view from AM Investment.</figcaption>
          </figure>
        </header>

        <section className="mt-20 grid gap-5 md:grid-cols-3" aria-label="Key capabilities">
          {page.bullets.map((bullet) => <div key={bullet} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"><Check className="text-electric-sky" size={22} aria-hidden="true" /><p className="mt-4 font-semibold text-white">{bullet}</p></div>)}
        </section>

        <section className="mt-20 max-w-3xl" aria-labelledby="how-it-works">
          <h2 id="how-it-works" className="text-3xl font-semibold text-white">How it works</h2>
          <ol className="mt-6 space-y-4">
            {page.howItWorks.map((step, index) => <li key={step} className="flex gap-4 text-slate-300"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-electric-sky font-bold text-on-accent">{index + 1}</span><span className="pt-1 leading-7">{step}</span></li>)}
          </ol>
        </section>

        <section className="mt-20 max-w-3xl" aria-labelledby="who-for">
          <h2 id="who-for" className="text-3xl font-semibold text-white">Who it is for and what to expect</h2>
          <Collapsible label="Read more">
            {page.more.map((para) => <p key={para}>{para}</p>)}
          </Collapsible>
        </section>

        <section className="mt-20 max-w-3xl" aria-labelledby="faq">
          <h2 id="faq" className="text-3xl font-semibold text-white">Frequently asked questions</h2>
          <div className="mt-6 space-y-4">
            {page.faqs.map((faq) => <details key={faq.question} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"><summary className="cursor-pointer font-semibold text-white">{faq.question}</summary><p className="mt-3 leading-7 text-slate-300">{faq.answer}</p></details>)}
          </div>
        </section>

        <p className="mt-16 max-w-3xl text-sm leading-6 text-slate-400">{YMYL_DISCLAIMER}</p>

        <nav className="mt-16 border-t border-white/10 pt-10" aria-label="Related capabilities">
          <h2 className="text-xl font-semibold text-white">Explore related capabilities</h2>
          <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.path} to={item.path} onClick={() => track('related_intent_click', { from: page.slug, to: item.slug })} className="rounded-full border border-white/15 px-4 py-2 text-sm text-slate-300 transition hover:border-electric-sky hover:text-white">{item.h1}</Link>)}</div>
        </nav>
      </article>
      <Footer />
    </>
  );
}
