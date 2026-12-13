import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/* Every post on the site: 5 Bullet Friday editions, essays and music.
   One Markdown file per post in src/content/posts/. The file's `slug` becomes its URL: /writing/<slug>/ */
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z
    .object({
      title: z.string(),
      slug: z.string(),
      date: z.coerce.date(),
      type: z.enum(['essay', 'newsletter', 'music']),
      issue: z.number().int().positive().optional(), // 5 Bullet Friday edition number
      excerpt: z.string(),
      lang: z.enum(['en', 'es']).default('en'),
      tags: z.array(z.string()).default([]),
      topic: z.enum(['animals', 'borders', 'charities', 'life']).optional(), // essays only: drives the filters on /writing/
      cover: z.string().optional(),
      draft: z.boolean().default(false),

      // Optional extras the design uses
      shortTitle: z.string().optional(), // a shorter title for tight spots on the homepage
      highlight: z.string().optional(), // a phrase in the title to swipe with the highlighter
      leads: z.array(z.string()).max(5).optional(), // newsletters: the five one-liners on the homepage
      featured: z.boolean().default(false), // essays: the deep-sea feature on the homepage
      year: z.string().optional(), // music: which Christmas it was for
      credit: z.string().optional(), // music: who's singing, if not the Warn family
      substack: z.string().url().optional(), // where it was first published, if on Substack
      link: z.string().startsWith('/').optional(), // send readers straight to this page on the site instead of a /writing/ page
    })
    .refine(p => p.type !== 'newsletter' || p.issue, { message: 'Newsletters need an issue number', path: ['issue'] })
    .refine(p => !p.highlight || p.title.includes(p.highlight), { message: 'highlight must appear in the title', path: ['highlight'] }),
});

export const collections = { posts };
