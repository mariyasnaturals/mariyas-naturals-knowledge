import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import {
  PURCHASE_SOURCE,
  purchaseReference,
  referenceForSlug,
  tagPurchaseUrl,
} from '../src/data/attribution.ts';
import { whatsapp, whatsappLink } from '../src/data/site-contact.ts';

/**
 * MN-TRACK-001 — the static site tells the store where a click came from.
 *
 * The rules under test are the ones that keep that honest and quiet:
 *   • customer-facing purchase links carry `mn_source=static_in` and at most a
 *     pack reference;
 *   • canonical URLs never do — not canonicals, not hreflang, not the sitemap,
 *     not the Product/Offer markup;
 *   • nobody else's parameter (a click id, a campaign string) is ever added;
 *   • nothing personal ever is.
 */

const OUTPUT = 'dist';
const root = process.cwd();

const walk = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

test('a purchase URL gains the source and pack reference, and keeps what was there', () => {
  const tagged = tagPurchaseUrl(
    'https://www.mariyasnaturals.com/product/mariyas-herbal-hair-care-oil-200-ml/',
    'MN-IN-200ML',
  );
  const url = new URL(tagged);
  assert.equal(url.searchParams.get('mn_source'), 'static_in');
  assert.equal(url.searchParams.get('mn_ref'), 'MN-IN-200ML');
  // The path is untouched: the destination is the exact store page.
  assert.equal(url.pathname, '/product/mariyas-herbal-hair-care-oil-200-ml/');

  // A campaign or click id already on the link survives untouched.
  const withCampaign = tagPurchaseUrl(
    'https://www.mariyasnaturals.com/product/mariyas-herbal-hair-care-500-ml/?utm_source=newsletter&gclid=abc123',
    'MN-IN-500ML',
  );
  const campaign = new URL(withCampaign);
  assert.equal(campaign.searchParams.get('utm_source'), 'newsletter');
  assert.equal(campaign.searchParams.get('gclid'), 'abc123');
  assert.equal(campaign.searchParams.get('mn_source'), 'static_in');

  // An existing mn_source is respected, not overwritten.
  const already = tagPurchaseUrl(
    'https://www.mariyasnaturals.com/product/mariyas-herbal-hair-care-oil/',
  );
  assert.equal(
    new URL(already).searchParams.getAll('mn_source').length,
    1,
    'mn_source must never be duplicated',
  );
});

test('every routed record resolves to a tagged URL, and its canonical stays clean', () => {
  const manifest = JSON.parse(
    readFileSync('catalogue/media-manifest.json', 'utf8'),
  );
  const visibility = JSON.parse(
    readFileSync('src/data/product-visibility.json', 'utf8'),
  );
  const hidden = new Set(
    visibility.hidden.map((entry) => Number(entry.storeProductId)),
  );

  let checked = 0;
  for (const record of manifest.products) {
    const source =
      record.sources.find((entry) => entry.store === 'com') ??
      record.sources[0];
    if (hidden.has(Number(source.id))) continue;
    const tagged = new URL(
      tagPurchaseUrl(source.url, purchaseReference(source.id)),
    );
    checked += 1;
    assert.equal(
      tagged.searchParams.get('mn_source'),
      PURCHASE_SOURCE.value,
      `${record.productId} purchase link is missing mn_source`,
    );
    // The canonical destination — what the sitemap, the schema and the
    // provenance links use — carries no parameters at all.
    assert.equal(new URL(source.url).search, '');
    assert.match(purchaseReference(source.id), /^MN-IN(-[A-Z0-9]+)?$/);
  }
  assert.equal(
    checked,
    59,
    `expected the 59 routed records, checked ${checked}`,
  );

  // The pack references the release promises are the ones that exist.
  assert.equal(purchaseReference(3008), 'MN-IN-200ML');
  assert.equal(purchaseReference(3009), 'MN-IN-500ML');
  assert.equal(
    referenceForSlug('mariyas-herbal-hair-care-oil-200-ml'),
    'MN-IN-200ML',
  );
  assert.equal(referenceForSlug('some-unlisted-slug'), 'MN-IN');
});

test('a catalogue id is its SKU, so derived product clicks carry a real one', () => {
  // `src/data/ritual.ts` derives `sku` from the catalogue id instead of importing
  // the catalogue manifest (which holds the 26 hidden listings) into the Ritual
  // Finder's client bundle. This is the check that keeps that derivation honest.
  const manifest = JSON.parse(
    readFileSync(join(root, 'catalogue', 'media-manifest.json'), 'utf8'),
  );
  const records = Array.isArray(manifest) ? manifest : manifest.products;
  assert.ok(records.length >= 80, `only ${records.length} catalogue records`);
  for (const record of records) {
    const sku = (record.sources ?? []).find((source) => source.sku)?.sku;
    if (!sku) continue;
    assert.equal(
      sku,
      String(record.productId).replace(/^mn-/, ''),
      `${record.productId} does not match its SKU`,
    );
  }
});

test('the built pages tag every purchase CTA and no canonical URL', (t) => {
  // Same ordering as above: `npm test` runs before the build in CI, so the
  // built-output half is skipped there and proven by `test:seo`/`test:static`.
  if (!existsSync(join(OUTPUT, 'en', 'products'))) {
    t.skip('no build output yet — built-page checks run in test:seo');
    return;
  }
  const pages = walk(join(OUTPUT, 'en', 'products'));
  let links = 0;
  for (const page of pages.filter((file) => file.endsWith('.html'))) {
    const html = readFileSync(page, 'utf8');
    for (const match of html.matchAll(
      /href="([^"]*mariyasnaturals\.com[^"]*)"/g,
    )) {
      const href = match[1].replaceAll('&amp;', '&');
      const url = new URL(href);
      const isPurchase = /data-outbound-product/.test(
        html.slice(0, match.index),
      );
      if (isPurchase) links += 1;
      // Whatever a store link is, it may only carry our two constants.
      for (const key of url.searchParams.keys()) {
        assert.ok(
          ['mn_source', 'mn_ref'].includes(key),
          `unexpected parameter ${key} in ${page}`,
        );
      }
    }
    // Canonicals, hreflang and structured data must stay clean.
    for (const match of html.matchAll(
      /<link rel="(canonical|alternate)"[^>]*href="([^"]+)"/g,
    )) {
      assert.equal(new URL(match[2]).search, '', `${page}: ${match[1]}`);
    }
    for (const match of html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    )) {
      assert.ok(
        !match[1].includes('mn_source'),
        `${page} publishes an attribution parameter in structured data`,
      );
    }
  }
  assert.ok(links > 0, 'no purchase links found in the built product pages');
});

test('the sitemap and robots file carry no attribution parameters', (t) => {
  // `npm test` runs before the build in CI, where the sitemap does not exist
  // yet; `npm run test:seo` asserts the same property against the built output
  // and is a mandatory CI step after the build.
  if (!existsSync(join(OUTPUT, 'sitemap-0.xml'))) {
    t.skip('no build output yet — the built-sitemap check runs in test:seo');
    return;
  }
  const sitemap = readFileSync(join(OUTPUT, 'sitemap-0.xml'), 'utf8');
  assert.ok(!sitemap.includes('mn_source'));
  for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    assert.ok(
      !match[1].includes('?'),
      `a sitemap URL carries a query string: ${match[1]}`,
    );
  }
  const robots = readFileSync(join(OUTPUT, 'robots.txt'), 'utf8');
  assert.ok(!robots.includes('mn_source'));
});

test('the WhatsApp link keeps the verified number and adds only a source reference', () => {
  const link = new URL(whatsappLink('MN-IN-200ML'));
  assert.equal(link.hostname, 'wa.me');
  assert.equal(link.pathname, '/919048888394', 'the number must not change');
  const text = link.searchParams.get('text');
  assert.ok(text.includes('MN-IN-200ML'), 'the source reference is missing');
  assert.ok(!/\d{10,}/.test(text.replace('919048888394', '')));
  // The stored bare link is still the same verified number.
  assert.equal(whatsapp.href, 'https://wa.me/919048888394');
  assert.equal(new URL(whatsapp.footerHref).pathname, '/919048888394');
});

test('no attribution value can carry personal data', () => {
  const sources = [
    'src/data/attribution.ts',
    'src/data/care-index.ts',
    'src/components/Analytics.astro',
  ];
  for (const file of sources) {
    const text = readFileSync(file, 'utf8');
    // The only values set are a constant and pack references.
    for (const match of text.matchAll(
      /searchParams\s*\.\s*set\(\s*['"]mn_(?:source|ref)['"]\s*,\s*([^)]+)\)/g,
    )) {
      const value = match[1].trim();
      assert.ok(
        value === "'static_in'" ||
          value === 'reference' ||
          value === 'referenceForSlug(product.slug)' ||
          value.startsWith('MN-IN') ||
          value === 'PURCHASE_SOURCE.value',
        `${file} sets an unexpected attribution value: ${value}`,
      );
    }
  }
});

test('every purchase surface in the built site is tagged', (t) => {
  // `npm test` runs before the build in CI; the same property is enforced on the
  // built output by test:seo and test:product-links there.
  if (!existsSync(join(OUTPUT, 'en', 'index.html'))) {
    t.skip('no build output yet — built-page checks run in test:seo');
    return;
  }
  const pages = walk(OUTPUT).filter((file) => file.endsWith('.html'));
  const untagged = [];
  let tagged = 0;
  let provenance = 0;
  for (const page of pages) {
    const html = readFileSync(page, 'utf8');
    for (const match of html.matchAll(/<a\b[^>]*>/g)) {
      const tag = match[0];
      const href = /href="([^"]+)"/.exec(tag)?.[1]?.replaceAll('&amp;', '&');
      if (
        !href ||
        !/^https:\/\/www\.mariyasnaturals\.com\/product\//.test(href)
      )
        continue;
      if (tag.includes('data-source-reference')) {
        // The provenance record stays exactly as captured; it is evidence, not
        // a purchase CTA, and the manifest is compared against it.
        provenance += 1;
        if (/mn_source=|mn_ref=/.test(href))
          untagged.push(`${page}: provenance link was tagged`);
        continue;
      }
      if (/mn_source=static_in/.test(href)) tagged += 1;
      else untagged.push(`${page}: ${href}`);
    }
  }
  assert.deepEqual(untagged.slice(0, 5), []);
  assert.equal(
    untagged.length,
    0,
    `${untagged.length} untagged purchase links`,
  );
  // A guard against the scan silently matching nothing. (One anchor per page
  // carries the destination twice — `data-offer-href` and `href` — so this
  // counts anchors, not attributes.)
  assert.ok(tagged > 500, `only ${tagged} tagged purchase links found`);
  assert.ok(provenance > 200, `only ${provenance} provenance links found`);
});
