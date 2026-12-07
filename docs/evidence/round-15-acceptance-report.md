# Round 15 — final acceptance and handover (MN-SEO-005 + MN-TRACK-001)

Branch `arena/26aa6fa4-mariyas-naturals-knowledge`, PR #8, base
`arena/4d569b3c-mariyas-naturals-knowledge`. **Nothing was merged, deployed or
packaged in this round.** No `.com`, DNS, Cloudflare, CloudPanel, WooCommerce,
Google Ads, Meta or payment-gateway change was made. No GTM container was
touched. No domain migration was started.

Both briefs are delivered in the same release: the customer-facing fixes
(MN-SEO-005) and the attribution preparation (MN-TRACK-001), which is
implemented on the `.in` side and, for the store side, **documented as a plan
only** (`docs/woocommerce-attribution-plan.md`).

## 1. Mobile CTA collision — fixed

The defect from round 14: at 320–430 px in Malayalam and Kannada the fixed
"Chat with Mariyas" trigger reached under the gold shop pill.

The fix changes one rule and reserves the space it needs:

- below 600 px the trigger becomes a **46 × 46 icon-only circle**, moved up one
  row (`bottom: calc(var(--chrome-height) + 4rem)`);
- the extra row is reserved in `body` padding and in `.lg-footer__bottom`, so the
  footer clearance that round 14 proved is preserved — not weakened;
- the label is visually hidden (clip-path, not `display: none`), so the localized
  accessible name is kept: `Chat with Mariyas`, `മരിയാസിനോട് സംസാരിക്കൂ`,
  `मरियास से बात करें`, `மரியாஸுடன் பேசுங்கள்`, `ಮರಿಯಾಸ್ ಜೊತೆ ಮಾತನಾಡಿ`;
- the gold Shop CTA keeps its own row and its space, the mobile nav bar is
  untouched, desktop and tablet keep the full pill.

Measured in the browser at 320/360/375/390/414/430/480 px, normal **and** 125 %
text, in-memory results from the capture run:

| Viewport     | Language | Trigger (x, y, w×h) | Shop pill (x, y) | Intersection |
| ------------ | -------- | ------------------- | ---------------- | ------------ |
| 320          | ml       | 13.6, 670, 46×46    | 96, 732.4        | none         |
| 360          | ml       | 13.6, 670, 46×46    | 136, 732.4       | none         |
| 375          | ml       | 13.6, 670, 46×46    | 151, 732.4       | none         |
| 390          | ml       | 13.6, 670, 46×46    | 166, 732.4       | none         |
| 390          | kn       | 13.6, 670, 46×46    | 198.8, 732.4     | none         |
| 414          | kn       | 13.6, 670, 46×46    | 222.8, 732.4     | none         |
| 390 + pillar | ml       | 13.6, 670, 46×46    | 166, 724.4       | none         |
| 320 + 125 %  | ml       | 17, 654, 46×46      | 43, 730          | none         |
| 390 + 125 %  | ml       | 17, 654, 46×46      | 113, 730         | none         |
| 320 + 125 %  | kn       | 17, 654, 46×46      | 84, 730          | none         |
| 390 + 125 %  | kn       | 17, 654, 46×46      | 154, 730         | none         |

The vertical separation is what makes the collision impossible; the regression
test `tests/browser/mobile-cta.spec.ts` (9 tests) checks bounding boxes, not
screenshots, so any future widening of either control fails the build.

Screenshots: `docs/evidence/screenshots/round-15-mobile-cta-{320,360,375,390}-ml.jpg`,
`round-15-mobile-cta-{320,390,414}-kn.jpg`, the `-text125` variants, the two
`round-15-mobile-pillar-390-{ml,kn}.jpg` capture with the shop pill visible, and
`round-15-desktop-cta-1280-ml.jpg` (unchanged pill).

## 2. Stale pricing — no number is presented as current

The store snapshot is dated **2026-11-16** and could not be refreshed: this
environment has no route to the store, and the brief forbids a Cloudflare bypass
and any `.com` change. So the decision was to stop presenting the snapshot as
today's price — not to guess.

`src/data/price-status.ts` holds the single switch (`showNumericPrices = false`
with `recordedOn: '2026-11-16'`). While it is false:

| Surface          | Now shows                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Product page CTA | "View current price & buy online" (5 languages), exact captured URL                              |
| Hair-oil pillar  | per-pack note: "The official store shows the current price and availability for this pack size." |
| Home offer tile  | "DISCOVER HAIR OIL" (no price, no discount claim)                                                |
| Care assistant   | refuses to quote a price or stock state; points to the official listing                          |
| `Product` schema | no `offers` block at all                                                                         |
| Store metadata   | `hairOilOffer.verified: false`                                                                   |

Verified on the built output: `grep -r ₹ dist` → **0**, `grep -r '"offers"' dist`
→ **0**, CTA href
`…/product/mariyas-herbal-hair-care-oil-200-ml/?mn_source=static_in&mn_ref=MN-IN-200ML`.

Product ids (3008, 3009, 2865), SKUs (`89552`, `19185`), visibility (59 public,
26 owner-hidden), approved images and every destination URL are unchanged.

### Rich-result eligibility — the limitation, stated plainly

With the `offers` block removed, the hair-oil **product pages no longer qualify
for a Google product rich result** (price and availability snippets, and the
merchant listing style enhancement). The `Product` markup stays truthful —
name, image, brand, description, SKU — but without `offers` there is no price to
show. This is a deliberate trade: an unverifiable price in structured data is a
worse defect than a missing snippet.

It reverses the moment an owner-verified price snapshot (or a live read-only
feed) is available: set `showNumericPrices = true` after refreshing
`docs/seo/product-links.csv`-adjacent data, and the `offers` block, the numeric
CTA, the assistant's quote and the tile price all return together — they read
the same switch.

### Still open on pricing

- A read-only refresh of the 200 ml and 500 ml listings (owner CSV from
  WooCommerce, or authorized reachable source) to restore numeric prices.
- Re-verification of ratings/reviews: none is claimed anywhere, and none was
  removed because none existed.

## 3. Awards and certificates — unchanged, and now guarded

- 10 awards, 14 certificates, 8 excluded items still outside `public/`, `dist/`,
  `release/` and every listing.
- Permanent redactions intact: `npm run test:evidence-privacy` →
  "24 published items, 67 derivatives hash-stable and metadata-free, 6 mask
  checks flat, no owner original in public/, dist/ or release/".
- Free sale certificates stay a separate section from the domestic licences.
- No sponsorship is presented as an award, no award is attributed to a body the
  frame does not show, and no foreign approval, efficacy or endorsement claim was
  added.

## 4. Translation decisions (not native-speaker sign-off)

Malayalam follows the owner's terminology list, now locked by
`tests/translations.test.mjs`:

| Term                  | Shipped form               |
| --------------------- | -------------------------- |
| free sale certificate | ഫ്രീ സെയിൽ സർട്ടിഫിക്കറ്റ് |
| trade mark            | ട്രേഡ് മാർക്ക്             |
| quality assurance     | ഗുണനിലവാര ഉറപ്പ്           |
| Bahrain               | ബഹ്റൈൻ                     |
| Nehru Trophy          | നെഹ്റു ട്രോഫി              |

Two spelling defects were found and fixed while checking: the earlier text used
a zero-width non-joiner inside `ബഹ്‍റൈൻ` and `നെഹ്‍റു`, which split the cluster
in some renderers. The test now rejects a ZWNJ adjacent to Malayalam letters
(Kannada keeps its own, deliberate, ZWNJ).

International programme names stay in their official English form in all five
languages — `Women Leadership Conclave & Awards`, `International Congress of
Integrative Medicine`, `Medicina Alternativa 2025` — because a transliteration
would make the award harder to verify, not easier. The exact string "Women
Leadership Conclave & Awards" is preserved.

Sponsorship phrasing was removed from the Nehru Trophy captions in all five
languages (`സ്പോൺസർ`, `प्रायोजक`, `ஆதரவை`, `ಪ್ರಾಯೋಜ` → 0 matches), without
implying that anything was withheld.

The assistant's greeting was also corrected: it promised to "tell you its price"
while the answer now refuses to quote one.

**No native speaker has reviewed these strings in this round.** The terminology,
the official names and the factual terms are tested; fluency is not.

## 5. Analytics and Search Console

- GA4 property **564470913** ("Mariyas Naturals - New website") exists and was
  not duplicated. **No `G-` ID was supplied, so none is present**; `Analytics.astro`
  ships with `enabled = false` and no request to `googletagmanager.com` is made
  (asserted in `tests/browser/analytics.spec.ts`). GTM, Ads and Meta were not
  touched.
- Search Console `sc-domain:mariyasnaturals.in` stays verified by DNS TXT. No
  property was created, no DNS record changed, no verification file exists to be
  removed. The sitemap is declared in `robots.txt`; the submission and URL
  inspection steps are written into `docs/ga4-and-search-console.md` for the
  owner to run after upload.
- Details and the pre-conditions for enabling measurement:
  `docs/ga4-and-search-console.md`.

## 6. Attribution — implemented on `.in`, planned for the store

Implemented and tested here (see `docs/attribution.md`):

- `mn_source=static_in` plus `mn_ref` on every customer-facing purchase CTA,
  through one resolver (`src/data/attribution.ts`); existing `gclid`/`fbclid`/
  `utm_*`/linker parameters are preserved, never overwritten, and no personal
  data is added;
- canonical tags, the sitemap and the `Product` markup stay clean — asserted per
  `<loc>` and per canonical;
- events `page_view`, `product_view`, `outbound_product_click`,
  `outbound_store_click`, `whatsapp_click`, `language_select`, each carrying
  `origin_site`, `mn_source`, `product_id`, `product_sku`, `product_name`,
  `page_language`, `page_path`, `destination_url`; destinations sanitized, one
  event per click, navigation never delayed;
- WhatsApp keeps its number and destination and now pre-fills a short reference
  (`MN-IN`, `MN-IN-200ML`, `MN-IN-500ML`); Buy Online stays primary;
- the store side (session → order meta → reporting, COD/paid/refunded
  distinction, dedupe by transaction id, Ads/Meta compatibility) is a **plan**:
  `docs/woocommerce-attribution-plan.md`, including twelve test cases of which
  the eleven `.in`-side ones are covered and the store-side ones are explicitly
  pending.

## 7. Validation results (this commit)

| Gate                            | Result                                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------------- |
| `npm run build`                 | 351 pages                                                                                |
| `npm test`                      | 86 tests: 85 pass, 1 skip, 0 fail (adds `attribution.test.mjs`, `translations.test.mjs`) |
| `npm run test:static`           | PASS × 10 (all 10 checks)                                                                |
| `npm run test:seo`              | PASS — 351 pages, 350 sitemap URLs, 27 claim phrases, 26 hidden listings gated           |
| `npm run test:media-policy`     | PASS — 1868 image elements, 219 official-store images                                    |
| `npm run test:evidence-privacy` | PASS — 24 items, 67 derivatives, 6 mask checks flat                                      |
| `npm run test:product-links`    | PASS — 85 records, 351 pages, 1348 outbound links                                        |
| `npm run test:browser`          | 84 passed (9 of them the new mobile-CTA collision suite)                                 |
| `npm run check`                 | 0 errors, 0 warnings, 4 hints (unchanged from round 14)                                  |
| `npm run lint`                  | clean                                                                                    |

Production dry run — `SITE_ENV=production SITE_URL=https://mariyasnaturals.in ALLOW_INDEXING=true npm run build`:

- **351 pages**, all with `index, follow` and **0 non-`.in` canonicals**;
- `robots.txt`: `User-agent: * / Allow: / / Sitemap: …/sitemap-index.xml`;
- `sitemap-index.xml` → `sitemap-0.xml` → **350 URLs**, no query string, no
  staging host, no `noindex` on an indexable page;
- root `/` keeps its intentional behaviour (canonical `…/en/`, not sitemapped).

## 8. What changed vs. what the owner must decide

Implemented: the collision fix, the stale-price handling, the translation
terminology, the attribution parameters and events, the WhatsApp references, the
documents, and the tests that keep them true.

Owner decisions still open:

1. **A verified price refresh** for 200 ml / 500 ml (or a decision to stay
   price-free) — restores numeric prices and rich-result eligibility.
2. **An approved `G-` Measurement ID** for property 564470913, plus the privacy
   and consent decision that comes with it. Measurement stays off until then.
3. **Approval to pass `docs/woocommerce-attribution-plan.md`** to the `.com`
   developer. Nothing on the store changed in this round.
4. **A fluent reviewer** for the five languages. The terminology is tested;
   fluency is not claimed.

## 9. Provenance

The commit SHA of this round cannot appear inside a file it contains; the final
SHA is stated in the PR description and in the handoff message. The release may
be packaged only from that SHA, with the full history kept. PR #8 remains open
and unmerged.
