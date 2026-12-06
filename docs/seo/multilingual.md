# Multilingual state — five locales, after MN-SEO-002

Every page is generated five times, once per locale, in
`/en/ /ml/ /hi/ /ta/ /kn/`. No page canonicalises to English, and no page relies
on a client-side translation.

## What is machine-verified in the build

`scripts/validate-seo.mjs` and `scripts/validate-static.mjs` check, for all 351
pages:

- `lang` attribute on `<html>` matches the route prefix;
- one `<h1>` per page, no skipped heading level;
- self-referencing canonical, and a reciprocal `hreflang` set of five plus
  `x-default`;
- title ≤ 65 characters and description 70–165 characters, per page;
- no duplicate `<title>` across locales (after this round's brand-suffix change);
- every internal link resolves inside `dist/`;
- every product page links the same verified store listing in all five locales
  (`scripts/validate-product-links.mjs`).

Duplicate titles across locales: **0** (the only repeat is `/` and `/en/`, which
is the same page canonicalised twice by design).

## Priority pages after this round

| Page                                     | Title                                                                 | H1                                           | Desc    |
| ---------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------- | ------- |
| `/en/`                                   | Ayurvedic Hair Oil & Natural Care in Kerala \| Mariyas Naturals       | Ayurvedic hair oil from Kerala               | 159     |
| `/ml/`                                   | കേരളത്തിലെ ആയുർവേദ ഹെയർ ഓയിലും പരിചരണവും \| മരിയാസ് നാച്ചുറൽസ്        | കേരളത്തിലെ ആയുർവേദ ഹെയർ ഓയിൽ                 | 142     |
| `/hi/`                                   | केरल में आयुर्वेदिक हेयर ऑयल, प्राकृतिक देखभाल \| मरियास नैचुरल्स     | केरल का आयुर्वेदिक हेयर ऑयल                  | 126     |
| `/ta/`                                   | கேரள ஆயுர்வேத ஹேர் ஆயில், இயற்கை பராமரிப்பு \| மரியாஸ் நேச்சுரல்ஸ்    | கேரளாவின் ஆயுர்வேத ஹேர் ஆயில்                | 162     |
| `/kn/`                                   | ಕೇರಳದ ಆಯುರ್ವೇದ ಹೇರ್ ಆಯಿಲ್, ನೈಸರ್ಗಿಕ ಆರೈಕೆ \| ಮರಿಯಾಸ್ ನ್ಯಾಚುರಲ್ಸ್      | ಕೇರಳದ ಆಯುರ್ವೇದ ಹೇರ್ ಆಯಿಲ್                    | 152     |
| `/{l}/hair-oil/`                         | Ayurvedic hair oil: 200 ml and 500 ml, and four localised equivalents | The Mariyas Herbal Hair Care Oil (localised) | 121–152 |
| `/{l}/products/`                         | catalogue title, localised                                            | same                                         | 97–153  |
| `/{l}/collections/hair-care/`            | collection title, localised                                           | same                                         | 77–103  |
| `/{l}/products/mariyas-hair-oil-200-ml/` | Mariyas Herbal Hair Care Oil – 200 ml \| localised brand              | official product name                        | 137–154 |

## Strings added this round — for native review

These strings were written by the implementation model, not by a native speaker.
They are correct in structure and consistent with the vocabulary already on the
site, but they have **not** been reviewed for native fluency, idiom or register.
Please have a Malayalam, Hindi, Tamil and Kannada speaker read them before the
release that follows this one:

| Key                                                              | Where it appears                             |
| ---------------------------------------------------------------- | -------------------------------------------- |
| `heroTitle`                                                      | homepage H1 in each locale                   |
| `productMeta`, `productMetaNoSize`                               | every product page's meta description        |
| `priceAsOf`, `inStockOn`, `outOfStockOn`, `priceNote`            | product page and pillar price lines          |
| `buyStepsHeading`, `buyStep1–3`, `buyNote`                       | product page and pillar purchase steps       |
| `commerceUnavailable`                                            | product pages without a verified destination |
| `hairCareGuideHeading`, `hairCareGuideText`, `hairCareGuideLink` | hair-care collection                         |
| `hairCareTitle`                                                  | hair-care collection title                   |
| `catalogueTitle`, `catalogueText`                                | catalogue page                               |
| `brandSuffix`                                                    | every `<title>`, OG and Twitter title        |
| pillar `title` and `description`                                 | pillar metadata                              |

Adjusted for length in this round: the `ta` and `kn` home titles (shortened to fit
the 65-character budget once the localised brand suffix was added).

## Language priority

Kerala first, then Tamil Nadu and Karnataka, then Hindi. The five locales are
equal in the site's own structure; the SEO priority shows up in
`docs/seo/keyword-map.csv` and in which pages carry which terms, not in the
routing.
