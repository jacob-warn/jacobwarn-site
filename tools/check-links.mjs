// Checks every internal link and asset in dist/ points at something that exists,
// including #fragments. External links are listed, not fetched.
// Usage: npm run build && npm run check:links
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, dirname, posix } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const walk = async dir => (await Promise.all((await readdir(dir, { withFileTypes: true })).map(d =>
  d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]))).flat();
const exists = async p => { try { return await stat(p); } catch { return null; } };

const files = (await walk(DIST)).filter(f => f.endsWith('.html'));
const ids = new Map();
const idsOf = async file => {
  if (!ids.has(file)) ids.set(file, new Set([...(await readFile(file, 'utf8')).matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
  return ids.get(file);
};
const resolve = async path => {
  const p = join(DIST, decodeURI(path));
  const s = await exists(p);
  if (s?.isFile()) return p;
  if (s?.isDirectory() && await exists(join(p, 'index.html'))) return join(p, 'index.html');
  return null;
};

let broken = 0, checked = 0;
const external = new Set();
for (const file of files) {
  const html = await readFile(file, 'utf8');
  const page = '/' + file.slice(DIST.length).replace(/index\.html$/, '');
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    if (/^(mailto:|tel:|data:|javascript:)/.test(url)) continue;
    if (/^https?:\/\//.test(url)) { external.add(url); continue; }
    checked++;
    const [withQuery, hash] = url.split('#');
    const pathPart = withQuery.split('?')[0];
    const abs = pathPart === '' ? page : pathPart.startsWith('/') ? pathPart : posix.join(dirname(page + 'x'), pathPart);
    const target = await resolve(abs);
    if (!target) { broken++; console.log(`✗ ${page} → ${url} (no such page or file)`); continue; }
    if (hash && target.endsWith('.html') && !(await idsOf(target)).has(hash)) { broken++; console.log(`✗ ${page} → ${url} (no #${hash} there)`); }
  }
}
console.log(`\n${files.length} pages, ${checked} internal links checked, ${broken} broken, ${external.size} external links not checked.`);
process.exit(broken ? 1 : 0);
