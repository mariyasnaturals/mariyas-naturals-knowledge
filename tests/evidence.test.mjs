/**
 * Awards and certification evidence — source-level gates.
 *
 * These run before a build (CI runs `npm test` first), so a bad caption, a
 * missing translation, a lost redaction or a reintroduced Drive reference fails
 * in seconds rather than after a 350-page build.
 *
 * What is checked: five-language completeness, the per-document product lists,
 * the privacy record, the "held back" set, and the wording that must never
 * appear on either page.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(text(path));

const LOCALES = ['en', 'ml', 'hi', 'ta', 'kn'];

const manifest = json('src/data/evidence-media.json');
const assets = json('src/data/evidence-assets.json');
const gallery = text('src/data/awards-gallery.ts');
const certificates = text('src/data/certificates.ts');

const photoIds = (ids) =>
  ids.map((id) => {
    const start = gallery.indexOf(`id: '${id}'`);
    assert.ok(start > -1, `photo ${id} is missing from awards-gallery.ts`);
    const end = gallery.indexOf('  {\n    id:', start + 1);
    return gallery.slice(start, end === -1 ? undefined : end);
  });

/**
 * Localised literals in the two data modules are object literals keyed by
 * locale. Reading them with a regex keeps this suite dependency-free, and it
 * fails loudly if a locale is ever dropped.
 */
function localeKeys(block) {
  return [...block.matchAll(/^\s{4,6}(en|ml|hi|ta|kn):/gm)].map((m) => m[1]);
}

test('every published item has derivatives, and no held item ships any', () => {
  const published = manifest.items.filter((item) => item.status === 'publish');
  assert.equal(published.length, assets.items.length);
  for (const item of assets.items) {
    assert.ok(item.variants.length > 0, `${item.id} has no derivative`);
    const widths = item.variants.map((variant) => variant.width);
    assert.deepEqual(
      widths,
      [...widths].sort((a, b) => a - b),
      `${item.id} widths are not ascending`,
    );
    for (const variant of item.variants) {
      assert.ok(
        variant.width <= item.naturalWidth,
        `${item.id} upscales to ${variant.width}px (source ${item.naturalWidth}px)`,
      );
      assert.match(
        variant.path,
        new RegExp(`^/images/evidence/${item.group}/${item.id}-\\d+\\.webp$`),
        `${item.id} derivative path`,
      );
      assert.ok(existsSync(new URL(`public${variant.path}`, root)));
    }
  }
  const held = manifest.items.filter((item) => item.status !== 'publish');
  assert.ok(held.length >= 5, 'the held-back set should stay recorded');
  for (const item of held) {
    assert.equal(
      (item.widths ?? []).length,
      0,
      `${item.id} still builds widths`,
    );
    assert.ok(
      item.reason && item.reason.length > 20,
      `${item.id} needs a reason`,
    );
    assert.ok(
      !gallery.includes(`id: '${item.id}'`) &&
        !certificates.includes(`id: '${item.id}'`),
      `${item.id} is held but referenced by a page`,
    );
  }
});

test('the municipal licence keeps its recorded redactions', () => {
  const municipal = manifest.items.find(
    (item) => item.id === 'certs-municipality-form-2',
  );
  assert.ok(municipal, 'the municipal licence is missing from the manifest');
  assert.equal(municipal.redactions.length, 3);
  assert.deepEqual(
    municipal.redactions.map((rect) => rect.appliesTo),
    ['identity photograph', 'personal phone number', 'personal phone number'],
  );
  for (const rect of municipal.redactions) {
    assert.ok(rect.w > 0 && rect.h > 0, 'redaction rectangles need real size');
  }
  // The rotation that turns the sideways GMP scan upright has to stay recorded.
  const gmp = manifest.items.find((item) => item.id === 'certs-gmp-1152');
  assert.equal(gmp.rotate, 90);
});

test('every caption, alt and document field exists in all five languages', () => {
  for (const id of [
    'awards-nehru-trophy-gift-bag',
    'awards-nehru-trophy-handover',
    'awards-nehru-trophy-bag-closeup',
    'awards-nehru-trophy-pavilion',
    'awards-women-leadership-gift-bag',
    'awards-women-leadership-presentation',
    'awards-memento-presentation',
    'awards-kerala-kaumudi-plaque',
    'awards-medicina-alternativa-congress',
    'awards-gift-bag-presentation',
  ]) {
    const block = photoIds([id])[0];
    const caption = block.slice(
      block.indexOf('caption: {'),
      block.indexOf('alt: {'),
    );
    const alt = block.slice(block.indexOf('alt: {'));
    assert.deepEqual(localeKeys(caption), LOCALES, `${id} caption locales`);
    assert.deepEqual(localeKeys(alt), LOCALES, `${id} alt locales`);
  }
  for (const doc of assets.items.filter(
    (item) => item.group === 'certificates',
  ))
    assert.ok(doc.id.startsWith('certs-'), `${doc.id} naming`);
  const certificateLocales = [
    ...certificates.matchAll(/^\s+(en|ml|hi|ta|kn):/gm),
  ].map((match) => match[1]);
  for (const locale of LOCALES)
    assert.ok(
      certificateLocales.filter((value) => value === locale).length >= 12,
      `certificates.ts is missing ${locale} strings`,
    );
});

test('free sale product lists stay per document, 2024 six and 2023 five', () => {
  const six = certificates.match(/\] as const;\n\nconst FIVE_2023/g);
  assert.ok(six, 'the 2024 product list is missing');
  const docs = certificates
    .split("id: 'certs-freesale-")
    .slice(1)
    .map((chunk) => ({
      country: chunk.match(/country: '([A-Z]{2})'/)?.[1],
      year: chunk.match(/issuedOn: '(\d{4})-/)?.[1],
      list: chunk.match(/products: (SIX_2024|FIVE_2023)/)?.[1],
    }))
    .filter((doc) => doc.country && doc.year && doc.list);
  assert.equal(docs.length, 10, 'ten free sale certificates expected');
  const byYear = { 2023: [], 2024: [] };
  for (const doc of docs) byYear[doc.year].push(doc);
  assert.equal(byYear[2024].length, 8);
  assert.equal(byYear[2023].length, 2);
  for (const doc of byYear[2024])
    assert.equal(
      doc.list,
      'SIX_2024',
      `${doc.country} should list six products`,
    );
  assert.deepEqual(
    byYear[2023].map((doc) => doc.country).sort(),
    ['AE', 'GB'],
    'the 2023 letters are the UK and UAE ones',
  );
  // The five-product list is genuinely different: no baby massage oil, and the
  // eyebrow oil is printed without the space.
  assert.ok(certificates.includes("'Mariyas Eyebrow Oil'"));
  assert.ok(!/FIVE_2023[^;]*BABY MASSAGE/s.test(certificates));
});

test('Bahrain is described in words while the letter keeps its printed spelling', () => {
  assert.ok(
    /id: 'certs-freesale-bahrain',[\s\S]{0,200}printed: 'BAHARIN'/.test(
      certificates,
    ),
    'the printed BAHARIN spelling must survive',
  );
  assert.ok(
    /BH: \{\n\s+en: 'Bahrain'/.test(certificates),
    'the page must say Bahrain',
  );
});

test('no page, asset or manifest leaks a Drive reference', () => {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(new URL(`${entry.name}/`, dir));
      else files.push(new URL(entry.name, dir));
    }
  };
  walk(new URL('src/', root));
  for (const path of ['public/site.webmanifest']) {
    if (existsSync(new URL(path, root))) files.push(new URL(path, root));
  }
  for (const file of files) {
    if (!/\.(ts|astro|json|mjs|css)$/.test(file.pathname)) continue;
    const body = readFileSync(file, 'utf8');
    // The private manifest records which folder the originals came from; that is
    // the only place a filesystem reference is allowed, and it is never served.
    const isManifest = file.pathname.endsWith('src/data/evidence-media.json');
    assert.ok(
      !/drive\.google\.com|docs\.google\.com/i.test(body),
      `Drive URL in ${file.pathname}`,
    );
    assert.ok(
      isManifest || !/google_drive/i.test(body),
      `Drive path in ${file.pathname}`,
    );
  }
  const assetText = JSON.stringify(assets);
  assert.ok(!/google_drive/i.test(assetText), 'assets carry a Drive path');
  assert.ok(
    !/https?:\/\//.test(
      assets.items
        .map((item) => item.variants.map((v) => v.path).join())
        .join(),
    ),
    'derivatives must be local paths',
  );
});

test('the pages make no claim the documents do not support', () => {
  const forbidden = [
    'FDA approved',
    'TGA approved',
    'AYUSH approved',
    'ayush approved',
    'clinically proven',
    'Dream Award',
    'government approved',
    'quality assured by',
  ];
  const haystack = [
    gallery,
    certificates,
    text('src/data/awards-gallery.ts'),
  ].join('\n');
  for (const phrase of forbidden)
    assert.ok(
      !haystack.toLowerCase().includes(phrase.toLowerCase()),
      `"${phrase}" must not appear in the evidence copy`,
    );
  // The captions must not turn a guest into a customer or an endorser.
  // Captions describe the frame; the section bodies may name the thing we refuse
  // to do ("never a customer or an ambassador"), so only captions are scanned.
  const captions = (gallery.match(/caption: \{[\s\S]*?\n    \},/g) ?? []).join(
    '\n',
  );
  for (const word of ['customer', 'endorser', 'ambassador', 'testimonial'])
    assert.ok(
      !new RegExp(`\\b${word}s?\\b`, 'i').test(captions),
      `"${word}" must not describe a person in a caption`,
    );
  // The certification page states its own limit in every language.
  for (const locale of LOCALES) {
    const dictionary = json(`src/i18n/${locale}.json`);
    assert.ok(
      dictionary.evidence.certifications.disclaimer.length > 40,
      `${locale} is missing the certification disclaimer`,
    );
    assert.ok(
      dictionary.evidence.awards.disclaimer.length > 40,
      `${locale} is missing the awards disclaimer`,
    );
  }
});

test('the shared viewer keeps its accessible contract', () => {
  const viewer = text('src/components/MediaViewer.astro');
  for (const requirement of [
    '<dialog',
    'aria-label={labels.dialogLabel}',
    'data-evv-close',
    'data-evv-prev',
    'data-evv-next',
    'data-evv-zoom-in',
    'data-evv-zoom-out',
    "event.key === 'ArrowRight'",
    "event.key === 'ArrowLeft'",
    'lastTrigger?.focus()',
    'data-counter-template',
    'touch-action: none',
  ])
    assert.ok(viewer.includes(requirement), `viewer is missing ${requirement}`);
  // The image is created at runtime: an empty <img> is not shipped in the HTML.
  assert.ok(viewer.includes("document.createElement('img')"));
  assert.ok(!/<img[^>]*data-evv-img/.test(viewer));
});

test('evidence derivatives never exceed the media-policy budget', () => {
  const total = assets.items.reduce(
    (sum, item) => sum + item.variants.reduce((s, v) => s + v.bytes, 0),
    0,
  );
  assert.ok(total < 12_000_000, `evidence media is ${total} bytes`);
  for (const item of assets.items) {
    const largest = item.variants[item.variants.length - 1];
    assert.ok(
      largest.bytes < 800_000,
      `${item.id} ships a ${largest.bytes}-byte derivative`,
    );
    assert.ok(statSync(new URL(`public${largest.path}`, root)).size > 1000);
  }
});
