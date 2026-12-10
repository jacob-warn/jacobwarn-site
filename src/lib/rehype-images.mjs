/* Images in posts: add width and height (read from the file in public/) so the page doesn't
   jump as pictures load, and load them lazily so they don't slow the first screen. */
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const publicDir = fileURLToPath(new URL('../../public', import.meta.url));
const sizes = new Map();

async function size(src) {
  if (!sizes.has(src)) {
    const file = publicDir + decodeURI(src.split('?')[0]);
    sizes.set(src, existsSync(file) ? sharp(file).metadata().catch(() => null) : null);
  }
  return sizes.get(src);
}

export default function rehypeImages() {
  return async tree => {
    const imgs = [];
    const walk = node => {
      if (node.type === 'element' && node.tagName === 'img') imgs.push(node);
      node.children?.forEach(walk);
    };
    walk(tree);
    await Promise.all(imgs.map(async (img, i) => {
      const p = img.properties;
      p.loading ??= i === 0 ? 'eager' : 'lazy';
      p.decoding ??= 'async';
      const src = String(p.src || '');
      if (p.width || p.height || !src.startsWith('/')) return;
      const meta = await size(src);
      if (meta?.width && meta?.height) {
        const portrait = meta.orientation >= 5; // EXIF says the camera was turned
        p.width = portrait ? meta.height : meta.width;
        p.height = portrait ? meta.width : meta.height;
      }
    }));
  };
}
