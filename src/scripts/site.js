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

  /* 3. Newsletter signup. Posts to /api/subscribe (worker/index.js), which talks to MailerLite.
     Turnstile (spam check) only loads once someone starts on a form, and only if a site key is set. */
  let tsLoad;
  const loadTurnstile = () => tsLoad ||= new Promise((resolve, reject) => {
    window.__tsReady = resolve;
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__tsReady';
    s.async = true; s.onerror = reject;
    document.head.append(s);
  });
  $$('form.signup').forEach(form => {
    const input = $('input[type=email]', form), note = $('.note', form), box = $('.ts', form);
    const key = form.dataset.sitekey;
    let widget, token = '', waiting;
    const say = (text, state) => { note.textContent = text; note.dataset.state = state || ''; };

    const startTurnstile = () => {
      if (!key || widget !== undefined) return;
      widget = null;
      loadTurnstile().then(() => {
        widget = turnstile.render(box, {
          sitekey: key, appearance: 'interaction-only', size: 'flexible',
          callback: t => { token = t; waiting?.(); },
          'expired-callback': () => { token = ''; },
          'error-callback': () => { token = ''; },
        });
      }).catch(() => {});
    };
    form.addEventListener('focusin', startTurnstile);

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.getAttribute('aria-busy') === 'true') return;
      if (!input.checkValidity()) { say('That email looks a little wonky - mind checking it?', 'error'); input.focus(); return; }
      form.setAttribute('aria-busy', 'true');
      try {
        if (key && !token) {
          startTurnstile();
          say("One moment - just checking you're not a robot.");
          await new Promise((resolve, reject) => { waiting = resolve; setTimeout(reject, 15000); });
        }
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email: input.value, token, website: form.elements.website?.value || '' }),
        });
        const out = await res.json().catch(() => ({}));
        if (res.ok && out.ok) {
          say(`Lovely - you're in. Keep an eye out for an email at ${input.value}, and do check the spam folder if it's shy.`, 'done');
          form.reset();
        } else if (out.error === 'email') {
          say('That email looks a little wonky - mind checking it?', 'error'); input.focus();
        } else if (out.error === 'robot') {
          say("The robot check didn't go through. Mind trying again?", 'error');
        } else {
          throw new Error(out.error || res.status);
        }
      } catch {
        say("Something went wrong on my end, sorry. Try again in a minute, or email hello@jacobwarn.com and I'll add you by hand.", 'error');
      } finally {
        form.removeAttribute('aria-busy');
        if (widget) { turnstile.reset(widget); token = ''; }
      }
    });
  });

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
