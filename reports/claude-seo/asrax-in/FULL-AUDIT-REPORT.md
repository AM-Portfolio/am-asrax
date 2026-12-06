# ASRAX Public Site — Full SEO Audit Report

**Domain:** asrax.in  
**Audit date:** 2026-12-05  
**Auditor:** Claude SEO (claude-seo v2.7.1) + Claude Code  
**Site type:** Public SaaS marketing site — Financial Intelligence Platform  
**Production state:** Pre-P0 wave (old build live; P0 wave built locally but not deployed)

---

## SEO Health Score: 38 / 100 (D)

| Category | Score | Status |
|---|---|---|
| Technical SEO | 2/10 | 🔴 CRITICAL — nginx breaks most pages |
| Content | 4/10 | 🔴 P0 wave not deployed |
| Schema / Structured Data | 6.5/10 | 🟡 Good base, missing FAQ prerender |
| Sitemap | 4/10 | 🟡 Outdated — 8/17 URLs in production |
| Robots / Crawlability | 8/10 | 🟢 robots.txt correct, AI crawlers allowed |
| Security Headers | 2/10 | 🔴 No HSTS, CSP, X-Content-Type-Options |
| GEO / AI Readiness | 4/10 | 🟡 llms.txt present but outdated |
| Performance | N/A | No API key — manual check required |

> Score would reach ~72/100 after the two P0 fixes (nginx + P0 deploy) and ~82/100 after all P1 fixes.

---

## Executive Summary

The ASRAX public site has a solid structural foundation: correct robots.txt, Cloudflare Web Analytics active, good JSON-LD schema on the homepage, and a well-architected P0 SEO wave fully built locally. However, **production is broken in a critical way**: an nginx `port_in_redirect` default causes every section and feature page (`/about`, `/features`, `/subscription`, `/am-investment`, `/careers`) to return a **301 redirect to `http://asrax.in:8080/{path}/`** — an unreachable address. This means Googlebot currently cannot crawl 5 of the site's 7 unique pages, and will not be able to crawl the 9 P0 intent pages after deploy unless nginx is fixed first.

The P0 SEO wave (9 intent pages for paper trading, portfolio tracker, trade journal, stock market, stock analysis, watchlist, AI investing assistant, mutual funds, and IPO) is **not yet deployed**. All these paths return the homepage HTML with the wrong canonical URL (`https://asrax.in/`), which Google would interpret as duplicate content of the homepage if crawled.

Two fixes unblock everything: `port_in_redirect off` in nginx.conf, and deploying the P0 build.

---

## Confirmed Critical Issues

### C01 — nginx port_in_redirect breaks all directory pages (P0)

**Affected:** `/about`, `/features`, `/subscription`, `/am-investment`, `/careers` (and all 9 P0 intent pages after deploy)

Every directory path on `asrax.in` returns a 301 redirect with `Location: http://asrax.in:8080/{path}/`. Port 8080 is the internal nginx listen port inside the container. Because `port_in_redirect` defaults to `on`, nginx includes the port in the redirect location when it differs from 80/443. The redirect target is unreachable from the public internet.

**Evidence:**
```
curl -sI https://asrax.in/about
HTTP/1.1 301 Moved Permanently
location: http://asrax.in:8080/about/

curl -sI https://asrax.in/subscription
HTTP/1.1 301 Moved Permanently
location: http://asrax.in:8080/subscription/
```

The crawl confirmed: 5 of 9 linked pages returned 301 with "cross-origin or scheme/port redirect refused". Google Search Console would show these as crawl errors.

**Fix:** One line in `nginx.conf` inside the `server {}` block:
```nginx
port_in_redirect off;
```

**Verify:** `curl -sI https://asrax.in/about` must return 200.

---

### C02 — P0 intent pages not deployed (P0)

All 9 intent page paths return the homepage HTML. The canonical URL on each is `https://asrax.in/`, not the page's own URL. If Google crawled `/paper-trading` today, it would see a duplicate of the homepage.

**Evidence:**
```
curl -s https://asrax.in/paper-trading | grep canonical
→ <link rel="canonical" href="https://asrax.in/" />
```

Production `last-modified` header: `Fri, 04 Dec 2026` — before the P0 build.

**Fix:** Fix C01 (nginx), then fix F03 (missing image asset), then `npm run build && npm run verify:seo`, then deploy.

---

## Technical SEO

### HTTPS and TLS

- TLS valid: Let's Encrypt (YE2), *.asrax.in SAN, TLSv1.3 / AES-256-GCM ✅
- **TLS expires in 43 days (2027-01-17)** — monitor auto-renewal 🟡
- No `www.asrax.in` redirect verified (not tested; SAN covers it)

### HTTP Response Headers

| Header | Status | Notes |
|---|---|---|
| Strict-Transport-Security | ❌ Missing | P1 — browsers won't pin HTTPS |
| Content-Security-Policy | ❌ Missing | P1 — XSS protection |
| X-Content-Type-Options | ❌ Missing | P1 — MIME sniffing |
| X-Frame-Options | ❌ Missing | P1 — clickjacking |
| Referrer-Policy | ❌ Missing | P2 |
| Cloudflare managed robots injection | ✅ Off | Correct |
| Content-Signal header | ✅ Absent | Correct |
| Cloudflare Web Analytics | ✅ Active | token 842c92554b91491c96379be016db6d3d |

### Broken Internal Links

Cloudflare Email Address Obfuscation is active. It replaces emails in the legal pages with links to `/cdn-cgi/l/email-protection#...`, but that CDN path returns 404.

**Affected pages:** `/privacy-policy.html`, `/terms-of-service.html`  
**Fix:** Disable Email Obfuscation in Cloudflare dashboard → asrax.in → Scrape Shield → Email Address Obfuscation → Off.

---

## Crawl Results

Crawl performed by `crawl_site.py` (max 50 pages, depth 3).

| Metric | Value |
|---|---|
| Pages crawled | 9 |
| Pages 200 OK | 3 (homepage, privacy-policy.html, terms-of-service.html only) |
| Pages 301 (port redirect) | 5 |
| Pages 404 | 1 (cdn-cgi/l/email-protection) |
| Sitemap URLs in production | 8 |
| Crawl complete | No — blocked by port redirects |

The crawl cannot access `/about`, `/features`, `/subscription`, `/am-investment`, or `/careers`. Googlebot faces the same barrier.

---

## Content Analysis

### Homepage

- **Word count (pre-JS):** 51 words — extremely thin
- **H1:** "Connect with intelligence." ✅
- **Title:** "ASRAX — Financial intelligence. Just ask." (41 chars) ✅
- **Meta description:** 141 chars — within recommended range ✅
- **Schema:** Organization + SoftwareApplication + WebSite ✅
- **SPA:** Yes — full marketing content only after JS hydration

The 51-word pre-JS content (from the `#seo-static` block) is enough for crawlers to understand the entity, but Googlebot does render JavaScript and will see the full marketing experience. The thin static text is acceptable for now given the full content is reachable via JS.

### P0 Intent Pages (not yet deployed)

Each P0 page has correct:
- Unique title, description, H1, lead copy
- FAQ section with 1–3 questions
- FAQPage JSON-LD (via React, not in prerendered HTML)
- YMYL disclaimer
- Access label (login required / guest market)
- CTA linking to `am.asrax.in`

Issues in local build before deploy:
1. `market-overview.webp` missing (see F03)
2. FAQPage JSON-LD not in prerendered HTML (see F05)
3. Description mismatch between prerender and intentPages (see F06)
4. seoBlock nav missing P0 links (see F13)

---

## Structured Data

### Homepage

| Schema Type | Present | Valid | Notes |
|---|---|---|---|
| Organization | ✅ | ✅ | name, url, logo, email, sameAs (LinkedIn) |
| WebSite | ✅ | ✅ | name, url, publisher |
| SoftwareApplication | ✅ | ✅ | applicationCategory, operatingSystem, offers |
| SoftwareApplication.featureList | ❌ | — | Missing — P2 improvement |
| FAQPage (homepage) | ❌ | — | No FAQ on homepage |

### Intent Pages (after deploy)

| Schema Type | In prerendered HTML | In React (post-JS) | Notes |
|---|---|---|---|
| FAQPage | ❌ | ✅ | P1 — add to prerender script |
| SoftwareApplication | ✅ | ✅ | Inherited from template |

---

## Robots.txt

```
User-agent: *
Allow: /

Sitemap: https://asrax.in/sitemap.xml
```

- Allows all crawlers including GPTBot, Claude-User, Googlebot ✅
- No Content-Signal directive ✅
- Cloudflare managed robots injection off ✅
- Sitemap declared ✅

---

## Sitemap

**Production:** 8 URLs (homepage, about, features, careers, subscription, am-investment, privacy-policy.html, terms-of-service.html)  
**Local build:** 17 URLs (above + 9 P0 intent pages)  
**am.asrax.in in sitemap:** No ✅

Gaps (resolved by P0 deploy):
- All 9 P0 intent page URLs missing from production sitemap
- `lastmod` inconsistency: original entries `2026-12-04`, P0 entries `2026-12-05`

---

## llms.txt

**Production:** 15 entries — no P0 intent pages  
**Local build:** All P0 intent pages listed ✅  
**Structure:** Valid markdown format, correct product summary, login-only note ✅  
**am.asrax.in private status:** Noted ✅

After P0 deploy, llms.txt will correctly list all intent pages for AI crawlers.

---

## E-E-A-T / YMYL

| Signal | Status |
|---|---|
| YMYL disclaimer on intent pages | ✅ |
| "No broker" statement | ✅ |
| "Simulated only" for paper trading | ✅ |
| "No advice / no guaranteed returns" for MF | ✅ |
| About page (company, mission) | ✅ |
| Contact email visible | ✅ (in schema) |
| LinkedIn profile | ✅ (in sameAs) |
| AggregateRating / fake reviews | ❌ Absent (correct — not invented) |
| SEBI/broker claims | ❌ Absent (correct — not fabricated) |

E-E-A-T signals are well-implemented. No invented financial claims found.

---

## GEO / AI Search Readiness

| Check | Status |
|---|---|
| robots.txt allows AI crawlers | ✅ |
| llms.txt present | ✅ (outdated — P0 entries missing) |
| Structured data for entity understanding | ✅ (Organization + SoftwareApplication) |
| Factual answer blocks (FAQs) | ✅ (in React — not in prerendered HTML) |
| Off-site LinkedIn profile | ✅ |
| Off-site articles / community mentions | ❌ Not yet |
| ChatGPT/Gemini brand awareness | Unmeasured — no data |

---

## Analytics

Cloudflare Web Analytics is active and capturing session-level data (page views, visitors, referrers, countries, devices). However:
- No CTA click tracking in Cloudflare Analytics
- No sign-up conversion funnel measurable
- `analytics.ts` emits `page_view`, `app_link_click`, `cta_click`, `related_intent_click` to `window.dataLayer` only — no provider consuming them yet

**Action required:** Select GA4 or Plausible and wire to `analytics.ts`.

---

## Security Headers Summary

Both asrax.in and am.asrax.in lack standard security headers. For a fintech marketing site, the minimum recommended set is:

```
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Referrer-Policy: strict-origin-when-cross-origin
```

These can be added via Cloudflare Transform Rules (no code change needed) or nginx `add_header` directives.

---

## Performance

PageSpeed Insights rate-limited (no API key). Manual check required at pagespeed.web.dev after P0 deploy. Expected target: SEO 100, Performance ≥ 90 mobile.

Positive signals:
- Font preloads present (Plus Jakarta Sans, Outfit)
- WebP hero image with preload
- Vite hashed assets with long-cache headers in nginx
- Self-hosted fonts with 1-year cache

---

## Priority Summary

| ID | Severity | Title |
|---|---|---|
| C01 / F01 | P0 🔴 | nginx port_in_redirect breaks all directory pages |
| C02 / F02 | P0 🔴 | P0 intent pages not deployed |
| F03 | P0 🔴 | market-overview.webp missing |
| F04 | P1 🟡 | Broken Cloudflare email obfuscation links |
| F05 | P1 🟡 | FAQPage JSON-LD not in prerendered HTML |
| F06 | P1 🟡 | Description mismatch prerender vs intentPages |
| F07 | P1 🟡 | Missing security headers (HSTS, CSP, X-Content-Type-Options) |
| F08 | P1 🟡 | TLS expires in 43 days |
| F09 | P1 🟡 | Homepage 51-word pre-JS content (thin) |
| F10 | P1 🟡 | Production sitemap missing 9 P0 pages (resolved by deploy) |
| F11 | P1 🟡 | Production llms.txt missing 9 P0 pages (resolved by deploy) |
| F12 | P1 🟡 | No funnel analytics provider connected |
| F13 | P1 🟡 | Prerendered nav missing P0 intent links |
| F14 | P2 🔵 | SoftwareApplication featureList missing |
| F15 | P2 🔵 | Generic og:image on intent pages |
| F16 | P2 🔵 | Soft-404 for unknown paths (no noindex 404 route) |
| F17 | P2 🔵 | Missing React key prop on Route map |
