/* Site behaviour. Small, dependency-free, progressive: every page reads fine without it.
   In the Astro build the list rendering below becomes build-time components; the rest stays as-is. */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const longDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${months[m - 1]} ${y}`; };

  document.documentElement.classList.remove('no-js');
  $$('.issue').forEach(el => { if (!el.querySelector('#odo')) el.classList.add('on'); });

  /* 1. Highlighter swipe: draw once as each phrase scrolls into view */
  const hlObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); hlObserver.unobserve(e.target); }
      }), { rootMargin: '0px 0px -12% 0px' })
    : null;
  const watchHl = root => $$('.hl[data-swipe]', root).forEach(el => hlObserver ? hlObserver.observe(el) : el.classList.add('is-in'));
  watchHl(document);

  /* 2. Lists rendered from posts.json (same fields as the future content collection) */
  const renderers = {
    essays: posts => {
      const list = posts.filter(p => p.type === 'essay' && !p.featured).slice(0, 8);
      return list.map(p => `<li><a href="${esc(p.url)}">
        <span class="y">${esc(p.date.slice(0, 4))}</span>
        <h3><span class="hl">${esc(p.title)}</span></h3>
        <p>${esc(p.excerpt)}</p></a></li>`).join('');
    },
    songs: posts => posts.filter(p => p.type === 'music').map((p, i) => {
      const t = ['t0', 't1', 't2', 't3'][i % 4];
      const family = /Christmas|New Year Song|began/.test(p.excerpt);
      return `<a class="sleeve" href="${esc(p.url)}">
        <div class="art ${t}" aria-hidden="true"><small>${family ? 'The Warns' : 'Jacob &amp; Taha'}</small><b>${esc(p.year.slice(2))}</b></div>
        <h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}, ${esc(p.year)}</p></a>`;
    }).join(''),
    fan: posts => posts.filter(p => p.type === 'music').slice(0, 6).map((p, i) => {
      const t = ['t0', 't3', 't1', 't2', 't0', 't1'][i];
      const family = /Christmas|New Year Song|began/.test(p.excerpt);
      return `<a class="sleeve" href="${esc(p.url)}">
        <div class="art ${t}" aria-hidden="true"><small>${family ? 'The Warns' : 'Jacob &amp; Taha'}</small><b>${esc(p.year.slice(2))}</b></div>
        <h3>${esc(p.title)}</h3><p>${esc(p.year)}</p></a>`;
    }).join(''),
    fridays: posts => posts.filter(p => p.type === 'newsletter').slice(1, 7).map(p => `<li><a href="${esc(p.url)}">
        <span class="no">${esc(p.issue)}</span>
        <span><h3><span class="hl">${esc(p.title)}</span></h3><time datetime="${esc(p.date)}">${esc(longDate(p.date))}</time></span></a></li>`).join('')
  };

  const lists = $$('[data-list]');
  if (lists.length || $('[data-issue]')) {
    fetch(new URL('data/posts.json', document.baseURI))
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(posts => {
        posts.sort((a, b) => b.date.localeCompare(a.date));
        lists.forEach(el => { const fn = renderers[el.dataset.list]; if (fn) el.innerHTML = fn(posts); });
        const latest = posts.find(p => p.type === 'newsletter');
        if (latest) $$('[data-issue]').forEach(el => { el.textContent = latest.issue; });
      })
      .catch(() => lists.forEach(el => { el.innerHTML = '<li class="muted sans">The archive is taking a nap - <a href="https://jacobwarn.com">see everything on the current site</a>.</li>'; }));
  }

  /* 3. Newsletter signup. Prototype only: the real build posts to a small Worker that calls MailerLite. */
  $$('form.signup').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const input = $('input[type=email]', form), note = $('.note', form);
    if (!input.checkValidity()) { note.textContent = 'That email looks a little wonky - mind checking it?'; input.focus(); return; }
    note.dataset.state = 'done';
    note.textContent = `Lovely - that's ${input.value} noted. (This is a prototype, so nothing was actually sent. On the live site you'd get a welcome email.)`;
    form.reset();
  }));

  /* 4. Copy email */
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Copied!'; }
    catch { btn.textContent = btn.dataset.copy; }
    setTimeout(() => { btn.textContent = 'Copy address'; }, 2200);
  }));

  /* 5. Song shelf: buttons and arrow keys */
  $$('[data-shelf]').forEach(nav => {
    const shelf = $(nav.dataset.shelf);
    const step = dir => shelf.scrollBy({ left: dir * shelf.clientWidth * .8, behavior: 'smooth' });
    $('[data-dir="-1"]', nav).addEventListener('click', () => step(-1));
    $('[data-dir="1"]', nav).addEventListener('click', () => step(1));
    shelf.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  });

  /* 6. Photos: try the real image; keep the designed fallback if it can't load */
  $$('[data-photo]').forEach(el => {
    const img = new Image();
    img.onload = () => {
      if (el.tagName === 'FIGURE') { el.prepend(img); img.alt = el.dataset.alt || ''; el.classList.add('loaded'); }
      else { el.style.backgroundImage = `url("${img.src}")`; el.classList.add('has-photo'); }
    };
    img.src = el.dataset.photo;
  });

  /* 7. Footer year */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
}
