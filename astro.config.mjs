// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import rehypeBullets from './src/lib/rehype-bullets.mjs';
import rehypeEmbeds from './src/lib/rehype-embeds.mjs';

export default defineConfig({
  site: 'https://jacobwarn.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    // The remark/rehype pipeline, so the edition layout can be a plain rehype plugin
    processor: unified({
      rehypePlugins: [rehypeBullets, rehypeEmbeds],
      smartypants: false, // keep Jacob's straight quotes and short dashes exactly as written
    }),
  },
});
