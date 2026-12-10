import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';

/* A plain-text guide to the site for AI tools (see llmstxt.org). Built from the same posts as every page.
   The facts in the summary come from CLAUDE.md - keep them in step with the About page. */
export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  const abs = (p: string) => new URL(p, site).href;
  const line = (p: (typeof posts)[number]) => {
    const title = p.type === 'newsletter' ? `5 Bullet Friday No. ${p.issue}: ${p.title}` : p.title;
    return `- [${title}](${abs(p.url)}) (${p.date.toISOString().slice(0, 10)}): ${p.excerpt.replace(/\s+/g, ' ').trim()}`;
  };
  const group = (type: string) => posts.filter(p => p.type === type).map(line).join('\n');

  const text = `# Jacob Warn

> Personal site of Jacob Warn, a social entrepreneur living in Barcelona. He runs Circular Design, a UK Community Interest Company that builds websites for charities; co-founded the Gaza Food Project, which funds community-led kitchens in Gaza; and is a trustee (formerly Chair) of The Vegan Society. He writes 5 Bullet Friday, a fortnightly newsletter of five ideas, and essays on animals, charities and borders.

Previously he was Executive Director of Action for Education (schools for asylum-seeking young people in Greece), Strategic Lead of Europe Must Act, learning coordinator on Comic Relief's Across Borders programme, and founder of the Global Solidarity Foundation. He studied English and Classics at Oxford. He is writing a book, working title 'How to stop hurting animals'.

## Main pages

- [About Jacob](${abs('/about/')}): his story, in five chapters
- [5 Bullet Friday](${abs('/fridays/')}): every edition of the newsletter
- [Writing](${abs('/writing/')}): essays, filterable by topic (animals, borders, charities, life)
- [Music](${abs('/music/')}): the Warn family Christmas songs and other music
- [Meet](${abs('/meet/')}): book a time to talk
- [Subscribe](${abs('/subscribe/')}): sign up to 5 Bullet Friday
- [A trillion ways to die](${abs('/a-trillion-ways-to-die/')}): an interactive story about the fish and other aquatic animals killed for food

## Essays

${group('essay')}

## 5 Bullet Friday editions

${group('newsletter')}

## Music

${group('music')}

## Optional

- [RSS feed](${abs('/feed/')})
- [Sitemap](${abs('/sitemap.xml')})
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
