type AnalyticsParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

/**
 * Provider-neutral website analytics. It emits no financial or authenticated data.
 * A consent-aware provider can consume the dataLayer later without changing page code.
 */
export function track(event: string, params: AnalyticsParams = {}) {
  if (typeof window === 'undefined') return;
  const payload = { event, ...params };
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(payload);
  window.dispatchEvent(new CustomEvent('asrax:analytics', { detail: payload }));
}
