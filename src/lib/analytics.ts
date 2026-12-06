/**
 * Website analytics for asrax.in (public marketing site only).
 *
 * Privacy rules enforced in code, not by convention:
 *  - Only events listed in EVENT_SCHEMA are accepted; only the listed fields are kept.
 *  - Query strings are never sent, except utm_* campaign parameters (see sanitizePath).
 *  - Referral codes, emails, user/account ids, portfolio, holdings, trades, documents and
 *    AI-conversation content are never accepted — unknown keys are dropped.
 *  - The provider (GA4) is not loaded and nothing is sent to it until the visitor accepts.
 *  - With no VITE_ANALYTICS_ID configured, nothing is ever loaded.
 */
type Primitive = string | number | boolean;
type AnalyticsParams = Record<string, Primitive | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const MEASUREMENT_ID = (import.meta.env.VITE_ANALYTICS_ID ?? '').trim();
/** Domains that share a GA4 client id so signup funnels can be stitched across asrax.in → am.asrax.in. */
const LINKER_DOMAINS = ['asrax.in', 'am.asrax.in'];

export const ANALYTICS_ENABLED = /^G-[A-Z0-9]{6,}$/i.test(MEASUREMENT_ID);

/** Allow-list: event name → permitted parameter names. Anything else is dropped. */
const EVENT_SCHEMA: Record<string, readonly string[]> = {
  page_view: ['path', 'utm_source', 'utm_medium', 'utm_campaign'],
  intent_page_view: ['feature', 'access'],
  cta_click: ['cta', 'location'],
  app_link_click: ['feature', 'location', 'access'],
  pricing_view: [],
  download_click: ['has_ref'],
  related_intent_click: ['from', 'to'],
  store_click: ['store', 'location'],
};

const MAX_VALUE_LENGTH = 100;
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const;

function clean(value: unknown): Primitive | undefined {
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (typeof value !== 'string') return undefined;
  // Defence in depth: never forward anything that looks like an email address.
  if (value.includes('@')) return undefined;
  return value.slice(0, MAX_VALUE_LENGTH);
}

/** Returns allow-listed, sanitised params, or null if the event is not allowed. */
export function sanitizeEvent(event: string, params: AnalyticsParams = {}) {
  const allowed = EVENT_SCHEMA[event];
  if (!allowed) return null;
  const out: Record<string, Primitive> = {};
  for (const key of allowed) {
    const value = clean(params[key]);
    if (value !== undefined) out[key] = value;
  }
  return out;
}

/** Path only (no query string/hash) plus utm_* campaign tags parsed from the query. */
export function pageViewParams(pathname: string, search: string): AnalyticsParams {
  const params: AnalyticsParams = { path: pathname };
  const query = new URLSearchParams(search);
  for (const key of UTM_KEYS) {
    const value = query.get(key);
    if (value) params[key] = value;
  }
  return params;
}

// ── Consent ────────────────────────────────────────────────────────────────
export type Consent = 'granted' | 'denied' | null;
const CONSENT_KEY = 'asrax-analytics-consent';
let loaded = false;

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: 'granted' | 'denied') {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* storage unavailable — choice applies to this page view only */
  }
  if (value === 'granted') loadProvider();
  else unloadProvider();
  window.dispatchEvent(new CustomEvent('asrax:consent', { detail: value }));
}

function loadProvider() {
  if (!ANALYTICS_ENABLED || loaded || typeof document === 'undefined') return;
  loaded = true;
  window.dataLayer = window.dataLayer ?? [];
  // Must be a real `arguments` object for gtag.js, hence the function declaration.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    (window.dataLayer as unknown[]).push(arguments);
  };
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  });
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, {
    send_page_view: false, // page views are sent explicitly through track()
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    linker: { domains: LINKER_DOMAINS },
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

function unloadProvider() {
  if (!ANALYTICS_ENABLED) return;
  // Opt out for this and future page loads; GA's own property-scoped switch.
  (window as unknown as Record<string, boolean>)[`ga-disable-${MEASUREMENT_ID}`] = true;
}

/** Call once at startup: loads the provider only if the visitor previously accepted. */
export function initAnalytics() {
  if (!ANALYTICS_ENABLED) return;
  if (getConsent() === 'granted') loadProvider();
  else if (getConsent() === 'denied') unloadProvider();
}

// ── Public API ─────────────────────────────────────────────────────────────
/**
 * Emits a sanitised event. The local `asrax:analytics` browser event and dataLayer-free
 * debug hook are always available; the third-party provider only receives it after consent.
 */
export function track(event: string, params: AnalyticsParams = {}) {
  if (typeof window === 'undefined') return;
  const safe = sanitizeEvent(event, params);
  if (!safe) return;
  window.dispatchEvent(new CustomEvent('asrax:analytics', { detail: { event, ...safe } }));
  if (ANALYTICS_ENABLED && getConsent() === 'granted' && window.gtag) {
    window.gtag('event', event, safe);
  }
}
