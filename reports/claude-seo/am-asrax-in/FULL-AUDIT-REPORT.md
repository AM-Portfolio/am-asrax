# AM Investment App — SEO / Indexing Safety Audit Report

**Domain:** am.asrax.in  
**Audit date:** 2026-12-05  
**Auditor:** Claude SEO (claude-seo v2.7.1) + Claude Code  
**Site type:** Authenticated SaaS Application — Flutter/Dart Web  
**Last deployed:** 2026-11-27 (from last-modified header)

---

## ⚠️ Authentication Limitation

This audit covers **only the publicly observable, unauthenticated surface** of `am.asrax.in`. No login was attempted. No authenticated routes, portfolio data, trade data, AI conversations, account information, or private user content was accessed or audited.

The Flutter/Dart web application shows a loading screen ("Preparing your workspace") to all visitors before JavaScript initializes. The actual login flow, dashboard, and authenticated screens were NOT assessed.

---

## SEO Health Score: 12 / 100 (F)

> **Important context:** This score reflects *indexing safety risk*, not marketing optimization. For a login-gated app, the goal is to **prevent** incorrect indexing, not to rank in search results. A score of 12 means the app is currently poorly protected against crawler indexing.

| Category | Score | Status |
|---|---|---|
| Crawl Prevention (robots.txt) | 0/10 | 🔴 No robots.txt served |
| Indexing Protection (noindex) | 0/10 | 🔴 No meta noindex |
| Security Headers | 1/10 | 🔴 Missing HSTS, CSP, XCO |
| Metadata Quality | 2/10 | 🟡 Generic, no canonical |
| Caching Configuration | 3/10 | 🟡 No-store on all responses |
| Indexing Risk | HIGH | 🔴 All routes crawlable |

---

## Executive Summary

`am.asrax.in` is a **Flutter/Dart web application**. Every path — including `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/login`, `/app/portfolio` — returns the same Flutter SPA shell with HTTP 200 and `Content-Type: text/html`. This means:

1. **No valid robots.txt is served.** Crawlers receive HTML. Without crawl directives, Googlebot will attempt to crawl and index authenticated app routes.

2. **No meta robots noindex.** The Flutter `index.html` has no `<meta name="robots" content="noindex, nofollow">`.

3. **No X-Robots-Tag HTTP header.** No server-level noindex directive.

The practical risk today is limited because the Flutter app requires Dart/WASM execution to render meaningful content — most crawlers that don't run WASM will see only the loading screen. However:
- Google does attempt to render JavaScript-heavy pages
- The app routes are publicly crawlable in principle
- As Flutter web improves, more content could become visible to crawlers
- The URL structure (`/app/portfolio`, `/app/trade`, `/app/ai-chat`) could be indexed, revealing the app's private route structure

**The fix is straightforward: add a robots.txt that disallows everything, a noindex meta tag, and optionally an X-Robots-Tag header.**

---

## Technical Profile

**Framework:** Flutter/Dart Web  
**Entry point:** `main.dart.js` + `canvaskit.wasm`  
**Loading pattern:** Empty HTML shell → Flutter boot → Dart/WASM runtime → App UI  
**Base href:** `<base href="/">`  
**Cache-Control:** `no-store, no-cache, must-revalidate` on all responses  
**Cloudflare:** Active proxy (`cf-cache-status: BYPASS`)

---

## Crawlability Findings

### No robots.txt (P0)

```
curl -sI https://am.asrax.in/robots.txt
→ HTTP 200 Content-Type: text/html

curl -s https://am.asrax.in/robots.txt | head -5
→ <!DOCTYPE html><html><head><base href="/"> ...
```

The Flask/nginx catch-all serves the Flutter SPA shell for `/robots.txt`. No `Disallow` rules exist.

**Expected robots.txt for a login-required app:**
```
User-agent: *
Disallow: /
```

**Where to add:** Flutter web build output directory (web/ folder in the Flutter project), typically as `web/robots.txt`.

### Sitemap (P1)

`/sitemap.xml` returns the Flutter SPA shell. A login-required app does not need a public sitemap, but the SPA-shell response means crawlers receive invalid XML.

The app does NOT appear in the public `asrax.in` sitemap — this is correct. ✅

### llms.txt (P2)

`/llms.txt` returns the Flutter SPA shell. At minimum, an llms.txt should tell AI crawlers that this is a login-required app:

```
# AM Investment (am.asrax.in)

> This is a login-required authenticated application. 
> Public marketing information is at https://asrax.in.

Authentication required: Yes — sign in at https://am.asrax.in
```

---

## HTML Meta Tag Analysis

```html
<!-- Current Flutter index.html -->
<title>AM Investment Platform</title>
<meta name="description" content="AM Investment Platform">
<!-- Missing: -->
<!-- <meta name="robots" content="noindex, nofollow"> -->
<!-- <link rel="canonical" href="https://am.asrax.in/"> -->
<!-- og:title, og:description, og:image, og:url -->
<!-- twitter:card, twitter:title, twitter:description -->
```

| Tag | Present | Recommended | Notes |
|---|---|---|---|
| title | ✅ Generic | Improve to "AM Investment — Sign in \| ASRAX" | |
| meta description | ✅ Generic | Improve | |
| meta robots noindex | ❌ | Add `noindex, nofollow` | P0 |
| canonical | ❌ | Add `https://am.asrax.in/` | P1 |
| og:title | ❌ | Add | P2 |
| og:description | ❌ | Add | P2 |
| og:image | ❌ | Add app icon/logo | P2 |
| twitter:card | ❌ | Add | P2 |

---

## HTTP Response Headers

Both asrax.in and am.asrax.in share the same Let's Encrypt wildcard certificate (`*.asrax.in`).

| Header | Status | Notes |
|---|---|---|
| Strict-Transport-Security | ❌ Missing | P1 — especially important for auth app |
| Content-Security-Policy | ❌ Missing | P1 — Flutter web loads from CDN; CSP reduces XSS risk |
| X-Content-Type-Options | ❌ Missing | P1 |
| X-Frame-Options | ❌ Missing | P1 — prevents clickjacking on auth pages |
| Referrer-Policy | ❌ Missing | P2 |
| X-Robots-Tag | ❌ Missing | P0 — add `noindex, nofollow` |
| Cache-Control | ⚠️ no-store everywhere | P1 — static assets should have long cache |

---

## Indexing Risk Assessment

| Route | Type | Risk if indexed |
|---|---|---|
| `/` | Loading screen | Low — loading screen, no data |
| `/login` | Auth form | Medium — login UI exposed |
| `/app` | App shell | Low — requires Dart/WASM |
| `/app/portfolio` | Private | Medium — URL structure exposed |
| `/app/trade` | Private | Medium — URL structure exposed |
| `/app/ai-chat` | Private | Medium — URL structure exposed |
| `/app/market/*` | Partially guest | Medium — Googlebot may access with JS |

The Flutter app requires Dart/WASM execution to render any meaningful content. Most crawlers (including Googlebot with standard rendering) would see only "AM Investment Platform / Loading… / Preparing your workspace" and would likely not index these pages as useful content. However, URL-level indexing is still possible.

**Conclusion:** The indexing risk is currently moderate. With robots.txt + noindex in place, the risk drops to near zero.

---

## Positive Findings

- `am.asrax.in` is **not** in the `asrax.in` public sitemap ✅
- `am.asrax.in` is **not** in the `asrax.in` llms.txt product links ✅ (correctly noted as "login-required authenticated app")
- Cache-Control: no-store on the HTML shell prevents caching of the app index ✅ (though this should not apply to static assets)
- TLS valid, TLSv1.3, correct SAN ✅

---

## Recommended Minimal Fix Set

These three changes in the Flutter project protect the app from indexing with minimal effort:

**1. Add `web/robots.txt`:**
```
User-agent: *
Disallow: /
```

**2. Add to `web/index.html` `<head>`:**
```html
<meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="https://am.asrax.in/">
```

**3. Add X-Robots-Tag via nginx or Cloudflare Transform Rules:**
```
X-Robots-Tag: noindex, nofollow
```

**4. Optional improved title and OG (defense-in-depth):**
```html
<title>AM Investment — Sign in to your financial workspace | ASRAX</title>
<meta property="og:title" content="AM Investment — ASRAX">
<meta property="og:description" content="Sign in to AM Investment, the financial intelligence platform by ASRAX.">
<meta property="og:url" content="https://am.asrax.in/">
<meta property="og:image" content="https://am.asrax.in/icons/Icon-192.png">
```

---

## Priority Summary

| ID | Severity | Title |
|---|---|---|
| AM-F01 | P0 🔴 | No robots.txt — authenticated app routes open to crawling |
| AM-F02 | P0 🔴 | No meta robots noindex on Flutter app |
| AM-F03 | P0 🔴 | No X-Robots-Tag: noindex HTTP header |
| AM-F04 | P1 🟡 | Generic title and description — identical for all routes |
| AM-F05 | P1 🟡 | No canonical URL |
| AM-F06 | P1 🟡 | Missing security headers (HSTS, CSP, X-Content-Type-Options) |
| AM-F07 | P1 🟡 | Cache-Control: no-store on all responses (static assets should cache) |
| AM-F08 | P1 🟡 | TLS certificate expires in 43 days |
| AM-F09 | P2 🔵 | No Open Graph / Twitter Card tags |
| AM-F10 | P2 🔵 | No llms.txt |
| AM-F11 | P2 🔵 | www.am.asrax.in not covered by TLS certificate |
