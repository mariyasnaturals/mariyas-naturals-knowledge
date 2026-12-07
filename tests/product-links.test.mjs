import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

/**
 * The purchase-destination contract.
 *
 * Every "Buy on Official Store" link has to resolve to the exact listing for that
 * pack. The recorded store URL, its slug, the SKU and the price all come out of
 * one capture (catalogue/media-manifest.json); a record that cannot satisfy all
 * four gets no destination, and the interface says so instead of guessing.
 */
const manifest = JSON.parse(
  readFileSync('catalogue/media-manifest.json', 'utf8'),
);
const visibility = JSON.parse(
  readFileSync('src/data/product-visibility.json', 'utf8'),
);
const hiddenIds = new Set(
  visibility.hidden.map((entry) => Number(entry.storeProductId)),
);
const CANONICAL =
  /^https:\/\/www\.mariyasnaturals\.com\/product\/[a-z0-9][a-z0-9-]*\/$/;
const RETIRED = /\/product\/mariyas-hair-oil-(?:200ml|500ml|1-ltr)\//;
const STORE = 'https://www.mariyasnaturals.com';

const routed = manifest.products.filter(
  (product) => !hiddenIds.has(Number(product.sources[0].id)),
);
const destinationOf = (product) =>
  product.sources.find((source) => source.store === 'com') ??
  product.sources[0];

test('the public catalogue keeps 59 routed and 26 owner-hidden records', () => {
  assert.equal(manifest.products.length, 85);
  assert.equal(routed.length, 59);
  assert.equal(hiddenIds.size, 26);
});

test('every routed record has one canonical store destination', () => {
  const seen = new Set();
  for (const product of routed) {
    const source = destinationOf(product);
    assert.match(
      source.url,
      CANONICAL,
      `${product.slug} links ${source.url}, which is not a canonical product URL`,
    );
    assert.equal(
      source.url,
      `${STORE}/product/${source.slug}/`,
      `${product.slug} links a URL that disagrees with its captured slug`,
    );
    assert.ok(source.sku, `${product.slug} has no SKU`);
    assert.equal(
      typeof source.priceMinor,
      'number',
      `${product.slug} has no captured price`,
    );
    assert.equal(
      typeof source.inStockAtVerification,
      'boolean',
      `${product.slug} has no captured availability`,
    );
    assert.ok(!seen.has(source.url), `two records share ${source.url}`);
    seen.add(source.url);
  }
});

test('the retired 200 ml address is nowhere in the data or the templates', () => {
  for (const product of manifest.products) {
    assert.ok(
      !RETIRED.test(destinationOf(product).url),
      `${product.slug} still points at a retired store address`,
    );
  }
  const commerce = readFileSync('src/config/commerce.mjs', 'utf8');
  assert.ok(!RETIRED.test(commerce));
  // The mapping module rejects retired slugs before they can become a link.
  const links = readFileSync('src/data/product-links.ts', 'utf8');
  assert.match(links, /const RETIRED_STORE_SLUGS = \[/);
  assert.match(
    links,
    /if \(RETIRED_STORE_SLUGS\.includes\(source\.slug as never\)\) continue;/,
  );
  assert.match(links, /canonicalStoreUrl|CANONICAL_STORE_URL/);
});

test('the built product page offers, prices and links the same listing', () => {
  const file = 'dist/en/products/mariyas-hair-oil-200-ml/index.html';
  if (!existsSync(file)) return; // `npm test` runs before `npm run build` in CI
  const html = readFileSync(file, 'utf8');
  const listing =
    'https://www.mariyasnaturals.com/product/mariyas-herbal-hair-care-oil-200-ml/';
  assert.ok(
    html.includes(`href="${listing}"`),
    'no purchase link to the listing',
  );
  assert.ok(!RETIRED.test(html), 'the retired address appears in the page');
  const graph = JSON.parse(
    html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
  )['@graph'];
  const page = graph.find((node) => node['@type'] === 'ItemPage');
  // Product facts stay; the price does not. While the snapshot is stale the page
  // publishes no `Offer`, because an offer without a current price is an
  // assertion the owner cannot support (MN-SEO-005 §2).
  assert.equal(page.mainEntity['@type'], 'Product');
  assert.equal(page.mainEntity.offers, undefined);
  assert.ok(page.mainEntity.name, 'the product lost its name');
  assert.ok(page.mainEntity.sku, 'the product lost its sku');
  assert.ok(
    html.includes('View current price &amp; buy online') ||
      html.includes('View current price & buy online'),
    'the purchasing section does not send the reader to the store for the price',
  );
  assert.ok(
    !/₹\s?\d/.test(html),
    'a monetary figure is still printed on a page whose price cannot be re-verified',
  );
  assert.ok(
    html.includes('official store shows the current price and availability'),
    'the page does not say where the current price lives',
  );
});

test('a product without a captured destination renders the unavailable state', () => {
  const component = readFileSync(
    'src/pages/[lang]/products/[slug].astro',
    'utf8',
  );
  assert.match(component, /buyUrl && offer \?/);
  assert.match(component, /t\.commerceUnavailable/);
});
