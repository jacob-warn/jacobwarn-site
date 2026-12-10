/* Site behaviour. Small, dependency-free, progressive: every page reads fine without it. */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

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

  /* 2. Lists and the issue number are now rendered at build time from src/content (see src/lib/posts.ts). */

  /* 3. Newsletter signup. Not connected yet: build step 6 adds a small Worker (/api/subscribe) that calls MailerLite. */
  $$('form.signup').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const input = $('input[type=email]', form), note = $('.note', form);
    if (!input.checkValidity()) { note.textContent = 'That email looks a little wonky - mind checking it?'; input.focus(); return; }
    note.dataset.state = 'done';
    note.textContent = `Lovely - that's ${input.value} noted. (This is a preview, so nothing was actually sent. On the live site you'd get a welcome email.)`;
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

  /* 7. YouTube facades: swap in the real player only when someone presses play */
  $$('.yt').forEach(box => $('.yt-link', box).addEventListener('click', e => {
    e.preventDefault();
    const f = Object.assign(document.createElement('iframe'), {
      src: `https://www.youtube-nocookie.com/embed/${box.dataset.id}?autoplay=1`,
      title: 'YouTube video', allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true,
    });
    box.replaceChildren(f); f.focus();
  }));

  /* 7b. Reading progress: a thin green line along the top that fills as you read the article (not the footer) */
  const article = $('[data-progress]'), bar = $('.read-progress');
  if (article && bar) {
    let queued = false;
    const draw = () => {
      queued = false;
      const r = article.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight * .6)));
      bar.style.transform = `scaleX(${t})`;
      bar.classList.toggle('on', t > 0);
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
    addEventListener('resize', draw);
    draw();
  }

  /* 8. Footer year */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
}
