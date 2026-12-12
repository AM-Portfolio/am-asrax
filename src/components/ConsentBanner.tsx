import { useEffect, useState } from 'react';
import { ANALYTICS_ENABLED, getConsent, setConsent } from '../lib/analytics';

/** Re-open the banner from anywhere (e.g. the footer's "Cookie preferences" link). */
export const OPEN_CONSENT_EVENT = 'asrax:open-consent';

/**
 * Analytics consent prompt. Renders nothing unless an analytics provider is configured,
 * so it never appears until a Measurement ID is set.
 */
export default function ConsentBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ANALYTICS_ENABLED) return;
    if (getConsent() === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!ANALYTICS_ENABLED || !open) return null;

  const choose = (value: 'granted' | 'denied') => {
    setConsent(value);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Analytics preferences"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-2xl border border-white/15 bg-navy-900/95 p-4 text-slate-200 shadow-2xl backdrop-blur-xl sm:p-5"
    >
      <p className="text-sm leading-6">
        We use privacy-conscious analytics to understand which pages of this website are useful. It never includes your
        portfolio, trades, documents, AI conversations, or account details. See our{' '}
        <a href="/privacy-policy.html" className="text-electric-sky underline">
          Privacy Policy
        </a>
        .
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => choose('granted')}
          className="rounded-full bg-electric-sky px-5 py-2 text-sm font-semibold text-on-accent transition hover:bg-soft-cyan"
        >
          Accept analytics
        </button>
        <button
          type="button"
          onClick={() => choose('denied')}
          className="rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-slate-200 transition hover:border-electric-sky"
        >
          Decline
        </button>
      </div>
    </div>
  );
}
