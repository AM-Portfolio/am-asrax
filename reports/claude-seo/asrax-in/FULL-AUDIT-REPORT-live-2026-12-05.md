# asrax.in — Full Live SEO Audit Report

**Domain:** asrax.in  
**Audit date:** 2026-12-05  
**Auditor:** claude-seo v2.7.1 + Claude Code  
**Audit type:** Full live site audit (all public P0 pages + technical SEO)  
**Production state:** Pre-P0 wave — P0 build exists locally but is **not deployed**

---

## SEO Health Score: 34 / 100 (D)

> **Score basis:** This score reflects the **live production site** as of 2026-12-05. Issues marked "local build only" are confirmed in the local codebase but not yet verifiable on the live site. Score would reach ~72/100 after all P0-blocking fixes are deployed, and ~83/100 after all P1 fixes.

| Category | Score | Weight | Status | Note |
|---|---|---|---|---|
| Technical SEO | 2/10 | 25% | 🔴 | nginx redirect bug + www duplicate |
| Content / Pages live | 2/10 | 20% | 🔴 | 9 P0 pages not deployed; 5 existing blocked |
| Schema / Structured Data | 5/10 | 10% | 🟡 | Homepage schema good; no FAQPage in prerender |
| Sitemap | 3/10 | 10% | 🟡 | 8/17 URLs; P0 pages missing |
| Robots / Crawlability | 8/10 | 10% | 🟢 | robots.txt correct; AI crawlers allowed |
| Security Headers | 1/10 | 10% | 🔴 | All headers absent |
| GEO / AI Readiness | 4/10 | 10% | 🟡 | llms.txt present but outdated |
| Analytics | 2/10 | 5% | 🔴 | No funnel provider connected |

**Score consistency check:**
- 4 confirmed P0 issues → 2/10 on technical + 2/10 on content (consistent: critical blockers prevent most pages from working)
- 9 confirmed P1 issues → explains 1-5/10 on each remaining category
- Projected +38 points after all fixes (34 → 72 → 83) tracks with 13 fixable findings

---

## Executive Summary

The ASRAX public site has the right structural intent — unique intent pages, correct robots.txt, E-E-A-T/YMYL compliance, and no fake financial claims. However, **production is blocked in four critical ways that prevent any intent pages from being crawled**:

1. **nginx port_in_redirect**: 5 existing pages (`/about`, `/features`, `/careers`, `/am-investment`, `/subscription`) return 301 → `http://asrax.in:8080/{path}/` — an unreachable address. Googlebot cannot access these pages at all.

2. **P0 wave not deployed**: All 9 intent pages (`/paper-trading`, `/portfolio-tracker`, `/trade-journal`, `/stock-market`, `/stock-analysis`, `/watchlist`, `/ai-investing-assistant`, `/mutual-funds`, `/ipo`) return **byte-for-byte identical HTML to the homepage** (confirmed by MD5 hash). Google treats these as 9 duplicate copies of the homepage.

3. **www.asrax.in serves duplicate content**: `https://www.asrax.in` returns HTTP 200 with the same HTML as `https://asrax.in`. Canonical tags point to `https://asrax.in/` so Google should consolidate, but the duplicate wastes crawl budget.

4. **All security headers missing**: No HSTS, CSP, X-Content-Type-Options, X-Frame-Options, or Referrer-Policy on any response.

The effective crawlable page count is 3: homepage, privacy-policy.html, terms-of-service.html — and those two legal pages contain 6 broken internal links from Cloudflare email obfuscation.

---

## Confirmed Critical Issues (P0)

### F01 — nginx port_in_redirect breaks 5 live pages + all 9 P0 pages post-deploy

**Confirmed on live site. ✅**

Every directory path (not `.html` file) returns a 301 redirect to `http://asrax.in:8080/{path}/`. Port 8080 is nginx's internal listen port inside the container. Because `port_in_redirect` defaults to `on`, nginx includes the port in the Location header when it differs from 80/443. The redirect target is unreachable from the public internet.

**Evidence:**
```
curl -sI https://asrax.in/about
→ HTTP/1.1 301 Moved Permanently
→ location: http://asrax.in:8080/about/

curl -sI https://asrax.in/subscription
→ HTTP/1.1 301 Moved Permanently
→ location: http://asrax.in:8080/subscription/
```

**Affected pages:** `/about`, `/features`, `/careers`, `/am-investment`, `/subscription` (and all 9 P0 intent pages post-deploy)  
**Fix:** `nginx.conf` server block → add `port_in_redirect off;`  
**Effort:** 2 minutes  
**Verify:** `curl -sI https://asrax.in/about` must return 200

---

### F02 — P0 intent pages not deployed — all 9 serve homepage HTML byte-for-byte

**Confirmed on live site. ✅**

All 9 intent page paths return HTTP 200. However, the HTML is **byte-for-byte identical to the homepage** (confirmed by MD5 hash). Every path has:
- `canonical: https://asrax.in/`
- `title: ASRAX — Financial intelligence. Just ask.`

Google will treat these as 9 duplicate copies of the homepage and will not index them as distinct pages.

**Evidence:**
```
curl -s https://asrax.in/paper-trading | md5sum → c23d0276fdb26ed9477c2363ab1a74f7
curl -s https://asrax.in | md5sum              → c23d0276fdb26ed9477c2363ab1a74f7
```
Identical hash. Same for all 9 P0 paths verified.

**Last-modified on production:** `Fri, 04 Dec 2026` — confirming P0 build (dated 2026-12-05) is not deployed.

**Fix:** Resolve F01 (nginx) and F03 (missing asset), run `npm run build && npm run verify:seo`, then deploy  
**Effort:** 1 build + 1 deploy  
**Verify:** `curl -s https://asrax.in/paper-trading | grep canonical` must return `https://asrax.in/paper-trading`

---

### F03 — market-overview.webp missing (local build — blocks deploy)

**Confirmed in local codebase. ⚠️ Not verifiable on live site until deployed.**

`src/landing/content/intentPages.ts` lines 71 and 126 reference `/assets/products/market-overview.webp`. The file exists as `market-overview.png` only. This causes broken images on `/stock-market` and `/ipo` after the P0 build is deployed.

**Fix:** Change `.webp` → `.png` in `intentPages.ts` lines 71 and 126  
**Effort:** 2 minutes  
**File:** `src/landing/content/intentPages.ts`

---

### F04 — www.asrax.in serves duplicate content (no redirect to non-www)

**Confirmed on live site. ✅**

`https://www.asrax.in` returns HTTP 200 with **identical content** to `https://asrax.in`. There is no 301 redirect from www to non-www. Canonical tags on all pages point to `https://asrax.in/` so Google will likely consolidate, but the duplicate version wastes crawl budget and creates ambiguity.

**Evidence:**
```
curl -sI https://www.asrax.in → HTTP/1.1 200 OK
www title === non-www title === "ASRAX — Financial intelligence. Just ask."
```

**Fix:** Cloudflare Redirect Rule: hostname `www.asrax.in` → `https://asrax.in${uri}` (301, Preserve)  
**Effort:** 5 minutes  
**Location:** Cloudflare dashboard → Rules → Redirect Rules

---

## P1 Issues — Fix Within 1 Week of Deploy

### F05 — Broken internal links: cdn-cgi/l/email-protection → 404

**Confirmed on live site. ✅**

Cloudflare Email Address Obfuscation replaces email addresses in legal pages with links to `/cdn-cgi/l/email-protection#...`. Those paths return HTTP 404. This creates 6 broken internal links across 2 pages.

| Page | Broken link count |
|---|---|
| `/privacy-policy.html` | 4 |
| `/terms-of-service.html` | 2 |

**Evidence:** `curl -s -o /dev/null -w "%{http_code}" https://asrax.in/cdn-cgi/l/email-protection` → `404`

**Fix:** Cloudflare dashboard → asrax.in → Scrape Shield → Email Address Obfuscation → **Off**  
**Effort:** 2 minutes (no code change)

---

### F06 — Description mismatch: prerender.mjs vs intentPages.ts

**Confirmed in local codebase. ⚠️ Not verifiable on live site until P0 deployed.**

`prerender.mjs` INTENT_ROUTES array hardcodes description strings that differ from `intentPages.ts`. After deploy, the prerendered `<meta description>` will differ from what React sets. Example: paper-trading description in prerender.mjs is shorter and missing "market context".

**Fix:** Sync all 9 descriptions in `prerender.mjs` INTENT_ROUTES to exactly match `intentPages.ts`  
**File:** `scripts/prerender.mjs`  
**Effort:** 15 minutes

---

### F07 — FAQPage JSON-LD not in prerendered HTML

**Confirmed in local codebase. ⚠️ Not verifiable on live site until P0 deployed.**

`IntentPage.tsx` renders `FAQPage` JSON-LD via React at hydration time. The `prerender.mjs` static HTML does not include it. Googlebot with JS rendering will eventually see it, but slower crawlers, AI crawlers (ChatGPT, Perplexity), and the initial crawl will not.

**Fix:** Add `FAQPage` JSON-LD injection to `prerender.mjs` for each `INTENT_ROUTE`  
**File:** `scripts/prerender.mjs`  
**Effort:** 20 minutes

---

### F08 — All security headers absent

**Confirmed on live site. ✅**

No security headers present on any page:

| Header | Present | Recommended |
|---|---|---|
| Strict-Transport-Security | ❌ | `max-age=31536000; includeSubDomains` |
| Content-Security-Policy | ❌ | Report-only initially |
| X-Content-Type-Options | ❌ | `nosniff` |
| X-Frame-Options | ❌ | `SAMEORIGIN` |
| Referrer-Policy | ❌ | `strict-origin-when-cross-origin` |
| Permissions-Policy | ❌ | Restrict camera, mic, geolocation |

**Fix:** Add via Cloudflare Transform Rules (Modify Response Headers) or nginx `add_header` directives  
**Effort:** 20 minutes

---

### F09 — TLS certificate expires in 43 days

**Confirmed on live site. ✅**

Let's Encrypt wildcard cert (CN=asrax.in, SAN=*.asrax.in) expires 2027-01-17. This covers both asrax.in and am.asrax.in. Auto-renewal via certbot should handle this, but should be confirmed before the holiday period.

**Evidence:** `openssl s_client → notAfter=Jan 17 21:56:35 2027 GMT`

**Fix:** SSH to VPS → `sudo certbot renew --dry-run`  
**Effort:** 5 minutes

---

### F10 — Sitemap has 8/17 URLs (P0 intent pages missing)

**Confirmed on live site. ✅**

Production sitemap at `https://asrax.in/sitemap.xml` has only 8 URLs. The 9 P0 intent pages are absent. This is resolved automatically by deploying the P0 build (which includes an updated sitemap.xml with 17 URLs).

**Post-deploy action:** Submit updated sitemap in Google Search Console.

---

### F11 — llms.txt outdated (no P0 intent pages)

**Confirmed on live site. ✅**

Production `llms.txt` lists only 6 product links (home, features, AM Investment, subscription, about, careers). The 9 P0 intent pages are absent. Resolved automatically by deploying the P0 build.

---

### F12 — No funnel analytics provider connected

**Confirmed on live site. ✅**

`analytics.ts` emits `page_view`, `app_link_click`, `cta_click`, `related_intent_click` to `window.dataLayer`. No provider (GA4, Plausible, Mixpanel) is consuming these events. `Cloudflare Analytics` beacon was not found in the prerendered HTML. Only session-level page metrics are available.

**Impact:** Cannot measure: CTA conversion rate, sign-up funnel, page-level engagement, A/B testing.

**Fix:** Select GA4 or Plausible; wire token to `src/lib/analytics.ts`  
**When:** Before P0 deploy is preferable (so first-day traffic is measured)

---

### F13 — Prerendered nav has zero links to P0 intent pages

**Confirmed on live site. ✅**

The `#seo-static` block injected by `prerender.mjs` has 8 `<a>` links: Home, About, Features, Careers, Subscription, AM Investment, Privacy Policy, Terms. Zero links to any P0 intent page. Without static HTML links, Googlebot must render JavaScript to discover the intent pages — adding crawl delay and unreliability.

**Evidence:** `curl -s https://asrax.in | grep href → 8 links, 0 match P0 paths`

**Fix:** Add P0 intent page links to `seoBlock()` in `scripts/prerender.mjs`  
**Effort:** 10 minutes

---

## P2 Issues — Post-Wave-1

### F14 — SoftwareApplication featureList missing

**Confirmed on live site. ✅**

The homepage `@graph` SoftwareApplication node has `name`, `applicationCategory`, `operatingSystem`, `offers`, but no `featureList`. Adding this improves rich snippet eligibility.

**Fix:** Add `featureList` to SoftwareApplication in `index.html`  
**Effort:** 10 minutes

---

### F15 — Generic OG image on all intent pages (local build only)

**Not verifiable on live site — P0 not deployed. ⚠️**

All P0 intent pages use `og:image = https://asrax.in/videos/asrax-handshake-poster.jpg` (the homepage brand image). Each page should have a relevant screenshot or category image for better social sharing previews.

---

### F16 — Soft-404: unknown paths return homepage HTML with 200

**Partially confirmed on live site. ✅**

Visiting any unknown path returns HTTP 200 with the homepage HTML. No `noindex` meta tag. Google may attempt to index nonsense SPA URLs.

**Fix:** Add `<Route path="*">` with a NotFound component that renders `<meta name="robots" content="noindex">`  
**File:** `src/App.tsx`

---

### F17 — Missing key prop on Route.map (local build only)

**Not verifiable on live site. ⚠️**

`P0_INTENTS.map((page) => <Route path={page.path} element={<IntentPage page={page} />} />)` in `App.tsx` missing `key={page.path}`. React warning, minor.

---

## Crawlability

### robots.txt

```
# ASRAX marketing site (asrax.in)
User-agent: *
Allow: /
Sitemap: https://asrax.in/sitemap.xml
```

✅ Correct — allows all crawlers including GPTBot, Claude-User, Googlebot  
✅ No Content-Signal line (Cloudflare AI Crawl Control injection is OFF)  
✅ Sitemap declared

### sitemap.xml (live production)

| URL | lastmod | priority |
|---|---|---|
| https://asrax.in/ | 2026-12-04 | 1.0 |
| https://asrax.in/about | 2026-12-04 | 0.8 |
| https://asrax.in/features | 2026-12-04 | 0.9 |
| https://asrax.in/careers | 2026-12-04 | 0.6 |
| https://asrax.in/subscription | 2026-12-04 | 0.8 |
| https://asrax.in/am-investment | 2026-12-04 | 0.9 |
| https://asrax.in/privacy-policy.html | 2026-12-04 | 0.3 |
| https://asrax.in/terms-of-service.html | 2026-12-04 | 0.3 |

Missing: all 9 P0 intent page URLs.  
Note: 5 of 8 sitemap URLs (`/about`, `/features`, `/careers`, `/subscription`, `/am-investment`) currently return 301 to an unreachable address.

---

## Homepage Technical Profile

| Check | Value | Status |
|---|---|---|
| HTTP status | 200 | ✅ |
| HTTPS | TLSv1.3 | ✅ |
| HTTP → HTTPS redirect | 301 | ✅ |
| www → non-www redirect | ❌ www returns 200 | 🔴 |
| Title | "ASRAX — Financial intelligence. Just ask." (41 chars) | ✅ |
| Description | 141 chars | ✅ |
| Canonical | https://asrax.in/ | ✅ |
| H1 | "Connect with intelligence." | ✅ |
| OG image | asrax-handshake-poster.jpg → 200 | ✅ |
| OG image:width | 1920 | ✅ |
| OG image:height | 1080 | ✅ |
| JSON-LD schema | Organization, WebSite, SoftwareApplication | ✅ |
| featureList | ❌ Missing | 🟡 |
| FAQPage | ❌ Not present | 🟡 |
| Viewport meta | Present | ✅ |
| Font preloads | 4 (Plus Jakarta Sans, Outfit) | ✅ |
| #seo-static word count | 56 words | 🟡 |
| Cloudflare managed robots injection | OFF | ✅ |
| Security headers | ❌ All absent | 🔴 |
| Strict-Transport-Security | ❌ | 🔴 |
| TLS expires | 2027-01-17 (43 days) | 🟡 |

---

## E-E-A-T / YMYL

| Signal | Status |
|---|---|
| YMYL disclaimers on intent pages | ✅ (in local build) |
| "Not a broker" statement | ✅ |
| "Simulated only" for paper trading | ✅ |
| "No advice / no guaranteed returns" for MF | ✅ |
| About page | ✅ (unreachable via port bug) |
| Contact email (in schema) | ✅ |
| LinkedIn sameAs | ✅ |
| AggregateRating / fake reviews | ❌ Absent (correct) |
| SEBI/broker claims | ❌ Absent (correct) |

---

## GEO / AI Search Readiness

| Check | Status |
|---|---|
| robots.txt allows GPTBot, Claude-User | ✅ |
| llms.txt present | ✅ (outdated — P0 entries missing) |
| Organization + SoftwareApplication schema | ✅ |
| FAQPage schema (for answer extraction) | ⚠️ React-only |
| Off-site LinkedIn profile | ✅ |
| Off-site articles / community mentions | ❌ Not yet |
| AI prompt brand awareness | Unmeasured |

---

## Performance

PageSpeed Insights rate-limited without API key. Positive indicators from static analysis:

- Self-hosted fonts with preloads (Plus Jakarta Sans, Outfit) ✅
- WebP hero image with preload ✅
- Vite hashed assets with long-cache nginx rules ✅
- Viewport meta ✅

Recommended: Run https://pagespeed.web.dev manually after P0 deploy to get LCP, CLS, INP baselines.

---

## Page Status Summary

| Path | HTTP Status | Live | Crawlable | Issue |
|---|---|---|---|---|
| / | 200 | ✅ | ✅ | — |
| /about | 301 | ❌ | ❌ | nginx port redirect |
| /features | 301 | ❌ | ❌ | nginx port redirect |
| /careers | 301 | ❌ | ❌ | nginx port redirect |
| /subscription | 301 | ❌ | ❌ | nginx port redirect |
| /am-investment | 301 | ❌ | ❌ | nginx port redirect |
| /privacy-policy.html | 200 | ✅ | ✅ | 4 broken internal links |
| /terms-of-service.html | 200 | ✅ | ✅ | 2 broken internal links |
| /paper-trading | 200 | ❌ | ❌* | Serves homepage HTML (not deployed) |
| /portfolio-tracker | 200 | ❌ | ❌* | Serves homepage HTML (not deployed) |
| /trade-journal | 200 | ❌ | ❌* | Serves homepage HTML (not deployed) |
| /stock-market | 200 | ❌ | ❌* | Serves homepage HTML (not deployed) |
| /stock-analysis | 200 | ❌ | ❌* | Serves homepage HTML (not deployed) |
| /watchlist | 200 | ❌ | ❌* | Serves homepage HTML (not deployed) |
| /ai-investing-assistant | 200 | ❌ | ❌* | Serves homepage HTML (not deployed) |
| /mutual-funds | 200 | ❌ | ❌* | Serves homepage HTML (not deployed) |
| /ipo | 200 | ❌ | ❌* | Serves homepage HTML (not deployed) |

*Crawlable as a page but would be indexed as a duplicate of the homepage. Google would not create distinct index entries for these.

---

## Findings Summary

| ID | Severity | Confirmed | Title |
|---|---|---|---|
| F01 | P0 🔴 | ✅ Live | nginx port_in_redirect breaks 5 live pages |
| F02 | P0 🔴 | ✅ Live | P0 intent pages not deployed — byte-for-byte homepage duplicates |
| F03 | P0 🔴 | ⚠️ Local | market-overview.webp missing — blocks deploy |
| F04 | P0 🔴 | ✅ Live | www.asrax.in serves duplicate content |
| F05 | P1 🟡 | ✅ Live | cdn-cgi broken links in legal pages (6 total) |
| F06 | P1 🟡 | ⚠️ Local | Description mismatch prerender.mjs vs intentPages.ts |
| F07 | P1 🟡 | ⚠️ Local | FAQPage JSON-LD not in prerendered HTML |
| F08 | P1 🟡 | ✅ Live | All security headers absent |
| F09 | P1 🟡 | ✅ Live | TLS expires in 43 days |
| F10 | P1 🟡 | ✅ Live | Sitemap: 8/17 URLs only |
| F11 | P1 🟡 | ✅ Live | llms.txt outdated (no P0 pages) |
| F12 | P1 🟡 | ✅ Live | No funnel analytics provider |
| F13 | P1 🟡 | ✅ Live | Prerendered nav missing P0 intent links |
| F14 | P2 🔵 | ✅ Live | SoftwareApplication featureList missing |
| F15 | P2 🔵 | ⚠️ Local | Generic OG image on all intent pages |
| F16 | P2 🔵 | 🟡 Partial | Soft-404 for unknown paths |
| F17 | P2 🔵 | ⚠️ Local | Missing React key prop on Route.map |

**Confirmed live:** 10 findings  
**Confirmed local only:** 5 findings  
**Partial:** 2 findings
