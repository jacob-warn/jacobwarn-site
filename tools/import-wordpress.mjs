// One-off importer: WordPress (jacobwarn.com) -> Markdown files in src/content/posts/ and images in public/media/.
// Re-runnable: it overwrites the files it creates and skips posts listed in KEEP (hand-edited here).
//
// Usage: node tools/import-wordpress.mjs [path/to/posts.json]
// Without a path it fetches https://jacobwarn.com/wp-json/wp/v2/posts?per_page=100&_embed=wp:featuredmedia,wp:term
import { mkdir, writeFile, readFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const ROOT = new URL('..', import.meta.url).pathname;
const POSTS_DIR = join(ROOT, 'src/content/posts');
const MEDIA_DIR = join(ROOT, 'public/media');
const SITE = 'https://jacobwarn.com';

// Posts already hand-made in src/content/posts - their issue number is still kept in step
const KEEP = new Set(['5-bullet-friday-super-intelligence-signal-and-a-sea-of-plates']);
// Posts that become something else on the new site (handled in redirects)
const SKIP = new Set(['bio']);
const FEATURED = new Set(['a-trillion-ways-to-die-an-interactive-story-telling-experiment']);
// Music that isn't a Warn family Christmas song: who it's by (from the posts themselves)
const CREDITS = {
  'hopeless-a-new-song-by-taha-and-jacob': 'Jacob & Taha',
  'the-love-we-promise-a-christmas-1': 'Jacob & Edward Wren',
  're-releasing-windy-strings-on-spotify': 'Windy Strings',
};

const decode = s => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&hellip;/g, '...');
// WordPress 'smartens' punctuation on output. Put Jacob's plain typing back: straight quotes, short dashes.
const plain = s => s
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .replace(/\s*—\s*/g, ' - ').replace(/–/g, '-')
  .replace(/ /g, ' ').replace(/﻿/g, '').replace(/…/g, '...');
const text = h => plain(decode(h.replace(/<[^>]+>/g, ' '))).replace(/\s+/g, ' ').trim();

// ---------- links and media ----------
const media = new Map(); // remote url -> local /media/ path
const localMedia = url => {
  const m = url.match(/^(?:https?:)?\/\/(?:www\.)?jacobwarn\.com\/wp-content\/uploads\/(.+)$/);
  if (!m) return null;
  const rel = m[1].split('?')[0];
  const path = `/media/${rel}`;
  media.set(url.split('?')[0], path);
  return path;
};
const rewriteUrl = url => {
  if (!url) return url;
  url = url.replace(/^http:\/\//, 'https://');
  const local = localMedia(url);
  if (local) return local;
  const u = url.match(/^https:\/\/(?:www\.)?jacobwarn\.com(\/[^#?]*)?([#?].*)?$/);
  if (!u) return url;
  const path = u[1] || '/', rest = u[2] || '';
  let m;
  if ((m = path.match(/^\/\d{4}\/\d{2}\/\d{2}\/([^/]+)\/?$/))) return SKIP.has(m[1]) ? '/about/' : `/writing/${m[1]}/${rest}`;
  if ((m = path.match(/^\/category\/([^/]+)\/?/))) return { blog: '/writing/', music: '/music/', '5-bullet-friday': '/fridays/' }[m[1]] ?? '/writing/';
  if (/^\/(bio|about)\/?$/.test(path)) return '/about/' + rest;
  if (/^\/subscribe/.test(path)) return '/subscribe/';
  if (/^\/meet\/?$/.test(path)) return '/meet/';
  if (/^\/a-trillion-ways-to-die\/?$/.test(path)) return '/a-trillion-ways-to-die/';
  if (path === '/') return '/' + rest;
  return url; // anything else (e.g. /es/) stays pointing at the old site for now
};

// ---------- HTML -> Markdown ----------
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*', hr: '---' });
td.use(gfm);
td.keep(['audio', 'video']);
// Embeds become a bare URL on its own line; src/lib/rehype-embeds.mjs turns them into light facades.
td.addRule('embed', {
  filter: n => n.nodeName === 'FIGURE' && /wp-block-embed/.test(n.getAttribute('class') || ''),
  replacement: (_, n) => {
    const iframe = n.querySelector('iframe');
    let src = iframe?.getAttribute('src') || n.textContent.trim();
    const yt = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/) || src.match(/youtu(?:\.be\/|be\.com\/watch\?v=)([\w-]{11})/);
    if (yt) src = `https://www.youtube.com/watch?v=${yt[1]}`;
    const sp = src.match(/open\.spotify\.com\/embed\/(\w+\/\w+)/);
    if (sp) src = `https://open.spotify.com/${sp[1]}`;
    const cap = n.querySelector('figcaption');
    return `\n\n${src}\n\n${cap ? `*${cap.textContent.trim()}*\n\n` : ''}`;
  },
});
td.addRule('iframe', {
  filter: 'iframe',
  replacement: (_, n) => `\n\n${n.getAttribute('src')}\n\n`,
});
td.addRule('figure-image', {
  filter: n => n.nodeName === 'FIGURE' && n.querySelector('img') && !/wp-block-gallery|wp-block-embed/.test(n.getAttribute('class') || ''),
  replacement: (_, n) => {
    const img = n.querySelector('img'), cap = n.querySelector('figcaption');
    const alt = (img.getAttribute('alt') || '').replace(/[[\]]/g, '');
    return `\n\n![${alt}](${img.getAttribute('src')})${cap ? `\n*${td.turndown(cap.innerHTML).trim()}*` : ''}\n\n`;
  },
});
td.addRule('image', {
  filter: 'img',
  replacement: (_, n) => `![${(n.getAttribute('alt') || '').replace(/[[\]]/g, '')}](${n.getAttribute('src')})`,
});

const toMarkdown = html => {
  html = html
    .replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/\s(?:srcset|sizes)="[^"]*"/g, '')
    .replace(/(href|src)="([^"]+)"/g, (_, a, u) => `${a}="${rewriteUrl(decode(u))}"`);
  let md = td.turndown(html);
  md = plain(md)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^ +/gm, m => m.length >= 4 ? m : '') // stray indentation from Divi wrappers
    .trim();
  return md + '\n';
};

// ---------- the posts ----------
const yaml = v => JSON.stringify(v); // JSON strings are valid YAML
const excerptOf = (p, md) => {
  let e = text(p.excerpt?.rendered || '').replace(/\s*\[\.\.\.\]\s*$/, '').replace(/\s*(Read more|Continue reading).*$/i, '');
  if (!e) e = text(md.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/^#+ /gm, ''));
  if (e.length > 200) {
    const cut = e.slice(0, 200);
    const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
    e = end > 80 ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(' ')) + '...';
  }
  return e;
};
const slugTag = s => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

const source = process.argv[2];
const posts = source
  ? JSON.parse(await readFile(source, 'utf8'))
  : await (await fetch(`${SITE}/wp-json/wp/v2/posts?per_page=100&_embed=wp:featuredmedia,wp:term`)).json();

const termsOf = (p, tax) => (p._embedded?.['wp:term'] ?? []).flat().filter(t => t.taxonomy === tax).map(t => t.slug);
const typeOf = p => {
  const cats = termsOf(p, 'category');
  if (cats.includes('music')) return 'music';
  if (cats.includes('5-bullet-friday') || p.slug.startsWith('5-bullet-friday')) return 'newsletter';
  return 'essay';
};

// Edition numbers: every 5 Bullet Friday in date order, starting at 1
const editions = posts.filter(p => typeOf(p) === 'newsletter').sort((a, b) => a.date.localeCompare(b.date));
const issueOf = new Map(editions.map((p, i) => [p.slug, i + 1]));

await mkdir(POSTS_DIR, { recursive: true });
let written = 0;
for (const p of posts) {
  if (SKIP.has(p.slug)) continue;
  const type = typeOf(p);
  if (KEEP.has(p.slug)) {
    // Keep the hand-made file, but make sure its edition number matches the count
    const file = join(POSTS_DIR, `${p.slug}.md`);
    const src = await readFile(file, 'utf8');
    await writeFile(file, src.replace(/^issue: \d+$/m, `issue: ${issueOf.get(p.slug)}`));
    continue;
  }
  const md = toMarkdown(p.content.rendered);
  let title = text(p.title.rendered);
  const fm = { title: '', slug: p.slug, date: p.date.slice(0, 10), type };
  if (type === 'newsletter') {
    title = title.replace(/^5 Bullet Friday:?\s*/i, '') || '5 Bullet Friday';
    fm.issue = issueOf.get(p.slug);
  }
  if (type === 'music') {
    const family = /Warn Family/i.test(title);
    title = title.replace(/\s+-\s+(?:ABBA\s+-\s+)?A Warn Family (?:Christmas|New Year) Song$/i, '').replace(/\s+-\s+a new song by.*$/i, '').replace(/\s+-\s+a Christmas #1!?$/i, '');
    // A December release is that year's song; one that came out on New Year's Day belongs to the Christmas before
    const d = new Date(p.date);
    fm.year = String(d.getUTCMonth() === 0 ? d.getUTCFullYear() - 1 : d.getUTCFullYear());
    if (family) fm.tags = ['warn-family'];
    if (CREDITS[p.slug]) fm.credit = CREDITS[p.slug];
  }
  fm.title = title.charAt(0).toUpperCase() + title.slice(1);
  fm.excerpt = excerptOf(p, md);
  fm.lang = 'en';
  const tags = termsOf(p, 'post_tag').map(slugTag);
  if (tags.length) fm.tags = [...(fm.tags ?? []), ...tags];
  const cover = p._embedded?.['wp:featuredmedia']?.[0]?.source_url;
  if (cover) fm.cover = rewriteUrl(cover);
  if (FEATURED.has(p.slug)) fm.featured = true;

  const front = Object.entries(fm).map(([k, v]) =>
    Array.isArray(v) ? `${k}: [${v.map(yaml).join(', ')}]` : typeof v === 'string' && k !== 'date' && k !== 'type' && k !== 'slug' ? `${k}: ${yaml(v)}` : `${k}: ${v}`).join('\n');
  await writeFile(join(POSTS_DIR, `${p.slug}.md`), `---\n${front}\n---\n\n${md}`);
  written++;
}

// ---------- download media: the size WordPress used on the page (falls back to the original upload) ----------
const exists = async f => !!(await stat(f).catch(() => null));
let got = 0, failed = [];
for (const [url, path] of media) {
  const file = join(ROOT, 'public', path);
  if (await exists(file)) continue;
  const original = url.replace(/-\d+x\d+(\.\w+)$/, '$1');
  let res = null;
  for (const u of [...new Set([url, original])]) {
    const r = await fetch(u).catch(() => null);
    if (r?.ok) { res = r; break; }
  }
  if (!res) { failed.push(url); continue; }
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
  got++;
}
console.log(`${written} posts written, ${got} media files downloaded, ${media.size} referenced.`);
if (failed.length) console.log('Could not download:\n' + failed.join('\n'));
