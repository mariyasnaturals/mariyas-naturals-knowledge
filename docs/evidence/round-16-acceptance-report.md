# Round 16 — final integration and release readiness (MN-TRACK-002 + MN-RELEASE-001)

> **Corrected in round 17 (MN-FINAL-001).** Two statements below describe the
> round-16 implementation and are no longer true of the shipped code: events are
> **not** queued and flushed after consent (they are discarded, and only the
> current page is recorded on the first "Allow"), and re-granting after a
> withdrawal now re-issues `consent update {analytics_storage: granted}` instead
> of returning early. See `docs/evidence/round-17-final-corrections.md`.
> The retention figure in §2 is also corrected: GA4 standard properties default
> to **two months**, not 14.

Branch `arena/26aa6fa4-mariyas-naturals-knowledge`, PR #8. **Nothing was merged,
deployed or packaged.** No `.com`, DNS, Cloudflare, CloudPanel, WooCommerce,
checkout, payment, Google Ads, Meta or GTM change was made, and no GTM container
was published or modified.

## 1. What this round added

| Area    | Change                                                                                                                            |
| ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| GA4     | gtag.js with `G-1X77JJDQ9E`, loaded directly and **only after consent**                                                           |
| Consent | New banner (5 languages), remembered in `localStorage`, withdrawable from the footer                                              |
| Privacy | New `/[lang]/privacy/` notice in 5 languages, written against the code                                                            |
| Events  | Real `gtag('event', …)` dispatch, one `page_view` per page                                                                        |
| Tests   | 21 new browser tests, 7 new unit tests, 1 new static gate                                                                         |
| Docs    | `docs/ga4-integration.md`, `docs/woocommerce-developer-brief.md`, updates to the attribution plan and the GA4/Search Console page |

## 2. GA4 integration

- **One tag.** `https://www.googletagmanager.com/gtag/js?id=G-1X77JJDQ9E`, injected
  once, guarded by `state/tagLoaded` and a `data-analytics-tag` marker. The store's
  `GTM-PSX2JPXX` is **not** loaded here, and neither are `GTM-PKMJ49G9` or
  `GTM-K3MJQL4T`; `scripts/validate-analytics.mjs` fails the build if any of the
  three strings appears in the output.
- **One config, one page view.** `config` runs once with `send_page_view: false`;
  the page sends exactly one `page_view` itself. Asserted on the home page, on a
  product page, and again after a navigation with a remembered choice.
- **Real dispatch.** With measurement enabled each event is
  `gtag('event', name, params)`; the spec counts the resulting command stream.
  A `dataLayer`-only array is no longer the only proof — and the old
  dataLayer-only mode still exists for a build with no ID.
- **Consent first, tag second.** Before a choice there is no request and no
  cookie; events wait in memory and are flushed only after "Allow measurement".
  A refusal drops them and sets nothing.
- **Withdrawal works.** "Cookie settings" in the footer reopens the banner; a
  switch to "No, thank you" sends `consent update {analytics_storage: denied}`,
  deletes `_ga*` cookies and stops further dispatch (all three asserted).
- **Advertising signals denied.** `ad_storage`, `ad_user_data`,
  `ad_personalization` are denied at default and never updated to granted. No
  Google Signals, no enhanced conversions, no user-provided data.
- **Host gate.** Only `mariyasnaturals.in` and `www.mariyasnaturals.in` may send.
  Staging (`*.mariyasnaturals.cloud`), previews (`*.pages.dev`), `localhost` and
  `127.0.0.1` are refused, so neither staging nor the test run can write into the
  property. Unit-tested per host.

## 3. Consent and privacy

- Banner copy and privacy notice live next to the code they describe
  (`src/data/consent.ts`, `src/data/privacy.ts`), in EN / ML / HI / TA / KN.
- The notice names the property (`564470913`), the Measurement ID, the cookies
  (`_ga`, `_ga_<container>`), the cross-domain mechanism, what a click to the
  store does and does not mean, what is never sent, how to change or withdraw,
  and how to contact the owner — asserted in every language.
- **Owner approval of the wording and of the consent model is still required.**
  It is not signed off by this round, and no human native-speaker approval is
  claimed for the five languages.

## 4. Cross-domain and attribution

- The four published domains are passed to the linker exactly as configured, with
  `accept_incoming: true`.
- Nothing rewrites or strips `_gl`. The click handler does not call
  `preventDefault`, performs no asynchronous navigation, and a synthetic `_gl`
  link is verified untouched with the default action intact.
- `mn_source` / `mn_ref` from MN-TRACK-001 are unchanged, still added by the one
  resolver, still absent from canonicals, sitemaps, hreflang and structured data.
  `test:product-links` re-verified 85 records and **1 358** outbound links with no
  unexpected parameter.
- **Three purchasing surfaces were missing the tag and are now covered:** the
  home page's four "Daily Care Spotlight" cards, the home page's two edition
  buttons, and the Ritual Finder's "view product" buttons (tagged in
  `src/data/ritual.ts`, so the client-rendered results carry it too). The built
  output now has **707 tagged purchase anchors**; the only canonical store links
  left are the **295 `data-source-reference` provenance links**, which are
  evidence records rather than CTAs. A new unit test scans every built page and
  fails on any untagged purchase link in either direction.
- **Local tests do not prove the live `_gl` handoff.** They prove the
  configuration and that the page gets out of the way. The live check is on the
  post-upload checklist.

## 5. Reporting configuration

`docs/ga4-integration.md` §8 lists the five custom dimensions worth registering
(`origin_site`, `mn_source`, `mn_ref`, `page_language`, `product_sku`), the
reports to build, and the honest limit: a purchase on `.com` carries
`hostname = www.mariyasnaturals.com`, and an event-scoped `origin_site` does not
travel to it. The reliable pattern is a session/sequence segment (`.in` session →
`.com` purchase), whose failure modes are documented. **No claim is made that
`.in` purchases or revenue are measurable end-to-end today.**

## 6. Product price and stock — unchanged

The price-free mode from MN-SEO-005 is preserved: no numeric price, no
`offers`, no stock assertion, and the localized "View current price & buy online"
CTA. 59 visible products and 26 hidden records unchanged. Product rich-result
eligibility remains limited for the documented reason; nothing was fabricated to
regain it, and no structured-data result was suppressed.

## 7. Brand trust pages and the mobile CTA — preserved

- 10 awards, 5 sections, 14 certificates, 10 free sale letters, five languages,
  homepage Recognition block, navigation and footer links, gallery and viewer,
  permanent redactions: all untouched. `test:evidence-privacy` still reports
  "24 published items, 67 derivatives hash-stable and metadata-free, 6 mask
  checks flat".
- The 46 × 46 chat icon, its vertical separation from the shop pill, footer
  clearance, safe-area spacing, localized names and the desktop/tablet pill are
  unchanged: `mobile-cta.spec.ts` **9/9**, plus the footer-clearance tests.
- The consent banner adds no collision: while it is open it removes
  `.care-trigger`, `.shop-fab` and the mobile tab bar from layout, and a new spec
  asserts exactly that at 320 px and 390 px in Malayalam and Kannada, with
  44 px minimum button height, and that the controls return afterwards.

## 8. Production output (verified)

Built with `SITE_ENV=production SITE_URL=https://mariyasnaturals.in
ALLOW_INDEXING=true PUBLIC_ANALYTICS_MEASUREMENT_ID=G-1X77JJDQ9E`
(`npm run build:production`):

| Check                   | Result                                                               |
| ----------------------- | -------------------------------------------------------------------- |
| Pages                   | **356**                                                              |
| `robots` meta           | `index, follow` on all 356                                           |
| Canonicals              | 0 outside `https://mariyasnaturals.in`                               |
| `robots.txt`            | `User-agent: *`, `Allow: /`, `Sitemap: …/sitemap-index.xml`          |
| Sitemap                 | **355 URLs**, 0 query strings, 5 new `/privacy/` routes              |
| Root `/`                | `index, follow`, canonical `…/en/`, deliberately outside the sitemap |
| Measurement             | ID and consent banner present; no other container                    |
| Staging hosts / noindex | none in the production output                                        |

`EXPECT_SITE_URL=https://mariyasnaturals.in EXPECT_INDEXABLE=true npm run
test:seo` → PASS (356 pages, 355 sitemap URLs, 13 640 internal links).
`test:static` → 10/10 PASS. `test:media-policy` → 356 pages, 219 approved images.

The 351-vs-350 discrepancy from earlier rounds is now 356-vs-355: the only page
outside the sitemap is the root, which canonicalises to `/en/`. The root is
**indexable** (`index, follow`); it is not sitemapped, which is a deliberate
choice, not a `noindex`.

## 9. Regression results (this commit)

| Gate                            | Result                                                                                               |
| ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `npm run check`                 | 0 errors, 0 warnings, 4 hints (all pre-existing in `scripts/`)                                       |
| `npm run lint`                  | clean                                                                                                |
| `npm test`                      | **94 tests: 93 pass, 1 skipped** (the packager test that needs a full baseline clone; it runs in CI) |
| `npm run build`                 | 356 pages                                                                                            |
| `npm run test:static`           | 10/10 PASS                                                                                           |
| `npm run test:media-policy`     | PASS                                                                                                 |
| `npm run test:evidence-privacy` | PASS — 24 items, 67 derivatives, 6 mask checks                                                       |
| `npm run test:product-links`    | PASS — 85 records, 356 pages, 1 358 links                                                            |
| `npm run test:seo`              | PASS — 356 pages, 355 URLs                                                                           |
| `npm run test:browser`          | **105 passed** (84 site + 21 analytics-enabled)                                                      |
| `npm run test:analytics`        | PASS on both the unmeasured and the measured build                                                   |

The analytics-enabled suite covers: no request before consent, one tag, one
config, one page view, one event per interaction, refusal remembered, withdrawal
(consent update + cookie deletion + no further dispatch), no PII in any command
even when the address bar carries an email and a phone number, no purchase
payload, `_gl` untouched, and the banner/fixed-control geometry.

**A mocked network test is not proof of GA4 delivery.** All Google requests are
aborted in the tests, by design, so no automated traffic reaches the property.

## 10. Performance (laboratory, not field data)

Same machine, same mobile profile (390 × 844, 4× CPU, slow 4G), Google requests
aborted in every run so the comparison isolates this site's own cost. Medians of
three runs:

| Page            | Unmeasured build | Banner open (no consent) | After consent |
| --------------- | ---------------- | ------------------------ | ------------- |
| Home (EN)       | 2 540 ms         | 2 572 ms                 | 2 556 ms      |
| Hair oil 200 ml | 2 044 ms         | 2 032 ms                 | 2 028 ms      |
| Home (ML)       | 3 072 ms         | 2 976 ms                 | 3 088 ms      |

CLS is **0.00** in every state. The differences are inside run-to-run noise
(±3 %), i.e. no measurable regression from the consent UI, and no cost at all
before consent because no tag is requested. The absolute numbers differ from
round 15's because that run used `astro preview` on a less loaded machine; only
the deltas in this table are comparable. The cost of Google's own script is not
measurable from this environment and is not included.

## 11. GitHub state

- Branch `arena/26aa6fa4-mariyas-naturals-knowledge`; PR #8 open, not merged, base
  **unchanged** at `arena/4d569b3c-mariyas-naturals-knowledge` (tip `0b8806f`).
- **Ancestry reconciled:** `git merge-base HEAD <base tip>` is the base tip
  itself — our branch is 8 commits ahead and 0 behind, with no rebase and no
  force-push. The base advanced from `9489de9` (recorded when this session's
  branch was cut) to `0b8806f`; those three base commits are ancestors of our
  HEAD and are already included. Earlier documents cited different SHAs because
  they were written at different times, not because history diverged.
- The final SHA, CI run id and PR body are stated in the handover message and in
  the PR itself, never inside this file.

## 12. GO / NO-GO

**GO for owner approval of a packaging step; NO-GO for claiming live analytics.**

Ready: the static integration, the consent gate, the privacy notice, the tests,
the production configuration, the reporting plan, the store brief.

Blocked on the owner: (1) approval of the privacy wording and the consent model;
(2) confirmation that the GA4 stream settings in
`docs/ga4-integration.md` §6 are applied; (3) the actual `.com` work for
order-level attribution. Until (1) is given, a rebuild
with `ACTIVATION.approved = false` (or an empty Measurement ID) ships a site with
no measurement.

Nothing about `.in`-generated purchases or revenue may be reported until the
store records `mn_source` and the live checks in `docs/ga4-integration.md` §7
have passed.
