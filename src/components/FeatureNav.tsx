import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { FEATURE_GROUPS, SHOWCASE_FEATURES, featurePath } from '../landing/content/featureShowcase';

/** Side map (desktop) and chip bar (mobile). Every entry is a real URL, not a #anchor. */
export default function FeatureNav({ activeId }: { activeId?: string }) {
  return (
    <>
      <nav aria-label="Features" className="sticky top-16 z-30 -mx-4 mb-3 overflow-x-auto border-b border-white/10 bg-navy-950/90 px-4 py-2 backdrop-blur lg:hidden">
        <ul className="flex gap-2 whitespace-nowrap">
          {SHOWCASE_FEATURES.map((f) => (
            <li key={f.id}>
              <Link
                to={featurePath(f.id)}
                aria-current={activeId === f.id ? 'page' : undefined}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition ${activeId === f.id ? 'border-electric-sky bg-electric-sky/15 text-white' : 'border-white/10 text-slate-300'}`}
              >
                {f.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <aside className="hidden lg:block">
        <nav aria-label="Features" className="sticky top-28">
          <Link to="/features" className="mb-4 block text-sm font-semibold text-slate-400 hover:text-white">← All features</Link>
          {FEATURE_GROUPS.map((g) => (
            <Fragment key={g.id}>
              <p className="mb-2 mt-6 text-sm font-semibold text-white first:mt-0">{g.label}</p>
              <ul className="space-y-1 border-l border-white/10">
                {SHOWCASE_FEATURES.filter((f) => f.group === g.id).map((f) => (
                  <li key={f.id}>
                    <Link
                      to={featurePath(f.id)}
                      aria-current={activeId === f.id ? 'page' : undefined}
                      className={`-ml-px block border-l py-1.5 pl-4 text-sm transition ${activeId === f.id ? 'border-electric-sky font-medium text-electric-sky' : 'border-transparent text-slate-400 hover:text-white'}`}
                    >
                      {f.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Fragment>
          ))}
        </nav>
      </aside>
    </>
  );
}
