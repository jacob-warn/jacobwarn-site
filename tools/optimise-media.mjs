// Shrinks oversized images in public/media in place (same path and format), so old links keep working.
// Anything wider than 1600px is resized; JPEGs are re-encoded at quality 82, PNGs palette-compressed.
// Usage: node tools/optimise-media.mjs
import { readdir, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const DIR = new URL('../public/media/', import.meta.url).pathname;
const walk = async d => (await Promise.all((await readdir(d, { withFileTypes: true })).map(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))).flat();
let before = 0, after = 0;
for (const file of await walk(DIR)) {
  const ext = file.split('.').pop().toLowerCase();
  if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext)) continue;
  const size = (await stat(file)).size;
  if (size < 250_000) continue;
  let img = sharp(file).rotate().resize({ width: 1600, withoutEnlargement: true });
  img = ext === 'png' ? img.png({ palette: true, quality: 85, compressionLevel: 9 }) : ext === 'webp' ? img.webp({ quality: 82 }) : img.jpeg({ quality: 82, mozjpeg: true });
  const out = await img.toBuffer();
  if (out.length < size) { await writeFile(file, out); before += size; after += out.length; }
}
console.log(`Shrunk ${(before / 1e6).toFixed(1)} MB of images to ${(after / 1e6).toFixed(1)} MB.`);
