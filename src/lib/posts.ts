import { getCollection } from 'astro:content';
import legacy from '../data/legacy-posts.json';

/* One list of posts for every page, newest first.
   Posts in src/content/posts link to their own page here. Until the WordPress migration lands,
   src/data/legacy-posts.json fills the gaps and links to the old site. Delete it once everything has moved. */

export type Post = {
  slug: string;
  type: 'essay' | 'newsletter' | 'music';
  title: string;
  shortTitle?: string;
  date: Date;
  issue?: number;
  excerpt: string;
  tags: string[];
  featured: boolean;
  year?: string;
  credit?: string;
  leads?: string[];
  url: string;
  local: boolean; // true when the post has a page on this site
};

export const postUrl = (slug: string) => `/writing/${slug}/`;

let cache: Post[] | undefined;
export async function getPosts(): Promise<Post[]> {
  if (cache) return cache;
  const entries = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  const local: Post[] = entries.map(({ id, data }) => ({
    ...data,
    slug: id,
    url: postUrl(id),
    local: true,
  }));
  const have = new Set(local.map(p => p.slug));
  const old: Post[] = (legacy as any[])
    .filter(p => !have.has(p.slug))
    .map(p => ({ tags: [], featured: false, ...p, date: new Date(p.date), url: p.legacyUrl, local: false }));
  cache = [...local, ...old].sort((a, b) => b.date.getTime() - a.date.getTime());
  return cache;
}

export async function getLatestEdition() {
  const latest = (await getPosts()).find(p => p.type === 'newsletter');
  if (!latest) throw new Error('No 5 Bullet Friday editions found');
  return latest;
}

/* Dates, written the way Jacob writes them: 'Friday 4 December 2026' */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const longDate = (d: Date, { weekday = false, year = true } = {}) =>
  `${weekday ? DAYS[d.getUTCDay()] + ' ' : ''}${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${year ? ' ' + d.getUTCFullYear() : ''}`;
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/* The next edition is due a fortnight after the latest one. Returns null once that date has passed,
   so a stale build never promises a Friday that's already been and gone. */
export function nextEditionDate(latest: Post, now = new Date()) {
  const next = new Date(latest.date.getTime() + 14 * 864e5);
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  return next >= today ? next : null;
}

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
export const numberWord = (n: number) => WORDS[n] ?? String(n);

export const readingMinutes = (text = '') => Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 200));
