// Six-island Blue-White Luminous Time River Route Chart ("六岛御剑航线图")
const wide = [[.10, .62], [.26, .27], [.42, .62], [.58, .27], [.74, .62], [.90, .29]];
const narrow = [[.27, .10], [.73, .25], [.27, .41], [.73, .57], [.27, .73], [.72, .88]];
const tau = Math.PI * 2;

function curve(a, b, portrait) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const c = portrait ? [a[0] + dx * .18, a[1] + dy * .75] : [a[0] + dx * .48, a[1] + dy * .08];
  const d = portrait ? [a[0] + dx * .86, a[1] + dy * .19] : [a[0] + dx * .48, a[1] + dy * .90];
  return t => {
    const s = 1 - t;
    return [
      s * s * s * a[0] + 3 * s * s * t * c[0] + 3 * s * t * t * d[0] + t * t * t * b[0],
      s * s * s * a[1] + 3 * s * s * t * c[1] + 3 * s * t * t * d[1] + t * t * t * b[1]
    ];
  };
}

function twinkle(ctx, x, y, r, alpha) {
  ctx.fillStyle = 'rgba(215,244,255,' + alpha + ')';
  ctx.beginPath(); ctx.arc(x, y, r * .55, 0, tau); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - r * 2.3, y); ctx.quadraticCurveTo(x, y - .19 * r, x, y - r * 2.9);
  ctx.quadraticCurveTo(x + .16 * r, y, x + r * 2.3, y); ctx.quadraticCurveTo(x, y + .14 * r, x, y + r * 2.9);
  ctx.quadraticCurveTo(x - .14 * r, y, x - r * 2.3, y); ctx.fill();
}

export function createRouteChart(dialog, stages, asset, travel) {
  const field = dialog.querySelector('#chart-field'), canvas = dialog.querySelector('canvas'), ctx = canvas.getContext('2d');
  const close = dialog.querySelector('#close-chart'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stops = stages.map((s, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chart-stop';
    b.setAttribute('aria-label', '前往' + s.title + '，' + s.period);
    const img = new Image(); img.src = asset('space-island-' + i); img.alt = ''; img.decoding = 'async'; img.draggable = false;
    const date = document.createElement('span'); date.textContent = s.pillar + ' · ' + s.period;
    const name = document.createElement('b'); name.textContent = s.title; b.append(img, date, name); field.append(b);
    b.onclick = () => { dialog.close(); travel(i); }; return b;
  });
  let active = 0, frame = 0, lastDraw = -Infinity, lastLayout = '';
  const fract = n => n - Math.floor(n), noise = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);
  const stars = Array.from({length: 130}, (_, i) => [noise(i * 3), noise(i * 3 + 1), noise(i * 3 + 2)]);
  function background(w, h, seconds) {
    for (const [u, v, q] of stars) {
      const x = u * w, y = v * h, alpha = (.16 + .56 * q) * (.85 + .15 * Math.sin(seconds * .52 + u * 21));
      if (q > .945) { twinkle(ctx, x, y, 1.05 + q * .38, alpha); continue; }
      ctx.fillStyle = (q > .64 ? 'rgba(130,228,255,' : 'rgba(220,242,255,') + alpha + ')';
      ctx.beginPath(); ctx.arc(x, y, q * .68 + .35, 0, tau); ctx.fill();
    }
  }
  function course(a, b, index, portrait, seconds) {
    const sample = curve(a, b, portrait), ps = Array.from({length: 39}, (_, i) => sample(i / 38));
    const g = ctx.createLinearGradient(...a, ...b);
    g.addColorStop(0, '#62d8ff00'); g.addColorStop(.18, '#66d6ff75'); g.addColorStop(.52, '#e4f8ffc2'); g.addColorStop(.82, '#6edcff7a'); g.addColorStop(1, '#82e6ff00');
    const flank = [[], []];
    ps.forEach(([x, y], j) => {
      const next = ps[Math.min(38, j + 1)], last = ps[Math.max(0, j - 1)], dx = next[0] - last[0], dy = next[1] - last[1];
      const norm = Math.hypot(dx, dy) || 1, half = .14 + 1.35 * Math.sin(j * Math.PI / 38) ** 1.6;
      for (let i = 0; i < 2; i++) { const side = i ? 1 : -1; flank[i].push([x - side * dy / norm * half, y + side * dx / norm * half]); }
    });
    ctx.beginPath(); const edges = [...flank[0], ...flank[1].reverse()];
    edges.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = g; ctx.shadowColor = '#7ce8ff99'; ctx.shadowBlur = 7; ctx.fill(); ctx.shadowBlur = 0;
    const t = reduce.matches ? .45 : fract(seconds * .09 + index * .21 + .2);
    for (let j = 0; j < 16; j++) {
      const age = (15 - j) / 16, u = t - age * .12; if (u < .06 || u > .94) continue;
      const [x, y] = sample(u); ctx.fillStyle = 'rgba(205,248,255,' + (.04 + (1 - age) * .56) + ')';
      ctx.beginPath(); ctx.arc(x, y, .42 + (1 - age) * .85, 0, tau); ctx.fill();
    }
    if (t > .12 && t < .88) { const [x, y] = sample(t); twinkle(ctx, x, y, 1.65, .96); }
  }
  function draw(now) {
    if (!dialog.open) return;
    if (!reduce.matches) frame = requestAnimationFrame(draw);
    if (now - lastDraw < 65) return; lastDraw = now;
    const w = field.clientWidth, h = field.clientHeight; if (!w || !h) return;
    const portrait = w < h * 1.04, layout = portrait ? narrow : wide, layoutName = portrait ? 'portrait' : 'wide';
    if (layoutName !== lastLayout) {
      lastLayout = layoutName; field.dataset.layout = layoutName;
      stops.forEach((b, i) => { b.style.left = layout[i][0] * 100 + '%'; b.style.top = layout[i][1] * 100 + '%'; });
    }
    if (!ctx) return;
    const dpr = Math.min(globalThis.devicePixelRatio || 1, 2), pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const seconds = reduce.matches ? 0 : now * .001; background(w, h, seconds);
    const pts = layout.map(([x, y]) => [x * w, y * h]);
    for (let i = 0; i < pts.length - 1; i++) course(pts[i], pts[i + 1], i, portrait, seconds);
    const [x, y] = pts[active], radius = Math.min(portrait ? w * .11 : w * .058, h * .155);
    ctx.strokeStyle = '#8eeeff85'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(x, y + radius * .37, radius, radius * .23, 0, .16, 2.51); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y + radius * .37, radius, radius * .23, 0, 3.20, 5.93); ctx.stroke();
  }
  function repaint() {
    if (!dialog.open) return; cancelAnimationFrame(frame); lastDraw = -Infinity; draw(performance.now());
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(repaint).observe(field);
  reduce.addEventListener?.('change', repaint);
  close.onclick = () => dialog.close(); dialog.addEventListener('close', () => cancelAnimationFrame(frame));
  return {
    open(i) {
      active = i; stops.forEach((b, n) => { b.toggleAttribute('data-current', i === n); if (i === n) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); });
      if (!dialog.open) dialog.showModal(); close.focus({preventScroll: true}); repaint();
    }
  };
}
