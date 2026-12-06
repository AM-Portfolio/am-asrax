# ASRAX SEO, Analytics, and Discovery Implementation TODO

This checklist turns `PLAN.md` into an execution sequence for `am-asrax`.

## Current baseline

- [x] Pull latest `main` branch.
- [x] Add P0 intent-page registry and reusable page template.
- [x] Add P0 routes, prerendered HTML, sitemap entries, and `llms.txt` entries.
- [x] Add FAQ JSON-LD and canonical page metadata.
- [x] Add provider-neutral analytics hooks for page views and CTA actions.
- [x] Expand local SEO verification for every P0 page.
- [x] Clone `claude-seo` under `am-asrax/claude-seo` for auditing.
- [x] Pass TypeScript lint, production build, prerender, and local SEO verification.

## Decision 1 — Choose analytics provider

Choose one before connecting a production analytics script.

### Option A — Google Analytics 4 (recommended first)

- Best Google/Search Console integration.
- Supports funnels and cross-domain tracking.
- Requires Measurement ID, consent handling, and `asrax.in` → `am.asrax.in` configuration.

### Option B — Plausible

- Simpler and privacy-first.
- Good for traffic, pages, referrers, and basic goals.
- Less detailed for product funnels and cross-domain behavior.

### Option C — Self-hosted PostHog

- Strong funnels, retention, and product analytics.
- Requires more infrastructure and privacy maintenance.
- Use later when traffic and product analytics justify the overhead.

**Selected provider:** _choose and record here_

## Phase 1 — Analytics implementation

- [ ] Add the selected provider without loading it before consent where consent is required.
- [ ] Connect the existing `src/lib/analytics.ts` `track()` abstraction.
- [ ] Track public-site events:
  - [ ] `page_view`
  - [ ] `intent_page_view`
  - [ ] `cta_click`
  - [ ] `app_link_click`
  - [ ] `pricing_view`
  - [ ] `download_click`
  - [ ] `related_intent_click`
- [ ] Track authenticated product events in the app/backend:
  - [ ] `signup_start`
  - [ ] `signup_complete`
  - [ ] `activation`
  - [ ] `first_feature_used`
- [ ] Configure cross-domain measurement if using GA4.
- [ ] Add UTM conventions for LinkedIn, articles, community posts, and campaigns.
- [ ] Confirm no portfolio, holdings, trades, documents, AI conversations, or account identifiers are sent.
- [ ] Update privacy documentation if a provider or cookie behavior changes.

## Phase 2 — Claude SEO audit

- [ ] Run a technical SEO audit against the local production build or deployed site.
- [ ] Run schema and structured-data checks.
- [ ] Run content, E-E-A-T, and YMYL checks.
- [ ] Run GEO/AI search and agent-readiness checks.
- [ ] Run SXO and conversion checks.
- [ ] Run performance and Core Web Vitals checks.
- [ ] Classify findings as P0, P1, or P2.
- [ ] Human-review all financial claims, broker statements, disclaimers, and product capabilities.
- [ ] Re-run the audit after fixes and save the report with the release notes.

## Phase 3 — P0 release gate

- [ ] `npm.cmd run lint`
- [ ] `npm.cmd run build`
- [ ] `npm.cmd run verify:seo`
- [ ] Confirm every P0 page exists in `dist`.
- [ ] Confirm every P0 page is in `public/sitemap.xml`.
- [ ] Confirm every P0 page is in `public/llms.txt`.
- [ ] Confirm every P0 page has a unique title, description, canonical URL, H1, screenshot alt text, and FAQ content.
- [ ] Confirm `am.asrax.in` is not included in the public sitemap.
- [ ] Confirm authenticated app routes are not made public or indexable.

## Phase 4 — Cloudflare and deployment

- [ ] Deploy the public site build.
- [ ] Force HTTPS and the canonical `asrax.in` host.
- [ ] Cache public assets and public HTML safely.
- [ ] Do not cache authenticated or user-specific content.
- [ ] Keep Google and AI crawlers allowed.
- [ ] Keep Cloudflare managed robots injection disabled.
- [ ] Confirm no unwanted `Content-Signal` directive is injected.
- [ ] Verify `/robots.txt`, `/sitemap.xml`, and every P0 URL over HTTPS.
- [ ] Monitor 404, 5xx, origin, cache, and tunnel errors.

## Phase 5 — Google Search Console

- [ ] Verify ownership of `asrax.in`.
- [ ] Submit `https://asrax.in/sitemap.xml`.
- [ ] Request indexing for P0 pages.
- [ ] Check indexed versus excluded pages.
- [ ] Review search impressions, clicks, CTR, position, queries, pages, country, and device.
- [ ] Review Core Web Vitals and Page Experience reports.

## Phase 6 — Monthly dashboard

Collect these from multiple sources; Search Console alone is not sufficient.

- [ ] Visitors and sessions — analytics provider.
- [ ] Top landing pages — analytics provider plus Search Console pages.
- [ ] Search impressions and clicks — Search Console.
- [ ] CTA conversion rate — analytics events.
- [ ] Sign-up conversion rate — analytics plus authenticated app/backend.
- [ ] Core Web Vitals — Search Console and PageSpeed Insights.
- [ ] 404 and 5xx count — Cloudflare/Nginx logs.
- [ ] AI/referral traffic — analytics referrers and campaign UTMs.
- [ ] Returning visitors — analytics provider.
- [ ] Record monthly findings and next fixes in `reports/seo/`.

## Phase 7 — Improvement loop

- [ ] Low impressions: improve topical coverage, internal links, and indexing.
- [ ] High impressions but low CTR: improve title and meta description.
- [ ] High traffic but low CTA clicks: improve page clarity, proof, and CTA placement.
- [ ] High CTA clicks but low sign-ups: improve app handoff, trust, and onboarding.
- [ ] Slow mobile pages: compress media, reduce JavaScript, improve caching, and retest.
- [ ] 404/5xx errors: fix links, redirects, origin, or deployment configuration.
- [ ] Weak AI visibility: improve factual answer blocks, schema, entity consistency, and external mentions.
- [ ] Re-run Claude SEO after material changes.

## Phase 8 — P1 and P2 expansion

- [ ] Start P1 only after P0 is deployed and measurable.
- [ ] Add P1 registry entries, screenshots, routes, prerendering, sitemap, `llms.txt`, and verification together.
- [ ] Repeat the same release gate and monthly measurement process.
- [ ] Add P2 pages after P1 has evidence of demand or product value.

## Immediate next action

1. Select the analytics provider above.
2. Add the provider ID through a secret/environment variable.
3. Connect the provider to `src/lib/analytics.ts`.
4. Run the first Claude SEO audit.
5. Deploy P0 after the release gate passes.
