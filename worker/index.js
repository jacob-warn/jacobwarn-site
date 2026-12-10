/*
  The site's only server code. Everything else is static files from dist/.
  wrangler.jsonc sends /api/* here first; any other path goes straight to the assets.

  POST /api/subscribe  { email, token?, website? }
    - website is a honeypot: people never fill it in, bots often do.
    - token is the Turnstile response. It is checked whenever TURNSTILE_SECRET_KEY is set.
    - Adds (or updates) the subscriber in MailerLite and puts them in the
      MAILERLITE_GROUP_NAME group ('5 Bullet Friday'), found by name so no ID lives in the repo.

  Secrets (Cloudflare dashboard > Worker > Settings > Variables and Secrets, type Secret):
    MAILERLITE_API_KEY    - required
    TURNSTILE_SECRET_KEY  - optional until Turnstile is set up, then required
*/

const ML = 'https://connect.mailerlite.com/api';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

let groupId; // remembered for as long as this Worker instance lives

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const ml = (env, path, init = {}) =>
  fetch(ML + path, {
    ...init,
    headers: {
      authorization: `Bearer ${env.MAILERLITE_API_KEY}`,
      'content-type': 'application/json',
      accept: 'application/json',
      ...init.headers,
    },
  });

async function findGroup(env) {
  if (env.MAILERLITE_GROUP_ID) return env.MAILERLITE_GROUP_ID;
  if (groupId) return groupId;
  const name = (env.MAILERLITE_GROUP_NAME || '5 Bullet Friday').trim().toLowerCase();
  const res = await ml(env, `/groups?limit=100&filter[name]=${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error(`MailerLite groups lookup failed: ${res.status}`);
  const { data = [] } = await res.json();
  const group = data.find(g => g.name.trim().toLowerCase() === name);
  if (!group) throw new Error(`No MailerLite group called '${name}'`);
  return (groupId = group.id);
}

async function turnstileOk(env, token, ip) {
  if (!env.TURNSTILE_SECRET_KEY) return true; // not set up yet
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET_KEY);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const out = await res.json().catch(() => ({}));
  return out.success === true;
}

async function subscribe(request, env) {
  if (request.method !== 'POST') return json({ error: 'method' }, 405);

  // Only accept posts from this site's own pages.
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: 'origin' }, 403);

  let input;
  try { input = await request.json(); } catch { return json({ error: 'bad-request' }, 400); }

  const email = String(input.email || '').trim().toLowerCase();
  if (input.website) return json({ ok: true }); // honeypot: pretend all is well
  if (email.length > 254 || !EMAIL.test(email)) return json({ error: 'email' }, 400);

  if (!(await turnstileOk(env, input.token, request.headers.get('cf-connecting-ip')))) {
    return json({ error: 'robot' }, 403);
  }

  if (!env.MAILERLITE_API_KEY) {
    console.error('MAILERLITE_API_KEY is not set');
    return json({ error: 'server' }, 500);
  }

  try {
    const group = await findGroup(env);
    // Creates the subscriber, or updates them if they already exist, and adds the group.
    // Status is left alone, so someone who unsubscribed is not quietly re-subscribed.
    const res = await ml(env, '/subscribers', {
      method: 'POST',
      body: JSON.stringify({ email, groups: [group] }),
    });
    if (res.status === 422) return json({ error: 'email' }, 400);
    if (!res.ok) throw new Error(`MailerLite subscribe failed: ${res.status} ${await res.text()}`);
    return json({ ok: true });
  } catch (err) {
    console.error(err.message);
    return json({ error: 'server' }, 502);
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/subscribe' || pathname === '/api/subscribe/') return subscribe(request, env);
    if (pathname.startsWith('/api/')) return json({ error: 'not-found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
