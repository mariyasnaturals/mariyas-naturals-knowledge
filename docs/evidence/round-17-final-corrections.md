# Round 17 — final corrections before packaging (MN-FINAL-001)

Branch `arena/26aa6fa4-mariyas-naturals-knowledge`, PR #8. **Nothing was merged,
deployed or packaged in this round's source changes.** No `.com`, DNS,
Cloudflare, CloudPanel, WooCommerce, checkout, payment, Google Ads, Meta or GTM
change was made, and no GTM container was published or modified.

This round changed no page, no copy that was not already in scope, and no design.
It corrected six behaviours and the documentation that describes them.

## 1. What changed

| Area           | Before (round 16)                                                                                              | Now                                                                                                                                                                                                                |
| -------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Consent        | Pre-consent events queued in memory and flushed on "Allow"                                                     | Pre-consent interactions are discarded (`state.dropped`), never stored, never replayed                                                                                                                             |
| Re-grant       | `applyConsent('granted') → loadTag()` returned early on `tagLoaded`, so Google's consent state stayed `denied` | `grant()` always issues `consent update {analytics_storage: granted}`; the tag is still injected only once                                                                                                         |
| Withdrawal     | Denied, cookie deletion, dispatch stopped                                                                      | Same, plus the privacy notice and docs now say "denied and stopped" rather than promising silence                                                                                                                  |
| Measurement ID | Any well-formed `G-` value was accepted                                                                        | Only `G-1X77JJDQ9E` is accepted; a tag-shaped typo builds an unmeasured site                                                                                                                                       |
| URL privacy    | Host/path sanitizer, `mn_source`/`mn_ref` kept                                                                 | Whitelist sanitizer: bounded `utm_*`, `looksPersonal()` drop, `''` on parse failure, `wa.me` collapsed to `/`, `mailto:`/`tel:` reduced to the scheme, `mn_ref` validated and delivered as its own event parameter |
| Docs           | CTR "product views ÷ clicks", 14-month default, queue description                                              | Click rate defined with scope, two-month default, consent lifecycle described as implemented                                                                                                                       |

## 2. Consent lifecycle, as tested

`tests/browser/analytics-enabled.spec.ts` (28 tests) drives the measured build
with every Google request intercepted and aborted:

1. **Before a choice** — no `script`, no request, no cookie, no `dataLayer`
   command, `state.events` empty. The banner is visible, two buttons, both at
   least 44 px tall at 320 px and 390 px in Malayalam and Kannada.
2. **Pre-consent click** — counted as dropped, not recorded. After "Allow" the
   command stream contains exactly one event: the current `page_view`.
3. **Allow** — exactly one tag request, one `script[data-analytics-tag]`, one
   `config` for `G-1X77JJDQ9E` with `send_page_view: false`,
   `allow_google_signals: false`, `allow_ad_personalization_signals: false` and
   the four published linker domains; one `consent default` with
   `analytics_storage: granted` and all three advertising signals denied; one
   `page_view`; on a product page additionally one `product_view`.
4. **Reject** — nothing at all: no request, no command, no cookie. Survives
   navigation.
5. **Remembered acceptance** — a later page load measures without the banner and
   still sends one `page_view` (plus `product_view` on a product page).
6. **Withdraw** — `consent update {analytics_storage: denied}`, `_ga` removed,
   further clicks produce no events and increment `dropped`.
7. **Re-grant on the same page** — `consent update {analytics_storage: granted}`,
   still one tag script, still one `page_view`, and interaction reporting resumes.

Nothing here proves that GA4 _accepted_ an event. That is the post-upload check in
`docs/ga4-integration.md` §7, run against the real property by the owner.

## 3. URL and personal-data protection

`sanitizeUrl()` rebuilds a URL from an allowlist instead of stripping a blocklist:

- kept: origin, path, `mn_source` (only when it equals `static_in`),
  `mn_ref` (only when it matches the reference format), and up to a bounded
  number of `utm_*` values that do not look personal;
- dropped: every other parameter, any `utm_*` value containing an `@`, a long
  digit run or an obvious token, and the whole query on a parse failure (`''`);
- collapsed: `wa.me/<number>?text=…` becomes `https://wa.me/` — neither the
  number nor the message text can reach an event;
- reduced: `mailto:`/`tel:` links are reported as their scheme only.

Tests inject deliberately hostile query strings (email, phone number, message
text, malformed references, an unparsable URL) and assert none of the values
appear in any command. The linker is never touched: the click handler is a
capture-phase listener that calls no `preventDefault`, and a link carrying a
synthetic `_gl` is asserted unchanged.

## 4. Copy and config

- `src/data/consent.ts` — Malayalam wording is the owner's, verbatim; the four
  other locales carry equivalent natural text; accept and reject are equally
  prominent and distinct in every language.
- `src/data/privacy.ts` — nine-section notice in five languages: optional
  analytics, what Google receives, cookies, the two-site journey, source
  parameters, store and WhatsApp clicks, what is never sent, choice and
  withdrawal, retention and contact. It names the property, the Measurement ID,
  `_ga`, the store host, the postal address, the email address and the WhatsApp
  number, states the **two-month** default retention, and claims no compliance,
  no native-speaker approval and no guarantee that Google receives nothing.
- `src/data/analytics-config.ts` — `ACTIVATION.approved: true` (2026-12-07) with
  the reconciliation note; `resolveMeasurementId()` now accepts only the
  published ID.

## 5. Documentation corrections

- `docs/ga4-integration.md` §2 — consent lifecycle as implemented (no queue,
  re-grant path, tag stays loaded after withdrawal).
- §5 — `mn_ref` as its own validated event parameter.
- §6 — rewritten as an _assessment_: enhanced measurement is a shared
  stream setting, GA4 already suppresses cross-domain outbound clicks, so no
  static-side duplication with `outbound_product_click` exists; the remaining
  WhatsApp/mail/social overlap is a different event name with no product data.
  Recommendation: **change nothing**; a shared change would be an owner action.
  Retention corrected to two months.
- §7 — withdrawal check now records what the tag actually reports.
- §8 — the outbound product click rate is defined per scope (product page:
  clicks ÷ `product_view`; home/catalogue/origin surfaces: clicks ÷ that path's
  `page_view`), never as one mixed total, and never as a conversion rate.
  User-level conversion rates use unique eligible users.
- `docs/ga4-and-search-console.md` — owner checklist no longer asks for the
  enhanced-measurement change and states the retention default correctly.

## 6. Gates run on this round's source

| Gate                            | Result                                                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                 | 0 errors, 0 warnings, 4 hints                                                                                              |
| `npm run lint`                  | clean                                                                                                                      |
| `npm test`                      | 100 tests, 99 pass, 1 skip                                                                                                 |
| `python3 -m unittest` ×4        | pull, readiness, staging-auto, ci-staging all pass (after a full clone; a shallow clone cannot resolve the pinned commits) |
| `npm run test:static`           | 10/10 PASS                                                                                                                 |
| `npm run test:seo`              | 356 pages, 355 sitemap URLs, 1868 images, 13284 internal links                                                             |
| `npm run test:media-policy`     | 356 pages, 1868 images, 219 store images, 20 derived assets                                                                |
| `npm run test:evidence-privacy` | 24 items, 67 derivatives, 6 masks                                                                                          |
| `npm run test:product-links`    | 85 records, 59 verified, 26 hidden                                                                                         |
| `npm run test:analytics`        | both shapes pass                                                                                                           |
| `npm run test:browser`          | 110 tests (84 site + 26 measured)                                                                                          |

Production-shape audit (`npm run build:production`): 356 pages, 355 sitemap
URLs, 5 privacy pages, 5 awards pages, 355 self-canonicals all on
`https://mariyasnaturals.in`, 0 staging-host mentions, 0 `noindex`, 0 tracking
parameters in the sitemap, 0 debug-flag mentions, 356 pages carrying the
Measurement ID and the consent banner.

### The one local failure

`tests/pr-preview.test.mjs` → “the trusted packager builds a self-consistent
release from the approved baseline” clones the approved baseline, runs `npm ci`
there and builds it. This sandbox runs Node **22.22.3**, and Astro 7.4.8 refuses
`< 22.23.4`; the working tree only builds here because `node_modules/astro` was
patched for the sandbox, and a fresh `npm ci` in a clone has no such patch. CI
runs Node **24.22.1**, where the check is skipped and the test passes (it passed
on CI for `51232e4`). Nothing about that assertion was touched, weakened or
skipped: the invocation is byte-for-byte what CI runs.

## 7. What this round did not do

- No merge, no deploy, no DNS/hosting change, no `.com` change, no Ads/Meta
  change, no shared GA4 setting change, no GTM publish.
- No live proof of the `_gl` handoff or of GA4 collection. The tests intercept
  every Google request; nothing was sent to the property.
- No claim that the translations are native-speaker approved.
