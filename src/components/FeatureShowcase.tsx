import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { FEATURE_GROUPS, SHOWCASE_FEATURES, SHOWCASE_NOTE, sectionFaqs } from '../landing/content/featureShowcase';
import { FEATURE_FAQ_POOL } from './SubpageFaqs';
import FaqList from './FaqList';
import { hdSrcSet } from '../lib/images';
import { track } from '../lib/analytics';

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash && ids.includes(hash)) {
      setActive(hash);
      // Late-loading images shift the layout, so jump again once the page has settled.
      window.setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 400);
    }
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -65% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids]);
  return active;
}

export default function FeatureShowcase() {
  const ids = SHOWCASE_FEATURES.map((f) => f.id);
  const active = useActiveSection(ids);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-10">
      {/* Mobile: sticky chip bar */}
      <nav
        aria-label="Feature sections"
        className="sticky top-16 z-30 -mx-4 mb-8 overflow-x-auto border-b border-white/10 bg-navy-950/90 px-4 py-3 backdrop-blur lg:hidden"
      >
        <ul className="flex gap-2 whitespace-nowrap">
          {SHOWCASE_FEATURES.map((f) => (
            <li key={f.id}>
              <a
                href={`#${f.id}`}
                aria-current={active === f.id ? 'true' : undefined}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
                  active === f.id ? 'border-electric-sky bg-electric-sky/15 text-white' : 'border-white/10 text-slate-300'
                }`}
              >
                {f.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
        {/* Desktop: sticky side map */}
        <aside className="hidden lg:block">
          <nav aria-label="Feature sections" className="sticky top-28">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">On this page</p>
            {FEATURE_GROUPS.map((g) => (
              <Fragment key={g.id}>
                <p className="mb-2 mt-6 text-sm font-semibold text-white first:mt-0">{g.label}</p>
                <ul className="space-y-1 border-l border-white/10">
                  {SHOWCASE_FEATURES.filter((f) => f.group === g.id).map((f) => (
                    <li key={f.id}>
                      <a
                        href={`#${f.id}`}
                        aria-current={active === f.id ? 'true' : undefined}
                        className={`-ml-px block border-l py-1.5 pl-4 text-sm transition ${
                          active === f.id
                            ? 'border-electric-sky font-medium text-electric-sky'
                            : 'border-transparent text-slate-400 hover:text-white'
                        }`}
                      >
                        {f.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </Fragment>
            ))}
          </nav>
        </aside>

        <div className="space-y-20 sm:space-y-28">
          {SHOWCASE_FEATURES.map((f, i) => (
            <section key={f.id} id={f.id} aria-labelledby={`${f.id}-title`} className="scroll-mt-32">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-sky">
                {String(i + 1).padStart(2, '0')} · {FEATURE_GROUPS.find((g) => g.id === f.group)?.label}
              </p>
              <h2 id={`${f.id}-title`} className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {f.heading}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">{f.description}</p>

              <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-navy-900 shadow-[0_30px_80px_rgba(0,0,0,0.4)]">
                <img
                  src={f.image}
                  srcSet={hdSrcSet(f.image)}
                  alt={f.alt}
                  width={1280}
                  height={612}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="h-auto w-full"
                />
              </div>

              <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <ul className="grid max-w-3xl gap-x-8 gap-y-3 sm:grid-cols-2">
                  {f.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-sm leading-6 text-slate-300">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-electric-sky" aria-hidden />
                      {b}
                    </li>
                  ))}
                </ul>
                {f.learnMore && (
                  <Link
                    to={f.learnMore.href}
                    onClick={() => track('related_intent_click', { from: 'features', to: f.id })}
                    className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-electric-sky hover:text-soft-cyan"
                  >
                    {f.learnMore.label} <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
              </div>
              {sectionFaqs(f.id, FEATURE_FAQ_POOL).length > 0 && (
                <div className="mt-10">
                  <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.15em] text-slate-400">{f.name}: common questions</h3>
                  <FaqList faqs={sectionFaqs(f.id, FEATURE_FAQ_POOL)} />
                </div>
              )}
            </section>
          ))}
          <p className="border-t border-white/10 pt-6 text-xs leading-5 text-slate-500">{SHOWCASE_NOTE}</p>
        </div>
      </div>
    </div>
  );
}
