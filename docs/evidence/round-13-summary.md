# Round 13 — MN-SEO-003: awards, certifications and the evidence behind them

Branch `arena/26aa6fa4-mariyas-naturals-knowledge`, continuing PR #8. Nothing is
deployed and no release archive has been built — both wait for owner approval.

## What shipped

|                    | Before                                                            | After                                                                                |
| ------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `/awards/`         | Evidence-gated placeholder, `noindex, follow`, out of the sitemap | Published page: 5 sections, 10 captioned photographs, accessible viewer              |
| `/certifications/` | Same placeholder                                                  | Published page: 3 sections, 14 documents with their printed facts, accessible viewer |
| Sitemap URLs       | 340                                                               | **350** (+10: two routes × five locales)                                             |
| Built pages        | 351                                                               | 351 (same total; the two routes already existed)                                     |
| Locales            | 5                                                                 | 5, all strings translated and key-aligned                                            |

## Evidence handling

- **32 owner files** (17 photographs, 1 video, 14 certificates) downloaded once
  into the gitignored `google_drive/` folder. Drive itself was not modified,
  renamed or re-shared.
- **Every document was read at source resolution** before a word was written:
  the transcribed facts are in `docs/certificates/evidence-manifest.md`. The four
  credentials re-verified in §8 all confirmed exactly as previously recorded
  (GMP 1152 · 22.09.2022 → 21.09.2027; Form 25D `KL/D/142/2026` with previous
  `24/25D/2022` and verification date 25/11/2026; Alappuzha Form 2
  01-04-2026 → 31-03-2027; trade mark 5545594, Class 5, registered 26-07-2022,
  sealed 29-12-2023).
- **All ten free sale letters were checked one by one.** The eight 2024 letters
  list six products each; the 2023 UK and UAE letters list five, without the baby
  massage oil and with “Eyebrow Oil” printed as one word. Each card shows its own
  list — the two are never merged. The Bahrain letter’s printed “BAHARIN” is kept
  in the image while the prose says Bahrain.
- **Every award photograph was inspected** and captioned from what is visible.
  Event names come from signage in the frame only. Eight files are held back with
  a recorded reason in `src/data/evidence-media.json`, including the video.
- **Privacy:** one document needed masks (the municipal licence’s identity
  photograph and two personal phone numbers), burned into the pixels. Official
  signatures, seals and registry names stay. Details in
  `docs/certificates/privacy-review.md`; per-photograph provenance in
  `docs/awards/evidence-manifest.md`.

## The media pipeline

`scripts/build-evidence-media.mjs` is the only route from the owner originals to
the site. It rotates (GMP only), burns the approved masks, resizes without
upscaling, encodes WebP without metadata, and writes
`src/data/evidence-assets.json` with the exact geometry and SHA-256 of every
published byte. `scripts/validate-media-policy.mjs` now verifies those hashes, so
a swapped or recompressed certificate fails the build. 24 items, 67 derivatives,
8.5 MB.

## Components

- `EvidenceGallery.astro` — `<figure>`/`<figcaption>` grid, 2 / 3 / 4 columns,
  uniform 4:3 tiles with `object-fit: contain`, `srcset` at every generated width,
  lazy below the fold, captions always visible.
- `CertificateList.astro` — 3:4 document tiles, whole document preserved, printed
  facts repeated in HTML, per-letter product lists in a `<details>` (crawlable,
  collapsed visually).
- `MediaViewer.astro` — one `<dialog>` for both pages: full-resolution `srcset`,
  zoom (buttons, wheel, pinch), pan, swipe, prev/next, counter, caption, Escape,
  arrow keys, `+ − 0` shortcuts, focus restored to the thumbnail that opened it.
  The full-size file is only requested when the reader opens the viewer.
- `RecognitionBlock.astro` — the compact homepage block: four credential chips,
  two genuine photographs, links to both pages.

## SEO / GEO / AEO

- Unique title, description and H1 per locale; self-canonical; reciprocal
  hreflang across all five locales; `CollectionPage` + `ImageObject` graph;
  breadcrumbs; OG/Twitter cards inherited from the shared head.
- Readable certificate text is in the HTML, not only in the images: licence
  numbers, dates, issuers and product lists are all selectable text.
- No country landing pages were created; the ten letters live on one page.
- Titles: `Awards & Recognition` and `Certifications, GMP & Manufacturing
Licences` (the brief’s wording), each within the 65-character budget once the
  localised brand suffix is appended — longest is 63.

## Checks run

| Command                                         | Result                                                                                                          |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `npm run check`                                 | 0 errors, 0 warnings, 4 hints (113 files)                                                                       |
| `npm run lint` (prettier)                       | pass                                                                                                            |
| `npm test`                                      | **74 pass, 1 skipped** — the skip is the release-packager test that needs a full clone of the approved baseline |
| `npm run build`                                 | 351 pages                                                                                                       |
| `npm run test:seo`                              | pass — 351 pages, **350 sitemap URLs**, 1868 images, 12768 internal links, 27 claim phrases gated               |
| `npm run test:static`                           | pass — metadata, hreflang, structured data, local assets, nav, commerce                                         |
| `npm run test:media-policy`                     | pass — 1868 image elements, no hotlinks, evidence hashes verified                                               |
| `npm run test:product-links`                    | pass — 85 records (59 verified, 26 owner-hidden), 1348 outbound links                                           |
| `node scripts/build-evidence-media.mjs --check` | 24 items, 67 derivatives, hashes unchanged                                                                      |
| `npx playwright test`                           | **68 passed** (52 existing + 16 new gallery/viewer/a11y specs)                                                  |

New because of this round: `tests/evidence.test.mjs` (9 source-level gates) and
`tests/browser/evidence.spec.ts` (16 browser tests). Rewritten because their
premise changed: the old “publishes nothing until evidence exists” gates in
`tests/seo.test.mjs`, `tests/browser/catalogue.spec.ts` and the preview/media
fixtures now assert the published state and the new asset hashes.

## Decisions worth reviewing

1. **The video is not published.** It is 392×848 handheld footage of a hall whose
   event cannot be identified from the frames, 18.5 MB, with no captions. §6 asks
   for it to be used only if approved; approval has not been given.
2. **Eight photographs are held back** (unidentified graduation portrait,
   watermarked broadcast still, an old banner carrying a “most trusted” claim,
   four near-duplicates).
3. **The municipal licence keeps its registered business address** and loses only
   the identity photograph and personal phone numbers, matching how the other
   three government documents are treated.
4. **Award names are not printed** where the medallion text is illegible (#7) or
   where the name is only a personal name on a plaque (#8). Both captions describe
   the object instead.
5. **Document tiles are 3:4**, not 4:3, because thirteen of fourteen documents are
   portrait; the photographs stay 4:3. Both use `contain`, so nothing is cropped.
6. The new pages follow the deployment’s own robots meta (they are no longer
   individually `noindex`), which is what flipping the publication gates means.

## Not done, deliberately

- No merge of PR #8, no deployment, no final ZIP — all three need explicit owner
  approval.
- No Drive metadata, permission or file changes.
- No `.com`, DNS, checkout, ads or GTM changes.
- No analytic measurement; no Measurement ID was supplied or invented.
- The legacy `.in` inventory remains a review item, with no redirects activated.

## Watch items found while working

- The shared header brand link (`aria-label="Mariyas Naturals — home"`) and the
  language selector trigger (`aria-label="Choose language: English"`) trip axe’s
  `label-content-name-mismatch` rule, which the repository’s WCAG A/AA tag set
  does not include. Pre-existing, site-wide, out of scope here; worth a separate
  ticket.
- `google_drive/` must stay gitignored (it is, at `.gitignore:23`); it holds the
  unredacted originals.
