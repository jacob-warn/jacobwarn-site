/* 'A trillion ways to die' - the full-screen story.
   The words are in src/data/fish-story.ts; the page passes them here as JSON in #fish-data.
   The story opens over the page like a set of stories on a phone: full-bleed scenes, the text arriving
   a line or two at a time, facts behind 'Is this true?'. Tap, click, Space or the arrow keys move on.
   Your place is kept for the session. The drawn sea behind the words is src/scripts/fish-sea.js. */
import { createSea } from './fish-sea.js';
{
  const stage = document.getElementById('fish-story');
  const dataEl = document.getElementById('fish-data');
  if (stage && dataEl) {
    const data = JSON.parse(dataEl.textContent);
    const KEY = 'fish-story-v2';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const fmt = n => n.toLocaleString('en-GB');
    stage.innerHTML = '<canvas class="st-sea" aria-hidden="true"></canvas><div class="st-view"></div>';
    const viewEl = stage.querySelector('.st-view');
    const sea = createSea(stage.querySelector('.st-sea'));

    /* ---- the live counter on the cover: the lowest estimate of wild fish caught (Mood & Brooke 2024) ---- */
    const counter = document.querySelector('[data-counter]');
    if (counter) {
      const perMs = 1.1e12 / (365.25 * 24 * 3600 * 1000), t0 = performance.now(), out = counter.querySelector('[data-count]');
      counter.hidden = false;
      const tick = () => { out.textContent = fmt(Math.floor((performance.now() - t0) * perMs)); setTimeout(tick, reduced ? 1000 : 60); };
      tick();
    }

    /* ---- state ---- */
    const fresh = () => ({ open: false, sp: null, ch: 0, beat: 0, path: [], no: 0 });
    let st = fresh();
    try { const saved = JSON.parse(sessionStorage.getItem(KEY)); if (saved && (!saved.sp || data.species.some(s => s.id === saved.sp))) st = { ...st, ...saved }; } catch {}
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
    const species = () => data.species.find(s => s.id === st.sp);

    // '450 billion' -> 450000000000, so 'You were number ...' never goes past the count shown
    const countOf = s => { const m = /([\d.,]+)\s*(million|billion|trillion)?/i.exec(s.summary.count); if (!m) return 1e9; return parseFloat(m[1].replace(/,/g, '')) * ({ million: 1e6, billion: 1e9, trillion: 1e12 }[(m[2] || '').toLowerCase()] || 1); };

    // Split a chapter into beats: a sentence or two, roughly a breath each
    const beats = text => {
      const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z'"])/);
      const out = []; let cur = '';
      for (const s of sentences) { cur = cur ? cur + ' ' + s : s; if (cur.length > 110) { out.push(cur); cur = ''; } }
      if (cur) out.length && cur.length < 40 ? out[out.length - 1] += ' ' + cur : out.push(cur);
      return out;
    };
    const chapterText = c => { const p = st.path.find(x => c.variants && c.variants[x]); return p ? c.variants[p] : c.text; };

    /* ---- pieces ---- */
    const top = (s, label) => {
      const n = s ? s.chapters.length : 0;
      const segs = s ? s.chapters.map((c, i) => {
        const ch = i + 1;
        const fill = ch < st.ch ? 1 : ch > st.ch ? 0 : (st.beat + 1) / beats(chapterText(c)).length;
        return `<li><span style="--fill:${Math.min(1, fill)}"></span></li>`;
      }).join('') : '';
      return `<div class="st-top">
        ${s ? `<ol class="st-segs" aria-hidden="true" style="--n:${n}">${segs}</ol>` : ''}
        <div class="st-bar">
          <p class="st-where">${label}</p>
          <button type="button" class="st-x" data-close aria-label="Leave the story"><span aria-hidden="true">×</span></button>
        </div>
      </div>`;
    };
    const scene = (cls = '') => `<div class="st-shade ${cls}" aria-hidden="true"></div>`;
    const sources = f => f.sources && f.sources.length ? `<p class="st-sources">Sources: ${f.sources.map(x => `<a href="${esc(x.url)}">${esc(x.label)}</a>`).join('; ')}</p>` : '';

    /* ---- views ---- */
    const pick = () => `
      ${top(null, 'Choose a life')}
      <div class="st-pick">
        <h2 class="visually-hidden" tabindex="-1" data-focus>${esc(data.ui.pickTitle)}</h2>
        <p class="st-pick-title" aria-hidden="true">${esc(data.ui.pickTitle)}</p>
        <ul>${data.species.map(s => `
          <li><button type="button" class="st-life" data-pick="${esc(s.id)}">
            <img src="${esc(s.image)}" alt="" decoding="async">
            <span class="st-life-text">
              <span class="st-kind">${esc(s.kind)}</span>
              <span class="st-name">${esc(s.name)}</span>
              <span class="st-teaser">${esc(s.teaser)}</span>
            </span>
          </button></li>`).join('')}
        </ul>
      </div>`;

    const welcome = s => `
      ${scene()}
      ${top(s, `${esc(s.name)} · Before you begin`)}
      <div class="st-panel">
        <p class="st-eyebrow">You are</p>
        <h2 tabindex="-1" data-focus>${esc(s.name)}</h2>
        <p class="st-latin">${esc(s.latin)}</p>
        <dl class="st-about">${s.about.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <p class="st-note">${esc(data.intro)}</p>
        <div class="st-choices"><button type="button" class="st-choice" data-begin>${esc(data.ui.begin)}<span aria-hidden="true">→</span></button></div>
      </div>`;

    const chapter = s => {
      const c = s.chapters[st.ch - 1], b = beats(chapterText(c)), done = st.beat >= b.length - 1;
      return `
        ${scene(`ch-${st.ch}`)}
        ${top(s, `${esc(s.name)} · Chapter ${st.ch} of ${s.chapters.length}`)}
        <div class="st-panel">
          <h2 tabindex="-1" data-focus><span class="st-eyebrow">Chapter ${st.ch}</span> ${esc(c.title)}</h2>
          <div class="st-text" aria-live="polite">${b.map((t, i) => `<p class="${i < st.beat ? 'was' : i === st.beat ? 'now' : ''}" ${i > st.beat ? 'hidden' : ''}>${esc(t)}</p>`).join('')}</div>
          <div class="st-actions" ${done ? '' : 'hidden'}>
            <button type="button" class="st-fact" data-fact>Is this true? <span>${esc(c.fact.question)}</span></button>
            <div class="st-choices">${c.choices.map((x, i) => `<button type="button" class="st-choice" data-choice="${i}">${esc(x.label)}<span aria-hidden="true">→</span></button>`).join('')}</div>
          </div>
          <button type="button" class="st-next" data-next ${done ? 'hidden' : ''}>Next<span aria-hidden="true">→</span></button>
        </div>
        <dialog class="st-sheet" aria-labelledby="st-fact-q">
          <div class="st-sheet-in">
            <h3 id="st-fact-q">${esc(c.fact.question)}</h3>
            ${c.fact.answer.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('')}
            ${sources(c.fact)}
            <button type="button" class="st-choice" data-sheet-close>Back to the story<span aria-hidden="true">→</span></button>
          </div>
        </dialog>`;
    };

    const timer = s => `
      ${scene(`ch-${st.ch}`)}
      <div class="st-dark" aria-hidden="true"></div>
      ${top(s, `${esc(s.name)} · Chapter ${st.ch} of ${s.chapters.length}`)}
      <div class="st-timer">
        <p class="st-clock" role="timer"><span>${clock(data.timer.seconds)}</span></p>
        <p tabindex="-1" data-focus>${esc(data.timer.caption)}</p>
        <button type="button" class="st-ghost" data-skip>${esc(data.timer.skip)}</button>
      </div>`;
    const clock = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;

    const summary = s => {
      const m = s.summary;
      return `
        ${scene('end')}
        ${top(s, `${esc(s.name)} · The end`)}
        <div class="st-panel st-end">
          <h2 tabindex="-1" data-focus>${esc(data.ui.summaryTitle)}</h2>
          <dl class="st-rows">${m.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          ${m.question ? `<p class="st-question">${esc(m.question)}</p>` : ''}
          <p class="st-count"><span class="hl is-in">${esc(m.count)}</span></p>
          <p class="st-count-label">${esc(m.countLabel)}</p>
          <p class="st-number">You were number ${fmt(st.no)}.</p>
          ${data.ui.after ? `<div class="st-after">${data.ui.after}</div>` : ''}
          <div class="st-choices">
            <button type="button" class="st-choice" data-again>${esc(data.ui.again)}<span aria-hidden="true">→</span></button>
            <div class="st-row">
              <button type="button" class="st-ghost" data-share>Share this story</button>
              <button type="button" class="st-ghost" data-why>Why I made this</button>
            </div>
          </div>
          <p class="st-credit">${esc(data.credit)}</p>
        </div>`;
    };

    /* ---- render ---- */
    let ticker;
    const render = () => {
      clearInterval(ticker);
      const s = species();
      const view = !s ? 'pick' : st.ch === 0 ? 'welcome' : st.ch > s.chapters.length ? 'summary' : 'chapter';
      stage.dataset.view = view;
      viewEl.innerHTML = view === 'pick' ? pick() : view === 'welcome' ? welcome(s) : view === 'summary' ? summary(s) : chapter(s);
      stage.scrollTop = 0;
      stage.querySelector('[data-focus]')?.focus({ preventScroll: true });
      // tell the sea what to act out
      if (s) sea.set({ kind: s.shape, mode: view === 'summary' ? 'field' : s.chapters[Math.max(0, st.ch - 1)].scene });
      save();
    };

    // Show the next beat without redrawing the scene
    const step = dir => {
      const s = species();
      if (!s || st.ch < 1 || st.ch > s.chapters.length || stage.dataset.view !== 'chapter') return false;
      const b = beats(chapterText(s.chapters[st.ch - 1]));
      const to = st.beat + dir;
      if (to < 0 || to > b.length - 1) return false;
      st.beat = to;
      const ps = stage.querySelectorAll('.st-text p');
      ps.forEach((p, i) => { p.hidden = i > to; p.className = i < to ? 'was' : i === to ? 'now' : ''; });
      const done = to === b.length - 1;
      stage.querySelector('.st-actions').hidden = !done;
      stage.querySelector('[data-next]').hidden = done;
      const seg = stage.querySelectorAll('.st-segs span')[st.ch - 1];
      if (seg) seg.style.setProperty('--fill', (to + 1) / b.length);
      ps[to].scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      if (done) stage.querySelector('.st-actions').scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      if (done && document.activeElement?.matches('[data-next]')) stage.querySelector('.st-choice')?.focus({ preventScroll: true });
      save();
      return true;
    };

    const nextChapter = () => { st.ch += 1; st.beat = 0; render(); };

    const runTimer = () => {
      const s = species();
      clearInterval(ticker);
      stage.dataset.view = 'timer';
      viewEl.innerHTML = timer(s);
      stage.querySelector('[data-focus]')?.focus({ preventScroll: true });
      const dark = stage.querySelector('.st-dark');
      requestAnimationFrame(() => requestAnimationFrame(() => { dark.style.transitionDuration = data.timer.seconds + 's'; dark.classList.add('on'); }));
      let left = data.timer.seconds;
      const out = stage.querySelector('.st-clock span');
      ticker = setInterval(() => { left -= 1; out.textContent = clock(left); if (left <= 0) nextChapter(); }, 1000);
    };

    /* ---- open and close ---- */
    const openers = document.querySelectorAll('[data-open]');
    let pushed = false;
    const open = (push = true) => {
      st.open = true;
      stage.hidden = false;
      sea.start();
      document.documentElement.classList.add('st-lock');
      if (push && location.hash !== '#story') { history.pushState({ story: 1 }, '', '#story'); pushed = true; }
      render();
    };
    const hide = () => {
      clearInterval(ticker);
      st.open = false; save();
      stage.hidden = true;
      sea.stop();
      document.documentElement.classList.remove('st-lock');
      openers.forEach(b => { b.textContent = st.sp ? 'Carry on' : 'Choose a life'; });
      document.querySelector('.trillion-hero [data-open]')?.focus({ preventScroll: true });
    };
    const close = () => { if (pushed) { pushed = false; history.back(); } else { if (location.hash === '#story') history.replaceState(null, '', location.pathname); hide(); } };
    addEventListener('popstate', () => { if (!stage.hidden) { pushed = false; hide(); } else if (location.hash === '#story') open(false); });

    openers.forEach(b => { b.hidden = false; if (st.sp) b.textContent = 'Carry on'; b.addEventListener('click', () => open()); });
    if (st.open || location.hash === '#story') open(false);

    /* ---- input ---- */
    stage.addEventListener('click', async e => {
      const t = e.target.closest('button, a, dialog');
      if (!t) {
        // a tap on the scene itself: the left third goes back, the rest moves on
        if (stage.dataset.view === 'chapter') step(e.clientX < innerWidth * .3 ? -1 : 1);
        return;
      }
      if (t.matches('dialog')) { if (e.target === t) t.close(); return; } // a tap outside the sheet closes it
      const d = t.dataset;
      if ('close' in d) return close();
      if (d.pick) { st = { ...fresh(), open: true, sp: d.pick }; st.no = 1 + Math.floor(Math.random() * countOf(species())); sea.set({ reset: true }); return render(); }
      if ('begin' in d) return nextChapter();
      if ('next' in d) return step(1);
      if ('fact' in d) return stage.querySelector('.st-sheet').showModal();
      if ('sheetClose' in d) return t.closest('dialog').close();
      if ('skip' in d) return nextChapter();
      if ('again' in d) { st = { ...fresh(), open: true }; return render(); }
      if ('why' in d) { close(); setTimeout(() => document.getElementById('why')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }), 60); return; }
      if ('share' in d) {
        const url = location.origin + location.pathname;
        try {
          if (navigator.share) await navigator.share({ title: document.title, url });
          else { await navigator.clipboard.writeText(url); t.textContent = 'Link copied'; }
        } catch { /* cancelled */ }
        return;
      }
      if ('choice' in d) {
        const c = species().chapters[st.ch - 1].choices[+d.choice] || {};
        if (c.path) st.path = [...st.path, c.path];
        if (c.timer) { save(); return runTimer(); }
        return nextChapter();
      }
    });

    addEventListener('keydown', e => {
      if (stage.hidden || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (stage.querySelector('dialog[open]')) return; // the fact sheet handles its own keys
      if (e.key === 'Escape') { e.preventDefault(); return close(); }
      const onButton = e.target.closest?.('button, a');
      if (e.key === 'ArrowRight' || (e.key === ' ' && !onButton)) { if (step(1)) e.preventDefault(); }
      if (e.key === 'ArrowLeft') { if (step(-1)) e.preventDefault(); }
    });
  }
}
