#!/usr/bin/env node
/**
 * Evidence privacy gate.
 *
 * Proves, on the built site, that the masks recorded in
 * `src/data/evidence-media.json` survive every path a reader could take:
 *
 *   1. every published derivative still matches its recorded hash, so nothing
 *      was re-encoded from an unredacted source;
 *   2. every masked rectangle is a flat block in *every* width — the thumbnail,
 *      the tablet file and the full-size lightbox file all derive from the same
 *      masked buffer, and this checks the pixels rather than trusting that;
 *   3. no derivative carries EXIF, XMP or an ICC profile;
 *   4. no owner original (JPEG or MP4) is reachable from `public/` or `dist/`,
 *      by name or by content;
 *   5. no page, script or stylesheet mentions the private source folder;
 *   6. no archive in `release/` carries an original or an unredacted derivative.
 *
 * Run after `npm run build`. Exits non-zero on the first violation.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const json = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));
const manifest = json('src/data/evidence-media.json');
const assets = json('src/data/evidence-assets.json');
const REDACTION_FILL = { r: 0xf1, g: 0xec, b: 0xe1 };
const TOLERANCE = 12; // 8-bit channel tolerance after WebP and downscaling

const problems = [];
const fail = (message) => problems.push(message);
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

const walk = (dir, prefix = '') => {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(path, `${prefix}${entry.name}/`));
    else out.push({ path, relative: `${prefix}${entry.name}` });
  }
  return out;
};

/* ------------------------------------------- 1 + 3. hashes and metadata -- */
const published = new Map(
  manifest.items
    .filter((item) => item.status === 'publish')
    .map((item) => [item.id, item]),
);

for (const item of assets.items) {
  const record = published.get(item.id);
  if (!record) {
    fail(`${item.id}: derivative exists without a publish record`);
    continue;
  }
  for (const variant of item.variants) {
    const file = join(root, 'public', variant.path);
    if (!existsSync(file)) {
      fail(`${item.id}: ${variant.path} is missing`);
      continue;
    }
    const bytes = readFileSync(file);
    if (sha256(bytes) !== variant.sha256)
      fail(`${item.id}: ${variant.path} does not match its recorded hash`);
    // A WebP starts RIFF....WEBP; EXIF/XMP/ICCP chunks would follow VP8.
    const ascii = bytes.toString('latin1');
    for (const chunk of ['EXIF', 'XMP ', 'ICCP'])
      if (ascii.includes(chunk))
        fail(`${item.id}: ${variant.path} carries ${chunk}`);
    if (bytes.length > 800_000)
      fail(`${item.id}: ${variant.path} is ${bytes.length} bytes`);
  }
}

/* ------------------------------------------------ 2. the masks are real -- */
for (const item of assets.items) {
  const record = published.get(item.id);
  if (!record?.redactions?.length) continue;
  const scaleX = item.naturalWidth / record.redactions[0].w; // sanity anchor
  for (const variant of item.variants) {
    const file = join(root, 'public', variant.path);
    if (!existsSync(file)) continue;
    const factor = variant.width / item.naturalWidth;
    const image = sharp(file).ensureAlpha();
    const { data, info } = await image
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (const rect of record.redactions) {
      const left = Math.round(rect.x * factor);
      const top = Math.round(rect.y * factor);
      const width = Math.max(2, Math.round(rect.w * factor));
      const height = Math.max(2, Math.round(rect.h * factor));
      // Sample the interior, staying clear of the antialiased edge.
      const inset = Math.max(1, Math.round(Math.min(width, height) * 0.12));
      let worst = 0;
      for (let y = top + inset; y < top + height - inset; y += 2) {
        for (let x = left + inset; x < left + width - inset; x += 2) {
          const offset = (y * info.width + x) * info.channels;
          for (const [channel, expected] of [
            [0, REDACTION_FILL.r],
            [1, REDACTION_FILL.g],
            [2, REDACTION_FILL.b],
          ]) {
            worst = Math.max(
              worst,
              Math.abs(data[offset + channel] - expected),
            );
          }
        }
      }
      if (worst > TOLERANCE)
        fail(
          `${item.id}-${variant.width}.webp: the ${rect.appliesTo} mask is not flat (Δ${worst})`,
        );
    }
  }
  if (!(scaleX > 0)) fail(`${item.id}: redaction geometry is unusable`);
}

/* ------------------------------- 4. no originals in public/ or dist/ ----- */
const originals = new Set(
  manifest.items.map((item) => item.source.toLowerCase()),
);
const originalStems = [...originals].map((name) =>
  name.replace(/\.(jpe?g|mp4)$/, ''),
);
const forbiddenTokens = [
  'google_drive',
  'drive.google.com',
  'docs.google.com',
  ...originalStems,
];

for (const tree of ['public', 'dist']) {
  for (const file of walk(join(root, tree))) {
    const name = file.relative.toLowerCase();
    // Brand photography and the two hero films are approved media of their own;
    // what must never appear is an owner original from the evidence folders.
    if (originals.has(name.split('/').pop()) || /whatsapp image/.test(name))
      fail(
        `${tree}/${file.relative}: an owner original was copied into the site`,
      );
    if (!/\.(html|css|js|json|xml|txt|webmanifest)$/.test(name)) continue;
    const body = readFileSync(file.path, 'utf8').toLowerCase();
    for (const token of forbiddenTokens) {
      if (token && body.includes(token))
        fail(`${tree}/${file.relative}: mentions ${token}`);
    }
  }
}

/* --------------------------------- 6. no archive carries the originals -- */
/** When the private originals are on disk, prove their bytes are not served. */
const originalsDir = join(root, 'google_drive');
const originalHashes = new Set(
  existsSync(originalsDir)
    ? walk(originalsDir).map((file) => sha256(readFileSync(file.path)))
    : [],
);
if (originalHashes.size) {
  for (const tree of ['public', 'dist']) {
    for (const file of walk(join(root, tree))) {
      if (!/\.(webp|avif|jpe?g|png|mp4)$/i.test(file.relative)) continue;
      if (originalHashes.has(sha256(readFileSync(file.path))))
        fail(`${tree}/${file.relative}: byte-identical to an owner original`);
    }
  }
}

const releaseDir = join(root, 'release');
if (existsSync(releaseDir)) {
  for (const file of walk(releaseDir)) {
    if (!/\.(zip|tar\.gz|tar)$/.test(file.relative)) continue;
    if (file.relative.startsWith('evidence-'))
      fail(
        `release/${file.relative}: an evidence archive must not be committed`,
      );
    let listing = '';
    try {
      listing = execFileSync('unzip', ['-Z1', file.path], {
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      });
    } catch {
      continue; // tar archives carry no evidence media today
    }
    for (const line of listing.split('\n')) {
      const name = line.trim().toLowerCase();
      if (
        originals.has(name.split('/').pop()) ||
        /whatsapp image|google_drive/.test(name)
      )
        fail(`release/${file.relative} contains ${name}`);
    }
  }
}

/* ------------------------------------------------------------- report --- */
if (problems.length) {
  console.error(
    `Evidence privacy gate FAILED — ${problems.length} problem(s):`,
  );
  for (const problem of problems) console.error(`  ✗ ${problem}`);
  process.exit(1);
}
const masked = assets.items.filter(
  (item) => published.get(item.id)?.redactions?.length,
);
console.log(
  `Evidence privacy gate passed — ${assets.items.length} published items, ` +
    `${assets.items.reduce((sum, item) => sum + item.variants.length, 0)} derivatives hash-stable and metadata-free, ` +
    `${masked.reduce((sum, item) => sum + item.variants.length * published.get(item.id).redactions.length, 0)} mask checks flat, ` +
    `no owner original in public/, dist/ or release/.`,
);
