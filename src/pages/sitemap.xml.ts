import type { APIRoute } from 'astro';
import { getPosts, isoDate } from '../lib/posts';

const PAGES = ['/', '/about/', '/fridays/', '/writing/', '/music/', '/meet/', '/subscribe/', '/a-trillion-ways-to-die/'];

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  const urls = [
    ...PAGES.map(p => `<url><loc>${new URL(p, site).href}</loc></url>`),
    ...posts.filter(p => !PAGES.includes(p.url)).map(p => `<url><loc>${new URL(p.url, site).href}</loc><lastmod>${isoDate(p.date)}</lastmod></url>`),
  ].join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
