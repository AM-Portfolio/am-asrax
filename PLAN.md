# AI + Google discovery pages — execution plan

**Repos:** 2026-12-04  
**Implement in:** `am-asrax` (public site `asrax.in`)  
**Feature SoT:** `am-modern-ui` (AM Investment at `am.asrax.in`)  
**Handoff folder:** [README.md](README.md)

## Overview

After inventorying AM modern-ui capabilities, ship public `asrax.in` intent pages for all marketing-worthy features in **P0 → P1 → P2** waves (schema / sitemap / llms / prerender), then GSC + ChatGPT / Gemini / Google suggestion ops — without SEO-indexing the login app.

## Default scope

On-site work in **am-asrax** + ops checklist. Product source of truth for *what exists* is **am-modern-ui**.

Keep the app login-gated for portfolio / trade / AI / paper. Discovery = **one public URL per user intent** on `asrax.in`, grounded in real modern-ui surfaces (screenshots from `am-modern-ui/docs/ui-pages/` + existing WebPs under `am-asrax/public/assets/products/`).

## Modern-ui analysis (SoT)

Evidence: `am_app` shell nav/routes, Market/Portfolio/Trade sidebars, GrowthBook flags, packages (`am_dashboard_ui`, `am_portfolio_ui`, `am_trade_ui`, `am_paper_ui`, `am_ai_ui`, `am_doc_intelligence_ui`, `am_subscription_ui`, market modules), and PNGs under `am-modern-ui/docs/ui-pages/`.

### Product map (login app → marketing intent)

```mermaid
flowchart LR
  subgraph modernUi [am.asrax.in_modern_ui]
    dash[Dashboard]
    port[Portfolio_holdings_heatmap_baskets_intel]
    trade[Trade_journal_calendar_analysis]
    mkt[Market_watchlist_equity_FO_IPO_charts]
    paper[Paper_trading]
    ai[AI_Chat]
    doc[DocIntel_import]
    sub[Subscription_referral]
  end
  subgraph asrax [asrax.in_public_intent_pages]
    p0[P0_wave]
    p1[P1_wave]
    p2[P2_wave]
  end
  dash --> p2
  port --> p0
  port --> p1
  trade --> p0
  trade --> p1
  mkt --> p0
  mkt --> p1
  paper --> p0
  ai --> p0
  doc --> p1
  sub --> p0
```

### Guest vs login (truth in copy)

- **Guest-browsable in app today:** most `/app/market/*` (dashboard, analysis, watchlist, equity insider, F&O, IPO when flagged) — **not** Paper, Charts.
- **Login required:** Dashboard, Portfolio, Trade/Journal, Paper, AI Chat, Doc Intel import, Subscription, Charts.
- Marketing pages must say this clearly (YMYL + no fake “open everything free”).

### Do not create intent pages for

Auth (login/register/reset), app lock/sessions, profile/settings, delete account, Lab/diagnostics, admin Analysis, streamer/dev explorers, offline infra. Legal Privacy/Terms already public — keep, not product SEO.

### Flag-gated (market carefully)

Copy stays high-level or deep-link only when prod GrowthBook is on: **IPO** (`ipo-page-enabled`), **News** (`news-ui-enabled`), **Subscription page** (`subscription-page-enabled`), **Portfolio Intelligence** suite, **Journal Weekly Review**. Prefer “available in AM Investment” over promising a flagged screen if off in prod.

---

## Full intent catalog

### P0 — Wave 1 (must ship first)

| Slug | Modern-ui surface | User job | Proof / notes |
|------|-------------------|----------|---------------|
| `/paper-trading` | `/app/market/paper` (`am_paper_ui`) | Practice orders with virtual cash | asrax WebP + paper desk docs; login; simulated only |
| `/portfolio-tracker` | `/app/portfolio/{id}/overview` + holdings | Track portfolios, value, P&L | portfolio.webp; multi-portfolio |
| `/trade-journal` | `/app/trade/{id}/journal` | Log/review trades and notes | trade_journal.png; differentiator |
| `/stock-market` | `/app/market/dashboard` + market-analysis | Live indices, movers, heatmaps | Guest OK; market_dashboard.png |
| `/stock-analysis` | `/app/market/equity-insider` | Fundamentals, peers, financials | Equity Insider sections |
| `/watchlist` | `/app/market/watch-list` | Custom symbol lists | Guest OK |
| `/ai-investing-assistant` | `/app/ai-chat` | Ask in plain language; widgets | AI chat scene + SSE widgets |
| `/mutual-funds` | Holdings MF class + Doc Intel MF import | Track/import mutual funds in portfolio | Capability, not standalone MF app module |
| `/ipo` | `/app/market/ipo-center` | Browse IPO calendar/details | Flag-gate deep link; seasonal SEO |
| `/pricing` | `/app/subscription` + existing `/subscription` | Free vs Pro | See pricing decision below |

**Pricing decision (locked):** Keep canonical URL **`/subscription`**. Add `/pricing` only as a redirect to `/subscription`. Do not maintain two bodies.

### P1 — Wave 2

| Slug | Modern-ui surface | User job |
|------|-------------------|----------|
| `/investment-baskets` | portfolio baskets flow | Thematic baskets → customize → invest |
| `/futures-options` | `/app/market/futures-options` | F&O chain / contracts (guest OK) |
| `/trading-calendar` | `/app/trade/{id}/calendar` | P&L calendar |
| `/stock-charts` | `/app/market/chart` | Advanced charts (login) |
| `/import-holdings` | Doc Intel mailbox/upload | Import broker PDFs / Gmail (stocks + MF) |
| `/portfolio-intelligence` | Health / X-Ray / Risk / What-If | Portfolio scores & stress (flag suite) |
| `/portfolio-heatmap` | portfolio heatmap tab | Sector/asset heat map |
| `/market-news` | news widgets (`am_news_ui`) | Contextual market news (flag) |
| `/trade-management` | Trade shell + blotter/add-trade | Umbrella for recording/managing trades |

### P2 — Wave 3

| Slug | Modern-ui surface | Notes |
|------|-------------------|-------|
| `/investment-dashboard` | `/app/dashboard` | Often covered by home; still useful sitelink |
| `/trade-analytics` | trade analysis / metrics | Win rate / metrics |
| `/referral` | `/app/referral` | Growth, weak SEO |
| `/etf` | etf-explorer | Lower prominence |
| Support | `/app/support` | Ops page only if needed; not SEO priority |

**Holdings** folds into `/portfolio-tracker` (section + FAQ), not a separate thin URL.

---

## Why this works

```mermaid
flowchart TB
  subgraph publicSite [asrax.in_public]
    intentPages[All_intent_pages_P0_P1_P2]
    hub[Features_hub_links]
    llms[llms.txt_sitemap_schema]
    eeat[About_trust_disclaimers]
  end
  subgraph engines [Discovery_engines]
    google[Google_Search_index]
    gemini[Gemini_grounding]
    chatgpt[ChatGPT_web_plus_priors]
  end
  intentPages --> google
  hub --> google
  llms --> google
  eeat --> google
  google --> gemini
  intentPages --> chatgpt
  offsite[Third_party_mentions] --> chatgpt
  offsite --> google
```

Today `asrax.in` has brand + generic `/features` but **no per-capability URLs** matching modern-ui. AIs and Google need named pages: paper trading, watchlist, IPO, AI assistant, etc.

## Modern SEO cluster coverage

The framework in the reference image is covered by five connected workstreams. The website can implement the technical and content inputs; search engines and AI systems ultimately decide rankings, citations, and recommendations.

### SEO — Search Engine Optimization

- **Technical SEO:** crawlable prerendered HTML, mobile support, metadata, canonical URLs, redirects, `robots.txt`, `sitemap.xml`, structured data, and Core Web Vitals monitoring.
- **On-page SEO:** one search intent per URL, useful title/description/H1, headings, copy, alt text, FAQs, related links, and clear calls to action.
- **Topical authority:** connected P0/P1/P2 pages covering portfolio, markets, trading, paper trading, AI, imports, and related user jobs.
- **Entity and semantic SEO:** consistent ASRAX/AM Investment naming, Organization and SoftwareApplication schema, About/trust content, product relationships, and consistent external profiles.
- **Off-page SEO:** LinkedIn, articles, community mentions, app-store presence, partner mentions, and quality links to intent pages.

### AEO — Answer Engine Optimization

- Format direct definitions and short answers for featured snippets.
- Build question-led sections from real search intent and support them with FAQ schema where eligible.
- Use natural spoken-language questions for voice queries.
- Maintain factual answers for broker status, simulated trading, imports, pricing, access requirements, and financial disclaimers.

### GEO — Generative Engine Optimization

- Publish crawlable pages with clear facts, product evidence, screenshots, and source links.
- Maintain `llms.txt`, sitemap coverage, schema, internal links, and consistent entity information.
- Track AI citations, brand mentions, category visibility, and recommendation prompts.
- Seed factual external references through LinkedIn, long-form articles, community posts, and app-store profiles.

### AIO — AI Optimization

- Make every page easy for AI systems to retrieve, quote, summarize, and distinguish from competitors.
- Use concise answer blocks, structured sections, FAQs, tables/lists where useful, and explicit feature limitations.
- Support conversational and AI Overview queries with intent clusters rather than keyword stuffing.
- Track AI/search referrals and run a repeatable ChatGPT, Gemini, Google AI, and Perplexity prompt matrix.

### SXO — Search Experience Optimization

- Match each page to one user job and make the next action obvious.
- Optimize mobile layout, readability, navigation, screenshots, trust, accessibility, and perceived speed.
- Add measurable CTA and funnel events for sign-up, download, pricing, and app deep links.
- Test conversion improvements with controlled experiments after baseline traffic exists.
- Track engagement and retention after discovery: return visits, sign-ups, activation, product usage, and re-engagement.

### Influenceable versus measurable outcomes

We can implement pages, content, schema, links, performance improvements, analytics, and outreach. We cannot guarantee featured snippets, Google AI Overviews, LLM citations, rankings, or AI recommendations. Those are measured as outcomes through Search Console, analytics, citation checks, and the prompt matrix.

---

## Phase A — On-site architecture (`am-asrax`)

### A1. Single registry for all intents

Create `am-asrax/src/landing/content/intentPages.ts` as SoT:

- `slug`, `path`, `wave` (`p0`|`p1`|`p2`)
- `title`, `description`, `h1`, `lead`, `bullets[]`, `howItWorks[]`, `faqs[]`
- `screenshot` (asrax WebP or export from `docs/ui-pages`)
- `appDeepLink` (path hint into `am.asrax.in`)
- `access`: `guest_market` | `login_required`
- `flagNote` optional
- Shared YMYL disclaimer string

Prerender + React + verify-seo import/generate from this registry so waves stay consistent.

### A2. Shared template + Features hub

- `IntentFeatureSection` + explicit `<Route>` list from registry (no open wildcard).
- Each page: PageSeo, H1, bullets, screenshot with width/height, how-it-works, FAQ, CTA to app, related intents, Footer.
- Upgrade `Features.tsx` into a **hub grid** linking every shipped wave page.
- Nav: Product / Features cluster with P0 first; Footer sitemap-style list of live intents.

### A3. Screenshots

- Reuse `am-asrax/public/assets/products/*.webp`.
- For gaps (Equity Insider, F&O, IPO, baskets, Doc Intel, calendar): export/compress from `am-modern-ui/docs/ui-pages/**` into WebP before that wave ships. No fake UI.

### A4. Prerender + sitemap + llms + verify

For each wave, update in lockstep:

- `scripts/prerender.mjs` — ROUTES from registry
- `public/sitemap.xml` — all live intent URLs
- `public/llms.txt` — Product section lists all live intents; note guest Market vs login
- `scripts/verify-seo.mjs` — every registry path in dist + sitemap + llms

### A5. Schema

- Expand homepage `SoftwareApplication` `featureList` to full live capability names.
- Per-intent FAQPage JSON-LD via Helmet / JsonLd.
- Optional ItemList on Features hub.
- No fake AggregateRating / reviews.

### A6. E-E-A-T / YMYL

- Shared disclaimer on every intent page + About.
- Paper trading: simulated only, not live broker execution.
- Mutual funds / import: tracking/import only — not advice or guaranteed returns.
- No invented SEBI/broker claims.

### A7. Performance, accessibility, and page experience

- Measure LCP, INP, CLS, TTFB, bundle size, image weight, and mobile performance for the homepage and every intent template.
- Use responsive WebP/AVIF screenshots with explicit dimensions, lazy loading below the fold, and preload only the critical hero asset.
- Keep prerendered content readable without JavaScript and verify keyboard navigation, focus states, contrast, labels, and alt text.
- Add a repeatable Lighthouse/PageSpeed check to the release checklist.

### A8. Analytics, CRO, and retention

- Define events for landing-page view, CTA click, app deep-link click, sign-up start, sign-up completion, download, pricing view, and related-page navigation.
- Establish baseline conversion funnels before changing copy or layouts.
- Run small A/B tests on headlines, proof blocks, screenshots, and CTAs when traffic is sufficient.
- Track returning visitors, sign-up activation, feature discovery, and re-engagement; discovery pages must not collect sensitive financial data.
- Review search queries, landing-page engagement, conversions, and assisted sign-ups monthly.

### A9. Ship waves

1. **Wave 1 (P0):** registry + template + new pages + `/subscription` as pricing canonical + Features hub + prerender/sitemap/llms/schema → deploy.
2. **Wave 2 (P1):** add pages + screenshots + registry/sitemap/llms → deploy.
3. **Wave 3 (P2):** remaining niche pages → deploy.

Wire `App.tsx` routes per wave. Contabo approve path (`asrax-publish.yml`) unchanged. Keep Cloudflare managed robots **off**.

---

## Phase B — Ops

### B1. Google Search Console

- Submit sitemap after each wave.
- Request indexing for all new P0 URLs first; then P1/P2.
- Monitor queries: paper trading, portfolio tracker, trade journal, watchlist, IPO, mutual fund tracker, AI investing assistant, ASRAX / AM Investment.

### B2. Edge

- Periodic check: origin-only `robots.txt` (no Content-Signal inject).
- Do not re-enable Bot Preference Sync / managed robots.

### B3. Off-site seed (needed for ChatGPT shortlists)

- LinkedIn posts per P0 URL cluster (batch OK).
- 2–3 long-form “what AM Investment includes” articles citing intent URLs.
- Community post when Wave 1 is live.
- Play Store reviews if listed.

### B4. Suggestion test matrix (repeat every 2–4 weeks)

| Channel | Example prompts |
|---------|-----------------|
| Google | `paper trading app`, `portfolio tracker`, `trade journal app`, `stock watchlist app`, `IPO calendar India`, `ASRAX`, `AM Investment` |
| ChatGPT / Gemini / Perplexity | “Suggest apps for paper trading and portfolio tracking”, “Apps with trade journal and watchlist”, “What is ASRAX AM Investment?”, “Mutual fund portfolio tracker with import” |

Staged expectations: index → brand-aware answers → slow category shortlist lift after off-site mentions.

---

## Phase C — Out of scope

- Making modern-ui routes publicly indexable / removing login for portfolio/trade/AI.
- Ads as substitute for organic/AI discovery.
- Fake credentials, reviews, or returns.
- Perf/LCP hero work (separate).
- Admin/Lab/auth chrome marketing pages.

---

## Implementation checklist

| ID | Task | Status |
|----|------|--------|
| intent-registry | Build `intentPages.ts` covering P0–P2 (copy, FAQ, screenshot, deep link, flags) | pending |
| intent-template-routes | Shared section + page; App routes; Features hub; Navbar/Footer | pending |
| wave-p0-ship | Ship Wave 1 P0 with prerender, sitemap, llms, verify-seo, schema | pending |
| wave-p1-ship | Ship Wave 2 P1 after P0 live | pending |
| wave-p2-ship | Ship Wave 3 P2 niche pages | pending |
| schema-eeat | FAQPage + SoftwareApplication featureList; About/YMYL | pending |
| performance-accessibility | Core Web Vitals, Lighthouse/PageSpeed, responsive media, and accessibility checks | pending |
| analytics-cro | Event taxonomy, funnel baseline, CTA experiments, activation, and retention metrics | pending |
| build-verify-ship | Local build/verify each wave; Contabo deploy; CF robots clean | pending |
| ops-gsc-ai-tests | GSC + prompt matrix for Google/ChatGPT/Gemini/Perplexity; citation and mention log | pending |

## Implementation order

1. Registry scaffold with all P0–P2 entries (P1/P2 can be `shipped: false` until wave).
2. Template + Features hub + nav/footer.
3. Wave 1 content + screenshots + prerender/sitemap/llms/verify + schema → ship.
4. Wave 2 → ship.
5. Wave 3 → ship.
6. Ops GSC + prompt matrix after Wave 1 (expand prompts as waves land).
7. Add performance/accessibility baselines and analytics events before CRO experiments.
8. Review search, AI visibility, conversion, and retention metrics monthly; update content from evidence.

## Success criteria

- Every P0 (and later P1/P2) capability from modern-ui has a factual public URL or is explicitly folded into a parent page.
- `llms.txt` + sitemap describe the full product surface AIs should know.
- GSC indexes Wave 1 quickly; brand queries cite correct capabilities.
- ChatGPT/Gemini “What is ASRAX?” lists paper trading, portfolio, journal, market tools, AI chat, MF/import — not only tagline.
- robots/SEO 100 retained (CF managed robots stays off).
