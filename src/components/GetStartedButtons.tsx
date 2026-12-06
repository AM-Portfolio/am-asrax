import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { APP_URL } from '../landing/content/products';
import { track } from '../lib/analytics';

/** Primary "Get started free" + secondary "See plans" pair, used in the hero and CTA band. */
export default function GetStartedButtons({ location, className = '' }: { location: string; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <a
        href={APP_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track('cta_click', { cta: 'get_started', location })}
        className="inline-flex items-center gap-2 rounded-full bg-electric-sky px-6 py-3 text-sm font-bold text-on-accent shadow-[0_0_30px_rgba(56,189,248,0.3)] transition hover:bg-soft-cyan focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        Get started free <ArrowRight size={16} aria-hidden="true" />
      </a>
      <Link
        to="/subscription"
        onClick={() => track('cta_click', { cta: 'see_plans', location })}
        className="inline-flex items-center rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:border-electric-sky hover:text-electric-sky focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-sky"
      >
        See plans
      </Link>
    </div>
  );
}
