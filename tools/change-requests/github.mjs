// The bits of the GitHub API the email robot needs: pull requests, merging, and finding
// the preview link that Cloudflare Workers Builds posts on each pull request.

const REPO = process.env.GITHUB_REPOSITORY || 'jacob-warn/jacobwarn-site';
const [OWNER] = REPO.split('/');
const BOT = 'cloudflare-workers-and-pages[bot]';
const CF_APP = 'cloudflare-workers-and-pages';

const call = async (path, init = {}) => {
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'content-type': 'application/json',
      ...init.headers,
    },
  });
  if (!res.ok) {
    const detail = (await res.json().catch(() => ({}))).message || '';
    throw new Error(`GitHub ${init.method || 'GET'} ${path.split('?')[0]} failed: ${res.status} ${detail}`);
  }
  return res.status === 204 ? null : res.json();
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

export const findOpenPR = async branch =>
  (await call(`/pulls?state=open&head=${OWNER}:${encodeURIComponent(branch)}`))[0] || null;

export const createPR = ({ title, branch, body }) =>
  call('/pulls', { method: 'POST', body: JSON.stringify({ title, head: branch, base: 'main', body }) });

export const label = (number, labels) =>
  call(`/issues/${number}/labels`, { method: 'POST', body: JSON.stringify({ labels }) });

export const comment = (number, body) =>
  call(`/issues/${number}/comments`, { method: 'POST', body: JSON.stringify({ body }) });

export const merge = (number, title) =>
  call(`/pulls/${number}/merge`, {
    method: 'PUT',
    body: JSON.stringify({ merge_method: 'squash', commit_title: `${title} (#${number})` }),
  });

export const close = number => call(`/pulls/${number}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) });

export const deleteBranch = branch =>
  call(`/git/refs/heads/${branch}`, { method: 'DELETE' }).catch(() => {}); // already gone is fine

/**
 * Cloudflare's bot keeps one comment per pull request, with a base64 JSON blob listing each
 * commit it has built. Wait until the given commit shows up as deployed and return its URL.
 */
export async function waitForPreview(number, sha, { minutes = 12 } = {}) {
  const until = Date.now() + minutes * 60_000;
  while (Date.now() < until) {
    const comments = await call(`/issues/${number}/comments?per_page=100`);
    for (const c of comments.filter(c => c.user?.login === BOT)) {
      const blob = c.body.match(/\[cloudflare-bot-data\]: #([A-Za-z0-9+/=]+)/)?.[1];
      if (!blob) continue;
      let data;
      try { data = JSON.parse(Buffer.from(blob, 'base64').toString('utf8')); } catch { continue; }
      const row = (data.rows || []).find(r => r.commit_hash === sha);
      if (!row) continue;
      if (/fail|error|cancel/i.test(row.status)) throw new Error(`Cloudflare preview build ${row.status}`);
      const url = row.deployment_urls?.[0];
      if (/deployed/i.test(row.status) && url) return url;
    }
    await sleep(20_000);
  }
  throw new Error('No Cloudflare preview link after waiting');
}

/** After a merge, wait for the production build of that commit to finish. True if it went live. */
export async function waitForLive(sha, { minutes = 10 } = {}) {
  const until = Date.now() + minutes * 60_000;
  while (Date.now() < until) {
    const { check_runs = [] } = await call(`/commits/${sha}/check-runs?per_page=100`);
    const run = check_runs.find(r => r.app?.slug === CF_APP);
    if (run?.status === 'completed') return run.conclusion === 'success';
    await sleep(20_000);
  }
  return false;
}
