/* 'A trillion ways to die' - plays the story in src/data/fish-story.ts.
   Plain JavaScript, no framework. The page puts the story's data in #fish-data as JSON.
   Your place is kept for the session, so a refresh doesn't send you back to the start. */
{
  const root = document.getElementById('fish-story');
  const dataEl = document.getElementById('fish-data');
  if (root && dataEl) {
    const data = JSON.parse(dataEl.textContent);
    const KEY = 'fish-story';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const fresh = () => ({ sp: null, ch: 0, path: [], no: 1 + Math.floor(Math.random() * 999999999999) });

    let state = fresh();
    try { const saved = JSON.parse(sessionStorage.getItem(KEY)); if (saved && (saved.sp === null || data.species.some(s => s.id === saved.sp))) state = { ...state, ...saved }; } catch {}
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

    let tick; // the countdown, when running
    const species = () => data.species.find(s => s.id === state.sp);

    /* ---- views ---- */
    const picker = () => `
      <div class="fs-head">
        <h2 tabindex="-1" data-focus>${esc(data.ui.pickTitle)}</h2>
        ${data.ui.pickLede ? `<p>${esc(data.ui.pickLede)}</p>` : ''}
      </div>
      <ul class="fs-cards">
        ${data.species.map(s => `
          <li><button type="button" class="fs-card" data-pick="${esc(s.id)}">
            <img src="${esc(s.image)}" alt="" loading="lazy" decoding="async">
            <span class="fs-card-text">
              <span class="fs-kind">${esc(s.kind)}</span>
              <span class="fs-name"><span class="hl">${esc(s.name)}</span></span>
              <span class="fs-teaser">${esc(s.teaser)}</span>
            </span>
          </button></li>`).join('')}
      </ul>
      <p class="fs-credit">${esc(data.credit)}</p>`;

    const bar = (s, label) => `
      <div class="fs-bar">
        <p class="folio"><span>${esc(s.name)}</span><span>${esc(label)}</span></p>
        <ol class="fs-steps" aria-hidden="true">
          ${s.chapters.map((_, i) => `<li class="${i < state.ch ? 'on' : ''}"></li>`).join('')}
        </ol>
        <button type="button" class="fs-again" data-again>Choose another life</button>
      </div>`;

    const welcome = s => `
      ${bar(s, 'Before you begin')}
      <figure class="fs-scene"><img src="${esc(s.image)}" alt="" decoding="async"></figure>
      <h2 tabindex="-1" data-focus>You are: ${esc(s.name)}</h2>
      <p class="fs-latin">${esc(s.latin)}</p>
      <dl class="fs-about">
        ${s.about.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
      </dl>
      <p class="fs-text fs-small">${esc(s.facts)}</p>
      <p class="fs-note">${esc(data.intro)}</p>
      ${choices([{ label: data.ui.begin }])}`;

    const sources = f => f.sources && f.sources.length
      ? `<p class="fs-sources">Sources: ${f.sources.map(x => `<a href="${esc(x.url)}">${esc(x.label)}</a>`).join('; ')}</p>` : '';

    const chapter = s => {
      const c = s.chapters[state.ch - 1];
      const chosen = state.path.find(p => c.variants && c.variants[p]);
      const text = chosen ? c.variants[chosen] : c.text;
      return `
        ${bar(s, `Chapter ${state.ch} of ${s.chapters.length}`)}
        <figure class="fs-scene"><img src="${esc(c.image)}" alt="" decoding="async"></figure>
        <h2 tabindex="-1" data-focus>${esc(c.title)}</h2>
        ${text.split(/\n\n+/).map(p => `<p class="fs-text">${esc(p)}</p>`).join('')}
        <details class="fs-fact">
          <summary>${esc(c.fact.question)}</summary>
          ${c.fact.answer.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('')}
          ${sources(c.fact)}
        </details>
        ${choices(c.choices)}`;
    };

    const choices = list => `
      <div class="fs-choices">
        ${list.length > 1 && data.ui.ask ? `<p class="fs-ask">${esc(data.ui.ask)}</p>` : ''}
        ${list.map((c, i) => `<button type="button" class="fs-choice" data-choice="${i}">${esc(c.label)}<span aria-hidden="true">→</span></button>`).join('')}
      </div>`;

    const timer = (s, left) => `
      ${bar(s, `Chapter ${state.ch} of ${s.chapters.length}`)}
      <div class="fs-timer">
        <p class="fs-clock" role="timer" aria-live="off"><span>${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</span></p>
        <p class="fs-text" tabindex="-1" data-focus>${esc(data.timer.caption)}</p>
        <button type="button" class="btn ghost fs-skip" data-skip>${esc(data.timer.skip)}</button>
      </div>`;

    const summary = s => {
      const m = s.summary;
      return `
        ${bar(s, 'The end')}
        <div class="fs-summary">
          <h2 tabindex="-1" data-focus>${esc(data.ui.summaryTitle)}</h2>
          <dl>${m.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          ${m.question ? `<p class="fs-question">${esc(m.question)}</p>` : ''}
          <p class="fs-count"><span class="hl is-in">${esc(m.count)}</span></p>
          <p class="fs-count-label">${esc(m.countLabel)}</p>
          <p class="fs-number">You were number ${state.no.toLocaleString('en-GB')}.</p>
        </div>
        ${data.ui.after ? `<div class="fs-after">${data.ui.after}</div>` : ''}
        <div class="fs-end-actions">
          <button type="button" class="fs-choice" data-again>${esc(data.ui.again)}<span aria-hidden="true">→</span></button>
          <button type="button" class="btn ghost fs-share" data-share>Share this story</button>
        </div>
        <p class="fs-credit">${esc(data.credit)}</p>`;
    };

    /* ---- render and move ---- */
    const render = (move = true) => {
      clearInterval(tick);
      const s = species();
      root.dataset.view = !s ? 'pick' : state.ch === 0 ? 'welcome' : state.ch > s.chapters.length ? 'summary' : 'chapter';
      root.innerHTML = !s ? picker() : state.ch === 0 ? welcome(s) : state.ch > s.chapters.length ? summary(s) : chapter(s);
      if (move) {
        root.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        root.querySelector('[data-focus]')?.focus({ preventScroll: true });
      }
      save();
    };

    const next = () => { state.ch += 1; render(); };

    const runTimer = () => {
      const s = species();
      let left = data.timer.seconds;
      root.innerHTML = timer(s, left);
      root.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      root.querySelector('[data-focus]')?.focus({ preventScroll: true });
      const clock = root.querySelector('.fs-clock span');
      tick = setInterval(() => {
        left -= 1;
        clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        if (left <= 0) next();
      }, 1000);
    };

    root.addEventListener('click', async e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.pick) { state = { ...fresh(), sp: t.dataset.pick }; render(); return; }
      if ('again' in t.dataset) { state = fresh(); render(); return; }
      if ('skip' in t.dataset) { next(); return; }
      if ('share' in t.dataset) {
        const url = location.origin + location.pathname;
        try {
          if (navigator.share) await navigator.share({ title: document.title, url });
          else { await navigator.clipboard.writeText(url); t.textContent = 'Link copied'; }
        } catch { /* cancelled */ }
        return;
      }
      if ('choice' in t.dataset) {
        const s = species();
        const list = state.ch === 0 ? [{}] : (s.chapters[state.ch - 1] || {}).choices || [];
        const c = list[+t.dataset.choice] || {};
        if (c.path) state.path = [...state.path, c.path];
        if (c.timer) { save(); runTimer(); return; }
        next();
      }
    });

    root.classList.add('ready');
    render(false);
  }
}
