# asrax.in — Prioritized Action Plan

**Generated:** 2026-12-05  
**Based on:** Live site audit — production state confirmed

---

## P0 — Must fix BEFORE deploy (30 min total)

These four changes are pre-requisites. Without them, deploying the P0 wave will ship a site where most pages are still unreachable or duplicate-content flagged.

| Step | Finding | Action | File | Effort | Verify |
|---|---|---|---|---|---|
| 0.1 | F01 | Add `port_in_redirect off;` to nginx server block | `nginx.conf` | 2 min | `curl -sI https://asrax.in/about` → 200 |
| 0.2 | F03 | Change `market-overview.webp` → `market-overview.png` in intentPages.ts lines 71 & 126 | `src/landing/content/intentPages.ts` | 2 min | `npm run build` succeeds, no 404 on /stock-market |
| 0.3 | F04 | Add Cloudflare Redirect Rule: `www.asrax.in` → `https://asrax.in${uri}` (301) | Cloudflare dashboard → Rules | 5 min | `curl -sI https://www.asrax.in` → 301 → asrax.in |
| 0.4 | — | Sync prerender descriptions, add P0 nav links, add FAQPage JSON-LD | `scripts/prerender.mjs` | 20 min | `npm run verify:seo` passes 0 failures |
| 0.5 | — | `npm run build && npm run verify:seo` | — | 5 min | "0 failures" in verify output |

---

## Deploy (Day 1)

| Step | Action | Verify |
|---|---|---|
| 1.1 | Deploy asrax.in P0 build to production | `curl -s https://asrax.in/paper-trading \| grep canonical` → `https://asrax.in/paper-trading` |
| 1.2 | Confirm all 9 P0 canonical URLs resolve correctly | Loop: each P0 path returns its own canonical |
| 1.3 | Confirm `/about`, `/features`, `/careers`, `/subscription`, `/am-investment` now return 200 | `curl -sI https://asrax.in/about` → 200 |
| 1.4 | Confirm www redirect working | `curl -sI https://www.asrax.in` → 301 to `https://asrax.in/` |
| 1.5 | Confirm Cloudflare managed robots injection still OFF | `curl -s https://asrax.in/robots.txt` → no Content-Signal line |

---

## P1 — Fix within 1 week of deploy (ops + code)

| Step | Finding | Action | Effort |
|---|---|---|---|
| 2.1 | F05 | Cloudflare → Scrape Shield → Email Address Obfuscation → **Off** | 2 min |
| 2.2 | F08 | Add security headers: HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy | 20 min |
| 2.3 | F09 | SSH to VPS → `sudo certbot renew --dry-run` | 5 min |
| 2.4 | F12 | Select analytics provider (GA4 or Plausible) and wire to `src/lib/analytics.ts` | 1 hr |
| 2.5 | F10/F11 | Submit updated sitemap to GSC; request indexing for 9 P0 URLs | 15 min |
| 2.6 | F07 | Add FAQPage JSON-LD injection to `prerender.mjs` (if not done in 0.4) | 20 min |

---

## GSC & Analytics — Post-deploy ops (Days 2–7)

| Action | Where | When |
|---|---|---|
| Submit https://asrax.in/sitemap.xml | GSC → Sitemaps | Day 2 |
| Request indexing × 9 P0 URLs | GSC → URL Inspection | Day 2 |
| Verify CTA events firing in analytics | GA4 / Plausible dashboard | Day 3 |
| Confirm PageSpeed Insights: SEO 100, Perf ≥ 90 | pagespeed.web.dev | Day 3 |
| Monitor 404s via Cloudflare Analytics | Cloudflare dashboard | Day 3 |

---

## Week 2–4 — Measurement

| Check | Signal | Tool |
|---|---|---|
| Impressions on P0 URLs | Should appear within 2 weeks of GSC submit | Google Search Console |
| Click-through rate | Monitor title/description effectiveness per page | GSC |
| Core Web Vitals (mobile) | LCP, INP, CLS | GSC → Page Experience |
| Analytics funnel | page_view → cta_click → (sign-up) | GA4 / Plausible |
| AI search visibility | "What is ASRAX / AM Investment?" | ChatGPT, Gemini, Perplexity (manual) |
| 404/5xx count | Monitor for broken links | Cloudflare Analytics |

---

## P2 — Post-wave-1 improvements

| Step | Finding | Action | File | Effort |
|---|---|---|---|---|
| 4.1 | F14 | Add `featureList` to SoftwareApplication JSON-LD | `index.html` | 10 min |
| 4.2 | F15 | Add per-page og:image to `prerender.mjs` replaceMeta() | `scripts/prerender.mjs` | 15 min |
| 4.3 | F16 | Add `<Route path="*">` NotFound with noindex | `src/App.tsx` + new `NotFound.tsx` | 20 min |
| 4.4 | F17 | Add `key={page.path}` to Route map | `src/App.tsx` | 1 min |

---

## Quick wins vs. strategic investments

### Quick wins (< 10 min each, do before deploy)

- `port_in_redirect off` → unblocks 14 pages for Googlebot
- Cloudflare Redirect Rule for www → fixes duplicate content
- Disable Email Obfuscation → fixes 6 broken internal links
- `certbot renew --dry-run` → confirms TLS renewal

### Strategic investments (ongoing)

- Analytics provider setup → enables measurement of everything that matters post-launch
- Off-site seeding (LinkedIn posts, articles per intent cluster) → takes 4–8 weeks to influence AI answer engines
- Monthly GSC + AI prompt matrix → ongoing measurement loop
- P1 wave (9 more intent pages) → builds topical authority for the tool category
