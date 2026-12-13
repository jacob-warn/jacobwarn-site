// Logs each change request in Asana: one task per email thread in the 'Website change requests'
// project, with every email and every robot step as a comment, and the task moving between the
// project's sections (New, Question asked, Preview sent, Live, Cancelled, Needs a human).
//
// Asana is a record, not part of the machinery: if it's down or not set up, the robot carries on
// and only notes the failure in the log. Needs ASANA_TOKEN (a personal access token) and
// ASANA_PROJECT_ID. The Asana project is private, so unlike the public logs it holds the full
// emails, names and addresses.

const API = 'https://app.asana.com/api/1.0';

export function connect({ token, project }) {
  if (!token || !project) return null;

  const call = async (path, init = {}) => {
    const res = await fetch(API + path, {
      ...init,
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: 'application/json', ...init.headers },
    });
    if (!res.ok) throw new Error(`Asana ${init.method || 'GET'} ${path.split('?')[0]} failed: ${res.status}`);
    return (await res.json()).data;
  };

  let sections;
  const section = async name => {
    sections ??= Object.fromEntries((await call(`/projects/${project}/sections?limit=100`)).map(s => [s.name.toLowerCase(), s.gid]));
    return sections[name.toLowerCase()];
  };

  const marker = threadId => `Gmail thread: ${threadId}`;

  async function find(threadId) {
    let offset = '';
    do {
      const res = await fetch(`${API}/projects/${project}/tasks?opt_fields=notes&limit=100${offset ? `&offset=${offset}` : ''}`, {
        headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`Asana task list failed: ${res.status}`);
      const page = await res.json();
      const hit = page.data.find(t => (t.notes || '').includes(marker(threadId)));
      if (hit) return hit.gid;
      offset = page.next_page?.offset || '';
    } while (offset);
    return null;
  }

  return {
    /** The task for this thread, made (in 'New') if there isn't one yet. Returns its gid. */
    async ticket(threadId, { name, notes }) {
      const existing = await find(threadId);
      if (existing) return existing;
      const sectionGid = await section('New');
      const task = await call('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          data: {
            name,
            notes: `${notes}\n\n${marker(threadId)}`,
            projects: [project],
            ...(sectionGid && { memberships: [{ project, section: sectionGid }] }),
          },
        }),
      });
      return task.gid;
    },

    comment: (task, text) =>
      call(`/tasks/${task}/stories`, { method: 'POST', body: JSON.stringify({ data: { text: text.slice(0, 60000) } }) }),

    /**
     * Note what a Claude run cost: a comment for this run, and a running total line in the task's
     * description ('Claude cost so far: $0.84 over 3 runs') so the whole request's cost is in one place.
     */
    async addCost(task, { usd, turns, minutes, models }) {
      await call(`/tasks/${task}/stories`, {
        method: 'POST',
        body: JSON.stringify({ data: { text: `Claude run: $${usd.toFixed(2)} (API-equivalent), ${turns} turns, ${minutes.toFixed(1)} min, ${models}` } }),
      });
      const { notes = '' } = await call(`/tasks/${task}?opt_fields=notes`);
      const line = /^Claude cost so far: \$([\d.]+) over (\d+) runs?$/m;
      const m = notes.match(line);
      const total = (m ? Number(m[1]) : 0) + usd;
      const runs = (m ? Number(m[2]) : 0) + 1;
      const next = `Claude cost so far: $${total.toFixed(2)} over ${runs} run${runs === 1 ? '' : 's'}`;
      await call(`/tasks/${task}`, {
        method: 'PUT',
        body: JSON.stringify({ data: { notes: m ? notes.replace(line, next) : `${next}\n\n${notes}` } }),
      });
    },

    async move(task, name, { done } = {}) {
      const gid = await section(name);
      if (gid) await call(`/sections/${gid}/addTask`, { method: 'POST', body: JSON.stringify({ data: { task } }) });
      if (done !== undefined) await call(`/tasks/${task}`, { method: 'PUT', body: JSON.stringify({ data: { completed: done } }) });
    },
  };
}
