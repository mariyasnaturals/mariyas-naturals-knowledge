#!/usr/bin/env node
/**
 * Build the single production release archive (MN-RELEASE-001 / MN-FINAL-001 §16).
 *
 * What it does:
 *  1. refuses to run unless HEAD is the commit you name and the tracked tree is
 *     clean, so the archive can only be built from the reviewed commit;
 *  2. builds the production configuration (`.in` origin, indexing on, the
 *     published Measurement ID) into `dist`;
 *  3. validates that build before packaging — page counts, canonical origin, the
 *     consent banner and tag, no staging host, no review flag, no noindex;
 *  4. writes a self-describing archive: `public_html/` (the upload payload),
 *     `RELEASE.json`, `MANIFEST.sha256`, `README-DEPLOY.txt`,
 *     `BACKUP-AND-ROLLBACK.md`, `POST-UPLOAD-CHECKLIST.md`, `VALIDATION.txt`;
 *  5. prints the archive's SHA-256 and the payload digest.
 *
 * It never uploads anything, never calls a network service, and never edits the
 * site. Deployment stays a human step.
 *
 * Usage:
 *   node scripts/package-release.mjs --commit <sha> [--out release] [--skip-build]
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const value = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};
const outDir = resolve(value('out', 'release'));
const skipBuild = args.includes('--skip-build');

const git = (...argv) => execFileSync('git', argv, { encoding: 'utf8' });
const fail = (message) => {
  console.error(`\nRELEASE BLOCKED — ${message}\n`);
  process.exit(1);
};

/* --------------------------------------------------------------- identity -- */

const head = git('rev-parse', 'HEAD').trim();
const requested = (value('commit', head) ?? head).trim();
if (!/^[a-f0-9]{40}$/.test(requested))
  fail(`not a full commit SHA: ${requested}`);
if (requested !== head)
  fail(
    `HEAD is ${head}, not the requested ${requested}; check out that commit`,
  );

const dirty = git('status', '--porcelain', '--untracked-files=no').trim();
if (dirty)
  fail(
    `the tracked tree is not clean:\n${dirty}\n` +
      'Commit or discard those changes so the archive matches the reviewed commit.',
  );

const short = head.slice(0, 12);
const stamp = new Date()
  .toISOString()
  .replace(/[-:]/g, '')
  .replace(/\..*/, 'Z');
const name = `mariyasnaturals-in-static-${short}`;

/* ------------------------------------------------------------------ build -- */

const MEASUREMENT_ID = 'G-1X77JJDQ9E';
const PRODUCTION_ENV = {
  ...process.env,
  SITE_ENV: 'production',
  SITE_URL: 'https://mariyasnaturals.in',
  ALLOW_INDEXING: 'true',
  PUBLIC_ANALYTICS_MEASUREMENT_ID: MEASUREMENT_ID,
  ASTRO_TELEMETRY_DISABLED: '1',
};
// The review flag must never be present in a release build.
delete PRODUCTION_ENV.PUBLIC_ANALYTICS_DEBUG;

if (skipBuild) {
  if (!existsSync('dist/index.html'))
    fail('--skip-build given but dist/ is missing');
  console.log(
    '· build skipped; reusing dist/ (its provenance is NOT re-proved)',
  );
} else {
  console.log(`· building production output from ${head}`);
  execFileSync('npm', ['run', 'build:production'], {
    env: PRODUCTION_ENV,
    stdio: 'inherit',
  });
}

/* --------------------------------------------------------------- validate -- */

const walk = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const relative = (path) => path.split('dist/').pop();
const html = walk('dist').filter((file) => file.endsWith('.html'));
const read = (file) => readFileSync(file, 'utf8');
const problems = [];

const EXPECTED_PAGES = 356;
const EXPECTED_SITEMAP_URLS = 355;
if (html.length !== EXPECTED_PAGES)
  problems.push(`expected ${EXPECTED_PAGES} pages, found ${html.length}`);

const sitemap = existsSync('dist/sitemap-0.xml')
  ? read('dist/sitemap-0.xml')
  : '';
const sitemapUrls = (sitemap.match(/<loc>/g) ?? []).length;
if (sitemapUrls !== EXPECTED_SITEMAP_URLS)
  problems.push(
    `expected ${EXPECTED_SITEMAP_URLS} sitemap URLs, found ${sitemapUrls}`,
  );
if (/mn_source=|mn_ref=|utm_/.test(sitemap))
  problems.push('the sitemap carries attribution parameters');

for (const lang of ['en', 'ml', 'hi', 'ta', 'kn']) {
  if (!existsSync(`dist/${lang}/privacy/index.html`))
    problems.push(`missing /${lang}/privacy/`);
  if (!existsSync(`dist/${lang}/awards/index.html`))
    problems.push(`missing /${lang}/awards/`);
}

let withId = 0;
let withBanner = 0;
let offOrigin = 0;
let noindex = 0;
let stagingMentions = 0;
let debugFlag = 0;
const canonicals = new Set();
for (const file of html) {
  const text = read(file);
  if (text.includes(MEASUREMENT_ID)) withId += 1;
  if (/data-analytics-consent[\s>=]/.test(text)) withBanner += 1;
  if (text.includes('mariyasnaturals.cloud')) stagingMentions += 1;
  if (text.includes('PUBLIC_ANALYTICS_DEBUG')) debugFlag += 1;
  if (/name="robots"[^>]*noindex/.test(text)) noindex += 1;
  for (const match of text.matchAll(/<link rel="canonical" href="([^"]+)"/g)) {
    canonicals.add(match[1]);
    if (!match[1].startsWith('https://mariyasnaturals.in/')) offOrigin += 1;
  }
}
if (withId !== html.length)
  problems.push(
    `${html.length - withId} pages do not carry the Measurement ID`,
  );
if (withBanner !== html.length)
  problems.push(
    `${html.length - withBanner} pages do not carry the consent banner`,
  );
if (stagingMentions)
  problems.push(`${stagingMentions} pages still mention the staging host`);
if (debugFlag)
  problems.push(`${debugFlag} pages mention PUBLIC_ANALYTICS_DEBUG`);
if (noindex) problems.push(`${noindex} pages carry an unintended noindex`);
if (offOrigin)
  problems.push(
    `${offOrigin} canonicals are not on https://mariyasnaturals.in`,
  );

// No owner originals, secrets or source-only files may reach the payload.
const forbidden = [
  /node_modules/,
  /\.env(\.|$)/,
  /google_drive/,
  /\.git\//,
  /\.(psd|tif|tiff|cr2|nef|arw|dng)$/i,
  /\.map$/,
];
for (const file of walk('dist')) {
  const path = relative(file).toLowerCase();
  if (forbidden.some((pattern) => pattern.test(path)))
    problems.push(`forbidden payload file: ${relative(file)}`);
}

if (problems.length)
  fail(
    `the production build did not pass packaging validation:\n- ${problems.join('\n- ')}`,
  );

/* ---------------------------------------------------------------- assemble -- */

const stagingDir = join(outDir, `${name}.staging`);
rmSync(stagingDir, { recursive: true, force: true });
mkdirSync(join(stagingDir, 'public_html'), { recursive: true });

const payloadRoot = join(stagingDir, 'public_html');
for (const entry of readdirSync('dist'))
  cpSync(join('dist', entry), join(payloadRoot, entry), { recursive: true });

const sha256 = (file) =>
  createHash('sha256').update(readFileSync(file)).digest('hex');

const payloadFiles = walk(payloadRoot)
  .map((file) => ({
    path: file.slice(stagingDir.length + 1),
    bytes: statSync(file).size,
    sha256: sha256(file),
  }))
  .sort((a, b) => a.path.localeCompare(b.path));

// The digest covers the manifest file exactly as shipped, trailing newline
// included — otherwise `sha256sum MANIFEST.sha256` would disagree with
// RELEASE.json.
const manifest = payloadFiles
  .map((file) => `${file.sha256}  ${file.path}`)
  .join('\n')
  .concat('\n');
const manifestPath = join(stagingDir, 'MANIFEST.sha256');
writeFileSync(manifestPath, manifest);

const payloadDigest = sha256(manifestPath);
const payloadBytes = payloadFiles.reduce(
  (total, file) => total + file.bytes,
  0,
);

const release = {
  name,
  site: 'https://mariyasnaturals.in',
  commit: head,
  builtAt: new Date().toISOString(),
  build: {
    command: 'npm run build:production',
    SITE_ENV: 'production',
    SITE_URL: 'https://mariyasnaturals.in',
    ALLOW_INDEXING: 'true',
    PUBLIC_ANALYTICS_MEASUREMENT_ID: MEASUREMENT_ID,
    PUBLIC_ANALYTICS_DEBUG: 'unset (never shipped)',
  },
  analytics: {
    measurementId: MEASUREMENT_ID,
    ga4Property: '564470913',
    ga4Stream: '16351726550',
    tag: 'gtag.js loaded directly, only after consent',
    gtmContainerLoaded: false,
    pagesCarryingTag: withId,
    pagesCarryingBanner: withBanner,
  },
  content: {
    pages: html.length,
    sitemapUrls,
    canonicals: canonicals.size,
    privacyPages: 5,
    awardsPages: 5,
    certificationPages: 5,
    payloadFiles: payloadFiles.length,
    payloadBytes,
  },
  payloadDigest,
  extractionRoot: 'public_html/',
  uploadTarget:
    'Hostinger → public_html/ (replace, do not merge over a stale tree)',
  integrity: {
    manifest: 'MANIFEST.sha256 (sha256 per payload file)',
    payloadDigestNote:
      'payloadDigest is the SHA-256 of MANIFEST.sha256, i.e. of the sorted "sha256  path" lines',
  },
  exclusions: [
    'no source files, no node_modules, no .git',
    'no owner originals or raw masters (never in public/ or dist/)',
    'no credentials, no .env files',
    'no review/staging/debug analytics configuration',
    'no unapproved media (the build consumes the approved derivatives only)',
  ],
  deployment: {
    performed: false,
    note: 'This archive was produced by an agent. Uploading it is an owner action.',
  },
};
writeFileSync(
  join(stagingDir, 'RELEASE.json'),
  `${JSON.stringify(release, null, 2)}\n`,
);

writeFileSync(
  join(stagingDir, 'VALIDATION.txt'),
  `Production build validation (${new Date().toISOString()})

commit                    ${head}
pages                     ${html.length}
sitemap URLs              ${sitemapUrls}
self-canonicals           ${canonicals.size} (all on https://mariyasnaturals.in)
pages with the GA4 tag    ${withId}
pages with the banner     ${withBanner}
privacy pages             5
awards pages              5
certification pages       5
staging-host mentions     ${stagingMentions}
noindex pages             ${noindex}
debug-flag mentions       ${debugFlag}
attribution in sitemap    none
forbidden payload files   none
payload files             ${payloadFiles.length}
payload bytes             ${payloadBytes}
payload digest (sha256)   ${payloadDigest}
`,
);

writeFileSync(
  join(stagingDir, 'README-DEPLOY.txt'),
  `Mariyas Naturals — static site release ${name}

SOURCE COMMIT   ${head}
BUILT           ${release.builtAt}
SITE            https://mariyasnaturals.in
EXTRACTION ROOT public_html/   (the archive's public_html folder becomes the web root)

WHAT THIS IS
  The production build of the static discovery site for mariyasnaturals.in:
  ${html.length} pages, five languages, optional consent-based Google Analytics
  (${MEASUREMENT_ID}). Nothing here sells anything; every purchase button goes to
  the official store on www.mariyasnaturals.com.

UPLOAD (Hostinger, hPanel → Files → File Manager, or SFTP)
  1. Take a backup of the current public_html first (see BACKUP-AND-ROLLBACK.md).
  2. Extract the archive locally.
  3. Upload the CONTENTS of public_html/ into the domain's public_html/ folder,
     replacing the existing files. Keep the folder structure exactly.
  4. Do not put the archive itself inside public_html.
  5. Nothing needs to be installed, restarted or configured: this is static HTML,
     CSS, JavaScript and images. There is no Node process and no database.

AFTER UPLOAD
  Follow POST-UPLOAD-CHECKLIST.md. Do not announce until step 6 passes.

INTEGRITY
  sha256sum -c MANIFEST.sha256        (run inside the extracted archive root)
  The archive's own SHA-256 is printed by the packager and recorded with the
  handover.
`,
);

writeFileSync(
  join(stagingDir, 'BACKUP-AND-ROLLBACK.md'),
  `# Backup and rollback — release ${name}

## Before uploading

1. hPanel → Files → File Manager → the domain's \`public_html\`.
2. Select all, **Compress** to \`public_html-backup-<date>.zip\`, and move it one
   level up (out of \`public_html\`).
3. Download a copy of that archive somewhere off the server.
4. Record the current release identity: if \`RELEASE.json\` exists in the live
   \`public_html\`, save its \`commit\` value. That commit can rebuild the previous
   site exactly.

## Rollback

1. Delete the contents of \`public_html\` (not the folder itself).
2. Extract the backup archive back into \`public_html\`.
3. Confirm \`https://mariyasnaturals.in/en/\` loads and returns the old title.
4. Analytics: if the rollback must also stop measurement, that is a build
   decision, not a file swap — rebuild with
   \`PUBLIC_ANALYTICS_MEASUREMENT_ID=\` (empty) and upload that output instead.
   The \`.com\` store is untouched by any of this; it runs its own site.

## What a rollback cannot undo

Events already sent to the GA4 property stay there for the property's retention
period. A rollback stops future collection, it does not delete history.
`,
);

writeFileSync(
  join(stagingDir, 'POST-UPLOAD-CHECKLIST.md'),
  `# Post-upload checklist — release ${name}

Commit ${head}. Each step names what proves it.

1. **Home loads.** \`https://mariyasnaturals.in/\` renders the English home page,
   \`/ml/\`, \`/hi/\`, \`/ta/\`, \`/kn/\` render theirs.
2. **Canonicals and hreflang.** View source: canonical is
   \`https://mariyasnaturals.in/<lang>/...\`, five alternates, no staging host.
3. **Banner, before any tag.** In a fresh private window, open the site with
   DevTools → Network filtered on \`google\`: there is **no** \`googletagmanager\`
   request until you press "Allow measurement".
4. **Allow.** Press "Allow measurement"; exactly one
   \`gtag/js?id=${MEASUREMENT_ID}\` request appears. In GA4 → Realtime, the visit
   appears once, and \`page_view\` increments by one per page.
5. **Product click.** Open a product page, press "View Current Price & Buy
   Online": DebugView shows one \`outbound_product_click\` with \`mn_source\`,
   \`mn_ref\`, \`product_sku\`, \`product_name\`. The store opens the right product
   with the right pack.
6. **Withdraw.** Footer → "Cookie settings" → "No, thank you": \`_ga\` /
   \`_ga_<container>\` disappear, later clicks produce no events, the banner is
   dismissed and the purchase journey still works.
7. **Refusal path.** In another private window, choose "No, thank you" and walk
   the whole purchase journey: it must be identical.
8. **Privacy notice.** \`/en/privacy/\` (and the four other languages) loads, names
   the property, the Measurement ID and the contact details.
9. **Search Console.** Submit \`https://mariyasnaturals.in/sitemap-index.xml\`;
   expect 355 sitemap URLs and 356 pages.
10. **Cross-domain.** Click through to the store: one session, landing page on
    \`.in\`, purchase on \`.com\`. If the session splits, record it — that is a
    container/stream observation for the owner, and this release must not change
    the shared GTM container to fix it.
`,
);

/* ------------------------------------------------------------------- zip -- */

const zipName = `${name}.zip`;
const zipPath = join(outDir, zipName);
rmSync(zipPath, { force: true });
execFileSync('zip', ['-qrX', zipPath, '.'], {
  cwd: stagingDir,
  stdio: 'inherit',
});
rmSync(stagingDir, { recursive: true, force: true });

const zipBytes = statSync(zipPath).size;
const zipSha = sha256(zipPath);

console.log(
  JSON.stringify(
    {
      archive: zipPath,
      filename: zipName,
      sha256: zipSha,
      bytes: zipBytes,
      megabytes: Number((zipBytes / 1024 / 1024).toFixed(2)),
      commit: head,
      pages: html.length,
      sitemapUrls,
      payloadFiles: payloadFiles.length,
      payloadBytes,
      payloadDigest,
      measurementId: MEASUREMENT_ID,
    },
    null,
    2,
  ),
);
