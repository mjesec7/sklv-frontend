/*
 * One-off asset conversion: PNG/JPEG product shots -> WebP.
 *
 * The product images were photographic content saved as PNG, which is the
 * worst-case pairing: 20 opaque photos at ~1.4 MB each, 28 MB in total, on a
 * site whose buyers are on Tashkent mobile connections. None of them carry an
 * alpha channel, so lossy WebP is safe.
 *
 * Run with:  node scripts/convert-assets.mjs [--force]
 * Idempotent: skips files whose .webp is already newer than the source.
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'public/assets';
const QUALITY = 82;
const force = process.argv.includes('--force');

/* Social scrapers are the one place WebP is still a gamble, and og:image wants
   a 1200x630 landscape crop rather than a square product shot. */
const OG_SOURCE = ['cafe-togo.png', 'cafe-togo.webp'];
const OG_OUTPUT = 'og-default.jpg';

const kb = bytes => `${(bytes / 1024).toFixed(0)} KB`;

const sources = fs.readdirSync(DIR).filter(f => /\.(png|jpe?g)$/i.test(f) && f !== OG_OUTPUT);

let before = 0;
let after = 0;
const converted = [];

for (const file of sources.sort()) {
  const src = path.join(DIR, file);
  const out = path.join(DIR, `${path.parse(file).name}.webp`);

  const srcSize = fs.statSync(src).size;
  before += srcSize;

  if (!force && fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) {
    after += fs.statSync(out).size;
    console.log(`skip  ${file} (up to date)`);
    continue;
  }

  const meta = await sharp(src).metadata();
  if (meta.hasAlpha) {
    /* Nothing here has alpha today, but if a transparent asset is added later
       it must keep its channel rather than being flattened onto black. */
    await sharp(src).webp({ quality: QUALITY, effort: 6, alphaQuality: 100 }).toFile(out);
  } else {
    await sharp(src).webp({ quality: QUALITY, effort: 6 }).toFile(out);
  }

  const outSize = fs.statSync(out).size;
  after += outSize;
  converted.push(file);
  console.log(
    `ok    ${file.padEnd(28)} ${kb(srcSize).padStart(9)} -> ${kb(outSize).padStart(8)}` +
    `  (-${(100 - (outSize / srcSize) * 100).toFixed(1)}%)`
  );
}

/* Landscape social card. 1200x630 is what Telegram, WhatsApp and Facebook crop to. */
const ogSrc = OG_SOURCE.map(f => path.join(DIR, f)).find(p => fs.existsSync(p));
if (ogSrc) {
  const ogOut = path.join(DIR, OG_OUTPUT);
  await sharp(ogSrc)
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(ogOut);
  console.log(`ok    ${OG_OUTPUT.padEnd(28)} ${'—'.padStart(9)} -> ${kb(fs.statSync(ogOut).size).padStart(8)}  (social card)`);
}

console.log('\n' + '-'.repeat(64));
console.log(`converted ${converted.length} file(s)`);
console.log(`originals: ${kb(before)}   webp: ${kb(after)}   saved: ${kb(before - after)} (-${(100 - (after / before) * 100).toFixed(1)}%)`);
