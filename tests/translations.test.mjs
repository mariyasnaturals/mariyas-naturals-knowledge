import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/**
 * The owner's terminology decisions (MN-SEO-005 §4), locked so a later edit
 * cannot quietly undo them.
 *
 * These are decisions, not translations: Malayalam keeps the forms readers meet
 * on the documents themselves, and international programme names stay in the
 * official English wording the event itself uses. The test reads the data files
 * as text, which is also how a reviewer would check them.
 */

const awards = readFileSync('src/data/awards-gallery.ts', 'utf8');
const certificates = readFileSync('src/data/certificates.ts', 'utf8');
const evidence = readFileSync('src/data/evidence.ts', 'utf8');
const asText = [
  'src/data/awards-gallery.ts',
  'src/data/certificates.ts',
  'src/data/evidence.ts',
]
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n');

const LOCALES = ['en', 'ml', 'hi', 'ta', 'kn'];
const dictionary = Object.fromEntries(
  LOCALES.map((locale) => [
    locale,
    JSON.parse(readFileSync(`src/i18n/${locale}.json`, 'utf8')),
  ]),
);

test('the five Malayalam terms the owner chose are the ones that ship', () => {
  const terms = [
    'ഫ്രീ സെയിൽ സർട്ടിഫിക്കറ്റ്', // free sale certificate — familiar form, kept
    'ട്രേഡ് മാർക്ക്', // trade mark — familiar form, kept
    'ഗുണനിലവാര ഉറപ്പ്', // quality assurance
    'ബഹ്റൈൻ', // Bahrain, plain spelling
    'നെഹ്റു ട്രോഫി', // Nehru Trophy
  ];
  for (const term of terms) {
    assert.ok(
      asText.includes(term),
      `the approved Malayalam term is missing: ${term}`,
    );
  }
  // A zero-width non-joiner inside Malayalam silently split the cluster in some
  // renderers (ബഹ്‍റൈൻ). Kannada uses ZWNJ deliberately, so only Malayalam is
  // checked, and only where it touches Malayalam letters.
  const malayalam = /[\u0D00-\u0D7F]/;
  for (const file of [
    'src/data/awards-gallery.ts',
    'src/data/certificates.ts',
  ]) {
    const text = readFileSync(file, 'utf8');
    for (let index = text.indexOf('\u200c'); index !== -1;) {
      const before = text[index - 1] ?? '';
      const after = text[index + 1] ?? '';
      assert.ok(
        !(malayalam.test(before) || malayalam.test(after)),
        `${file}: a Malayalam zero-width non-joiner is still present`,
      );
      index = text.indexOf('\u200c', index + 1);
    }
  }
});

test('international programme names stay in their official English form', () => {
  const names = [
    'Women Leadership Conclave & Awards',
    'International Congress of Integrative Medicine',
    'Medicina Alternativa 2025',
  ];
  for (const name of names) {
    // Each name must appear in the localised blocks, not only the English one.
    const occurrences = awards.split(name).length - 1;
    assert.ok(
      occurrences >= 4,
      `"${name}" appears ${occurrences}× — expected it in every locale block`,
    );
  }
});

test('no localised award copy claims or raises sponsorship', () => {
  const banned = [
    /\bsponsor/i,
    /സ്പോൺസർ/,
    /प्रायोजक/,
    /विम्भाग/,
    /ஆதரவை/,
    /ಪ್ರಾಯೋಜ/,
  ];
  for (const pattern of banned) {
    assert.ok(
      !pattern.test(awards),
      `awards-gallery.ts still mentions sponsorship: ${pattern}`,
    );
  }
});

test('every locale still carries its evidence strings', () => {
  for (const locale of LOCALES) {
    const dictionaryEntry = dictionary[locale];
    assert.ok(dictionaryEntry.evidence.awards.title, `${locale}: awards title`);
    assert.ok(
      dictionaryEntry.evidence.awards.disclaimer,
      `${locale}: awards disclaimer`,
    );
    assert.ok(
      dictionaryEntry.evidence.certifications.title,
      `${locale}: certifications title`,
    );
    assert.ok(
      dictionaryEntry.evidence.labels.openDocument,
      `${locale}: open-document label`,
    );
    // The new price wording exists in every language (MN-SEO-005 §2).
    assert.ok(dictionaryEntry.priceOnStore, `${locale}: current-price note`);
    assert.ok(dictionaryEntry.buyCurrentPrice, `${locale}: current-price CTA`);
  }
  // Malayalam renders the free sale section with the approved term.
  assert.match(
    dictionary.ml.evidence.sections.freesale,
    /ഫ്രീ സെയിൽ സർട്ടിഫിക്കറ്റ/,
  );
  assert.ok(evidence.length > 0);
});

test('the certificates page keeps its own facts and its separate free sale section', () => {
  // Licence numbers, dates and authorities are reproduced, never translated.
  for (const fact of [
    'KL/D/142/2026',
    'BFIF02-M040500-01867-2026',
    '5545594',
    '1152',
    'Schedule T',
  ]) {
    assert.ok(certificates.includes(fact), `certificate fact missing: ${fact}`);
  }
  assert.ok(
    certificates.includes('freeSaleDocs'),
    'the free sale letters lost their own section',
  );
});
