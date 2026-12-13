// The email robot. Checks the change-request inbox (support@circulardesign.io) and, for each new email
// from someone on the allowed list:
//
//   - a new request          -> Claude makes the change (or asks a question), the site is built and
//                               link-checked, a pull request opens, Cloudflare builds a preview, and
//                               the preview link is emailed back
//   - a reply with changes   -> the same again, on the same pull request
//   - a reply saying Publish -> the pull request is squash-merged, so the change goes live
//   - a reply saying Cancel  -> the pull request is closed
//
// Nothing goes live without a 'Publish' reply from an allowed sender. Mail from anyone else is
// left untouched, so the inbox still works as a normal one.
//
// Every request is also logged in Asana (asana.mjs), if it's set up.
//
// The repository is public, and so are its Actions logs: this script never prints email
// addresses or what an email says. Only thread IDs, counts and outcomes.
//
// Usage (normally run by .github/workflows/email-changes.yml):
//   node tools/change-requests/run.mjs --check   # just say whether there's anything to do
//   node tools/change-requests/run.mjs           # do it
// Settings come from the environment - see README.md in this folder.

import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import * as gh from './github.mjs';
import { connect, authentic } from './gmail.mjs';
import * as asana from './asana.mjs';

const env = process.env;
const INBOX = (env.INBOX_ADDRESS || 'support@circulardesign.io').toLowerCase();
const INBOX_DOMAIN = INBOX.split('@')[1];
const SITE_URL = env.SITE_URL || 'https://jacobwarn.com/';
const SITE = new URL(SITE_URL).host;
const ROBOT = env.ROBOT_NAME || 'Circular Design website robot';
const FROM = `${ROBOT} <${INBOX}>`;
const ALLOWED = (env.ALLOWED_SENDERS || '').split(/[\s,;]+/).map(s => s.trim().toLowerCase()).filter(Boolean);
const MODEL = env.CLAUDE_MODEL || 'claude-sonnet-5-5';
const MAX_THREADS = 5; // per run, to keep a flood of email from running up a bill
const EDITABLE = ['src/', 'public/'];
const ROOT = new URL('../..', import.meta.url).pathname;
const BRIEF = readFileSync(new URL('./brief.md', import.meta.url), 'utf8');

const LABEL_DONE = 'Website robot/Done';
const LABEL_HELP = 'Website robot/Needs a human';

const SIGNATURE = `\n\n- ${ROBOT}\n(I'm an AI helper, so if I've got the wrong end of the stick, just say.)`;

const QUERY = `{to:${INBOX} cc:${INBOX} deliveredto:${INBOX}} is:unread -from:${INBOX} newer_than:14d`;

const log = (...a) => console.log(...a);

// ---------- start ----------

if (!ALLOWED.length) {
  log('ALLOWED_SENDERS is empty, so there is nobody to take requests from. Stopping.');
  process.exit(0);
}

const gmail = await connect({
  clientId: env.GMAIL_CLIENT_ID,
  clientSecret: env.GMAIL_CLIENT_SECRET,
  refreshToken: env.GMAIL_REFRESH_TOKEN,
});

const stubs = await gmail.search(QUERY);
const threadIds = [...new Set(stubs.map(s => s.threadId))];

if (process.argv.includes('--check')) {
  // Cheap first pass: only spin up Node, Claude and the build if an allowed sender has written.
  let found = false;
  for (const id of threadIds) {
    const t = await gmail.thread(id);
    if (t.messages.some(m => m.labels.includes('UNREAD') && ALLOWED.includes(m.fromAddress))) { found = true; break; }
  }
  log(found ? 'New change request(s) waiting.' : 'Nothing new.');
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `found=${found}\n`);
  process.exit(0);
}

const done = await gmail.labelId(LABEL_DONE);
const help = await gmail.labelId(LABEL_HELP);

git('config', 'user.name', ROBOT);

const board = asana.connect({ token: env.ASANA_TOKEN, project: env.ASANA_PROJECT_ID });
if (!board) log('Asana not set up (ASANA_TOKEN, ASANA_PROJECT_ID), so requests are not being logged there.');
let task = null; // the Asana task for the thread being handled

/** Asana is only a record: never let it stop the robot. */
async function record(fn) {
  if (!board || !task) return;
  try { await fn(board, task); } catch (e) { log(`  Asana: ${e.message}`); }
}
git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');

let handled = 0;
for (const id of threadIds) {
  if (handled >= MAX_THREADS) { log(`Stopping at ${MAX_THREADS} threads; the rest wait for the next run.`); break; }
  const thread = await gmail.thread(id);
  const fresh = thread.messages.filter(m => m.labels.includes('UNREAD') && ALLOWED.includes(m.fromAddress));
  if (!fresh.length) continue; // someone not on the list: leave it for a human
  handled++;
  const latest = fresh.at(-1);
  const markAll = labelId => Promise.all(fresh.map(m => gmail.modify(m.id, { add: [labelId], remove: ['UNREAD'] })));

  // Log the request in Asana: a task for the thread (made on its first email), and each new email as a comment.
  task = null;
  if (board) {
    const first = thread.messages.find(m => m.fromAddress !== INBOX) || latest;
    try {
      task = await board.ticket(id, {
        name: `[${SITE}] ${first.subject || first.text.slice(0, 60) || 'Change request'}`,
        notes: `From: ${first.from}\nSite: ${SITE_URL}\nReceived: ${first.date.toISOString().slice(0, 16).replace('T', ' ')} UTC\n\n${first.text}`,
      });
    } catch (e) { log(`  Asana: ${e.message}`); }
    for (const m of fresh.filter(m => m !== first)) {
      await record((b, t) => b.comment(t, `Email from ${m.from}:\n\n${m.text}${m.attachments.length ? `\n\nAttachments: ${m.attachments.join(', ')}` : ''}`));
    }
  }

  if (!fresh.every(m => authentic(m, INBOX_DOMAIN))) {
    log(`Thread ${id}: sender check failed, labelled for a human, no reply sent.`);
    await record(async (b, t) => { await b.comment(t, 'Robot: this email failed the sender check (it may not really be from that address), so no reply was sent.'); await b.move(t, 'Needs a human'); });
    await markAll(help);
    continue;
  }

  try {
    const result = await handle(thread, latest);
    log(`Thread ${id}: ${result.outcome}`);
    await record(async (b, t) => {
      await b.comment(t, `Robot: ${result.note || result.outcome}`);
      await b.move(t, result.section, { done: result.section === 'Live' || result.section === 'Cancelled' });
    });
    await markAll(result.section === 'Needs a human' ? help : done);
  } catch (err) {
    log(`Thread ${id}: went wrong - ${err.message}`);
    reset();
    await send(latest, `Hi${firstName(latest)},\n\nSorry - something went wrong on my side while working on this, and I've flagged it for Jacob to look at by hand. No changes have gone live.`).catch(e => log(`  and the apology failed too: ${e.message}`));
    await record(async (b, t) => { await b.comment(t, `Robot: something went wrong - ${err.message}`); await b.move(t, 'Needs a human'); });
    await markAll(help);
  }
}
log(handled ? `Handled ${handled} thread(s).` : 'Nothing from an allowed sender.');

// ---------- one thread ----------

async function handle(thread, latest) {
  const branch = `change/${thread.id}`;
  const pr = await gh.findOpenPR(branch);
  const said = latest.text;

  if (pr && isPublish(said)) {
    const { sha: merged } = await gh.merge(pr.number, pr.title);
    await gh.deleteBranch(branch);
    await send(latest, `Hi${firstName(latest)},\n\nLovely - that's on its way to the live site now.`);
    const live = merged ? await gh.waitForLive(merged) : false;
    await send(latest, live
      ? `It's live: ${SITE_URL} (you may need to refresh, or give it a minute).`
      : `It's taking longer than usual to go live, so I've asked Jacob to check on it.`);
    return live
      ? { outcome: `published #${pr.number}`, section: 'Live', note: `published - ${pr.html_url} merged and live on ${SITE_URL}` }
      : { outcome: `merged #${pr.number} but no live build seen`, section: 'Needs a human', note: `merged ${pr.html_url}, but Cloudflare's live build didn't finish in time - check it.` };
  }

  if (pr && isCancel(said)) {
    await gh.close(pr.number);
    await gh.deleteBranch(branch);
    await send(latest, `Hi${firstName(latest)},\n\nNo problem - I've scrapped that change. The live site hasn't been touched.`);
    return { outcome: `cancelled #${pr.number}`, section: 'Cancelled', note: `cancelled - closed ${pr.html_url}` };
  }

  // Make (more) changes: on top of the open pull request, or fresh from main.
  git('fetch', 'origin', pr ? branch : 'main');
  reset();
  git('checkout', '-B', branch, pr ? `origin/${branch}` : 'origin/main');

  const result = runClaude(conversation(thread, Boolean(pr)));
  log(`  Claude says: ${result.status}`);
  if (usage) {
    log(`  cost: $${usage.usd.toFixed(2)}, turns: ${usage.turns}, ${usage.minutes.toFixed(1)} min`);
    const u = usage;
    await record(b => b.addCost(task, u));
  }

  if (result.status === 'broken') {
    reset();
    await send(latest, `Hi${firstName(latest)},\n\nSorry - I've hit a technical snag on my side, so I've passed this to Jacob to look at. Nothing has changed on the site.`);
    return { outcome: 'Claude did not run properly', section: 'Needs a human', note: result.detail };
  }

  if (result.status !== 'changed') {
    reset();
    let text = result.reply;
    if (pr && result.status === 'question') text += `\n\nThe last preview is still here in the meantime: ${await previewOf(pr)}`;
    await send(latest, text);
    return result.status === 'question'
      ? { outcome: 'asked a question', section: 'Question asked' }
      : { outcome: 'passed on by Claude', section: 'Needs a human', note: 'passed this on - Claude decided it needs a human.' };
  }

  git('add', '-A');
  const changed = git('diff', '--cached', '--name-only').split('\n').filter(Boolean);
  if (!changed.length) {
    reset();
    await send(latest, result.reply + (pr ? `\n\nThe preview is here: ${await previewOf(pr)}` : ''));
    return { outcome: 'nothing to change', section: pr ? 'Preview sent' : 'Needs a human', note: 'Claude found nothing to change.' };
  }
  const outside = changed.filter(f => !EDITABLE.some(p => f.startsWith(p)));
  if (outside.length) {
    log(`  Claude touched files outside src/ and public/ (${outside.length}); throwing it all away.`);
    reset();
    await send(latest, `Hi${firstName(latest)},\n\nThis one needs a human touch, so I've passed it to Jacob. Nothing has changed on the site.`);
    return { outcome: 'changes outside the allowed folders', section: 'Needs a human', note: `Claude tried to change files outside src/ and public/ (${outside.join(', ')}), so it was all thrown away.` };
  }

  // The same checks a person runs before opening a pull request.
  const test = spawnSync('npm', ['test'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  if (test.status !== 0) {
    log('  npm test failed:\n' + (test.stdout + test.stderr).split('\n').slice(-25).join('\n'));
    reset();
    await send(latest, `Hi${firstName(latest)},\n\nI tried, but my version broke the site's checks, so I've binned it and passed it to Jacob instead. Nothing has changed on the site.`);
    return { outcome: 'build or link check failed', section: 'Needs a human', note: 'the change broke the build or link check, so it was thrown away. The end of the output:\n\n' + (test.stdout + test.stderr).split('\n').slice(-25).join('\n') };
  }

  git('commit', '-q', '-m', `${result.title}\n\nRequested by email to the website robot.`);
  git('push', '-q', 'origin', `HEAD:${branch}`);
  const sha = git('rev-parse', 'HEAD');

  let number = pr?.number;
  let prUrl = pr?.html_url;
  if (!number) {
    const created = await gh.createPR({
      title: result.title,
      branch,
      body: `${result.summary}\n\nRequested by email to the website robot. The preview link goes back by email, and replying 'Publish' merges this. Jacob can also merge or close it here as normal.\n\n---\n_Opened by the 'Email change requests' workflow._`,
    });
    number = created.number;
    prUrl = created.html_url;
    await gh.label(number, ['email-request']).catch(() => {});
  } else {
    await gh.comment(number, `Updated after a reply by email: ${result.summary}\n\n---\n_Generated by the 'Email change requests' workflow._`).catch(() => {});
  }

  const url = await gh.waitForPreview(number, sha);
  await send(latest, `${result.reply}\n\nHave a look here: ${url}\n(It's a preview copy of the site - the real one hasn't changed yet.)\n\nIf you're happy, reply with the word 'Publish' and it'll go live. If you'd like anything different, just reply and say what. Or reply 'Cancel' to scrap it.`);
  return {
    outcome: `${pr ? 'updated' : 'opened'} #${number}`,
    section: 'Preview sent',
    note: `${pr ? 'updated' : 'opened'} ${prUrl}\nWhat changed: ${result.summary}\nPreview: ${url}`,
  };
}

// ---------- Claude ----------

function conversation(thread, followUp) {
  const parts = thread.messages.map((m, i) => {
    const robot = m.fromAddress === INBOX;
    const text = robot ? m.text.split(`\n- ${ROBOT}`)[0] : m.text;
    return [
      `Email ${i + 1} - from ${robot ? 'you (the robot)' : 'the sender'} - ${m.date.toISOString().slice(0, 16).replace('T', ' ')}`,
      i === 0 ? `Subject: ${m.subject}` : null,
      text.slice(0, 8000) || '(no text)',
      m.attachments.length && !robot ? `Attachments: ${m.attachments.join(', ')}` : null,
    ].filter(Boolean).join('\n');
  });
  const name = thread.messages.find(m => m.fromAddress !== INBOX)?.from.replace(/<.*>/, '').replace(/"/g, '').trim();
  return [
    `Today is ${new Date().toISOString().slice(0, 10)}. The website is ${SITE_URL}`,
    followUp
      ? 'This is a reply on a request you have already worked on. Your earlier changes are already on this branch - build on them.'
      : 'This is a new request. The branch is a fresh copy of the live site.',
    name ? `The sender's name, as their email gives it: ${name}` : null,
    '',
    '---',
    '',
    parts.join('\n\n'),
  ].filter(v => v !== null).join('\n');
}

/** What the last Claude run cost: API-equivalent dollars, even on a subscription. */
let usage = null;

function runClaude(prompt) {
  usage = null;
  // GitHub turns a secret that isn't set into an empty variable. An empty ANTHROPIC_API_KEY can
  // stop Claude Code from using the subscription token, so drop empty ones. Tokens never contain
  // spaces, but copying one from a narrow Terminal window can paste in a line break, so strip those.
  const claudeEnv = { ...env };
  for (const k of ['ANTHROPIC_API_KEY', 'CLAUDE_CODE_OAUTH_TOKEN']) {
    if (claudeEnv[k]) claudeEnv[k] = claudeEnv[k].replace(/\s+/g, '');
    if (!claudeEnv[k]) delete claudeEnv[k];
  }
  if (!claudeEnv.ANTHROPIC_API_KEY && !claudeEnv.CLAUDE_CODE_OAUTH_TOKEN) {
    return broken('neither CLAUDE_CODE_OAUTH_TOKEN nor ANTHROPIC_API_KEY is set in the GitHub secrets');
  }

  const out = spawnSync('claude', [
    '-p',
    '--model', MODEL,
    '--output-format', 'json',
    '--max-budget-usd', env.CLAUDE_BUDGET_USD || '2', // per email, so a runaway can't run up a bill
    '--append-system-prompt', BRIEF,
    '--allowedTools', 'Read,Glob,Grep,Edit(src/**),Write(src/**),Edit(public/**),Write(public/**),Bash(npm run build)',
    '--disallowedTools', 'WebFetch,WebSearch',
  ], { cwd: ROOT, input: prompt, encoding: 'utf8', maxBuffer: 64 << 20, timeout: 20 * 60_000, env: claudeEnv });

  // Claude Code's own error messages (sign-in, limits, crashes) say nothing about the email, so
  // they're safe for the public log. Claude's actual answer is never logged.
  let run;
  try { run = JSON.parse(out.stdout); } catch {}
  usage = run && typeof run.total_cost_usd === 'number' ? {
    usd: run.total_cost_usd,
    turns: run.num_turns,
    minutes: (run.duration_ms || 0) / 60_000,
    models: Object.keys(run.modelUsage || {}).join(', ') || MODEL,
  } : null;
  if (out.error) return broken(out.error.message);
  if (run?.is_error || out.status !== 0) {
    const why = (run?.is_error && run.result) || out.stderr || out.stdout || `exit code ${out.status}`;
    return broken(`exit ${out.status}: ${why}`);
  }
  try {
    const text = String(run.result || '');
    const answer = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    if (!['changed', 'question', 'needs-human'].includes(answer.status) || !answer.reply) throw new Error('bad shape');
    return {
      status: answer.status,
      title: String(answer.title || 'Change requested by email').slice(0, 80),
      summary: String(answer.summary || ''),
      reply: String(answer.reply).trim(),
    };
  } catch (e) {
    log(`  Couldn't read Claude's answer (${e.message}).`);
    // Claude ran but didn't end with the JSON it was asked for. Its words go to Asana (private) only.
    return { ...broken(null), detail: `Claude ran but didn't answer in the expected format. What it said:\n\n${String(run?.result || '').slice(0, 4000)}` };
  }
}

/** Claude couldn't do its job for a technical reason, not a judgement about the request. */
function broken(why) {
  if (why) log(`  Claude didn't run properly: ${String(why).trim().split('\n').slice(-6).join(' | ').slice(0, 600)}`);
  return { status: 'broken', detail: why ? `Claude didn't run properly: ${String(why).trim().slice(-3000)}` : '' };
}

// ---------- helpers ----------

/** 'Publish', 'publish please', 'Yes, publish it!', 'Approved', 'Go live' - short replies only. */
function isPublish(text) {
  const t = text.toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (t.split(' ').length > 8) return false;
  return /^(yes |ok |okay |great |perfect |lovely |thanks |looks good )*(please )?(publish|approve|approved|go live|ship it)\b/.test(t);
}

function isCancel(text) {
  const t = text.toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (t.split(' ').length > 8) return false;
  return /^(please )?(cancel|scrap (it|that|this)|never ?mind|forget (it|that))\b/.test(t);
}

async function previewOf(pr) {
  return gh.waitForPreview(pr.number, pr.head.sha, { minutes: 1 }).catch(() => `the pull request on GitHub (#${pr.number})`);
}

function firstName(msg) {
  const name = msg.from.replace(/<.*>/, '').replace(/"/g, '').trim().split(/\s+/)[0];
  return name && !name.includes('@') ? ` ${name}` : '';
}

async function send(replyTo, text) {
  await gmail.reply({ from: FROM, to: replyTo.fromAddress, replyTo, text: text + SIGNATURE });
  await record((b, t) => b.comment(t, `Robot replied:\n\n${text}`));
}

function git(...args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
}

function reset() {
  git('reset', '-q', '--hard');
  git('clean', '-qfd');
}
