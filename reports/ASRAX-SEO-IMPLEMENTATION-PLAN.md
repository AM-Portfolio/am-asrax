# ASRAX — SEO Implementation Plan (asrax.in)

**Prepared:** 2026-12-06 · **Based on:** live audit of 2026-12-05 · **Audience:** Engineering, DevOps, Product

## 1. Current state

| Metric | Now | After Phase 0–1 | After Phase 2–3 |
|---|---|---|---|
| SEO health score | 34 / 100 | ~72 | ~83 |
| Crawlable distinct pages | 3 of 17 | 17 of 17 | 17 of 17 |
| Broken internal links | 6 | 0 | 0 |

Confirmed on the live site:
- nginx `port_in_redirect` sends `/about`, `/features`, `/careers`, `/subscription`, `/am-investment` to `http://asrax.in:8080/...` (unreachable).
- The 9 P0 intent pages are not deployed. They return HTML identical to the homepage (same MD5), with the homepage canonical and title.
- `www.asrax.in` returns 200 with the same content (no redirect to non-www).
- Cloudflare email obfuscation produces 6 broken `/cdn-cgi/l/email-protection` links in the legal pages.
- No security headers (HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy).
- No analytics provider consuming `window.dataLayer`.
- TLS certificate expires 2027-01-17 (43 days).
- Sitemap has 8 of 17 URLs; `llms.txt` lacks the P0 pages.

Unavailable data: PageSpeed Insights / Core Web Vitals (rate-limited without an API key). Measure after deploy at pagespeed.web.dev.

## 2. Phase 0 — Pre-deploy code fixes (Engineer, ~30 min). Blocks deploy.

| # | File | Change | Verify |
|---|---|---|---|
| 0.1 | `nginx.conf` (server block) | Add `port_in_redirect off;` | `curl -sI https://asrax.in/about` returns 200 |
| 0.2 | `src/landing/content/intentPages.ts` lines ~71, ~126 | `market-overview.webp` to `market-overview.png` | No 404 for the image on /stock-market and /ipo |
| 0.3 | `scripts/prerender.mjs` INTENT_ROUTES | Make descriptions identical to `intentPages.ts` | No mismatch between the two files |
| 0.4 | `scripts/prerender.mjs` `seoBlock()` | Add static links to all 9 P0 pages | `curl -s https://asrax.in \| grep paper-trading` matches |
| 0.5 | `scripts/prerender.mjs` | Inject FAQPage JSON-LD per intent route from its FAQ data | `curl -s https://asrax.in/paper-trading \| grep FAQPage` matches |

Gate: `npm run build && npm run verify:seo` must report 0 failures. Also update the hardcoded `lastmod` check in `scripts/verify-seo.mjs`, which will fail when all sitemap entries are refreshed.

## 3. Phase 1 — Deploy + Cloudflare (Day 1, ~30 min)

| # | Action | Where | Verify |
|---|---|---|---|
| 1.1 | Deploy the P0 build | CI / VPS | `curl -s https://asrax.in/paper-trading \| grep canonical` shows its own URL |
| 1.2 | Redirect rule: `www.asrax.in` to `https://asrax.in${uri}` (301) | Cloudflare, Rules | `curl -sI https://www.asrax.in` returns 301 |
| 1.3 | Email Address Obfuscation: Off | Cloudflare, Scrape Shield | No `cdn-cgi` links in legal pages |
| 1.4 | Check all 9 canonicals, titles, and that the 5 previously broken pages return 200 | Terminal | Each path shows its own canonical |
| 1.5 | Confirm managed robots / Content-Signal injection is still OFF | Cloudflare + terminal | `robots.txt` has no Content-Signal line |

## 4. Phase 2 — Search Console and analytics (Day 1–2)

1. Submit `https://asrax.in/sitemap.xml` in Google Search Console (expect 17 URLs).
2. Request indexing for the 9 P0 URLs via URL Inspection.
3. Choose an analytics provider (GA4 or Plausible) and wire it to `src/lib/analytics.ts`. Events must never include portfolio, holdings, trades, documents, AI conversation content, or account identifiers.
4. Run PageSpeed Insights (mobile) on each P0 page. Target: SEO 100, Performance 90 or higher.

Requires credentials: GSC ownership of asrax.in; analytics provider account; optional Google API key for PSI.

## 5. Phase 3 — Security and infrastructure (Week 1, DevOps)

Add via Cloudflare Transform Rules or nginx:

```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

Run `sudo certbot renew --dry-run` on the VPS. Fix any failure before 2027-01-03. The cert covers both asrax.in and am.asrax.in.

## 6. Phase 4 — Schema and polish (Weeks 2–4, Engineer)

- Add `featureList` to the SoftwareApplication JSON-LD in `index.html`.
- Add a `<Route path="*">` NotFound page with `noindex` (fixes soft-404s).
- Per-page `og:image` for intent pages in `prerender.mjs`.
- Add `key={page.path}` to the P0 `Route` map in `src/App.tsx`.
- Expand the homepage `#seo-static` block (currently 56 words).

## 7. Measurement

| Check | When | Tool |
|---|---|---|
| P0 URLs indexed, first impressions | Week 2–3 | GSC |
| CTR, positions per page | Week 4–6 | GSC |
| CTA click events firing | Day 3 | Analytics |
| Core Web Vitals | After 28 days of field data | GSC / CrUX |
| Brand queries in ChatGPT, Gemini, Perplexity | Week 6–12 | Manual prompt matrix |

## 8. Do not change

- `robots.txt` on asrax.in (`Allow: /`) stays as is.
- Cloudflare managed robots / Content-Signal injection stays OFF.
- am.asrax.in stays out of the public sitemap and public SEO pages.
- Keep the YMYL disclaimers on intent pages. Do not add invented financial, broker, SEBI, rating, review, or return claims.
- The authenticated app (am.asrax.in) is audit-only here; any indexing protection there (robots.txt Disallow, noindex, X-Robots-Tag) is a separate change in the Flutter/nginx repo.

## 9. Ownership

| Work | Owner |
|---|---|
| Phase 0 code fixes, build verification | Frontend engineer |
| Deploy, Cloudflare rules, headers, certbot | DevOps |
| GSC submission, analytics provider choice | Product / Growth |
| Phase 4 and ongoing measurement | Frontend engineer + Product |

## 10. Related files

- `reports/claude-seo/asrax-in/FULL-AUDIT-REPORT-live-2026-12-05.md`
- `reports/claude-seo/asrax-in/ACTION-PLAN-live-2026-12-05.md`
- `reports/claude-seo/asrax-in/audit-data-live-2026-12-05.json`
- `reports/claude-seo/asrax-in/SEO-Audit-Report-asrax.in-live-2026-12-05.pdf`
- Shareable page: https://claude.ai/artifact/Sgum5K5T7z99AyXDkrNqEu
