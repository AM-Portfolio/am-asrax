import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import FaqList from '../components/FaqList';
import FeatureNav from '../components/FeatureNav';
import { FEATURE_FAQ_POOL } from '../components/SubpageFaqs';
import {
  FEATURE_GROUPS, SHOWCASE_FEATURES, type ShowcaseFeature, SHOWCASE_NOTE, featureMetaDescription, featurePath, featureSummary, featureTitle, sectionFaqs,
} from '../landing/content/featureShowcase';
import { hdSrcSet } from '../lib/images';
import { track } from '../lib/analytics';
import { APP_URL } from '../landing/content/products';

const SITE = 'https://asrax.in';
const ld = (o: unknown) => JSON.stringify(o).replaceAll('<', '\\u003c');

export default function FeaturePage({ feature: f }: { feature: ShowcaseFeature }) {
  const i = SHOWCASE_FEATURES.findIndex((x) => x.id === f.id);
  const prev = SHOWCASE_FEATURES[i - 1];
  const next = SHOWCASE_FEATURES[i + 1];
  const faqs = sectionFaqs(f.id, FEATURE_FAQ_POOL);
  const group = FEATURE_GROUPS.find((g) => g.id === f.group)?.label;

  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Features', item: `${SITE}/features` },
      { '@type': 'ListItem', position: 3, name: f.name, item: `${SITE}${featurePath(f.id)}` },
    ],
  };
  const faqLd = faqs.length && {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((q) => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } })),
  };

  return (
    <>
      <PageSeo path={featurePath(f.id)} title={featureTitle(f)} description={featureMetaDescription(f)} image={`${SITE}${f.image}`} />
      <Helmet>
        <script type="application/ld+json">{ld(crumbs)}</script>
        {faqLd && <script type="application/ld+json">{ld(faqLd)}</script>}
      </Helmet>

      <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-10">
        <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
          <FeatureNav activeId={f.id} />
          <article>
            <nav aria-label="Breadcrumb" className="text-sm text-slate-400">
              <Link to="/features" className="hover:text-white">Features</Link> <span aria-hidden>/</span> <span className="text-slate-200">{f.name}</span>
            </nav>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-electric-sky">{group}</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-black tracking-tight text-white sm:text-5xl">{f.heading}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">{f.description}</p>

            <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-navy-900 shadow-[0_30px_80px_rgba(0,0,0,0.4)]">
              <img src={f.image} srcSet={hdSrcSet(f.image)} alt={f.alt} width={1280} height={612} decoding="async" className="h-auto w-full" />
            </div>

            <ul className="mt-8 grid max-w-3xl gap-x-8 gap-y-3 sm:grid-cols-2">
              {f.bullets.map((b) => (
                <li key={b} className="flex gap-3 text-sm leading-6 text-slate-300">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-electric-sky" aria-hidden />
                  {b}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('cta_click', { cta: 'open_in_app', location: `feature_${f.id}` })}
                className="inline-flex rounded-full bg-electric-sky px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-soft-cyan"
              >
                Open AM Investment
              </a>
              {f.learnMore && (
                <Link to={f.learnMore.href} className="inline-flex items-center gap-2 text-sm font-semibold text-electric-sky hover:text-soft-cyan">
                  {f.learnMore.label} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
            </div>

            {faqs.length > 0 && (
              <section aria-labelledby="feature-faq" className="mt-14">
                <h2 id="feature-faq" className="mb-4 font-display text-2xl font-bold text-white">Common questions</h2>
                <FaqList faqs={faqs} />
              </section>
            )}

            <section aria-labelledby="more-features" className="mt-14 border-t border-white/10 pt-8">
              <h2 id="more-features" className="mb-4 font-display text-2xl font-bold text-white">More AM Investment features</h2>
              <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {SHOWCASE_FEATURES.filter((o) => o.id !== f.id).map((o) => (
                  <li key={o.id} className="text-sm leading-6 text-slate-400">
                    <Link to={featurePath(o.id)} className="font-semibold text-electric-sky hover:text-soft-cyan">{o.name}</Link>: {featureSummary(o)}
                  </li>
                ))}
              </ul>
            </section>

            <nav aria-label="More features" className="mt-10 grid gap-4 sm:grid-cols-2">
              {prev ? (
                <Link to={featurePath(prev.id)} className="group rounded-2xl border border-white/10 p-5 transition hover:border-electric-sky/40">
                  <span className="flex items-center gap-2 text-xs text-slate-400"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Previous</span>
                  <span className="mt-1 block font-semibold text-white">{prev.name}</span>
                </Link>
              ) : <span />}
              {next && (
                <Link to={featurePath(next.id)} className="group rounded-2xl border border-white/10 p-5 text-right transition hover:border-electric-sky/40">
                  <span className="flex items-center justify-end gap-2 text-xs text-slate-400">Next <ArrowRight className="h-3.5 w-3.5" aria-hidden /></span>
                  <span className="mt-1 block font-semibold text-white">{next.name}</span>
                </Link>
              )}
            </nav>
            <p className="mt-8 text-xs leading-5 text-slate-500">{SHOWCASE_NOTE}</p>
          </article>
        </div>
      </div>
      <Footer />
    </>
  );
}
