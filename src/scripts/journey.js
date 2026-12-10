/* Homepage journey: pinned horizontal track on wide screens, odometer, shoal, the green fish.
   Native vertical scrolling drives everything (no wheel hijacking), so trackpads, keyboards and screen readers behave as normal. */
(() => {
  const $ = s => document.querySelector(s);
  const root = document.documentElement, journey = $('#journey');
  if (!journey) return;

  const rail = $('#rail'), track = $('#track'), panels = [...rail.children], n = panels.length;
  const pager = $('#pager'), pg = $('#pg'), bar = $('#progress'), header = $('.site-header');
  const pageBtns = [...pager.querySelectorAll('[data-go]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 820px) and (min-height: 540px)');
  const depthEls = panels.map(pn => [...pn.querySelectorAll('[data-depth]')].map(el => [el, parseFloat(el.dataset.depth) || 1]));
  let H = false, cols = [], fgs = [], ticking = false, p = 0;

  const parse = c => (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
  const mix = (a, b, t) => `rgb(${[0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t)).join(' ')})`;
  const measure = () => {
    const probes = panels.map(pn => getComputedStyle(pn.querySelector('.probe')));
    cols = probes.map(s => parse(s.backgroundColor));
    fgs = probes.map(s => parse(s.color));
  };
  const span = () => Math.max(1, journey.offsetHeight - innerHeight);
  const placeSnaps = () => journey.querySelectorAll('.snap').forEach((s, i) => { s.style.top = `${span() * i / (n - 1)}px`; });

  const update = () => {
    ticking = false;
    if (!H) return;
    const t = Math.min(1, Math.max(0, (scrollY - journey.offsetTop) / span()));
    p = t * (n - 1);
    const vw = innerWidth, i = Math.floor(p), f = p - i, j = Math.min(n - 1, i + 1);
    rail.style.transform = `translate3d(${-p * vw}px,0,0)`;
    track.style.backgroundColor = mix(cols[i], cols[j], f);
    const fg = mix(fgs[i], fgs[j], f);
    header.style.setProperty('--hdr', fg);
    header.style.setProperty('--hbg', mix(cols[i], cols[j], f));
    pager.style.setProperty('--hdr', fg);
    bar.style.transform = `scaleX(${t})`;
    const cur = Math.round(p);
    pg.textContent = cur + 1;
    header.dataset.panel = panels[cur].id.replace('cover', '');
    pageBtns.forEach((b, k) => b.setAttribute('aria-current', String(k === cur)));
    depthEls.forEach((list, k) => {
      const local = k - p;
      if (Math.abs(local) > 1.2) return;
      list.forEach(([el, d]) => { el.style.transform = `translate3d(${(local * vw * (d - 1)).toFixed(1)}px,0,0)`; });
    });
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  const setup = () => {
    const want = wide.matches && !reduce.matches;
    if (want === H) { if (H) { measure(); placeSnaps(); update(); } return; }
    H = want;
    root.classList.toggle('h', H);
    if (H) {
      if (!journey.querySelector('.snap')) for (let k = 0; k < n; k++) journey.appendChild(Object.assign(document.createElement('i'), { className: 'snap' }));
      measure(); placeSnaps(); update();
    } else {
      rail.style.transform = ''; track.style.backgroundColor = '';
      header.style.removeProperty('--hdr'); header.style.removeProperty('--hbg'); delete header.dataset.panel; pager.style.removeProperty('--hdr');
      depthEls.flat().forEach(([el]) => { el.style.transform = ''; });
    }
  };

  const goTo = (k, instant) => {
    k = Math.max(0, Math.min(n - 1, k));
    const behavior = instant || reduce.matches ? 'auto' : 'smooth';
    if (H) scrollTo({ top: journey.offsetTop + span() * k / (n - 1), behavior });
    else panels[k].scrollIntoView({ behavior });
  };

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', setup);
  wide.addEventListener('change', setup);
  reduce.addEventListener('change', setup);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', setup);
  new MutationObserver(setup).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  track.addEventListener('scroll', () => { track.scrollLeft = 0; });

  pageBtns.forEach(b => b.addEventListener('click', () => goTo(+b.dataset.go)));
  addEventListener('keydown', e => {
    if (!H || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.round(p) + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.round(p) - 1); }
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const k = panels.findIndex(pn => `#${pn.id}` === a.getAttribute('href'));
    if (k < 0) return;
    e.preventDefault(); goTo(k);
  });
  document.addEventListener('focusin', e => {
    if (!H) return;
    const k = panels.findIndex(pn => pn.contains(e.target));
    if (k >= 0 && k !== Math.round(p)) { track.scrollLeft = 0; goTo(k, true); }
  });

  setup();
  const start = panels.findIndex(pn => `#${pn.id}` === location.hash);
  if (start > 0) requestAnimationFrame(() => goTo(start, true));

  /* The counter: each digit is a wheel that rolls up to the live issue number, then the highlighter swipes through.
     Without JS the plain number shows; reduced motion shows it settled. */
  const odo = $('#odo'), issue = odo && odo.closest('.issue');
  if (odo) {
    const n = odo.dataset.issue || odo.textContent.trim();
    odo.innerHTML = [...n].map(() => `<span class="wheel">${[...'0123456789'].map(d => `<span>${d}</span>`).join('')}</span>`).join('');
    odo.classList.add('wheels');
    const wheels = [...odo.children];
    const go = () => {
      [...n].forEach((d, k) => { wheels[k].style.setProperty('--d', d); wheels[k].children[d].classList.add('on'); });
      if (reduce.matches) { issue.classList.add('on'); odo.classList.add('settled'); }
      else { setTimeout(() => issue.classList.add('on'), 1100); setTimeout(() => odo.classList.add('settled'), 1700); }
    };
    reduce.matches ? go() : requestAnimationFrame(() => requestAnimationFrame(go));
  }

  /* The shoal: a few dozen fish swim past and scatter from the pointer */
  const sw = $('#swimmers'), sea = $('#writing'), svg = $('#shoal');
  if (sw && !reduce.matches) {
    const NS = 'http://www.w3.org/2000/svg', fish = [];
    for (let k = 0; k < 64; k++) {
      const u = document.createElementNS(NS, 'use');
      u.setAttribute('href', '#fish'); u.setAttribute('fill', '#ecebe4');
      const s = 1.2 + Math.random() * 2.6;
      u.setAttribute('opacity', (.14 + Math.random() * .36).toFixed(2));
      sw.appendChild(u);
      fish.push({ u, s, x: Math.random() * 1240, y: 40 + Math.random() * 720, v: .25 + s * .16, dx: 0, dy: 0, ph: Math.random() * 6.28 });
    }
    let pt = null, run = false;
    sea.addEventListener('pointermove', e => {
      const m = svg.getScreenCTM();
      if (m) pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    });
    sea.addEventListener('pointerleave', () => { pt = null; });
    const tick = t => {
      if (!run) return;
      for (const f of fish) {
        f.x -= f.v;
        if (f.x < -50) { f.x = 1250; f.y = 40 + Math.random() * 720; }
        let ox = 0, oy = 0;
        if (pt) {
          const ddx = f.x - pt.x, ddy = f.y - pt.y, d = Math.hypot(ddx, ddy) || 1;
          if (d < 150) { const push = (150 - d) / 150 * 70; ox = ddx / d * push; oy = ddy / d * push; }
        }
        f.dx += (ox - f.dx) * .08; f.dy += (oy - f.dy) * .08;
        f.u.setAttribute('transform', `translate(${(f.x + f.dx).toFixed(1)} ${(f.y + f.dy + Math.sin(t / 600 + f.ph) * 3).toFixed(1)}) scale(${f.s.toFixed(2)})`);
      }
      requestAnimationFrame(tick);
    };
    new IntersectionObserver(([en]) => {
      const was = run; run = en.isIntersecting;
      if (run && !was) requestAnimationFrame(tick);
    }).observe(sea);
  }

  /* Easter egg: save the green fish. It remembers, and turns up later by the porch light. */
  const gold = $('#goldfish'), note = $('#saved-note'), homeFish = $('#homefish'), KEY = 'jw-fish-saved';
  const isSaved = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
  if (gold) {
    if (isSaved()) {
      gold.hidden = true; homeFish.classList.add('on');
      note.textContent = "You've already saved one. 999,999,999,999 to go.";
    }
    gold.addEventListener('click', () => {
      gold.classList.add('saved');
      note.textContent = 'One fish saved. 999,999,999,999 to go.';
      try { localStorage.setItem(KEY, '1'); } catch {}
      homeFish.classList.add('on');
      setTimeout(() => { gold.hidden = true; }, reduce.matches ? 0 : 1500);
    });
  }
})();
