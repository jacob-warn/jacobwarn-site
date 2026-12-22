# jacobwarn.com - instructions for Claude

This is Jacob Warn's personal site, jacobwarn.com: a hand-built Astro site on Cloudflare Workers, which replaced the old WordPress/Divi site (hosted on 20i) on 10 December 2026. It is also a test run: if it works well, Circular Design (Jacob's non-profit web agency) may offer the same set-up to charity clients.

Read this whole file before starting work. Ask Jacob before anything you can't undo.

## Who Jacob is (for copy on the site)

- Social entrepreneur living in Barcelona (Can Collet, a co-living house he shares with 13 other people).
- Runs Circular Design, a UK Community Interest Company building websites for charities.
- Co-founder of the Gaza Food Project (funds community-led kitchens in Gaza).
- Trustee, formerly Chair, of The Vegan Society.
- Previously: Executive Director of Action for Education (schools for asylum-seeking young people in Greece), Strategic Lead of Europe Must Act, learning coordinator on Comic Relief's Across Borders programme, founder of the Global Solidarity Foundation. Co-founded The Poor Print at Oriel College, Oxford (2014). Studied English and Classics at Oxford.
- Writing a book, working title 'How to stop hurting animals' (first draft done).
- Writes 5 Bullet Friday, a fortnightly newsletter (via MailerLite). The Warn family records a Christmas song every year.
- Never invent facts, quotes, dates, roles or testimonials. If something isn't confirmed here or on the old site, ask.

## Writing style (all copy on the site is in Jacob's voice)

- British English. Short spaced hyphens ( - ), never em or en dashes. Single quotation marks.
- Warm, plain-spoken, wry and self-deprecating. Short paragraphs, concrete detail, soft hedging ('I think', 'perhaps').
- Alliteration and wordplay welcome in headings and the newsletter, not forced.
- Avoid corporate or AI-sounding phrasing ('delve', 'leverage', 'the long one lives on the About page' type lines). Jacob specifically flagged techy-sounding microcopy as not him.
- Good examples from the prototype: 'I start good things. Some of them even work.' / 'For the long one, put the kettle on and head to my About page.' / 'Five ideas, every other Friday. Free, friendly and finished before your coffee goes cold.'

## Design (approved - keep it)

The approved design is in `prototype/` (v2). Open `prototype/index.html`. Treat it as the source of truth for look and behaviour.

- Concept: 'Everything comes in fives' - the site behaves like a numbered edition. The homepage hero is the live issue number of the latest 5 Bullet Friday (58 in December 2026), rolling up like a counter with a green highlighter stroke swiped through it, framed by the edition's masthead and title. It must update automatically from the newest newsletter post.
- Only two things are numbered: 'Me, in five' and 'This Friday's five'. Everything else gets its own marker (years, issue numbers).
- Colours: paper #f5f3ec, ink #131513, green #75c577 (highlighter, never body text), deep green #1e5a37 (links), vermilion #ff4f2e (new-edition dot only). Panel fields: green, sky #dcebf2, deep sea #0b2230, velvet red #6e1f2b, ink. Dark mode via `light-dark()`.
- Type: Schibsted Grotesk (headings, UI) + Newsreader (reading). No monospace.
- Homepage: six full-colour panels (cover, Me in five, This Friday's five, deep sea feature 'A trillion ways to die', songs, Write to me). On wide screens vertical scroll drives a pinned horizontal track (`scripts/journey.js`), with page numbers bottom-right, arrow-key navigation and colour crossfade. Phones and reduced-motion users get a normal vertical stack. No scroll hijacking.
- Signature motion: highlighter swipe on key phrases; odometer on the issue number; fish that scatter from the cursor; record sleeves that lift.
- Easter eggs (keep): click the green fish to save it ('One fish saved. 999,999,999,999 to go.', remembered in localStorage, it reappears by the porch light); type 'warn' for Christmas mode (star-shaped snow, red stroke); console greeting pointing to Circular Design; tab title 'Come back - the fish miss you'.
- Minimal lines and rules - colour changes do the dividing.
- Photos: none in the prototype yet. Jacob will choose 3-4. The issue number is designed to show a photo through the letterforms later.

## Tech decisions

- Astro, static output only. Posts as Markdown in content collections with Zod schemas (title, slug, date, type: essay | newsletter | music, issue for newsletters, excerpt, lang, tags, cover, draft). Fields already match `prototype/data/posts.json`.
- Plain CSS with tokens as custom properties and `@layer` (see `prototype/styles/`). No Tailwind, no UI framework, no heavy animation libraries. Ship little or no client JS beyond the prototype's scripts.
- Hosting: Cloudflare Workers with static assets, connected to this repo with Workers Builds. `wrangler.jsonc` serves `./dist` and runs `npm run build` itself before each deploy.
- Fonts are self-hosted in `public/fonts/` (woff2, latin and latin-ext), declared in `src/styles/fonts.css`.
- Newsletter sign-up: a small Worker route (e.g. `/api/subscribe`) calling the MailerLite API. The API key goes in a Cloudflare secret, never in the repo or chat. Add Turnstile for spam.
- Music videos: lightweight YouTube facade, not full embeds.
- Analytics: Cloudflare Web Analytics (switched on in the dashboard, no code), Matomo on Jacob's own server (site ID 14) and PostHog (EU cloud, project 'jacobwarn.com', id 412289, key in `src/data/site.ts`), all in `src/components/Analytics.astro`. All cookieless, so no cookie banner. Claude can query PostHog through the PostHog connector.

## Where things live

- `src/content/posts/` - one Markdown file per post. Schema in `src/content.config.ts`.
- `src/data/site.ts` - site-wide details (social links, Turnstile site key).
- `src/lib/posts.ts` - the single list of posts every page uses; `src/lib/rehype-bullets.mjs` turns an edition's `##` headings into numbered bullets.
- `src/components/` - one file per `<!-- component: -->` marker from the prototype (`home/` holds the six panels).
- `src/styles/` and `src/scripts/` - the prototype's CSS and JS, moved across.
- `worker/index.js` - the only server code: `/api/subscribe` adds people to the '5 Bullet Friday' group in MailerLite (found by name). Secrets `MAILERLITE_API_KEY` and `TURNSTILE_SECRET_KEY` live in Cloudflare; the public Turnstile site key goes in `src/data/site.ts`.
- `src/lib/seo.ts` - structured data (schema.org) and description clipping; `src/pages/llms.txt.ts` - the guide for AI tools; `public/og.png` - the default link-preview card.
- `src/lib/rehype-images.mjs` - adds sizes and lazy loading to images in posts.
- 'A trillion ways to die': the words (and every fact's sources) are in `src/data/fish-story.ts`; `src/scripts/fish-story.js` plays them full-screen over `src/pages/a-trillion-ways-to-die.astro`; styles in `src/styles/fish-story.css`. Pictures in `public/media/2025/12/`.
- `tools/import-substack.mjs` and `.github/workflows/substack.yml` - check Substack for new posts and open a pull request. Run by hand from the Actions tab (no schedule).
- `tools/check-links.mjs` - the link check (`npm test` runs build and link check).
- `tools/change-requests/` and `.github/workflows/email-changes.yml` - the email robot (trial for Circular Design): emails to support@circulardesign.io from allowed senders become pull requests with a preview link emailed back; a 'Publish' reply merges. Every request is logged in the Asana project 'Website change requests' (Circular Design team). `brief.md` there is what Claude is told; `README.md` has the set-up. Off unless the repository variable `EMAIL_CHANGES` is `on`. Paused (workflow disabled in the Actions tab) since 15 Dec 2026 - re-enable it there to use it again.

## How changes are made

- Never commit straight to `main`. Every change: new branch, pull request, Cloudflare preview URL, Jacob approves, squash-merge.
- Content changes should only touch content and media folders. Keep design and content changes in separate pull requests.
- Run the build and a link check before opening a pull request.
- Long-term goal: Jacob (and later clients) email a change request, an agent makes it as a pull request, a preview link comes back by email, and it goes live only after approval. The trial version of this is the email robot (see above); its 'Publish' reply counts as Jacob's approval.

## Migration from WordPress

- 99 posts on the old site: 57 '5 Bullet Friday' editions, 28 blog essays, 12 music posts; plus pages Bio, Meet (Google Calendar booking embed), Subscribe. Comments are closed.
- Old URLs look like `/YYYY/MM/DD/slug/`, and categories `/category/blog/`, `/category/music/`, `/category/5-bullet-friday/`. Keep slugs. Add 301s in `_redirects` (e.g. `/:y/:m/:d/:slug/ /writing/:slug/ 301`), keep RSS at `/feed/`, add a sitemap and canonical URLs.
- Pull content from the WordPress REST API (`/wp-json/wp/v2/posts`), use rendered content, convert to Markdown, download images and rewrite paths. Clean up Divi leftovers by hand where needed. If this environment can't reach jacobwarn.com, ask Jacob to export the content instead.
- Spanish: the old site uses TranslatePress (`/es/`). Not decided yet whether Spanish launches with the new site - ask.
- 5 Bullet Friday edition numbers: counted in date order, including 'Sanchez, shame and saying no to pizza' (filed as Uncategorized). Jacob confirmed the December 2026 edition is No. 58.

## DNS and email - do not break

DNS for jacobwarn.com is on Cloudflare (moved from 20i on 9 Dec 2026). Email is Google Workspace; newsletters go through MailerLite.

- Never change or proxy: MX (`smtp.google.com`), the SPF TXT (`v=spf1 include:_spf.google.com include:_spf.mlsend.com include:spf.stackmail.com -all`), `litesrv._domainkey` (MailerLite DKIM), the Google `ghs.googlehosted.com` CNAMEs, `ftp`, `autodiscover`.
- The site is live: jacobwarn.com and www.jacobwarn.com are custom domains on the `jacobwarn-site` Worker (production only), since 10 Dec 2026. Cloudflare manages those records - don't edit them by hand.
- The `*.jacobwarn.com` wildcard A/AAAA records still point to 20i (185.151.30.139). Remove them once Jacob cancels 20i. Other records stay 'DNS only'.
- The old WordPress site is no longer reachable at jacobwarn.com, so its REST API and the WordPress connector no longer work. Everything has been migrated.
- To do later: add Google DKIM (`google._domainkey`) and a DMARC record; tidy old `_xmpp-server` SRV and StackMail leftovers.

## Build status

Done: Astro build, content migration (WordPress and Substack), archives and templates, redirects, sitemap, RSS, 404, MailerLite sign-up Worker, SEO and link previews, domain switch.

Still open:
- Spanish (later - Jacob is fluent; not at launch).
- Nine newsletter images are still hotlinked from storage.mlcdn.com and static.wixstatic.com - copy them into `public/media/` when the environment allows.
