/* Site-wide details in one place. */
export const SOCIAL = {
  instagram: 'https://instagram.com/jacob_warn',
  linkedin: 'https://www.linkedin.com/in/jacob-warn-615881377/',
};

/* Cloudflare Turnstile site key for the newsletter forms. This one is public by design
   (it sits in every page). The matching secret key lives only in Cloudflare, as
   TURNSTILE_SECRET_KEY. Leave empty to run without Turnstile. */
export const TURNSTILE_SITE_KEY = '0x4AAAAAAGpK7BQGxnwjg_yL';
