# MN-SEO-002 — round 12 summary

Branch: `arena/26aa6fa4-mariyas-naturals-knowledge`
Commit: `8ea0b9e` (on top of `0b8806f`, round 11)
Release candidate: `release/mariyas-in-seo-002-8ea0b9e.zip`
Payload digest: `6fd7e9be125ccf31938c4439ed6bc26a632641f8076ea4b4c53e77f37c892c88` (909 files)

**Not deployed.** No `.com`, DNS, hosting, WordPress, WooCommerce, checkout,
payment or advertising change was made.

## The three defects this round existed to fix

1. **No product page could be bought from.** Commerce was switched off and the
   destination map was empty, so 295 product pages and every catalogue card showed
   a sentence instead of a link. Now every record resolves through one captured
   map to the exact store listing, and a record without a verified destination
   says so plainly.
2. **Search Console's offer warning.** `Product` markup had no offer, and an
   earlier rule forbade one. Now the offer is real: the store's own price, its
   exact URL, the availability observed at capture, and the store named as seller —
   with the same price and date printed on the page. No review or rating invented.
3. **59 product pages shared one description, in five languages.** Each record now
   has its own sentence from its name, pack size and range; the brand suffix is
   localised, so no title repeats across locales.

## Verification performed in this round

| Check                        | Result                                                                                                                                                                              |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production build             | 351 pages, 909 files, 2.3 s                                                                                                                                                         |
| `npm run test:seo`           | pass — 340 sitemap URLs, 0 unresolved links, 27 claim phrases and 26 hidden listings gated                                                                                          |
| `npm run test:product-links` | pass — 85 records, 59 verified destinations, 1 348 outbound links, CSV written                                                                                                      |
| `npm run test:static`        | pass — all five locales, visibility, reviews, chrome, outbound-only commerce                                                                                                        |
| `npm run test:media-policy`  | pass — 1 738 images, no hotlinks, no retired hashes                                                                                                                                 |
| `npm test`                   | 65 pass, 1 skipped                                                                                                                                                                  |
| `npm run test:browser`       | 52 pass (Chromium 158.0.8127.0, static server — see caveat)                                                                                                                         |
| `prettier --check`           | clean                                                                                                                                                                               |
| `astro check`                | **not run** — the sandbox runs Node 22.22.3 and the Astro CLI refuses anything below 22.23.4. The build and all runtime checks passed; CI runs `npm run check` on a supported Node. |

Caveats stated rather than hidden:

- The browser suite was served by a static file server over `dist/`, because the
  Astro CLI refuses this sandbox's Node version for `preview`. The pages, headers
  and assertions are the build's own.
- Performance numbers are laboratory measurements at 4× CPU and slow 4G, not field
  Core Web Vitals (`docs/seo/performance.md`).
- The live `.in` host was reconciled through its rendered HTML only: this sandbox
  cannot open a TLS connection to it, so byte-level comparison with the deployed
  files was not possible. The rendered markers (canonical brand spelling, localised
  section labels) match `655b692`, the previously deployed revision.

## Deliverables

| #   | Deliverable                                                 | Where                                                                                                                               |
| --- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Audit of the deployed site against the brief                | `docs/seo/round-12-audit.md`                                                                                                        |
| 2   | Implementation matrix (correct / corrected / missing / N/A) | `docs/seo/round-12-audit.md` §1–§3                                                                                                  |
| 3   | Summary                                                     | this file                                                                                                                           |
| 4   | Keyword-to-page map (candidate terms, no invented volumes)  | `docs/seo/keyword-map.csv`, `keyword-map.md`                                                                                        |
| 5   | Product-link validation                                     | `docs/seo/product-links.csv` + `scripts/validate-product-links.mjs`                                                                 |
| 6   | Structured data report                                      | `docs/seo/structured-data.md`                                                                                                       |
| 7   | Multilingual report                                         | `docs/seo/multilingual.md`                                                                                                          |
| 8   | GEO / AEO summary                                           | `docs/seo/geo-aeo.md`                                                                                                               |
| 9   | Technical report                                            | `docs/seo/technical-seo-audit.md` (generated)                                                                                       |
| 10  | Analytics status and proposal                               | `docs/seo/analytics.md`                                                                                                             |
| 11  | Before/after performance                                    | `docs/seo/performance.md`                                                                                                           |
| 12  | Test results                                                | §"Verification performed" above, plus CI                                                                                            |
| 13  | Commit SHA                                                  | `8ea0b9e`                                                                                                                           |
| 14  | Pull request                                                | PR #8 (`arena/26aa6fa4-…` → `arena/4d569b3c-…`), 2 commits, MERGEABLE/CLEAN; CI run 47661729727 `static-site` pass 4m27s            |
| 15  | ZIP                                                         | `release/mariyas-in-seo-002-8ea0b9e.zip` — 44,111,709 B, SHA-256 `7c4d9556…`, Drive id `1KcWMf49GEw3EPUICT_AdPTijRnG5C5wY` (public) |
| 16  | Hostinger upload steps                                      | `release/DEPLOY-INSTRUCTIONS.md`                                                                                                    |
| 17  | Backup and rollback                                         | `release/BACKUP-AND-ROLLBACK.md`                                                                                                    |
| 18  | Unresolved items                                            | §"Open decisions" in `round-12-audit.md`                                                                                            |

## Unresolved, and why

- **Native-language review** of the new Malayalam, Hindi, Tamil and Kannada strings
  (list in `multilingual.md`). The implementation model is not a native speaker and
  will not claim to be.
- **Analytics ID**: none approved, so measurement ships disabled.
- **Legacy URL inventory**: `.in` has no WordPress-era URLs to map; the inventory
  is empty rather than invented.
- **Facebook profile**: the stored URL returns 403 to this environment.
- **Ingredient count and purity wording**: still gated in
  `src/data/knowledge-gates.ts`.
