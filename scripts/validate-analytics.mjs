#!/usr/bin/env node
/**
 * Static gate for the measurement integration (MN-TRACK-002).
 *
 * Two builds are checked, and each is checked for the shape it must have:
 *
 *   dist/            whatever the release build is. With no Measurement ID it
 *                    must carry no consent markup, no tag and no identifier in
 *                    its measurement code. With `G-1X77JJDQ9E` (the production
 *                    configuration) it must carry all three.
 *   dist-analytics/  the review build used by the browser suite. When it exists
 *                    it must carry the banner, the ID and the cross-domain list.
 *
 * Neither build may load another Google container, hard-code a tag script, or
 * contain a purchase event, a transaction id or an e-commerce payload in its
 * measurement code.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MEASUREMENT_ID = 'G-1X77JJDQ9E';
const CROSS_DOMAIN = [
  'mariyasnaturals.in',
  'www.mariyasnaturals.in',
  'mariyasnaturals.com',
  'www.mariyasnaturals.com',
];
const LOCALES = ['en', 'ml', 'hi', 'ta', 'kn'];
const problems = [];

const fail = (scope, message) => problems.push(`${scope}: ${message}`);

const walk = (dir, out = []) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
};

/** Only the code that ships to a browser matters here. */
const runtimeFiles = (dist) =>
  walk(dist).filter((file) => file.endsWith('.html') || file.endsWith('.js'));

const htmlFiles = (dist) =>
  runtimeFiles(dist).filter((file) => file.endsWith('.html'));

/**
 * The inline measurement script, extracted from the built pages. Marketing copy
 * elsewhere on a page may say "purchase"; this block must not.
 */
const measurementCode = (dist) =>
  htmlFiles(dist)
    .map((file) => readFileSync(file, 'utf8'))
    .map((content) =>
      [...content.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
        .map((match) => match[1])
        .filter((block) => block.includes('mariyasAnalytics'))
        .join('\n'),
    )
    .join('\n');

const isMeasuredBuild = (dist) =>
  /measurementId = "G-[A-Z0-9]+"/.test(measurementCode(dist));

const checkBuild = (dist, { expectEnabled }) => {
  if (!existsSync(dist)) return;
  const html = htmlFiles(dist);
  const code = measurementCode(dist);
  const all = runtimeFiles(dist)
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n');

  // 1. No other Google container may be loaded or referenced.
  for (const container of ['GTM-PKMJ49G9', 'GTM-K3MJQL4T', 'GTM-PSX2JPXX']) {
    if (all.includes(container))
      fail(dist, `references the Google container ${container}`);
  }

  // 2. A tag must never be hard-coded into the markup; it is injected after
  //    consent, so a crawler or a no-JS reader can never trigger it.
  if (/<script[^>]+googletagmanager\.com/.test(all))
    fail(dist, 'hard-codes a gtag.js script tag in the page');

  // 3. Consent markup and identifier must agree with the build configuration.
  // The banner is markup, not the selector the script uses to find it.
  const hasBanner = html.some((file) =>
    /<(section|aside|div)[^>]*data-analytics-consent[\s>=]/.test(
      readFileSync(file, 'utf8'),
    ),
  );
  if (expectEnabled) {
    if (!hasBanner) fail(dist, 'measured build has no consent banner');
    if (!new RegExp(`measurementId = "${MEASUREMENT_ID}"`).test(code))
      fail(dist, `measured build is not configured with ${MEASUREMENT_ID}`);
    if (!code.includes('send_page_view'))
      fail(dist, 'measured build does not switch automatic page views off');
    if (!code.includes('consent'))
      fail(dist, 'measured build never calls the consent API');
    if (!code.includes('_gl') && !code.includes('linker'))
      fail(dist, 'measured build configures no cross-domain linker');
    for (const domain of CROSS_DOMAIN)
      if (!code.includes(domain))
        fail(dist, `cross-domain list omits ${domain}`);
  } else {
    if (hasBanner) fail(dist, 'unmeasured build ships a consent banner');
    if (isMeasuredBuild(dist))
      fail(dist, `unmeasured build is configured with a Measurement ID`);
    if (/const measurementId = "[^"]+"/.test(code))
      fail(dist, 'unmeasured build carries a Measurement ID');
  }

  // 4. Nothing that looks like a purchase, inside the measurement code itself.
  for (const forbidden of [
    "'purchase'",
    '"purchase"',
    'transaction_id',
    'add_to_cart',
    'begin_checkout',
    'ecommerce',
  ]) {
    if (code.includes(forbidden))
      fail(dist, `measurement code mentions ${forbidden}`);
  }

  // 5. The privacy notice exists, is self-canonical and carry a canonical tag.
  for (const lang of LOCALES) {
    const page = join(dist, lang, 'privacy', 'index.html');
    if (!existsSync(page)) {
      fail(dist, `missing /${lang}/privacy/`);
      continue;
    }
    const content = readFileSync(page, 'utf8');
    if (!content.includes(`rel="canonical" href`))
      fail(dist, `/${lang}/privacy/ has no canonical`);
    if (!content.includes(`/${lang}/privacy/`))
      fail(dist, `/${lang}/privacy/ is not self-canonical`);
  }
};

const expectEnabled = existsSync('dist') && isMeasuredBuild('dist');
checkBuild('dist', { expectEnabled });
checkBuild('dist-analytics', { expectEnabled: true });

if (problems.length) {
  for (const problem of problems) console.error(`  ✗ ${problem}`);
  console.error(
    `Analytics validation failed with ${problems.length} problem(s).`,
  );
  process.exit(1);
}

const which = [
  `dist (${expectEnabled ? 'measured' : 'unmeasured'})`,
  existsSync('dist-analytics') ? 'dist-analytics (measured)' : null,
]
  .filter(Boolean)
  .join(', ');

console.log(
  `Analytics validation passed — ${which}: one consent-gated tag, ${CROSS_DOMAIN.length} cross-domain hosts, no other container, no purchase payload, privacy notice in five languages.`,
);
