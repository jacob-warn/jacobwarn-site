import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';

/* RSS for everything, newest first. Served at /feed/ too (see public/_redirects), where WordPress had it. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const posts = (await getPosts()).slice(0, 50);
  const abs = (p: string) => new URL(p, site).href;
  const items = posts.map(p => {
    const title = p.type === 'newsletter' ? `5 Bullet Friday No. ${p.issue}: ${p.title}` : p.title;
    return `<item><title>${esc(title)}</title><link>${abs(p.url)}</link><guid isPermaLink="true">${abs(p.url)}</guid><pubDate>${p.date.toUTCString()}</pubDate><category>${p.type}</category><description>${esc(p.excerpt)}</description></item>`;
  }).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Jacob Warn</title>
<link>${abs('/')}</link>
<atom:link href="${abs('/feed/')}" rel="self" type="application/rss+xml"/>
<description>5 Bullet Friday, essays and the occasional Christmas song.</description>
<language>en-GB</language>
<lastBuildDate>${posts[0].date.toUTCString()}</lastBuildDate>
${items}
</channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
