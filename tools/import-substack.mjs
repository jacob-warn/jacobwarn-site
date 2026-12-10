// Brings posts from Jacob's Substack ('You've Been Warned') into src/content/posts/.
// Safe to run any time: it only adds posts the site doesn't have yet (matched on the Substack link,
// the slug or the title) and never touches existing files, so edits made here are never overwritten.
//
// '5 Bullet Friday: ...' posts become editions with the next issue number; everything else is an essay.
// Images are downloaded into public/media/substack/<slug>/ and resized.
//
// Usage: NODE_USE_ENV_PROXY=1 node tools/import-substack.mjs [--dry-run]
// (NODE_USE_ENV_PROXY is only needed behind a proxy, as in Claude's sandbox.)
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import sharp from 'sharp';

const FEED = 'https://jacobwarn.substack.com/feed';
const ROOT = new URL('..', import.meta.url).pathname;
const POSTS_DIR = join(ROOT, 'src/content/posts');
const dryRun = process.argv.includes('--dry-run');

const decode = s => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
// Substack 'smartens' punctuation. Put Jacob's plain typing back: straight quotes, short dashes.
const plain = s => s
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .replace(/\s*—\s*/g, ' - ').replace(/–/g, '-')
  .replace(/ /g, ' ').replace(/﻿/g, '').replace(/…/g, '...');
const text = h => plain(decode(h.replace(/<[^>]+>/g, ' '))).replace(/\s+/g, ' ').trim();
const norm = t => t.toLowerCase().replace(/^5 bullet friday:?\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();
const yaml = v => JSON.stringify(v);

// ---------- what the site already has ----------
const existing = [];
for (const f of await readdir(POSTS_DIR)) {
  if (!f.endsWith('.md')) continue;
  const fm = (await readFile(join(POSTS_DIR, f), 'utf8')).split('---')[1] ?? '';
  const get = k => fm.match(new RegExp(`^${k}: (.*)$`, 'm'))?.[1]?.replace(/^"|"$/g, '');
  existing.push({ slug: get('slug'), title: get('title') ?? '', substack: get('substack'), issue: +(get('issue') ?? 0) });
}
const known = p => existing.some(e => e.substack === p.link || e.slug === p.slug || norm(e.title) === norm(p.title));
let nextIssue = Math.max(0, ...existing.map(e => e.issue)) + 1;

// ---------- the feed ----------
const xml = await (await fetch(FEED)).text();
const tag = (it, name) => {
  const m = it.match(new RegExp(`<${name}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${name}>`));
  return m ? m[1] : '';
};
const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => ({
  title: plain(decode(tag(it, 'title'))),
  link: tag(it, 'link').trim(),
  excerpt: text(tag(it, 'description')),
  date: new Date(tag(it, 'pubDate')).toISOString().slice(0, 10),
  html: tag(it, 'content:encoded'),
  cover: it.match(/<enclosure url="([^"]+)"/)?.[1],
})).map(p => ({ ...p, slug: p.link.match(/\/p\/([^/?#]+)/)?.[1] }))
  .sort((a, b) => a.date.localeCompare(b.date)); // oldest first, so issue numbers go up in order

// ---------- images: the original from Substack's storage, resized here ----------
const original = url => {
  const inner = url.match(/https?%3A%2F%2Fsubstack-post-media[^"'\s]+/);
  return inner ? decodeURIComponent(inner[0]) : url;
};
async function saveImage(url, slug) {
  const src = original(decode(url));
  const name = src.split('/').pop().split('?')[0].replace(/\.(png|jpe?g|gif|webp)$/i, '');
  const rel = `/media/substack/${slug}/${name}.jpg`;
  if (dryRun) return rel;
  const res = await fetch(src);
  if (!res.ok) throw new Error(`Couldn't download ${src} (${res.status})`);
  const buf = await sharp(Buffer.from(await res.arrayBuffer())).rotate()
    .resize({ width: 1600, withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  await mkdir(join(ROOT, 'public/media/substack', slug), { recursive: true });
  await writeFile(join(ROOT, 'public', rel), buf);
  return rel;
}

// ---------- HTML -> Markdown ----------
function converter(images) {
  const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', emDelimiter: '*', hr: '---' });
  td.use(gfm);
  // Substack's own furniture (subscribe and share buttons, forms). A rule, not td.remove(),
  // because Turndown's paragraph rule would otherwise win.
  td.addRule('substack-furniture', {
    filter: n => /subscription-widget|button-wrapper|captioned-button-wrap|share-dialog/.test(n.getAttribute?.('class') || '') || ['FORM', 'BUTTON', 'svg'].includes(n.nodeName),
    replacement: () => '',
  });
  td.addRule('image', {
    filter: n => n.nodeName === 'FIGURE' || (n.nodeName === 'IMG' && !n.closest?.('figure')),
    replacement: (_, n) => {
      const img = n.nodeName === 'IMG' ? n : n.querySelector('img');
      if (!img) return '';
      const cap = n.nodeName === 'FIGURE' ? n.querySelector('figcaption') : null;
      const key = `IMG${images.length}`;
      images.push(img.getAttribute('src'));
      const alt = plain(img.getAttribute('alt') || '').replace(/[[\]]/g, '');
      return `\n\n![${alt}](${key})${cap ? `\n*${plain(cap.textContent.trim())}*` : ''}\n\n`;
    },
  });
  td.addRule('embed', {
    filter: n => n.nodeName === 'IFRAME' || /youtube-wrap|spotify-wrap/.test(n.getAttribute?.('class') || ''),
    replacement: (_, n) => {
      const src = n.getAttribute('src') || n.querySelector?.('iframe')?.getAttribute('src') || '';
      const yt = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/);
      if (yt) return `\n\nhttps://www.youtube.com/watch?v=${yt[1]}\n\n`;
      const sp = src.match(/open\.spotify\.com\/embed\/(\w+\/\w+)/);
      return sp ? `\n\nhttps://open.spotify.com/${sp[1]}\n\n` : src ? `\n\n${src}\n\n` : '';
    },
  });
  return td;
}

// The homepage's 'This Friday's five': the edition's headings, minus the 'What I'm reading:' part
const leadsOf = md => [...md.matchAll(/^## (.+)$/gm)].slice(0, 5)
  .map(([, h]) => h.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^[^:]{3,40}:\s*/, '').trim());

let added = 0;
for (const p of items) {
  if (!p.slug || known(p)) continue;
  const newsletter = /^5 Bullet Friday/i.test(p.title);
  const images = [];
  let md = plain(converter(images).turndown(p.html)).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  for (const [i, url] of images.entries()) md = md.replace(`(IMG${i})`, `(${await saveImage(url, p.slug)})`);

  let title = p.title;
  const fm = { title: '', slug: p.slug, date: p.date, type: newsletter ? 'newsletter' : 'essay' };
  if (newsletter) {
    title = title.replace(/^5 Bullet Friday:?\s*/i, '') || '5 Bullet Friday';
    fm.issue = nextIssue++;
    const leads = leadsOf(md);
    if (leads.length === 5) fm.leads = leads;
  }
  fm.title = title.charAt(0).toUpperCase() + title.slice(1);
  fm.excerpt = p.excerpt;
  fm.lang = 'en';
  if (p.cover) fm.cover = await saveImage(p.cover, p.slug);
  fm.substack = p.link;

  const front = Object.entries(fm).map(([k, v]) => Array.isArray(v)
    ? `${k}:\n${v.map(x => `  - ${yaml(x)}`).join('\n')}`
    : ['title', 'excerpt', 'cover', 'substack'].includes(k) ? `${k}: ${yaml(v)}` : `${k}: ${v}`).join('\n');
  const file = join(POSTS_DIR, `${p.slug}.md`);
  console.log(`${dryRun ? 'Would add' : 'Added'} ${fm.type}${fm.issue ? ` No. ${fm.issue}` : ''}: ${fm.title}`);
  if (!dryRun) await writeFile(file, `---\n${front}\n---\n\n${md}`);
  added++;
}
console.log(added ? `${added} new post(s).` : 'Nothing new on Substack.');
