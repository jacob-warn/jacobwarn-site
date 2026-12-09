# jacobwarn.com

The new home of jacobwarn.com - a hand-built site to replace the old WordPress one. Built with [Astro](https://astro.build) and served by Cloudflare.

- `src/` - the site. Posts are Markdown files in `src/content/posts/`.
- `prototype/` - the approved design prototype, kept as the reference for look and behaviour.

## Running it

```bash
npm install
```

```bash
npm run dev
```

`npm test` builds the site and checks every internal link. `npm run preview` serves the build the way Cloudflare will.

## How changes get made

Every change goes on its own branch and pull request, Cloudflare builds a preview link, and nothing reaches the live site until it's approved and merged into `main`.
