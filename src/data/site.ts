/* Site-wide details in one place. */
export const SOCIAL = {
  instagram: 'https://instagram.com/jacob_warn',
  linkedin: 'https://www.linkedin.com/in/jacob-warn-615881377/',
};

/* Cloudflare Turnstile site key for the newsletter forms. This one is public by design
   (it sits in every page). The matching secret key lives only in Cloudflare, as
   TURNSTILE_SECRET_KEY. Leave empty to run without Turnstile. */
export const TURNSTILE_SITE_KEY = '0x4AAAAAAGpK7BQGxnwjg_yL';

/* PostHog (EU cloud) project API key, starting 'phc_'. Public by design: it can only send
   events, not read them. Leave empty to switch PostHog off. */
export const POSTHOG_KEY = 'phc_vTcydkEiedZE4XBfQAZajv7RAHLvwQ2XFwZjCRo4NR8Q';
