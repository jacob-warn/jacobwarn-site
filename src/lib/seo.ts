/* Structured data (JSON-LD) and other details that help search engines and AI answer engines
   understand who Jacob is and what each page is. Facts here come from CLAUDE.md only. */
import { SOCIAL } from '../data/site';

export const SITE_URL = 'https://jacobwarn.com';
export const DEFAULT_IMAGE = '/og.png';

export const person = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: 'Jacob Warn',
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/media/about/jacob-on-stage.jpg`,
  description: 'Social entrepreneur living in Barcelona. Runs Circular Design, co-founded the Gaza Food Project, and writes the 5 Bullet Friday newsletter.',
  jobTitle: 'Social entrepreneur',
  homeLocation: { '@type': 'Place', name: 'Barcelona, Spain' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Oxford' },
  worksFor: { '@type': 'Organization', name: 'Circular Design' },
  sameAs: [SOCIAL.linkedin, SOCIAL.instagram, 'https://jacobwarn.substack.com/'],
};

export const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'Jacob Warn',
  url: `${SITE_URL}/`,
  inLanguage: 'en-GB',
  publisher: { '@id': person['@id'] },
};

export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });

/* Cut a description to a length search results show in full, on a word boundary. */
export function clip(text: string, max = 158) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return t.slice(0, t.lastIndexOf(' ', max - 1)).replace(/[\s,;:.-]+$/, '') + '…';
}
