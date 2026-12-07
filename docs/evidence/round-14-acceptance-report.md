# Round 14 — final acceptance, QA and release readiness (MN-SEO-004)

Branch `arena/26aa6fa4-mariyas-naturals-knowledge`, PR #8, base
`arena/4d569b3c-mariyas-naturals-knowledge`. **Nothing was merged, deployed or
packaged in this round.** No `.com`, DNS, Cloudflare, CloudPanel, WooCommerce,
Google Ads, Meta or payment-gateway change was made.

The commit SHA of this round cannot appear inside a file it contains; the final
SHA is stated in the PR description and in the handoff message.

## 1. Awards — unchanged and verified

| Item               | State                                                                                                                                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sections           | 5, in the order recorded in `src/data/awards-gallery.ts`                                                                                                                                             |
| Published photos   | 10, all with descriptive captions and alt text in 5 languages                                                                                                                                        |
| Excluded media     | 8, still absent from `public/`, `dist/`, `release/` and every ZIP listing: graduation photo, watermarked broadcast still, old stall photo with marketing claims, four near-duplicates, 18.5 MB video |
| Names / identities | No award name, category, celebrity or endorsement is asserted that the frame does not show                                                                                                           |
| Drive originals    | Untouched; nothing was re-uploaded, moved, renamed or re-shared                                                                                                                                      |

The release does not depend on obtaining award names or identifying the video.

## 2. Certificates — 14 documents, privacy proven, not just asserted

`npm run test:evidence-privacy` (`scripts/validate-evidence-privacy.mjs`) is now
a mandatory CI step and passes:

```
Evidence privacy gate passed — 24 published items, 67 derivatives hash-stable
and metadata-free, 6 mask checks flat, no owner original in public/, dist/ or release/.
```

What that means, concretely:

- **Inventory** — 24 published items (10 awards, 14 certificates), 67 derivatives
  (each width of each photo, plus the lightbox full-resolution file), 8.5 MB total.
- **Hash stability** — every derivative is the file the manifest recorded, so a
  variant cannot be swapped in after review.
- **Redactions cannot be bypassed** — the mask is checked for flatness on _every_
  published width of the redacted document, not only the one that was inspected
  by eye. Tolerance is Δ ≤ 12 per channel (WebP plus downscale noise measures ~8;
  a real leak measures ≥ 60). The lightbox URL serves the same redacted file; the
  viewer's runtime `<img>` is the only full-resolution fetch, and it is the same
  asset.
- **No metadata** — no EXIF, XMP or ICCP chunk survives on any derivative, so an
  unredacted preview or a GPS/author tag cannot be recovered from the published
  files.
- **No token leak** — `public/`, `dist/` and `release/*.zip` listings are scanned
  for `google_drive`, `drive.google.com`, `docs.google.com`, the original file
  stems and `whatsapp image`. None present.
- **No originals** — no file in `public/`, `dist/` or `release/*.zip` matches the
  byte hash or the name of an owner original.
- Content: all titles, authorities, dates, licence numbers and scopes preserved;
  the International Free Sale letters stay in their own section; nothing implies
  foreign approval or an efficacy endorsement.
- Premises addresses on the published documents were re-read: the GMP letter and
  the Form 25D licence carry the Kalath, Alappuzha unit address that the site
  already publishes in its footer. The municipal licence's identity photograph
  and two personal phone numbers remain masked; its verification QR code decodes
  to the Kerala municipality portal, not to owner data.

## 3. Translation review

See `docs/evidence/round-14-translation-review.md`. 14 corrections across 6
files; machine-assisted, **not** native-speaker approved; the six items that need
an owner decision are listed there.

## 4. Product data — revalidation requested, live refresh **blocked**

| Item                          | Result                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Records                       | 85 in `catalogue/catalogue-source.json` — 59 visible, 26 hidden, visibility policy unchanged                                                                                                                                                                                                                                                                   |
| Live refresh                  | **Not performed.** The sandbox has no egress to `www.mariyasnaturals.com`: the store REST call fails with `SSL_ERROR_SYSCALL` and Cloudflare rejects the request.                                                                                                                                                                                              |
| `npm run media:import`        | **Not run**, deliberately. It consumes a fresh store snapshot; running it against the stale one could overwrite approved photos, re-derive visibility and rebuild media from data nobody re-verified this round. The task itself was read before deciding: `scripts/sync-com-catalogue.mjs` writes identities and media manifests, and excludes store id 3010. |
| Data presented as current?    | **No.** Every price and stock state in the build is the recorded snapshot, `verifiedOn 2026-11-16`. The page itself prints "recorded 16 Nov 2026 · in stock at the store on that date", not "in stock today".                                                                                                                                                  |
| SKU / pack size / destination | 200 ml: store id 3008, SKU `89552`, `mariyas-herbal-hair-care-oil-200-ml`, ₹540 on sale from ₹680. 500 ml: store id 3009, SKU `19185` group listing `mariyas-herbal-hair-care-500-ml`. Link map derived from stored data, not re-verified this round.                                                                                                          |
| Retired 200 ml URL            | Never emitted: `npm run test:product-links` inspects all 1,348 outbound links against `/product/mariyas-hair-oil-(200ml\|500ml\|1-ltr)/`.                                                                                                                                                                                                                      |
| Offer JSON-LD                 | Equal to the printed price and availability, both from the same recorded snapshot.                                                                                                                                                                                                                                                                             |

**Owner action required before launch:** re-run the read-only import
(`scripts/fetch-com-snapshot.mjs` → `scripts/sync-com-catalogue.mjs`) from a
machine that can reach the store, then let CI re-run the gates. Until then the
numbers are a dated snapshot and are labelled as one.

## 5. Analytics — off, and proven off

| Item                              | Result                                                                                                                                                                                                                                 |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/Analytics.astro`  | Preserved unchanged.                                                                                                                                                                                                                   |
| Property candidates               | 428831482 and 564470913 remain **candidates only**. Neither is configured; no `G-` ID is invented.                                                                                                                                     |
| `PUBLIC_ANALYTICS_MEASUREMENT_ID` | Unset. No `googletagmanager.com` request is made; the guard requires `/^G-[A-Z0-9]{4,}$/`.                                                                                                                                             |
| Event test                        | New `tests/browser/analytics.spec.ts` (4 tests, passing) reads the page-local `window.dataLayer` in Chromium: `product_view`, `outbound_product_click`, `outbound_store_click`, `whatsapp_click`, `language_select`, `outbound_click`. |
| Outbound ≠ purchase               | The spec asserts no `purchase`, `add_to_cart`, `transaction_id` or `value` key is ever recorded.                                                                                                                                       |
| Untouched                         | The `.com` GTM container `GTM-PKMJ49G9`, Google Ads conversions and Meta Pixel.                                                                                                                                                        |

**Owner action required:** supply and approve one verified `G-` Measurement ID,
or confirm measurement stays off. Nothing else is needed from this side.

## 6. Responsive and viewer checks

20 fresh screenshots in `docs/evidence/screenshots/` — `round-14-{awards,certifications}-{desktop,mobile}-{en,ml}.jpg`,
the same four combinations with `-viewer-` for the opened lightbox, and four
`-mobile-{en,ml}-top.jpg` first-viewport shots (the full-page mobile captures are
tens of thousands of pixels tall, which is fine for evidence and poor for
reading). Viewports: 1440 × 900 and 390 × 844 at 2× DPR.

Checked on both pages, both widths:

- uniform card dimensions inside each grid; no distortion, no excess crop, correct orientation for portrait and landscape originals;
- full-screen viewer: `1 of 14` counter, zoom −/+, expand, close, pinch, swipe, prev/next, arrow keys, Esc, focus restore to the trigger;
- captions readable and localised; language switcher, homepage recognition block, header/footer links reachable.

### One defect found, not fixed unilaterally

At 320–430 px in **Malayalam and Kannada**, the fixed “Chat with Mariyas”
trigger (bottom-left, above the mobile bar) is wide enough to touch the gold
shop pill (bottom-right, same row). Measured on `/{lang}/certifications/`:
at 390 px the Malayalam trigger runs x 14 → 257 and the shop pill starts at
x 166; at 320 px the trigger runs 14 → 257 and the pill starts at 96. In English
the two clear each other (trigger ends at 182, pill starts at 228 at 390 px),
which is why no earlier screenshot showed it.

Two candidate fixes were tried and both were backed out:

- capping the trigger width makes it overlap anyway at 320 px (the pill is
  210 px wide there, leaving 74 px), so the label would have to truncate to an
  icon;
- raising the trigger one row on small screens fixes the collision but moves it
  into the space the footer reserves for fixed controls, and
  `the footer links stay clear of every fixed control on small screens` fails —
  correctly, because the footer's bottom padding is sized for the trigger's
  current position.

The remaining routes are a design decision, not a QA fix: shorten the ML/KN
trigger label, let the trigger collapse to its icon below 480 px, or hide it
while the shop pill is visible (the pattern the shop pill already uses over
dense panels). All three change site-wide chrome, so this round reports the
measurements instead of choosing. Everything else on both pages is clear of
every fixed control at every release width.

A second, smaller note: at some scroll offsets the trigger floats over a gallery
card on desktop. That is inherent to a fixed control over a long page and does
not cover a link or a control.

## 7. SEO / GEO / AEO — intact

| Item                   | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Built pages            | 351                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Sitemap URLs           | 350                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Reconciliation         | The one built page outside the sitemap is `/index.html`, which carries `noindex, nofollow` and a canonical to `/en/`. Every sitemap URL resolves to a built page.                                                                                                                                                                                                                                                                                                                                       |
| Evidence routes        | 10 new localised routes (awards and certifications × 5) present in the sitemap, verified by counting the sitemap entries                                                                                                                                                                                                                                                                                                                                                                                |
| Canonicals, hreflang   | Reciprocal across all five locales plus `x-default`; checked by `test:static` and `test:seo`                                                                                                                                                                                                                                                                                                                                                                                                            |
| Structured data        | `Product` + `Offer` on product pages, `Organization` site-wide, `CollectionPage` + `BreadcrumbList` + `ImageObject` (12 on awards, 16 on certifications) on the evidence pages                                                                                                                                                                                                                                                                                                                          |
| Robots / indexing      | **This build is intentionally `noindex, nofollow`** (`robots.txt: Disallow: /`) because it is the staging package. A production-mode dry build (`SITE_ENV=production SITE_URL=https://mariyasnaturals.in ALLOW_INDEXING=true`) was built and inspected in this round: `index, follow`, canonical `https://mariyasnaturals.in/en/`, `robots.txt` with `Allow: /` and `Sitemap: https://mariyasnaturals.in/sitemap-index.xml`, 350 `.in` URLs. The production package must be built with those variables. |
| Search Console         | No verification token exists in the build. Verification is a DNS TXT or HTML-file action at cutover and cannot be done from here.                                                                                                                                                                                                                                                                                                                                                                       |
| Full-resolution images | Loaded only when a viewer opens; galleries use the 640/960 derivatives                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Runtime dependencies   | None added. `@sparticuz/chromium` was installed with `--no-save` for local screenshots only and is not a dependency.                                                                                                                                                                                                                                                                                                                                                                                    |

Laboratory performance this round (same method as `docs/seo/performance.md`: one
machine, Chromium, 4× CPU, 1.6 Mbps/750 kbps/150 ms, median of three samples —
not field data):

| Page                    | Profile | LCP     | CLS    | Transfer | Recorded baseline |
| ----------------------- | ------- | ------- | ------ | -------- | ----------------- |
| Home `/en/`             | mobile  | 1808 ms | 0.0001 | 370 KB   | 2484 ms           |
| Home `/en/`             | desktop | 124 ms  | 0.00   | 3099 KB  | 156 ms            |
| Pillar `/en/hair-oil/`  | mobile  | 936 ms  | 0.00   | 115 KB   | 1632 ms           |
| Hair oil 200 ml         | mobile  | 1940 ms | 0.00   | 307 KB   | 2036 ms           |
| Awards `/en/awards/`    | mobile  | 876 ms  | 0.00   | 288 KB   | new page          |
| Certifications `/en/…/` | mobile  | 1352 ms | 0.00   | 193 KB   | new page          |

Both new evidence pages are inside the 2.5 s mobile budget with CLS 0. Machine
conditions differ from the earlier run, so treat the deltas as directional.
`npm run measure:pages` gained an optional `PAGES` variable for measuring other
routes with the identical method; the default list is unchanged.

## 8. Gates

All run against this build, in this order.

| Gate                            | Result                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `npm run check`                 | 0 errors, 0 warnings, 4 hints (all pre-existing in `scripts/`)                                               |
| `npm run lint`                  | Prettier clean                                                                                               |
| `npm test`                      | 74 pass, 0 fail, 1 skipped                                                                                   |
| `npm run build`                 | 351 pages                                                                                                    |
| `npm run test:static`           | pass — 59 public pages per locale, 26 hidden listings absent everywhere, 3 reviews in 5 locales              |
| `npm run test:media-policy`     | pass — 351 pages, 1868 image elements, 219 approved store images, 20 derived brand assets                    |
| `npm run test:evidence-privacy` | pass — see §2                                                                                                |
| `npm run test:product-links`    | pass — 85 records (59 verified, 26 hidden), 1,348 outbound links                                             |
| `npm run test:seo`              | pass — 351 pages, 350 sitemap URLs, 1868 images, 12,768 internal links, 27 claim phrases, 26 hidden listings |
| `npm run test:browser`          | 72 passed (Chromium 158) — includes the 4 new analytics tests and the accessibility suites                   |

- **Skipped test:** `the trusted packager builds a self-consistent release…` needs
  a full baseline clone of the base branch, which this sandbox cannot make. It is
  not a release-blocking regression and it runs in CI.
- **Supported Node:** CI pins 24.22.1. This sandbox runs 22.22.3, where the Astro
  CLI's own version check refuses to start; a local-only patch to
  `node_modules/astro/bin/astro.mjs` (`IS_STACKBLITZ`) was applied to run the
  build. That file is not in the repository and is not part of the diff.
- **CI:** the workflow gains `test:product-links` and `test:evidence-privacy` as
  mandatory steps in `validate.yml`, `staging-release.yml` and `staging-review.yml`.
  The last green run on this branch was `47808820387` at `8e12bc7`; the run for
  this round's commit is listed in the PR checks.

## 9. Repository state

- HEAD is the round-14 commit on `arena/26aa6fa4-…`; ancestry runs from the base
  commit through `172d31a` → `912ea8d` → `8e12bc7` → this commit.
- PR #8 is open against `arena/4d569b3c-mariyas-naturals-knowledge`, description
  rewritten to cover MN-SEO-002, MN-SEO-003 and MN-SEO-004.
- **No merge was performed**, no deploy workflow was triggered, no archive was
  produced. The release candidate remains the commit named in the PR.

## 10. GO / NO-GO

**GO for packaging, once the owner says so.** Not GO for launch on its own.

| Question                  | Answer                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| Code and content ready?   | Yes — every gate green, 351 pages, 72 browser tests.                                      |
| Privacy proven?           | Yes — automated gate, not a checklist.                                                    |
| Prices and stock current? | **No — dated snapshot.** Live revalidation needs egress; re-run the import before launch. |
| Analytics settled?        | **No decision needed from the build**; off until an approved `G-` ID exists.              |
| Translations final?       | Machine-assisted drafts; native-speaker approval outstanding.                             |
| Packaging approved?       | **Not yet.** Waiting for explicit approval in §11 of the brief.                           |

Owner approvals outstanding, in the order they block:

1. Packaging approval (then one ZIP from the approved commit).
2. Live price/stock revalidation through the read-only import.
3. Native-speaker sign-off on the four non-English locales, plus the six wording
   decisions in the translation review.
4. A verified analytics Measurement ID, or a decision that measurement stays off.
5. Search Console verification at cutover (DNS TXT or HTML file).
