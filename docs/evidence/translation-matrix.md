# Translation matrix — awards and certifications

One shared data model, five locales, everything rendered at build time. This file
is the review sheet: it names where each string lives, how many there are, and
what state the non-English text is in.

## Where the strings live

| Block                                                                              | File                                          | Objects × locales        | Strings |
| ---------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------ | ------- |
| Page chrome, section headings, labels, viewer, homepage block                      | `src/i18n/{en,ml,hi,ta,kn}.json` → `evidence` | 42 keys × 5              | 210     |
| Award sections (heading + body) and photographs (caption + alt)                    | `src/data/awards-gallery.ts`                  | 30 localised objects × 5 | 150     |
| Document names, scopes, notes, redaction notes, free sale templates, country names | `src/data/certificates.ts`                    | 26 localised objects × 5 | 130     |
| **Total**                                                                          |                                               |                          | **490** |

`tests/evidence.test.mjs` fails if any of those objects loses a locale, and
`npm run test:static` fails if a built page is missing a single caption.

## Status

| Locale    | Source                                           | Status                                              |
| --------- | ------------------------------------------------ | --------------------------------------------------- |
| English   | Owner-supplied facts, written in this repository | Final                                               |
| Malayalam | Drafted here from the English source             | **Machine-assisted draft — native review required** |
| Hindi     | Drafted here from the English source             | **Machine-assisted draft — native review required** |
| Tamil     | Drafted here from the English source             | **Machine-assisted draft — native review required** |
| Kannada   | Drafted here from the English source             | **Machine-assisted draft — native review required** |

No claim of native approval is made anywhere on the site or in this repository.
The four Indian-language drafts are translated from the same English strings, so
they stay semantically identical to the reviewed English copy; only the wording
needs a native read.

## Conventions the drafts follow

- Document titles, licence numbers, dates and product names are **not**
  translated. `KL/D/142/2026`, `G.M.P. No. 1152`, `MARIYAS LIP BALM` and the
  free sale product lists appear exactly as printed, in every locale.
- “Bahrain” is localised in prose; the letter’s printed “BAHARIN” is quoted once,
  verbatim, with `dir` untouched.
- Numbers use the same `DD.MM.YYYY` grouping in every locale, matching the
  documents, so a reader can compare a card with the scan beside it.
- The certification and awards disclaimers exist in all five languages and are
  not shortened per locale (checked by `tests/evidence.test.mjs`).
- Malayalam/Tamil/Kannada length was checked against the `<title>` budget: all
  ten page titles stay within 65 characters including the localised brand suffix.

## Review workflow

1. A native reviewer reads `src/i18n/<locale>.json → evidence`, then the two data
   modules, against the English column.
2. Corrections go into those three files only; no component holds copy.
3. `npm test && npm run build && npm run test:seo` re-proves key alignment, title
   budgets and caption presence after any edit.

## Open review questions for the owner

- Whether the Keralan Malayalam for “free sale certificate” should be
  `ഫ്രീ സെയിൽ സർട്ടിഫിക്കറ്റ്` or the more formal
  `വിദേശ വിൽപ്പന അനുമതി പത്രം` (the current draft keeps the authority’s own
  English term transliterated, matching how the letters are referred to locally).
- Whether “trade mark” should stay as `ട്രേഡ് മാർക്ക്` / `வணிக முத்திரை` or use the
  Malayalam `വ്യാപാര മുദ്ര`.
