// Small Gmail API client for the email robot: search, read threads, reply, label.
// Signs in with an OAuth refresh token (see README.md in this folder for how to get one).
// The token needs the gmail.modify scope, which covers reading, labelling and sending.

const API = 'https://gmail.googleapis.com/gmail/v1/users/me';

export async function connect({ clientId, clientSecret, refreshToken }) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new Error(`Gmail sign-in failed (${res.status}). Is GMAIL_REFRESH_TOKEN still valid?`);
  const { access_token } = await res.json();

  const call = async (path, init = {}) => {
    const r = await fetch(API + path, {
      ...init,
      headers: { authorization: `Bearer ${access_token}`, 'content-type': 'application/json', ...init.headers },
    });
    if (!r.ok) throw new Error(`Gmail ${init.method || 'GET'} ${path.split('?')[0]} failed: ${r.status}`);
    return r.status === 204 ? null : r.json();
  };

  const labels = new Map();
  async function labelId(name) {
    if (!labels.size) for (const l of (await call('/labels')).labels || []) labels.set(l.name, l.id);
    if (!labels.has(name)) {
      const l = await call('/labels', {
        method: 'POST',
        body: JSON.stringify({ name, labelListVisibility: 'labelShow', messageListVisibility: 'show' }),
      });
      labels.set(name, l.id);
    }
    return labels.get(name);
  }

  return {
    labelId,

    /** Message stubs ({ id, threadId }) matching a Gmail search. */
    async search(q) {
      const out = [];
      let pageToken;
      do {
        const page = await call(`/messages?q=${encodeURIComponent(q)}&maxResults=100${pageToken ? `&pageToken=${pageToken}` : ''}`);
        out.push(...(page.messages || []));
        pageToken = page.nextPageToken;
      } while (pageToken && out.length < 500);
      return out;
    },

    /** A whole thread, oldest message first, each message parsed into plain fields. */
    async thread(id) {
      const t = await call(`/threads/${id}?format=full`);
      return { id: t.id, messages: (t.messages || []).map(parseMessage) };
    },

    async modify(messageId, { add = [], remove = [] }) {
      await call(`/messages/${messageId}/modify`, {
        method: 'POST',
        body: JSON.stringify({ addLabelIds: add, removeLabelIds: remove }),
      });
    },

    /** Reply in the same thread. `to` is one address; `replyTo` is the parsed message being answered. */
    async reply({ from, to, replyTo, text }) {
      const subject = /^re:/i.test(replyTo.subject) ? replyTo.subject : `Re: ${replyTo.subject || 'Your website'}`;
      const references = [replyTo.references, replyTo.messageId].filter(Boolean).join(' ');
      const headers = [`From: ${from}`, `To: ${to}`, `Subject: ${encodeHeader(subject)}`];
      if (replyTo.messageId) headers.push(`In-Reply-To: ${replyTo.messageId}`);
      if (references) headers.push(`References: ${references}`);
      headers.push('MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64');
      const body = Buffer.from(text, 'utf8').toString('base64').replace(/.{76}/g, '$&\r\n');
      const raw = `${headers.join('\r\n')}\r\n\r\n${body}`;
      return call('/messages/send', {
        method: 'POST',
        body: JSON.stringify({ raw: Buffer.from(raw).toString('base64url'), threadId: replyTo.threadId }),
      });
    },
  };
}

// ---------- parsing ----------

const b64 = s => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');

function findPart(part, type) {
  if (part.mimeType === type && part.body?.data) return b64(part.body.data);
  for (const p of part.parts || []) {
    const found = findPart(p, type);
    if (found) return found;
  }
  return '';
}

const htmlToText = html => html
  .replace(/<(style|script)[\s\S]*?<\/\1>/gi, '')
  .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d|tr)>/gi, '\n')
  .replace(/<blockquote[\s\S]*?<\/blockquote>/gi, '')
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/** Drop the quoted history and signature from an email, leaving only what was newly written. */
export function newText(body) {
  let t = body.replace(/\r\n/g, '\n');
  const cuts = [
    /^On [\s\S]{0,300}?wrote:\s*$/m,              // Gmail, Apple Mail
    /^El [\s\S]{0,300}?escribió:\s*$/m,           // Gmail in Spanish
    /^-{2,}\s*Original Message\s*-{2,}/im,        // Outlook
    /^From: .+\n(?:Sent|Date): /m,                // Outlook, again
    /^-- ?$/m,                                    // signature
    /^Sent from my /m,
  ];
  for (const re of cuts) {
    const m = t.match(re);
    if (m) t = t.slice(0, m.index);
  }
  return t.split('\n').filter(l => !l.startsWith('>')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function parseMessage(m) {
  const h = Object.fromEntries((m.payload?.headers || []).map(x => [x.name.toLowerCase(), x.value]));
  const auth = (m.payload?.headers || []).filter(x => x.name.toLowerCase() === 'authentication-results').map(x => x.value);
  const plain = findPart(m.payload || {}, 'text/plain');
  const body = plain || htmlToText(findPart(m.payload || {}, 'text/html'));
  const attachments = [];
  (function walk(p) {
    if (p.filename && p.body?.attachmentId) attachments.push(p.filename);
    (p.parts || []).forEach(walk);
  })(m.payload || {});
  return {
    id: m.id,
    threadId: m.threadId,
    labels: m.labelIds || [],
    date: new Date(Number(m.internalDate)),
    from: h.from || '',
    fromAddress: address(h.from || ''),
    to: h.to || '',
    subject: h.subject || '',
    messageId: h['message-id'] || '',
    references: h.references || '',
    auth,
    body,
    text: newText(body),
    attachments,
  };
}

export const address = s => (s.match(/<([^>]+)>/)?.[1] || s).trim().toLowerCase();

const encodeHeader = s => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${Buffer.from(s).toString('base64')}?=`);

/**
 * Did this email really come from the address it says? Gmail stamps every message from outside
 * the Workspace with Authentication-Results; we want DMARC to pass, or SPF/DKIM to pass for the
 * sender's own domain. Mail sent inside the same Workspace carries no such header, so it is
 * trusted only when the sender is on the inbox's own domain.
 */
export function authentic(msg, inboxDomain) {
  const domain = msg.fromAddress.split('@')[1];
  if (!domain) return false;
  const google = msg.auth.filter(a => /^\s*mx\.google\.com/i.test(a));
  if (!google.length) return domain === inboxDomain;
  return google.some(a => {
    if (/\bdmarc=pass\b/i.test(a)) return true;
    const dkim = a.match(/\bdkim=pass\b[^;]*header\.(?:i|d)=@?([^\s;]+)/i)?.[1]?.toLowerCase();
    if (dkim && (dkim === domain || dkim.endsWith('.' + domain))) return true;
    const spf = a.match(/\bspf=pass\b[^;]*smtp\.mailfrom=(?:[^\s;@]*@)?([^\s;]+)/i)?.[1]?.toLowerCase();
    return Boolean(spf && (spf === domain || spf.endsWith('.' + domain)));
  });
}
