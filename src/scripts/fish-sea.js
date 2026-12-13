/* The living sea behind 'A trillion ways to die'.
   Hundreds of small animals drawn on one canvas, and one of them - you - in the site's green.
   Each chapter sets a 'mode' (school, net, deck, cage, pump, rope, pot...) and the animals drift into it,
   so the scene acts out the story instead of showing a photo. No libraries; a few hundred paths a frame. */

const TAU = Math.PI * 2;
const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

export function createSea(canvas) {
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1, ps = [], bubbles = [], kind = 'fish', mode = 'school', since = 0, raf = 0, running = false;

  // Where the action happens: right of the text on wide screens, above it on phones
  const focus = () => (w >= 900 ? { x: w * 0.72, y: h * 0.5, r: Math.min(w * 0.22, h * 0.36) } : { x: w * 0.5, y: h * 0.21, r: Math.min(w * 0.4, h * 0.14) });

  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const populate = () => {
    const n = Math.round(Math.min(800, Math.max(240, (w * h) / 1700)));
    const f = focus();
    ps = Array.from({ length: n }, (_, i) => {
      const a = rand(TAU), d = Math.sqrt(rand()) * f.r;
      return {
        x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, vx: 0, vy: 0,
        r: Math.sqrt(rand(0.08, 1)), // own orbit, as a share of the shoal's radius
        ph: rand(TAU), s: rand(0.75, 1.25), lane: i % 7, depth: rand(0.35, 1), alpha: 1, gone: false,
        you: i === 0,
      };
    });
    // you swim near the middle of things, so you're easy to find
    Object.assign(ps[0], { r: 0.42, s: 1.5, depth: 1 });
  };

  /* ---- what each mode wants every animal to do: returns a target velocity ---- */
  const modes = {
    school(p, t, f, k = 1) {
      const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1;
      const want = f.r * p.r * k, sp = 1.1 * p.s;
      return [(-dy / d) * sp + (dx / d) * (want - d) * 0.02, (dx / d) * sp * 0.75 + (dy / d) * (want - d) * 0.02 + Math.sin(t * 0.001 + p.ph) * 0.2];
    },
    net(p, t, f) {
      const k = Math.max(0.22, 1 - (t - since) / 7000);
      const v = modes.school(p, t, f, k);
      return [v[0] * 1.8 + rand(-0.6, 0.6), v[1] * 1.8 + rand(-0.6, 0.6)];
    },
    deck(p, t, f) {
      // a heap on the deck: spread sideways by one random, piled by another
      const floor = f.y + f.r * 1.15 - (1 - Math.abs(p.ph / Math.PI - 1)) * f.r * 0.35 * p.depth;
      if (p.y < floor) return [(f.x + (p.ph / Math.PI - 1) * f.r * 1.3 - p.x) * 0.02, 3.2 * p.s];
      const life = Math.max(0, 1 - (t - since) / 40000); // twitches fade
      return Math.random() < 0.012 * life ? [rand(-2, 2), -rand(2, 6) * life] : [0, 0];
    },
    end(p, t) { p.alpha = Math.max(p.you ? 0.45 : 0.12, p.alpha - 0.0012); return [Math.sin(t * 0.0004 + p.ph) * 0.15, 0.12]; },
    tank(p, t, f, crowd = 1) {
      const bw = f.r * 1.15 * crowd, bh = f.r * 0.85 * crowd;
      let vx = Math.cos(t * 0.0006 + p.ph * 3) * 0.6 * p.s, vy = Math.sin(t * 0.0005 + p.ph * 2) * 0.4 * p.s;
      if (p.x < f.x - bw) vx += 1.2; if (p.x > f.x + bw) vx -= 1.2;
      if (p.y < f.y - bh) vy += 1.2; if (p.y > f.y + bh) vy -= 1.2;
      return [vx, vy];
    },
    pond(p, t, f) { return modes.tank(p, t, f, 1.25); },
    ice(p, t, f) {
      const k = Math.max(0, 1 - (t - since) / 9000);
      const floor = f.y + f.r * 0.9 - p.r * f.r * 0.3;
      return p.y < floor ? [rand(-0.3, 0.3) * k, 0.8] : [rand(-0.4, 0.4) * k * (Math.random() < 0.05 ? 3 : 0.2), 0];
    },
    cage(p, t, f, k = 1) {
      const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1;
      const want = f.r * k * (0.62 + p.r * 0.38), sp = 1.6 * p.s;
      return [(-dy / d) * sp + (dx / d) * (want - d) * 0.05, (dx / d) * sp + (dy / d) * (want - d) * 0.05];
    },
    crowded(p, t, f) { const v = modes.cage(p, t, f, 0.72); return [v[0] + rand(-0.5, 0.5), v[1] + rand(-0.5, 0.5)]; },
    pump(p, t, f) {
      const ox = w >= 900 ? w + 40 : w * 0.5, oy = w >= 900 ? f.y : -40;
      const wait = p.r * 9000; // they go a few at a time
      if (t - since < wait) return modes.crowded(p, t, f);
      const dx = ox - p.x, dy = oy - p.y, d = Math.hypot(dx, dy) || 1;
      if (d < 30) p.gone = true;
      return [(dx / d) * 7, (dy / d) * 7];
    },
    rope(p, t, f) {
      const ropes = 5, lane = p.lane % ropes, x0 = f.x + (lane - (ropes - 1) / 2) * f.r * 0.42;
      const y0 = f.y - f.r * 1.1 + p.r * f.r * 2.2;
      const sway = Math.sin(t * 0.0007 + lane) * 6;
      return [(x0 + sway - p.x) * 0.05, (y0 - p.y) * 0.05];
    },
    haul(p, t, f) {
      const lift = Math.min(1, (t - since) / 9000) * (f.y + f.r * 1.4);
      const v = modes.rope(p, t, f);
      return [v[0], v[1] - lift * 0.012 - (p.y < -20 ? 0 : 0.4)];
    },
    pot(p, t, f) {
      const heat = Math.min(1, (t - since) / 12000);
      const dx = f.x - p.x, dy = f.y + f.r * 0.3 - p.y;
      if (Math.random() < 0.08 * heat) bubbles.push({ x: f.x + rand(-f.r, f.r), y: f.y + f.r, v: rand(1, 2.5) });
      return [dx * 0.004 + rand(-1, 1) * heat * 1.5, dy * 0.004 + rand(-1, 1) * heat * 1.5];
    },
    field(p, t) {
      // the end: everyone scattered across the screen, still
      if (p.fx === undefined) { p.fx = rand(w); p.fy = rand(h); if (p.you) { p.fx = w >= 900 ? w * 0.75 : w * 0.82; p.fy = h * 0.2; } }
      return [(p.fx - p.x) * 0.03, (p.fy - p.y) * 0.03 + Math.sin(t * 0.0005 + p.ph) * 0.05];
    },
  };

  /* ---- drawing ---- */
  const tint = () => (mode === 'pot' ? 'rgb(255 214 190 / ' : mode === 'ice' ? 'rgb(214 236 246 / ' : 'rgb(236 235 228 / ');
  const glyph = (p, col) => {
    const sz = (kind === 'mussel' ? 3.2 : 3) * p.s * (0.6 + p.depth * 0.5) * (p.you ? 1.6 : 1);
    ctx.fillStyle = col; ctx.strokeStyle = col;
    ctx.save(); ctx.translate(p.x, p.y);
    if (kind === 'mussel') {
      ctx.rotate(p.ph); ctx.beginPath(); ctx.ellipse(0, 0, sz * 1.25, sz * 0.62, 0, 0, TAU); ctx.fill();
    } else {
      const sp = Math.hypot(p.vx, p.vy);
      ctx.rotate(sp > 0.05 ? Math.atan2(p.vy, p.vx) : (p.rest ??= rand(-0.3, 0.3)));
      if (kind === 'shrimp') {
        ctx.lineWidth = sz * 0.55; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, sz * 1.1, Math.PI * 0.15, Math.PI * 1.05); ctx.stroke();
      } else {
        const l = sz * (kind === 'salmon' ? 2.6 : 2.1);
        ctx.beginPath(); ctx.ellipse(0, 0, l, sz * 0.55, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-l * 0.85, 0); ctx.lineTo(-l * 1.45, -sz * 0.7); ctx.lineTo(-l * 1.45, sz * 0.7); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  };

  const decor = (t, f) => {
    ctx.lineWidth = 1;
    if (mode === 'net') {
      const k = Math.max(0.22, 1 - (t - since) / 7000) * 1.12;
      ctx.strokeStyle = 'rgb(236 235 228 / .28)'; ctx.setLineDash([2, 6]);
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    }
    if (mode === 'cage' || mode === 'crowded' || mode === 'pump') {
      const k = mode === 'cage' ? 1.06 : 0.8;
      ctx.strokeStyle = 'rgb(236 235 228 / .22)'; ctx.setLineDash([1, 5]);
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    }
    if (mode === 'tank' || mode === 'pond' || mode === 'ice') {
      const c = mode === 'pond' ? 1.25 : 1;
      ctx.strokeStyle = 'rgb(236 235 228 / .18)';
      ctx.strokeRect(f.x - f.r * 1.22 * c, f.y - f.r * 0.92 * c, f.r * 2.44 * c, f.r * 1.84 * c);
    }
    if (mode === 'rope' || mode === 'haul') {
      const lift = mode === 'haul' ? Math.min(1, (t - since) / 9000) * (f.y + f.r * 1.4) : 0;
      ctx.strokeStyle = 'rgb(236 235 228 / .2)';
      for (let i = 0; i < 5; i++) {
        const x = f.x + (i - 2) * f.r * 0.42 + Math.sin(t * 0.0007 + i) * 6;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, f.y + f.r * 1.2 - lift); ctx.stroke();
      }
    }
    if (mode === 'deck') { ctx.strokeStyle = 'rgb(236 235 228 / .25)'; ctx.beginPath(); ctx.moveTo(f.x - f.r * 1.6, f.y + f.r * 1.2); ctx.lineTo(f.x + f.r * 1.6, f.y + f.r * 1.2); ctx.stroke(); }
    // bubbles from the pot
    ctx.strokeStyle = 'rgb(255 214 190 / .35)';
    bubbles = bubbles.filter(b => (b.y -= b.v) > -10);
    for (const b of bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, 2.5, 0, TAU); ctx.stroke(); }
  };

  const step = t => {
    const f = focus(), m = modes[mode] || modes.school;
    for (const p of ps) {
      if (p.gone) continue;
      const [tx, ty] = m(p, t, f);
      const ease = mode === 'deck' || mode === 'field' ? 0.2 : 0.06;
      p.vx += (tx - p.vx) * ease; p.vy += (ty - p.vy) * ease;
      p.x += p.vx; p.y += p.vy;
    }
  };

  const draw = t => {
    ctx.clearRect(0, 0, w, h);
    const f = focus();
    decor(t, f);
    const base = tint();
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      if (p.gone || p.you) continue;
      glyph(p, base + (0.18 + p.depth * 0.42) * p.alpha + ')');
    }
    const you = ps[0];
    if (you && !you.gone) {
      ctx.save(); ctx.shadowColor = 'rgb(117 197 119 / .9)'; ctx.shadowBlur = 14;
      glyph(you, `rgb(117 197 119 / ${Math.max(0.5, you.alpha)})`); ctx.restore();
    }
  };

  const loop = t => { step(t); draw(t); raf = running ? requestAnimationFrame(loop) : 0; };

  const settle = () => { // for reduced motion: jump straight to where the scene ends up, then draw once
    const t0 = performance.now();
    for (let i = 0; i < 420; i++) step(t0 + i * 40);
    draw(t0 + 420 * 40);
  };

  const ro = new ResizeObserver(() => { const had = ps.length; size(); if (!had) populate(); reduced && settle(); });
  ro.observe(canvas);

  return {
    set(next) {
      if (next.kind && next.kind !== kind) { kind = next.kind; size(); populate(); }
      if (next.mode && next.mode !== mode) { mode = next.mode; since = performance.now(); if (mode !== 'pot') bubbles = []; }
      if (next.reset) { size(); populate(); since = performance.now(); }
      if (reduced) settle();
    },
    start() { if (reduced) { if (!ps.length) { size(); populate(); } settle(); return; } if (!running) { running = true; if (!ps.length) { size(); populate(); } raf = requestAnimationFrame(loop); } },
    stop() { running = false; cancelAnimationFrame(raf); },
  };
}
