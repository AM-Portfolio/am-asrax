import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import Footer from '../components/Footer';
import PageSeo from '../components/PageSeo';
import FaqList from '../components/FaqList';
import FeatureNav from '../components/FeatureNav';
import DeviceShots from '../components/DeviceShots';
import { FEATURE_FAQ_POOL } from '../components/SubpageFaqs';
import {
  FEATURE_GROUPS, SHOWCASE_FEATURES, type ShowcaseFeature, SHOWCASE_NOTE, featureMetaDescription, featurePath, featureSummary, featureTitle, sectionFaqs,
} from '../landing/content/featureShowcase';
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

      <div className="mx-auto max-w-7xl px-4 pb-12 pt-3 sm:px-6 sm:pb-20 sm:pt-24 lg:px-10">
        <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
          <FeatureNav activeId={f.id} />
          <article>
            <nav aria-label="Breadcrumb" className="text-sm text-slate-400">
              <Link to="/features" className="hover:text-white">Features</Link> <span aria-hidden>/</span> <span className="text-slate-200">{f.name}</span>
            </nav>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-electric-sky sm:mt-6">{group}</p>
            <h1 className="mt-2 max-w-3xl font-display text-3xl font-black tracking-tight text-white sm:mt-3 sm:text-5xl">{f.heading}</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300 sm:mt-5 sm:text-lg sm:leading-8">{f.description}</p>

            <div className="mt-5 sm:mt-8"><DeviceShots web={f.image} mobile={f.imageMobile} alt={f.alt} eager /></div>

            <ul className="mt-5 grid max-w-3xl gap-x-8 gap-y-3 sm:mt-8 sm:grid-cols-2">
              {f.bullets.map((b) => (
                <li key={b} className="flex gap-3 text-sm leading-6 text-slate-300">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-electric-sky" aria-hidden />
                  {b}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-8">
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
              <section aria-labelledby="feature-faq" className="mt-8 sm:mt-14">
                <h2 id="feature-faq" className="mb-4 font-display text-2xl font-bold text-white">Common questions</h2>
                <FaqList faqs={faqs} />
              </section>
            )}

            <section aria-labelledby="more-features" className="mt-8 border-t border-white/10 pt-5 sm:mt-14 sm:pt-8">
              <h2 id="more-features" className="mb-3 font-display text-xl font-bold text-white sm:mb-4 sm:text-2xl">More AM Investment features</h2>
              <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2 sm:gap-y-3">
                {SHOWCASE_FEATURES.filter((o) => o.id !== f.id).map((o) => (
                  <li key={o.id} className="text-sm leading-6 text-slate-400">
                    <Link to={featurePath(o.id)} className="font-semibold text-electric-sky hover:text-soft-cyan">{o.name}</Link>
                    <span className="hidden sm:inline">: {featureSummary(o)}</span>
                  </li>
                ))}
              </ul>
            </section>

            {(prev || next) && (
              <nav aria-label="Previous and next feature" className="mt-6 flex overflow-hidden rounded-2xl border border-white/10 sm:mt-10">
                {prev ? (
                  <Link to={featurePath(prev.id)} className="flex min-h-12 min-w-0 flex-1 items-center gap-2 px-4 py-3 transition hover:bg-white/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-electric-sky">
                    <ArrowLeft className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                    <span className="min-w-0">
                      <span className="block text-xs text-slate-400">Previous</span>
                      <span className="block truncate font-semibold text-white">{prev.name}</span>
                    </span>
                  </Link>
                ) : <span className="flex-1" />}
                {prev && next ? <span className="w-px self-stretch bg-white/10" aria-hidden /> : null}
                {next ? (
                  <Link to={featurePath(next.id)} className="flex min-h-12 min-w-0 flex-1 items-center justify-end gap-2 px-4 py-3 text-right transition hover:bg-white/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-electric-sky">
                    <span className="min-w-0">
                      <span className="block text-xs text-slate-400">Next</span>
                      <span className="block truncate font-semibold text-white">{next.name}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                  </Link>
                ) : null}
              </nav>
            )}
            <p className="mt-5 text-xs leading-5 text-slate-500 sm:mt-8">{SHOWCASE_NOTE}</p>
          </article>
        </div>
      </div>
      <Footer />
    </>
  );
}
