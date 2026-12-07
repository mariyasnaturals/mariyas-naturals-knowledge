#!/usr/bin/env node
/**
 * Build the public derivatives for the awards and certification pages.
 *
 * The owner-supplied originals live in `google_drive/`, which is gitignored and
 * never published. This script is the only path from those originals to
 * `public/images/evidence/`:
 *
 *   - orientation is corrected (`rotate`), nothing is re-composed;
 *   - approved redactions are burned into the pixels (no CSS overlay, no
 *     generative retouching, no cropping of the document);
 *   - every derivative is WebP, metadata-free, and never upscaled;
 *   - `src/data/evidence-assets.json` records the exact geometry and hash of
 *     every published byte, which the media-policy validator then enforces.
 *
 * Usage:
 *   node scripts/build-evidence-media.mjs          # build (needs google_drive/)
 *   node scripts/build-evidence-media.mjs --check  # verify committed output
 */
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  statSync,
} from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const manifest = JSON.parse(
  readFileSync(join(root, 'src/data/evidence-media.json'), 'utf8'),
);
const assetsPath = join(root, 'src/data/evidence-assets.json');
const checkOnly = process.argv.includes('--check');

/** Neutral paper tone used for redaction blocks; matches the surrounding scans. */
const REDACTION_FILL = '#f1ece1';
const QUALITY = { photograph: 82, document: 82 };

const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

function redactionSvg(width, height, rects) {
  const boxes = rects
    .map(
      (rect) =>
        `<rect x="${rect.x}" y="${rect.y}" width="${rect.w}" height="${rect.h}" fill="${REDACTION_FILL}"/>`,
    )
    .join('');
  return Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${boxes}</svg>`,
  );
}

async function buildItem(item) {
  const sourcePath = join(root, manifest.sourceFolder, item.source);
  if (!existsSync(sourcePath))
    throw new Error(`Missing owner original for ${item.id}: ${item.source}`);

  const pipeline = sharp(sourcePath).rotate(item.rotate ?? 0);
  const meta = await pipeline.metadata();
  // sharp's rotate() swaps dimensions for 90/270.
  const swapped = Math.abs(item.rotate ?? 0) % 180 === 90;
  const naturalWidth = swapped ? meta.height : meta.width;
  const naturalHeight = swapped ? meta.width : meta.height;

  let base = pipeline;
  if (item.redactions?.length) {
    base = sharp(
      await pipeline
        .toColourspace('srgb')
        .composite([
          { input: redactionSvg(naturalWidth, naturalHeight, item.redactions) },
        ])
        .toBuffer(),
    );
  }

  const widths = [...new Set(item.widths)]
    .filter((width) => width <= naturalWidth)
    .sort((a, b) => a - b);
  if (!widths.length)
    throw new Error(`${item.id}: no derivative width fits ${naturalWidth}px`);

  const variants = [];
  for (const width of widths) {
    const output = await base
      .clone()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY[item.kind] ?? 82, effort: 6 })
      .toBuffer();
    const height = Math.round((naturalHeight / naturalWidth) * width);
    const relative = `${manifest.outputRoot}/${item.group}/${item.id}-${width}.webp`;
    const absolute = join(root, 'public', relative);
    mkdirSync(dirname(absolute), { recursive: true });
    writeFileSync(absolute, output);
    variants.push({
      width,
      height,
      path: relative,
      bytes: output.length,
      sha256: sha256(output),
    });
  }

  return {
    id: item.id,
    group: item.group,
    kind: item.kind,
    event: item.event,
    country: item.country,
    source: item.source,
    naturalWidth,
    naturalHeight,
    redactions: (item.redactions ?? []).map((rect) => rect.appliesTo),
    variants,
    full: variants[variants.length - 1].path,
    thumb: variants[0].path,
  };
}

const published = manifest.items.filter((item) => item.status === 'publish');
const held = manifest.items.filter((item) => item.status !== 'publish');

if (checkOnly) {
  const record = JSON.parse(readFileSync(assetsPath, 'utf8'));
  let failures = 0;
  for (const item of record.items) {
    for (const variant of item.variants) {
      const absolute = join(root, 'public', variant.path);
      if (!existsSync(absolute)) {
        console.error(`missing derivative: ${variant.path}`);
        failures += 1;
        continue;
      }
      const bytes = readFileSync(absolute);
      if (sha256(bytes) !== variant.sha256) {
        console.error(`derivative hash drift: ${variant.path}`);
        failures += 1;
      }
      if (statSync(absolute).size !== variant.bytes) {
        console.error(`derivative size drift: ${variant.path}`);
        failures += 1;
      }
    }
  }
  if (failures) process.exit(1);
  console.log(
    `evidence media ok: ${record.items.length} published items, ${record.items.reduce((sum, item) => sum + item.variants.length, 0)} derivatives`,
  );
  process.exit(0);
}

const items = [];
for (const item of published) items.push(await buildItem(item));

const existing = existsSync(assetsPath)
  ? JSON.parse(readFileSync(assetsPath, 'utf8'))
  : { held: [] };

const record = {
  $comment:
    'Generated by scripts/build-evidence-media.mjs from src/data/evidence-media.json. Do not hand-edit: rebuild instead. Hashes are enforced by scripts/validate-media-policy.mjs.',
  generatedOn: manifest.authoredOn,
  reviewedOn: manifest.reviewedOn,
  outputRoot: manifest.outputRoot,
  items,
  held: held.map((item) => ({
    id: item.id,
    source: item.source,
    kind: item.kind,
    reason: item.reason,
  })),
};
writeFileSync(assetsPath, `${JSON.stringify(record, null, 2)}\n`);

const totalBytes = items.reduce(
  (sum, item) => sum + item.variants.reduce((s, v) => s + v.bytes, 0),
  0,
);
console.log(
  `built ${items.length} items / ${items.reduce((sum, item) => sum + item.variants.length, 0)} derivatives / ${(totalBytes / 1024 / 1024).toFixed(2)} MB`,
);
for (const item of items)
  console.log(
    `  ${item.id.padEnd(38)} ${item.naturalWidth}x${item.naturalHeight} → ${item.variants.map((v) => v.width).join(',')}${item.redactions.length ? ` (redacted: ${item.redactions.join('; ')})` : ''}`,
  );
if (existing.held.length && existing.held.length !== held.length)
  console.log(`held items changed: ${existing.held.length} → ${held.length}`);
