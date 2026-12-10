/* Small surprises, on every page. None of them gets in the way of reading. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;

  /* 1. A hello for anyone who opens the developer console */
  console.log(
    '%c█████\n█\n████\n    █\n████ %c\n\nHello, wonderfully nosy person!\n\nThis site was hand-built with care by Circular Design, a non-profit web agency.\nLike what you see? We make these for good causes: https://circulardesign.io\n\nP.S. Try typing "warn" anywhere on the page.',
    'color:#75c577;font:900 14px/1.1 monospace', 'font:14px/1.5 system-ui'
  );

  /* 2. The tab notices when you wander off */
  const title = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? 'Come back - the fish miss you' : title;
  });

  /* 3. Christmas mode: type "warn" to toggle falling stars and a festive red stroke */
  const toast = Object.assign(document.createElement('div'), { className: 'toast', role: 'status' });
  document.body.appendChild(toast);
  let toastTimer;
  const say = msg => {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 4200);
  };

  let canvas, ctx, flakes = [], raf = 0;
  const star = (x, y, r, rot) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = rot + i * Math.PI / 5, rr = i % 2 ? r * .45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  };
  const size = () => { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
  const snow = t => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgb(0 0 0 / .28)'; ctx.shadowBlur = 4;
    for (const f of flakes) {
      f.y += f.v; f.x += Math.sin(t / 900 + f.ph) * .4; f.rot += f.spin;
      if (f.y > innerHeight + 10) { f.y = -10; f.x = Math.random() * innerWidth; }
      ctx.globalAlpha = f.o; star(f.x, f.y, f.r, f.rot);
    }
    raf = requestAnimationFrame(snow);
  };
  const xmasOn = () => {
    root.classList.add('xmas');
    if (!reduce.matches) {
      canvas = Object.assign(document.createElement('canvas'), { className: 'snow' });
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas); ctx = canvas.getContext('2d'); size();
      addEventListener('resize', size);
      flakes = Array.from({ length: Math.round(innerWidth / 14) }, () => ({
        x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 2 + Math.random() * 4,
        v: .4 + Math.random() * 1.1, o: .5 + Math.random() * .5, ph: Math.random() * 6.28,
        rot: Math.random() * 6.28, spin: (Math.random() - .5) * .02
      }));
      raf = requestAnimationFrame(snow);
    }
    say("Christmas mode! Type 'warn' again to put it away.");
  };
  const xmasOff = () => {
    root.classList.remove('xmas');
    cancelAnimationFrame(raf); canvas?.remove(); canvas = null;
    removeEventListener('resize', size);
    say('Back to normal. See you next December.');
  };

  let typed = '';
  addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select, [contenteditable]') || e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-4);
    if (typed === 'warn') { typed = ''; root.classList.contains('xmas') ? xmasOff() : xmasOn(); }
  });
})();
