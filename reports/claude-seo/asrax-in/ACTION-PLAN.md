# asrax.in — SEO Action Plan

**Generated:** 2026-12-05  
**Auditor:** Claude SEO (claude-seo v2.7.1) + Claude Code

---

## Phase 0 — Unblock production NOW (before any deploy)

These two changes must happen before the P0 wave deploy. Without them, the deploy will ship a site where most pages are still unreachable via the port-redirect bug.

| Step | Action | File | Effort | Verify |
|---|---|---|---|---|
| 0.1 | Add `port_in_redirect off;` to nginx server block | `nginx.conf` | 2 min | `curl -sI https://asrax.in/about` → 200 |
| 0.2 | Change market-overview.webp → market-overview.png in intentPages.ts (lines 71, 126) | `src/landing/content/intentPages.ts` | 2 min | `npm run build` succeeds |

---

## Phase 1 — Pre-deploy quality fixes (1–2 hours)

| Step | Finding | Action | File | Effort |
|---|---|---|---|---|
| 1.1 | F06 | Sync all 9 descriptions in prerender.mjs to exactly match intentPages.ts | `scripts/prerender.mjs` | 15 min |
| 1.2 | F13 | Add P0 intent page links to seoBlock() nav | `scripts/prerender.mjs` | 10 min |
| 1.3 | F05 | Add FAQPage JSON-LD injection to prerender.mjs for each INTENT_ROUTE | `scripts/prerender.mjs` | 20 min |
| 1.4 | — | Run `npm run build && npm run verify:seo` — must pass with 0 failures | — | 5 min |

---

## Phase 2 — Deploy and validate (ops)

| Step | Action | Where | Verify |
|---|---|---|---|
| 2.1 | Deploy P0 build (nginx fix + new dist/) | Contabo / asrax-publish.yml | `curl -sI https://asrax.in/about` → 200 |
| 2.2 | Verify Cloudflare managed robots injection is OFF | Cloudflare dashboard | `curl -s https://asrax.in/robots.txt` — no Content-Signal line |
| 2.3 | Verify no X-Robots-Tag on asrax.in responses | `curl -sI https://asrax.in` | No X-Robots-Tag header |
| 2.4 | Verify all 9 P0 pages return correct canonical | `curl -s https://asrax.in/paper-trading \| grep canonical` | href="https://asrax.in/paper-trading" |
| 2.5 | Run PageSpeed Insights mobile | pagespeed.web.dev | SEO 100, Performance ≥ 90 |

---

## Phase 3 — Post-deploy GSC and analytics ops (1–3 days)

| Step | Action | Where | Verify |
|---|---|---|---|
| 3.1 | Disable Cloudflare Email Address Obfuscation | Cloudflare → Scrape Shield | `curl -sI https://asrax.in/privacy-policy.html` — no cdn-cgi/email link |
| 3.2 | Submit sitemap to GSC | GSC → Sitemaps → https://asrax.in/sitemap.xml | Sitemap processed, URL count = 17 |
| 3.3 | Request indexing for 9 P0 URLs in GSC | GSC → URL Inspection × 9 | Each submitted |
| 3.4 | Select analytics provider (GA4 or Plausible) | IMPLEMENTATION_TODO.md Phase 1 | Decision recorded |
| 3.5 | Wire analytics provider to src/lib/analytics.ts | `src/lib/analytics.ts` | CTA clicks appear in dashboard |
| 3.6 | Add security headers (HSTS, CSP, X-Content-Type-Options) | nginx.conf or Cloudflare Rules | `curl -sI https://asrax.in \| grep -i strict` → header present |
| 3.7 | Monitor TLS renewal (expires 2027-01-17) | VPS certbot | `certbot renew --dry-run` — succeeds |

---

## Phase 4 — P1 content and schema improvements (wave 1.5)

| Step | Finding | Action | File | Effort |
|---|---|---|---|---|
| 4.1 | F14 | Add featureList to SoftwareApplication JSON-LD | `index.html` | 10 min |
| 4.2 | F15 | Add per-page og:image to prerender.mjs replaceMeta() | `scripts/prerender.mjs` | 15 min |
| 4.3 | F16 | Add `<Route path="*">` NoFound component with noindex | `src/App.tsx` + new `src/pages/NotFound.tsx` | 20 min |
| 4.4 | F09 | Expand homepage seo-static block to >150 words | `scripts/prerender.mjs` | 10 min |
| 4.5 | F17 | Add key={page.path} to Route map in App.tsx | `src/App.tsx` | 1 min |

---

## 30-Day Recheck Protocol

After Wave 1 is deployed and indexed:

| Check | Signal | Tool |
|---|---|---|
| Impressions on P0 URLs | Should appear within 2 weeks of GSC submit | Google Search Console |
| Click-through rate | Monitor title/description effectiveness | GSC |
| Core Web Vitals | Track LCP, INP, CLS on mobile | GSC → Page Experience |
| Analytics funnel | page_view → cta_click → (sign-up) | GA4 / Plausible |
| AI search visibility | Prompt: "What is ASRAX / AM Investment?" | ChatGPT, Gemini, Perplexity (manual monthly) |
| 404/5xx count | Monitor for broken links | Cloudflare Analytics |

---

## Quick Wins vs Strategic Investments

### Quick Wins (< 30 min total, done before deploy)
- `port_in_redirect off` in nginx (2 min) — unblocks all pages for crawlers
- `market-overview.webp` → `.png` reference fix (2 min) — prevents broken images
- Description sync in prerender.mjs (15 min) — consistent metadata pre/post-JS
- P0 links in seoBlock nav (10 min) — static internal linking

### Strategic Investments (ongoing)
- Analytics funnel setup — needed before any CRO experimentation
- Off-site seeding (LinkedIn posts, long-form articles) — ChatGPT/Gemini shortlist takes weeks/months
- Monthly GSC + AI prompt matrix — ongoing measurement
- P1 and P2 wave content — builds topical authority over time
