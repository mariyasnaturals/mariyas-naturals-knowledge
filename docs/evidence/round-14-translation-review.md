# Round 14 — translation review, five languages

Scope: every localised string on the two evidence surfaces (`/{lang}/awards/`,
`/{lang}/certifications/`) plus the strings they share with the homepage block:
**≈490 strings per pass** (42 `evidence.*` i18n keys × 5 locales, 10 award
captions + 5 section headings/bodies × 5, 14 certificate title/scope/note sets ×
5), in English, Malayalam, Hindi, Tamil and Kannada.

**This is a machine-assisted review, not native-speaker sign-off.** No native
speaker has read these strings. Everything below was checked by comparing each
localised string against its English source, by searching for interpolation
artifacts, and by reading the rendered pages in Chromium at 1440 × 900 and
390 × 844 to catch missing glyphs, broken conjuncts and overflow.

## What was checked

1. **Terminology consistency** — the same English concept translated the same
   way everywhere on the two pages and on the homepage block that links to them.
2. **Interpolation** — `{count}` and `{country}` are substituted at build time.
   Any language that needs a case suffix on the substituted word was checked
   against the actual rendered sentence, not the template.
3. **Protected official names** — GMP, Form 26 E-1, Form 25D, Form 2, Schedule T,
   Trade Marks Registry, the licence numbers, the dates and the product counts
   are not translated. They are reproduced exactly, in Latin script, inside every
   localised sentence.
4. **Claim discipline** — no localised string adds a claim the English text does
   not make: no regulator approval, no efficacy endorsement, no customer or
   ambassador framing for gift recipients.
5. **Rendering** — Malayalam, Devanagari, Tamil and Kannada shaping, line breaks
   and 3:4 certificate frames in the built pages.

## Terminology decisions

| Concept                     | Malayalam                                   | Hindi                     | Tamil                              | Kannada                     |
| --------------------------- | ------------------------------------------- | ------------------------- | ---------------------------------- | --------------------------- |
| free sale certificate       | ഫ്രീ സെയിൽ സർട്ടിഫിക്കറ്റ് (kept, familiar) | फ्री सेल प्रमाणपत्र       | ஃப்ரீ சேல் சான்றிதழ்               | ಫ್ರೀ ಸೇಲ್ ಪ್ರಮಾಣಪತ್ರ        |
| trade mark                  | ട്രേഡ് മാർക്ക് (kept)                       | ट्रेड मार्क               | வர்த்தக முத்திரை                   | ವ್ಯಾಪಾರ ಚಿಹ್ನೆ              |
| issued by                   | നൽകിയത്                                     | जारीकर्ता                 | வழங்கியது                          | ನೀಡಿದವರು                    |
| valid to                    | കാലാവധി                                     | वैध तक                    | செல்லுபடி தேதி                     | ಮಾನ್ಯತೆ ಅವಧಿ                |
| reference                   | റഫറൻസ്                                      | संदर्भ क्रमांक            | குறிப்பு எண்                       | ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ               |
| scope of the letter         | പരിധി                                       | दायरा                     | எல்லை                              | ವ್ಯಾಪ್ತಿ                    |
| quality assurance           | ഗുണനിലവാര ഉറപ്പ്                            | गुणवत्ता आश्वासन          | தர உறுதி                           | ಗುಣಮಟ್ಟದ ಭರವಸೆ              |
| manufacturing unit          | നിർമ്മാണ യൂണിറ്റ്                           | निर्माण इकाई              | உற்பத்தி அலகு                      | ಉತ್ಪಾದನಾ ಘಟಕ                |
| government registration     | സർക്കാർ രജിസ്ട്രേഷൻ                         | सरकारी पंजीकरण            | அரசு பதிவு                         | ಸರ್ಕಾರಿ ನೋಂದಣಿ              |
| open document               | രേഖ തുറക്കുക                                | दस्तावेज़ खोलें           | ஆவணத்தைத் திற                      | ದಾಖಲೆ ತೆರೆಯಿರಿ              |
| redacted before publication | പ്രസിദ്ധീകരണത്തിന് മുൻപ് മറച്ചത്            | प्रकाशन से पहले हटाया गया | வெளியீட்டுக்கு முன் மறைக்கப்பட்டது | ಪ್ರಕಟಣೆಗೆ ಮೊದಲು ಮುಚ್ಚಲಾಗಿದೆ |

Malayalam keeps **ഫ്രീ സെയിൽ സർട്ടിഫിക്കറ്റ്** and **ട്രേഡ് മാർക്ക്** because
both are the forms readers meet on the documents themselves; the page explains
what each one is immediately underneath, so the familiar loan words are the
clearer choice. Hindi, Tamil and Kannada have no comparably fixed local form, so
each uses its own descriptive term and keeps the Latin script on the letter
itself for the official wording.

## Corrections made in this round

| #   | Where                      | Before → after                                                                                                                                                                  | Why                                                                                             |
| --- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1   | ml, hi, ta, kn label       | `ഉദ്ധരണി / उद्धरण / மேற்கோள் / ಉಲ್ಲೇಖ` → റഫറൻസ്, संदर्भ क्रमांक, குறிப்பு எண், ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ                                                                                    | "reference" here is the certificate or file number, not a quotation                             |
| 2   | hi, ta, kn label           | `जारी तिथि`-style reuse for validity → वैध तक, செல்லுபடி தேதி, ಮಾನ್ಯತೆ ಅವಧಿ                                                                                                     | issue date and expiry were sharing one label; each now has its own                              |
| 3   | ml section heading         | `നിർമ്മാണവും ഗുണനിലവാരവും` → നിർമ്മാണ, ഗുണനിലവാര രേഖകൾ                                                                                                                          | the section holds GMP and drug-licence documents, not the production process                    |
| 4   | ml awards lede             | `ഫോട്ടോയോ രേഖയോ ഉള്ള അംഗീകാരം` → ഒരു ചിത്രമോ രേഖയോ ചൂണ്ടിക്കാണിക്കാവുന്ന അംഗീകാരം മാത്രം                                                                                        | "recognition we can point to", not "recognition that has a photo"                               |
| 5   | ml awards description      | `മരിയാസ്... പുരസ്കാരങ്ങൾ` → മരിയാസ് നാച്ചുറൽസ് കുടുംബം പങ്കെടുത്തതായി രേഖയുള്ള പുരസ്കാരങ്ങളും സ്മരണികകളും പൊതു നിമിഷങ്ങളും — ഓരോ ചിത്രത്തിലും കാണുന്നത് മാത്രം വിവരിക്കുന്നു.   | the description now states the evidence rule ("only what each frame shows") in Malayalam        |
| 6   | ml awards disclaimer       | `ഞങ്ങൾക്ക് ഉറപ്പില്ലാത്ത പുരസ്കാരങ്ങൾ` → ഞങ്ങൾക്ക് നേരിട്ട് കാണാനാകാത്ത ഒരു പുരസ്കാരവും പ്രസിദ്ധീകരിച്ചിട്ടില്ല                                                                 | the rule is "nothing we could not verify ourselves", not "awards we are unsure about"           |
| 7   | ml captions/heading        | `സമ്മാനിച്ച` → നൽകിയ (plaque); `ഉൽപ്പന്ന സമ്മാനങ്ങൾ` → ഉൽപ്പന്ന സമർപ്പണങ്ങൾ                                                                                                     | the plaque was presented _to_ the family; the section is about presentations, not gifts         |
| 8   | ml Nehru Trophy body       | `…രേഖപ്പെടുത്തുന്നു, ജലോത്സവത്തിന്റെ സ്പോൺസർഷിപ്പല്ല` → `…രേഖപ്പെടുത്തുന്നു; ഇത് ജലോത്സവത്തിന്റെ സ്പോൺസർഷിപ്പ് അല്ല`                                                            | the negated phrase read as a compound; split into two clauses                                   |
| 9   | hi, ta, kn captions        | `दौड़ पवेलियन / போட்டி பவிலியன் / ಪಂದ್ಯದ ಪೆವಿಲಿಯನ್` → नौका दौड़ पवेलियन, படகுப் போட்டி பவிலியன், ದೋಣಿ ಪಂದ್ಯದ ಪೆವಿಲಿಯನ್                                                          | "race pavilion" lost the boat; the English says boat race                                       |
| 10  | ml, ta, kn free-sale scope | `{country}-യിലേക്കുള്ള`, `{country}-க்கு`, `{country} ಗೆ` → `{country} എന്ന രാജ്യത്തേക്കുള്ള`, `{country} நாட்டுக்கு`, `{country} ದೇಶಕ್ಕೆ`                                      | hyphen + case suffix on a substituted country name is a machine-translation artifact            |
| 11  | ml, ta, kn free-sale note  | `{country}-യിലെ നിയന്ത്രണ അധികാരി`, `{country} ஒழுங்குமுறை`, `{country} ನಿಯಂತ್ರಕರ` → `{country} എന്ന രാജ്യത്തെ …`, `{country} நாட்டின் …`, `{country} ದೇಶದ …`                   | same artifact; "the regulator of {country}" can now be said properly                            |
| 12  | ml country name            | `ബഹ്‍റൈൻ` (with ZWNJ) → ബഹ്റൈൻ                                                                                                                                                  | the zero-width joiner split the cluster in some renderers; the plain form is the usual spelling |
| 13  | all locales                | label `Before publication` + sentence `Redacted before publication: …` → label `Redacted before publication` + bare list                                                        | the rendered line said "Before publication: Redacted before publication: …"                     |
| 14  | ml, hi, ta, kn zoom hint   | pinch dropped (`സൂം ബട്ടണുകൾ` only) → …സൂം ബട്ടണുകളോ രണ്ട് വിരൽ സ്പർശമോ…, …ज़ूम बटन या दो अंगुलियों से…, …ஜூம் பொத்தான்கள் அல்லது இரு விரல்களால்…, …ಜೂಮ್ ಬಟನ್ ಅಥವಾ ಎರಡು ಬೆರಳಿನ… | the viewer supports pinch; the hint named only the buttons                                      |

Nothing was retranslated wholesale: the corrections above are the only strings
changed, and they are visible in the diff of `src/i18n/*.json`,
`src/data/awards-gallery.ts` and `src/data/certificates.ts`.

## Wording that needs owner approval

These are judgement calls, not errors. Each is a one-line change if the owner
prefers otherwise.

1. **Native-speaker sign-off.** All five locales remain machine-assisted drafts.
   A Malayalam, Hindi, Tamil and Kannada reader should approve the final strings
   before the pages are promoted. This report does not claim that has happened.
2. **Programme names in transliteration.** `നെഹ്റു ട്രോഫി`, `വിമെൻ ലീഡർഷിപ്പ്
കോൺക്ലേവ്`, `ഇന്റർനാഷണൽ കോൺഗ്രസ് ഓഫ് ഇന്റഗ്രേറ്റീവ് മെഡിസിൻ` (and the
   Hindi/Tamil/Kannada equivalents) are transliterated. Kerala media transliterate
   Nehru Trophy and Kerala Kaumudi; the international congress and the conclave
   could equally be left in Latin script. Owner's call.
3. **"Women Leadership Conclave & Awards"** is written as it reads on the
   backdrop. If the owner knows the organiser's exact name, the heading and the
   two captions that quote it should carry that name instead.
4. **ബഹ്റൈൻ spelling** — the plain form is used throughout; if the owner's
   house style uses the ZWNJ form, it is a single search-and-replace.
5. **സ്പോൺസർഷിപ്പ്** (sponsorship) appears only in the negative ("this is not a
   sponsorship"). If the owner would rather not raise the word at all, the
   sentence can drop the clause.
6. **"ഗുണനിലവാര ഉറപ്പ്" for quality assurance** — chosen to avoid implying an
   external assurance body. "ഗുണനിലവാര ഉറപ്പാക്കൽ" is the more active form if the
   owner prefers it.

## Result

- 14 corrections applied across 8 files; no localised string now contains an
  interpolation artifact, a hyphen before a case suffix, or a claim the English
  does not make.
- `npm run check` reports 0 errors and 0 warnings; the five sites were re-read in
  Chromium at both release widths after the changes.
- Machine-assisted. **Not** native-speaker approved.
