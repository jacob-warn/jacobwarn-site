# A trillion ways to die

The interactive fish story, lifted word for word from the old WordPress page (where it lived as an inline React script).

- `story.jsx` - the story itself. Edit this.
- `story.css` / `tailwind.config.cjs` - the Tailwind styles it uses, scoped to `#fish-story-container`.
- `build.sh` - compiles both into `public/a-trillion-ways-to-die/` (story.js and story.css). Run it after any edit and commit the output; the site build doesn't run it.

React 18 is served from the same folder, so the page has no third-party scripts. The page around it is `src/pages/a-trillion-ways-to-die.astro`; images are in `public/media/2025/12/`.
