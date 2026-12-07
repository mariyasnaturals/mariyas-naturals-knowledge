#!/usr/bin/env node
/**
 * Purchase-destination audit.
 *
 * Every card, button and "Buy on Official Store" link on this site has to land on
 * the exact listing for that pack on www.mariyasnaturals.com. This script proves
 * it, rather than trusting the templates:
 *
 *   1. the captured store record must carry a canonical
 *      `/product/<slug>/` URL whose slug is the one the store itself returned;
 *   2. no record may use a retired slug, and no two records may share one URL;
 *   3. every price and availability flag must come from the same capture;
 *   4. the built HTML of every one of the five language variants must link that
 *      exact URL, and no page may link a retired address;
 *   5. the results are written to docs/seo/product-links.csv as the deliverable.
 *
 * Hidden listings are listed as `not-routed` on purpose: they stay in the
 * catalogue data but never receive a route or a purchase link.
 */
import {
  readFileSync,
  writeFileSync,
  existsSync,
  readdirSync,
  statSync,
} from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const STORE_ORIGIN = 'https://www.mariyasnaturals.com';
const LOCALES = ['en', 'ml', 'hi', 'ta', 'kn'];
const CANONICAL =
  /^https:\/\/www\.mariyasnaturals\.com\/product\/[a-z0-9][a-z0-9-]*\/$/;
const RETIRED = /\/product\/mariyas-hair-oil-(?:200ml|500ml|1-ltr)\/?$/;

const failures = [];
const fail = (id, message) => failures.push(`${id}: ${message}`);

const manifest = JSON.parse(
  readFileSync(join(ROOT, 'catalogue/media-manifest.json'), 'utf8'),
);
const visibility = JSON.parse(
  readFileSync(join(ROOT, 'src/data/product-visibility.json'), 'utf8'),
);
const hiddenIds = new Set(
  (visibility.hidden ?? []).map((entry) => Number(entry.storeProductId)),
);

const seen = new Map();
const rows = [];

for (const record of manifest.products) {
  const source =
    record.sources.find((entry) => entry.store === 'com') ?? record.sources[0];
  const storeProductId = Number(source?.id);
  const isHidden = hiddenIds.has(storeProductId);
  const problems = [];

  if (!source?.url) problems.push('no captured store URL');
  else {
    if (!CANONICAL.test(source.url))
      problems.push('URL is not a canonical store product URL');
    if (RETIRED.test(source.url)) problems.push('URL is a retired store slug');
    if (source.url !== `${STORE_ORIGIN}/product/${source.slug}/`)
      problems.push('URL and captured slug disagree');
    if (seen.has(source.url))
      problems.push(`URL already used by ${seen.get(source.url)}`);
    else seen.set(source.url, record.slug);
  }
  if (!source?.sku) problems.push('no SKU');
  if (typeof source?.priceMinor !== 'number')
    problems.push('no captured price');
  if (typeof source?.inStockAtVerification !== 'boolean')
    problems.push('no captured availability');

  const price =
    typeof source?.priceMinor === 'number'
      ? (
          source.priceMinor / Math.pow(10, source.currencyMinorUnit ?? 2)
        ).toFixed(source.currencyMinorUnit ?? 2)
      : '';
  const status = isHidden
    ? problems.length
      ? 'not-routed · record problems'
      : 'not-routed (owner-hidden listing)'
    : problems.length
      ? 'FAILED'
      : 'verified';

  for (const problem of problems) fail(record.slug, problem);

  rows.push({
    slug: record.slug,
    productId: record.productId,
    storeProductId,
    sku: source?.sku ?? '',
    name: record.displayName,
    category: record.category,
    priceInr: price,
    availability: source?.inStockAtVerification ? 'in stock' : 'out of stock',
    storeUrl: source?.url ?? '',
    internalRoute: isHidden ? '' : `/[lang]/products/${record.slug}/`,
    languagesRouted: isHidden ? 0 : LOCALES.length,
    verifiedOn: manifest.verifiedOn,
    status,
  });
}

// ------------------------------------------------------------ built HTML check
const walk = (dir, out = []) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
};

let checkedPages = 0;
let outboundLinks = 0;
if (existsSync(DIST)) {
  const html = walk(DIST).filter((file) => file.endsWith('.html'));
  for (const file of html) {
    const route = '/' + relative(DIST, file).split('\\').join('/');
    const text = readFileSync(file, 'utf8');
    for (const match of text.matchAll(
      /href="(https:\/\/www\.mariyasnaturals\.com\/product\/[^"]+)"/g,
    )) {
      outboundLinks += 1;
      // Since MN-TRACK-001 a customer-facing purchase link may carry the site's
      // own attribution parameters; the destination itself must still be the
      // exact captured product URL, so the comparison is done on origin+path.
      const href = match[1].replaceAll('&amp;', '&');
      const parsed = new URL(href);
      const canonicalHref = parsed.origin + parsed.pathname;
      for (const key of parsed.searchParams.keys())
        if (!['mn_source', 'mn_ref'].includes(key))
          fail(route, `unapproved parameter "${key}" on ${href}`);
      if (!CANONICAL.test(canonicalHref))
        fail(route, `non-canonical store product link ${href}`);
      if (RETIRED.test(canonicalHref))
        fail(route, `retired store address linked: ${href}`);
      if (!seen.has(canonicalHref))
        fail(route, `store link not in the captured catalogue: ${href}`);
    }
    if (/\/product\/mariyas-hair-oil-(?:200ml|500ml|1-ltr)\//.test(text))
      fail(route, 'retired store address appears in the page');
    if (/\/\[lang\]/.test(route)) fail(route, 'unexpanded route placeholder');
    checkedPages += 1;
  }
}

// Every routed product must be reachable in all five languages with a CTA.
if (existsSync(DIST)) {
  for (const row of rows) {
    if (!row.internalRoute) continue;
    for (const lang of LOCALES) {
      const page = join(DIST, lang, 'products', row.slug, 'index.html');
      if (!existsSync(page)) {
        fail(row.slug, `missing ${lang} page /${lang}/products/${row.slug}/`);
        continue;
      }
      const text = readFileSync(page, 'utf8');
      if (!text.includes(`href="${row.storeUrl}`))
        fail(row.slug, `${lang} page does not link ${row.storeUrl}`);
      const heading = text.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
      if (!heading.includes(row.name.split('–')[0].trim().slice(0, 12)))
        fail(row.slug, `${lang} page heading does not name the product`);
    }
  }
}

// ------------------------------------------------------------------ CSV output
const header = [
  'product_id',
  'store_product_id',
  'sku',
  'name',
  'category',
  'price_inr',
  'availability',
  'store_url',
  'internal_route',
  'languages_routed',
  'verified_on',
  'status',
];
const escape = (value) => {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};
const csv = [header, ...rows.map((row) => header.map((key) => row[key]))]
  .map((line) => line.map(escape).join(','))
  .join('\n');
writeFileSync(join(ROOT, 'docs/seo/product-links.csv'), csv + '\n');

const byStatus = rows.reduce((map, row) => {
  map[row.status] = (map[row.status] ?? 0) + 1;
  return map;
}, {});

if (failures.length) {
  console.error(
    `\nProduct-link validation FAILED — ${failures.length} problem(s):\n`,
  );
  for (const failure of failures.slice(0, 40)) console.error(`  ✗ ${failure}`);
  if (failures.length > 40) console.error(`  … ${failures.length - 40} more`);
  process.exit(1);
}

console.log(
  `Product-link validation passed — ${rows.length} catalogue records ` +
    `(${byStatus.verified ?? 0} verified destinations, ` +
    `${byStatus['not-routed (owner-hidden listing)'] ?? 0} owner-hidden), ` +
    `${checkedPages} built pages, ${outboundLinks} outbound product links.`,
);
for (const [status, count] of Object.entries(byStatus))
  console.log(`  · ${status}: ${count}`);
console.log('CSV written to docs/seo/product-links.csv');
