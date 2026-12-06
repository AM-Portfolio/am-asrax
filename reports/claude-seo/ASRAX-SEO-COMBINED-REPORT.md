# ASRAX SEO — Combined Executive Summary Report

**Prepared by:** Claude SEO (claude-seo v2.7.1) + Claude Code  
**Audit date:** 2026-12-05  
**Domains audited:** asrax.in (public site) · am.asrax.in (authenticated app)

---

## Overall Status

| Domain | Health Score | Grade | Primary Risk |
|---|---|---|---|
| asrax.in (public) | 38/100 | D | nginx breaks all pages in production |
| am.asrax.in (app) | 12/100 | F | No robots.txt — authenticated routes crawlable |

**Combined deployment risk: HIGH**  
Both domains need fixes before the P0 wave can be safely deployed and before the authenticated app is adequately protected from indexing.

---

## What is Public on asrax.in

The public marketing site is designed with correct SEO intent: each P0 page covers a specific user job (paper trading, portfolio tracking, trade journal, etc.), has unique metadata, FAQ schema, YMYL disclaimers, and no fake financial claims.

**Currently live (pre-P0 wave):**
- `/` — Brand homepage
- `/about` — Company mission *(accessible only via direct URL — 301 redirect bug prevents crawling)*
- `/features` — Features hub *(same redirect bug)*
- `/subscription` — Pricing/plans *(same redirect bug)*
- `/am-investment` — Product summary *(same redirect bug)*
- `/careers` — Open roles *(same redirect bug)*
- `/privacy-policy.html` — ✅ Accessible
- `/terms-of-service.html` — ✅ Accessible

**Built locally, not yet deployed (P0 wave):**
- `/paper-trading` · `/portfolio-tracker` · `/trade-journal` · `/stock-market` · `/stock-analysis` · `/watchlist` · `/ai-investing-assistant` · `/mutual-funds` · `/ipo`

---

## What is Private on am.asrax.in

`am.asrax.in` is a login-required Flutter/Dart web application. This audit did not access any authenticated content. The private surfaces include:

- Portfolio holdings, allocation, value, P&L
- Trade journal, calendar, analysis
- Paper trading workspace
- AI Chat with financial widgets
- Document Intelligence import (broker PDFs, Gmail)
- Subscription management
- Market dashboard (most surfaces), analysis (Equity Insider), watchlist saving, charts

**Public (unauthenticated) in-app surfaces (from PLAN.md):**
- `/app/market/dashboard` — market overview (guest-browsable)
- `/app/market/equity-insider` — stock analysis (guest-browsable)
- `/app/market/watch-list` — watchlist browsing (guest-browsable)
- Market context, heatmaps, movers

---

## Accidental Indexing Risk

| Risk | Current State | Severity |
|---|---|---|
| am.asrax.in in asrax.in sitemap | ❌ Not present | ✅ No risk |
| am.asrax.in in asrax.in llms.txt | Only as "login-required app" note | ✅ No risk |
| am.asrax.in routes crawlable | ✅ All routes return 200 HTML with no robots.txt | 🔴 HIGH |
| Authenticated user data in crawlable HTML | No — Flutter WASM required to render data | 🟡 Moderate |
| Login page indexable | No noindex, no robots.txt | 🟡 Moderate |
| App route structure discoverable | /app/portfolio etc. in URLs | 🟡 Moderate |

---

## P0 Issues (Must Fix Before or During P0 Deploy)

### For asrax.in

| ID | Issue | Fix | Effort |
|---|---|---|---|
| F01 | nginx `port_in_redirect` breaks all directory pages → 301 to unreachable `http://asrax.in:8080/` | Add `port_in_redirect off;` to `nginx.conf` server block | 2 min |
| F02 | P0 wave (9 intent pages) not deployed | Deploy after F01 + F03 fixed | 1 deploy |
| F03 | `market-overview.webp` missing — broken images on /stock-market, /ipo | Change reference to `.png` in `src/landing/content/intentPages.ts` lines 71 & 126 | 2 min |

### For am.asrax.in

| ID | Issue | Fix | Effort |
|---|---|---|---|
| AM-F01 | No robots.txt — all app routes open to crawling | Add `web/robots.txt`: `User-agent: * / Disallow: /` | 2 min |
| AM-F02 | No `meta robots noindex` | Add `<meta name="robots" content="noindex, nofollow">` to Flutter `web/index.html` | 1 min |
| AM-F03 | No `X-Robots-Tag` HTTP header | Add via nginx or Cloudflare Transform Rules | 5 min |

---

## P1 Issues (Fix Within 1 Week of Deploy)

### For asrax.in

| ID | Issue | Fix |
|---|---|---|
| F04 | Broken Cloudflare email obfuscation links in legal pages (404) | Cloudflare → Scrape Shield → Email Obfuscation → Off |
| F05 | FAQPage JSON-LD not in prerendered HTML (only in React runtime) | Add FAQ JSON-LD injection to `prerender.mjs` |
| F06 | Description mismatch: `prerender.mjs` vs `intentPages.ts` | Sync descriptions in `prerender.mjs` |
| F07 | Missing HSTS, CSP, X-Content-Type-Options security headers | nginx `add_header` or Cloudflare Transform Rules |
| F08 | TLS certificate expires in 43 days | Confirm certbot auto-renewal |
| F09 | Homepage: 51 words pre-JS (very thin without JavaScript) | Expand `#seo-static` block in `prerender.mjs` |
| F12 | No funnel analytics beyond Cloudflare session metrics | Connect GA4 or Plausible to `analytics.ts` |
| F13 | Prerendered nav missing P0 intent page links | Add intent page links to `seoBlock()` in `prerender.mjs` |

### For am.asrax.in

| ID | Issue | Fix |
|---|---|---|
| AM-F04 | Generic title/description ("AM Investment Platform") | Improve title in Flutter `web/index.html` |
| AM-F05 | No canonical URL | Add `<link rel="canonical">` to Flutter `web/index.html` |
| AM-F06 | Missing HSTS, CSP, X-Content-Type-Options | nginx or Cloudflare Transform Rules |
| AM-F07 | `Cache-Control: no-store` on all responses including static assets | Per-path cache policies in nginx |
| AM-F08 | TLS expires in 43 days (same cert as asrax.in) | Shared fix |

---

## P2 Issues (Post-Wave-1)

### For asrax.in

| ID | Issue |
|---|---|
| F14 | `SoftwareApplication.featureList` missing from JSON-LD |
| F15 | Generic OG image on intent pages (not page-specific screenshots) |
| F16 | Soft-404 for unknown paths (no noindex 404 route) |
| F17 | Missing `key` prop on Route.map in App.tsx |

### For am.asrax.in

| ID | Issue |
|---|---|
| AM-F09 | No Open Graph / Twitter Card tags |
| AM-F10 | No llms.txt (AI crawlers have no guidance) |
| AM-F11 | `www.am.asrax.in` not covered by TLS cert |

---

## Cloudflare / Deployment Risks

| Risk | Status | Action |
|---|---|---|
| Managed robots injection (Content-Signal) | ❌ Not injected — SAFE ✅ | Keep AI Crawl Control injection OFF |
| Email Address Obfuscation | ✅ Active but creating broken links | Disable — Cloudflare → Scrape Shield |
| `port_in_redirect` sending port 8080 in Location header | 🔴 ACTIVE BUG | Fix in nginx.conf |
| Cache-Control on asrax.in assets | ✅ Correct (1y for hashed assets) | No action |
| Cache-Control on am.asrax.in | ⚠️ no-store everywhere | Fix per-path in nginx |
| Cloudflare Web Analytics | ✅ Active | No action — complement with GA4/Plausible for funnel events |
| TLS auto-renewal | ⚠️ Expires 43 days | Verify certbot renewal |

---

## What Requires Google Search Console or Analytics Credentials

| Action | Requires | When |
|---|---|---|
| Submit sitemap after P0 deploy | GSC ownership verification of asrax.in | After deploy |
| Request URL indexing for 9 P0 pages | GSC | After deploy |
| Monitor impressions, clicks, CTR by page | GSC | After indexing (1–2 weeks) |
| Core Web Vitals field data (CrUX) | Google API key or GSC | After 28-day CrUX data collection |
| Analytics funnel (cta_click, sign-up) | GA4 or Plausible account | Before deploy is preferable |
| PageSpeed Insights (rate limited) | Google API key | After deploy |
| AI prompt matrix (ChatGPT, Gemini, Perplexity) | Manual testing | After Wave 1 live for 2+ weeks |

---

## What Should NOT Be Changed

1. `robots.txt` on asrax.in — `User-agent: * Allow: /` is correct. All public pages should be crawlable.
2. Cloudflare managed robots injection — keep OFF for asrax.in.
3. `am.asrax.in` routes in public sitemap — should remain absent.
4. `am.asrax.in` as a marketing/SEO page — private app routes must never be publicly indexed.
5. YMYL disclaimers on intent pages — accurately reflect that ASRAX is not a broker, provides no advice, and simulates only.
6. Analytics filtering — no portfolio, holdings, trade, document, or AI conversation data in analytics events.

---

## Recommended Implementation Order

```
Day 0  (pre-deploy, 30 min)
  ├── nginx.conf: port_in_redirect off        [asrax.in — BLOCKS DEPLOY]
  ├── intentPages.ts: market-overview.webp→.png   [asrax.in — BLOCKS DEPLOY]
  ├── prerender.mjs: sync descriptions        [asrax.in]
  ├── prerender.mjs: add P0 nav links         [asrax.in]
  ├── prerender.mjs: add FAQPage JSON-LD      [asrax.in]
  └── build + verify:seo (must pass 0 fails)

Day 1  (deploy)
  ├── Deploy asrax.in P0 build
  └── Verify all 9 intent page canonicals resolve correctly

Day 1  (am.asrax.in — same deploy)
  ├── Add web/robots.txt: Disallow: /
  ├── Add <meta name="robots" content="noindex"> to web/index.html
  ├── Add X-Robots-Tag via nginx or Cloudflare
  └── Deploy am.asrax.in

Days 2–7 (ops)
  ├── Cloudflare: disable Email Obfuscation for asrax.in
  ├── GSC: submit sitemap, request indexing for 9 P0 URLs
  ├── Connect analytics provider (GA4 or Plausible)
  ├── Add security headers (HSTS, CSP, XCO) to both domains
  └── Confirm TLS auto-renewal

Week 2–4 (measurement)
  ├── GSC: check indexing status of P0 pages
  ├── Analytics: verify CTA events firing
  ├── Run PageSpeed Insights after deploy
  └── First AI prompt matrix: "What is ASRAX / AM Investment?"

Month 2+ (wave expansion)
  ├── Ship P1 wave (9 more intent pages)
  ├── Off-site seeding: LinkedIn posts per P0 URL cluster
  └── Monthly GSC + AI visibility review
```

---

## Top 5 Fixes for Each Domain

### asrax.in

1. `port_in_redirect off` in nginx.conf (unblocks all pages for crawlers)
2. Deploy P0 wave (9 intent pages go live with correct metadata)
3. Connect GA4 or Plausible (enables funnel measurement before first traffic)
4. Add FAQPage JSON-LD to prerendered HTML (improves AI/structured-data crawling)
5. Add security headers via Cloudflare (HSTS, CSP, X-Content-Type-Options)

### am.asrax.in

1. Add `web/robots.txt` with `Disallow: /` (prevents crawl of authenticated routes)
2. Add `<meta name="robots" content="noindex, nofollow">` (defense-in-depth noindex)
3. Add `X-Robots-Tag: noindex` HTTP header (server-level protection)
4. Add security headers (HSTS, CSP, X-Frame-Options)
5. Fix per-path caching (long cache for hashed assets, no-store for HTML only)

---

## Report Files

| File | Location |
|---|---|
| asrax.in Full Report (Markdown) | `reports/claude-seo/asrax-in/FULL-AUDIT-REPORT.md` |
| asrax.in Action Plan (Markdown) | `reports/claude-seo/asrax-in/ACTION-PLAN.md` |
| asrax.in Audit Data (JSON) | `reports/claude-seo/asrax-in/audit-data.json` |
| asrax.in Interactive Report (HTML) | `reports/claude-seo/asrax-in/SEO-Audit-Report-asrax.in-full.html` |
| am.asrax.in Full Report (Markdown) | `reports/claude-seo/am-asrax-in/FULL-AUDIT-REPORT.md` |
| am.asrax.in Action Plan (Markdown) | `reports/claude-seo/am-asrax-in/ACTION-PLAN.md` |
| am.asrax.in Audit Data (JSON) | `reports/claude-seo/am-asrax-in/audit-data.json` |
| am.asrax.in Interactive Report (HTML) | `reports/claude-seo/am-asrax-in/SEO-Audit-Report-am.asrax.in-full.html` |
| Combined Executive Summary (Markdown) | `reports/claude-seo/ASRAX-SEO-COMBINED-REPORT.md` |
| Combined Executive Summary (HTML) | `reports/claude-seo/ASRAX-SEO-COMBINED-REPORT.html` |

### PDF Generation Note

WeasyPrint requires GTK/Pango system libraries (`libgobject-2.0-0`) which are not available in this Windows environment without MSYS2. To generate PDFs from the HTML reports:

1. Open each `.html` file in Chrome or Edge
2. Press `Ctrl+P` → Change destination to "Save as PDF"
3. Enable "Background graphics" in More settings
4. Save

Alternatively, install MSYS2 and run: `pacman -S mingw-w64-ucrt-x86_64-pango` then re-run `google_report.py --format pdf`.
