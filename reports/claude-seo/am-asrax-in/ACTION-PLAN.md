# am.asrax.in — Indexing Safety Action Plan

**Generated:** 2026-12-05  
**Goal:** Prevent authenticated app routes from being indexed by search engines and AI crawlers

---

## Phase 0 — P0 Indexing Protection (< 30 minutes)

Three changes in the Flutter project. These should be deployed as a single commit alongside the next am-modern-ui release.

| Step | Action | File | Effort | Verify |
|---|---|---|---|---|
| 0.1 | Create `web/robots.txt` with `User-agent: * / Disallow: /` | `am-modern-ui/web/robots.txt` | 2 min | `curl -s https://am.asrax.in/robots.txt` returns text/plain with Disallow |
| 0.2 | Add `<meta name="robots" content="noindex, nofollow">` to `<head>` | `am-modern-ui/web/index.html` | 2 min | `curl -s https://am.asrax.in \| grep noindex` returns a match |
| 0.3 | Add `<link rel="canonical" href="https://am.asrax.in/">` to `<head>` | `am-modern-ui/web/index.html` | 1 min | `curl -s https://am.asrax.in \| grep canonical` returns `am.asrax.in/` |

---

## Phase 1 — Server-Level Protection (nginx/Cloudflare)

| Step | Action | Where | Verify |
|---|---|---|---|
| 1.1 | Add `X-Robots-Tag: noindex, nofollow` response header | am-modern-ui nginx config OR Cloudflare Transform Rule | `curl -sI https://am.asrax.in \| grep x-robots-tag` → present |
| 1.2 | Add `Strict-Transport-Security: max-age=31536000; includeSubDomains` | nginx config or CF | `curl -sI https://am.asrax.in \| grep -i strict` → present |
| 1.3 | Add `X-Content-Type-Options: nosniff` | nginx config or CF | `curl -sI https://am.asrax.in \| grep -i x-content-type` → present |
| 1.4 | Add `X-Frame-Options: DENY` | nginx config or CF | `curl -sI https://am.asrax.in \| grep -i x-frame` → present |
| 1.5 | Configure per-path caching (long cache for hashed assets, no-store for HTML) | nginx config | `curl -sI https://am.asrax.in/main.dart.js \| grep cache-control` → long cache |
| 1.6 | Confirm TLS auto-renewal (expires 2027-01-17) | VPS certbot | `certbot renew --dry-run` succeeds |

---

## Phase 2 — Metadata Improvements (defense-in-depth)

| Step | Action | File | Effort |
|---|---|---|---|
| 2.1 | Improve title to "AM Investment — Sign in \| ASRAX" | `web/index.html` | 2 min |
| 2.2 | Add minimal OG tags (og:title, og:description, og:image, og:url) | `web/index.html` | 5 min |
| 2.3 | Add `web/llms.txt` noting login-required app and linking to asrax.in | `web/llms.txt` | 5 min |

---

## Post-Deploy Verification Checklist

```bash
# 1. robots.txt returns valid content
curl -sI https://am.asrax.in/robots.txt | grep Content-Type
# Expected: text/plain

curl -s https://am.asrax.in/robots.txt
# Expected: User-agent: * \n Disallow: /

# 2. noindex meta tag present
curl -s https://am.asrax.in | grep -i noindex
# Expected: <meta name="robots" content="noindex, nofollow">

# 3. X-Robots-Tag header present
curl -sI https://am.asrax.in | grep -i x-robots-tag
# Expected: X-Robots-Tag: noindex, nofollow

# 4. app is not in asrax.in sitemap
curl -s https://asrax.in/sitemap.xml | grep am.asrax.in
# Expected: no match
```

---

## What NOT to Change

- Do not add `am.asrax.in` to the `asrax.in` public sitemap
- Do not add `am.asrax.in` routes to `asrax.in/llms.txt` (beyond the existing note that it is login-gated)
- Do not remove the Flutter loading screen or add server-side rendering of authenticated content
- Do not expose portfolio, trade, AI, or document data in any server-rendered HTML
