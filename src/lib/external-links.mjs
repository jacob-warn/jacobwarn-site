// After the build, make every link that leaves the site open in a new tab.
// Works on the finished HTML, so it covers Markdown posts, components and pages alike.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OWN = /^https?:\/\/(www\.)?jacobwarn\.com(\/|$)/;

async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'mockups') yield* htmlFiles(p); }
    else if (e.name.endsWith('.html')) yield p;
  }
}

export function addTarget(html) {
  return html.replace(/<a\s[^>]*>/g, tag => {
    const href = tag.match(/\shref="([^"]*)"/)?.[1];
    if (!href || !/^https?:\/\//.test(href) || OWN.test(href) || /\starget=/.test(tag)) return tag;
    const rel = tag.match(/\srel="([^"]*)"/)?.[1];
    const withRel = rel
      ? tag.replace(/\srel="[^"]*"/, ` rel="${[...new Set([...rel.split(/\s+/), 'noopener'])].join(' ')}"`)
      : tag.replace(/>$/, ' rel="noopener">');
    return withRel.replace(/>$/, ' target="_blank">');
  });
}

export default function externalLinks() {
  return {
    name: 'external-links',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        let n = 0;
        for await (const file of htmlFiles(fileURLToPath(dir))) {
          const html = await readFile(file, 'utf8');
          const out = addTarget(html);
          if (out !== html) { await writeFile(file, out); n++; }
        }
        logger.info(`External links open in a new tab on ${n} pages.`);
      },
    },
  };
}
