# Analytics setup (asrax.in public site)

**Decision:** Google Analytics 4 (Option A in the plan). Status: **code ready, not enabled** — needs a Measurement ID.
Record the final choice here: `GA4 — property: ______  Measurement ID: G-__________  enabled on: ____-__-__`

## How it is wired
- `src/lib/analytics.ts` — `track()` allow-list, consent gate, GA4 loader. Nothing loads without `VITE_ANALYTICS_ID`.
- `src/components/ConsentBanner.tsx` — Accept / Decline; "Cookie preferences" in the footer reopens it.
- GA4 is loaded **only after Accept**; Decline or no choice sends nothing. Ads/personalisation signals are off.

## Enable (ops, ~15 min)
1. Create a GA4 property for `asrax.in`; copy the Measurement ID (`G-XXXXXXXXXX`).
2. Set the build arg/env `VITE_ANALYTICS_ID=G-XXXXXXXXXX` in CI (the Dockerfile already has `ARG VITE_ANALYTICS_ID`). It is a public value, not a secret.
3. GA4 Admin → Data Streams → Configure tag settings → **Configure your domains**: add `asrax.in` and `am.asrax.in`.
4. Update the Privacy Policy (below) **before** deploying with an ID set.
5. Deploy, accept the banner on the live site, confirm events in GA4 DebugView/Realtime.
6. Mark conversions in GA4: `cta_click`, `app_link_click`, `download_click`, `store_click`.

## Events sent (public site)
| Event | Fields | Fired when |
|---|---|---|
| `page_view` | `path`, `utm_source/medium/campaign` | every route change (no query string except utm_*) |
| `intent_page_view` | `feature`, `access` | a capability page is viewed |
| `cta_click` | `cta`, `location` | Login/Contact (navbar), Open app (final CTA, features, AM Investment), plan buttons |
| `app_link_click` | `feature`, `location`, `access` | capability page "Open AM Investment" |
| `pricing_view` | — | /subscription viewed |
| `download_click` | `has_ref` (true/false only) | /download opened (referral code is never sent) |
| `store_click` | `store` (app_store / google_play), `location` | a Google Play or App Store badge is clicked |
| `related_intent_click` | `from`, `to` | related capability link clicked |

Anything else — unknown events or fields, query strings, referral codes, anything containing `@` — is dropped in code.
**Never send:** portfolio, holdings, trades, documents, AI conversations, account/user identifiers.

## App-side events (am.asrax.in / backend — not in this repo)
`signup_start`, `signup_complete`, `activation`, `first_feature_used`. Send from the app with the same rules (no financial data, no user ids). Cross-domain linking carries the anonymous GA client id from asrax.in.

## UTM conventions
Lowercase, hyphenated. `utm_source` = where (linkedin, newsletter, community, partner-name); `utm_medium` = how (post, article, email, comment, referral); `utm_campaign` = `yyyy-mm-topic` (e.g. `2026-12-paper-trading`). Example:
`https://asrax.in/paper-trading?utm_source=linkedin&utm_medium=post&utm_campaign=2026-12-paper-trading`
Only these three are recorded; do not put names, emails or codes in UTMs.

## Privacy Policy wording to add (have it reviewed before publishing)
"On asrax.in, with your consent, we use Google Analytics 4 to measure which pages are visited and how visitors reach our sign-in page. It uses cookies/local identifiers, collects page paths and campaign tags, and does not receive your portfolio, trades, documents, AI conversations or account details. You can decline, or change your choice via 'Cookie preferences' in the site footer."
(`public/privacy-policy.html` has not been edited — it is a legal document and should be updated by someone accountable for it.)
