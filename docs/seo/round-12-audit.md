# MN-SEO-002 — audit of the deployed site, and what this round changed

Scope: `mariyasnaturals.in` only. `.com` is the store and was not touched. No
domain, WordPress, WooCommerce, database, DNS or hosting change was made, and
nothing was deployed.

Audit order: repository state → branch and unmerged work → prior SEO
documentation → the live site → the 19 sections of the brief. Every finding below
was checked against the **built** output (351 HTML pages) and, where the network
allowed it, against the live server.

## 0. State of the work when this round started

| Item                | Finding                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Branch              | `arena/26aa6fa4-mariyas-naturals-knowledge`, remote tip `0b8806f`                                                                                               |
| Working tree        | The whole SEO round was present, byte-identical to `0b8806f`; the local checkout had simply not been committed locally. Nothing was lost and nothing was reset. |
| Prior documentation | `docs/seo/*` — technical audit, five-language audit, claim discrepancies, keyword map, legacy URLs, release provenance                                          |
| Prior release       | `655b692` payload, 909 files, SHA-256 `8daf117d…`, rebuilt identically from source                                                                              |
| Live site           | Serves the `655b692` corrections (canonical brand spelling, section labels), so the deployed revision and this branch share a base                              |

Conclusion: this is a correction-and-extension round on an existing, deployed
implementation — not a rebuild.

## 1. What the deployed site already had right (unchanged by this round)

These were verified and left alone:

- Five locales with self-canonical URLs, reciprocal `hreflang`, `x-default`, and a
  working language switcher; no translation canonicalises to English.
- 340-URL sitemap that matches the routed, indexable pages exactly; no fabricated
  `lastmod`; awards and certifications built but `noindex, follow`.
- One `<h1>` per page, no skipped heading levels, 1 738 images all with `alt`.
- GSC verification tags and the `.in` origin preserved.
- Claim gating: 27 unapproved claim phrases and 26 owner-hidden listings are
  blocked at build time.
- No third-party scripts, no store checkout, no cart, no payment field on this
  origin.

## 2. What was wrong, and what changed

| #    | Brief section              | Finding                                                                                                                                                                                                                                           | Classification       | Change                                                                                                                                                                                                                              |
| ---- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1  | §8 purchase links          | `commerceConfig.enabled` was `false` and the destination map was empty, so **no product page had a buy button** — all 295 product pages rendered "Purchases are completed on our official store" instead of a link. Cards fell back the same way. | **needs correction** | New `src/data/product-links.ts` derives one destination per record from the captured store data; commerce enabled; CTA rendered on every product page and card                                                                      |
| 2.2  | §8 link integrity          | Destinations were previously hand-written in `src/data/store.ts` for two products only, so a template could drift from the store                                                                                                                  | **missing**          | Single map used by product pages, cards, pillar and schema; `scripts/validate-product-links.mjs` fails the build on any non-canonical, retired, duplicated or unverified destination                                                |
| 2.3  | §8 availability            | A record with no verified destination fell back to a link-less sentence that read like an instruction                                                                                                                                             | **needs correction** | Explicit unavailable state (`t.commerceUnavailable`), plus a three-step purchase explanation that never suggests this site takes an order                                                                                           |
| 2.4  | §9 structured data         | Search Console: _"Either offers, review, or aggregateRating should be specified"_ on `/en/products/mariyas-hair-oil-200-ml/`. `Product` markup carried no offer, and the build **forbade** offers.                                                | **needs correction** | `Product.offers` now published from the captured store record: exact product URL, INR price as recorded, availability as observed, seller named as the store. No review markup was invented.                                        |
| 2.5  | §9 markup/page consistency | —                                                                                                                                                                                                                                                 | **missing**          | The price in the markup is printed on the page with the date it was read (`₹540 · official store price, recorded 16 Nov 2026 · in stock at the store on that date`), so the markup cannot claim more than a reader sees             |
| 2.6  | §7 unique metadata         | Every one of the 59 product records shared **one** generic description sentence in all five languages                                                                                                                                             | **needs correction** | Per-record description built from the official name, printed pack size and range; length capped at 165 with a sentence-level fallback                                                                                               |
| 2.7  | §10 multilingual metadata  | Product titles were byte-identical across the five locales (the brand suffix was English everywhere)                                                                                                                                              | **needs correction** | Brand suffix localised (`മരിയാസ് നാച്ചുറൽസ്`, `मरियास नैचुरल्स`, …); duplicate titles across locales are now zero                                                                                                                   |
| 2.8  | §7 homepage heading        | H1 was “A daily ritual. Rooted in nature.” — brand poetry with no category or intent                                                                                                                                                              | **needs correction** | H1 is now the category line (“Ayurvedic hair oil from Kerala” and four localised equivalents); the brand line moved directly beneath it as a styled tagline                                                                         |
| 2.9  | §7 pillar                  | Pillar existed and answered the questions, but had no price, no purchase steps and a generic title                                                                                                                                                | **needs correction** | Price + availability per pack, three-step purchase guidance, links to the hair-care collection and a keyword-bearing title                                                                                                          |
| 2.10 | §7 collection page         | `/en/collections/hair-care/` had 35 impressions and 0 clicks on a 133-token page with no explanatory content                                                                                                                                      | **needs correction** | Added a buying-guide block linking to the pillar, plus a collection-specific title                                                                                                                                                  |
| 2.11 | §7 catalogue               | `/en/products/` had 342 impressions and 4 clicks (1.2% CTR) on the title “The Mariyas collection”                                                                                                                                                 | **needs correction** | Title and description rewritten around the category and language; visible intro paragraph added                                                                                                                                     |
| 2.12 | §15 analytics              | No analytics of any kind existed — no tag, no event, no documented plan                                                                                                                                                                           | **missing**          | `src/components/Analytics.astro`: disabled-by-default configuration, six non-PII events, no network request unless an owner-approved ID is set. Proposal in `docs/seo/analytics.md`                                                 |
| 2.13 | §13 technical              | Validator now also rejects the retired `/product/mariyas-hair-oil-200ml/` address anywhere in the output                                                                                                                                          | **missing**          | New rule in `scripts/validate-seo.mjs`; new `npm run test:product-links`                                                                                                                                                            |
| 2.14 | §17 regression             | Two existing guards encoded the old policy (“commerce must be off”, “Product may not carry an offer”)                                                                                                                                             | **needs correction** | `tests/commerce.test.mjs`, `tests/browser/catalogue.spec.ts`, `tests/pr-preview.test.mjs` and `scripts/package-pr-preview.mjs` updated to the new truth — offers required and verified; no cart, checkout or payment on this origin |
| 2.15 | §16 competitor gap         | Not previously documented                                                                                                                                                                                                                         | **missing**          | `docs/seo/competitor-observation.md`, labelled as public observation with dates                                                                                                                                                     |

## 3. Not applicable

| Brief item                                                         | Why                                                                                                                                                            |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Legacy WooCommerce URL inventory (`/product-category/`, `/shop/…`) | This site never had those routes; `docs/seo/legacy-urls.md` shows the `.in` legacy set is empty. The redirect generator remains ready but has nothing to emit. |
| Product-title localisation of 59 official names                    | Official store names are brand assets; the interface, headings and metadata are localised, names are not translated. Recorded as an open owner decision.       |
| GA4 property or Measurement ID for `.in`                           | No approved ID exists. Inventing one is prohibited; the integration is shipped disabled.                                                                       |
| Change of Address, DNS, hosting, checkout, payment, ads, GTM       | Out of scope and untouched.                                                                                                                                    |

## 4. Open decisions for the owner

1. Approve an analytics Measurement ID (or keep the disabled configuration).
2. Native-language review of the new headings, taglines, purchase copy and the
   strings added in this round (listed in `docs/seo/multilingual.md`).
3. Confirm the product brand name to use in public copy: **MARIYAS NATURAL HAIR
   OIL** is approved wording; the store listing name still reads “Mariyas Herbal
   Hair Care Oil”, and the `.in` pages keep the store name verbatim.
4. Legacy `.in` URL inventory remains empty unless the owner supplies an old URL
   list from the previous site.
5. The Facebook profile link is still unresolved (the URL returns 403 to this
   environment).
