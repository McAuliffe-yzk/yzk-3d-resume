// Lightweight 2D Canvas fallback & instant pre-WebGL view using the 4 bespoke island plates.
import {departurePoints, planJourney} from './trip.js';
import {Vector3} from './three.module.min.js';
import {asset, starPositions, stages} from './stories.js';
import {walks, walkingSurface} from './walkways.js';
import {spaceProjections} from './space-projections.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function createMapStill(host) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {display: 'block', width: '100%', height: '100%', pointerEvents: 'none'});
  host.append(canvas);
  const ctx = canvas.getContext('2d');

  const plates = stages.map((_, i) => {
    const img = new Image();
    img.src = asset('space-island-' + i);
    return img;
  });
  const sky = new Image();
  sky.src = asset('deep-space');

  const surfaces = walks.map(walkingSurface);
  const ports = departurePoints(walks);
  let marks = [], w = 1, h = 1;

  function render(progress = 0, yaw = 0, pitch = 0, zoom = 1, clock = 0, selection = null, flight = null) {
    const rect = host.getBoundingClientRect();
    w = rect.width || host.clientWidth || 1;
    h = rect.height || host.clientHeight || 1;
    const dpr = Math.min(1.5, globalThis.devicePixelRatio || 1);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    if (!ctx) return [];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (sky.complete && sky.naturalWidth > 0) {
      const s = Math.max(w / sky.naturalWidth, h / sky.naturalHeight);
      const sw = sky.naturalWidth * s, sh = sky.naturalHeight * s;
      ctx.drawImage(sky, (w - sw) * 0.5, (h - sh) * 0.5, sw, sh);
    } else {
      ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, w, h);
    }

    const idx = clamp(Math.round(progress), 0, stages.length - 1);
    const frac = progress - Math.floor(progress);
    const img = plates[idx];
    const narrow = w <= 740 && h > w;
    const cx = (narrow ? 0.5 : 0.60) * w - yaw * 40;
    const cy = (narrow ? 0.52 : 0.48) * h + pitch * 30;
    const maxW = Math.min(w * (narrow ? 0.92 : 0.68), 860) * zoom;
    const maxH = h * 0.72 * zoom;
    let dw = maxW, dh = maxW * 0.66;
    if (img.complete && img.naturalWidth > 0) {
      const s = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
      dw = img.naturalWidth * s; dh = img.naturalHeight * s;
      ctx.save();
      ctx.globalAlpha = flight ? Math.max(0.35, 1 - Math.sin(Math.PI * frac) * 0.5) : 1;
      ctx.drawImage(img, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
      ctx.restore();
    }

    // Draw clickable luminous hotspot markers when WebGL is unavailable or warming up
    const proj = spaceProjections[idx];
    marks = [];
    if (!flight && proj) {
      const pulse = 0.5 + 0.5 * Math.sin(clock * 3.2);
      for (const item of proj.objects) {
        const x = cx + (item.u - 0.5) * dw;
        const y = cy + (item.v - 0.5) * dh;
        marks.push({id: item.id, x, y, u: x / w, v: y / h});
        const active = selection?.id === item.id;
        ctx.beginPath();
        ctx.arc(x, y, active ? 10 : 6.5 + pulse * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = active ? 'rgba(255,224,158,0.34)' : 'rgba(130,226,255,0.20)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, active ? 4.2 : 3.0, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#ffe2a6' : '#a8ecff';
        ctx.fill();
      }
    }
    return marks;
  }

  function pick(x, y) {
    let best = null, bestD = 26;
    for (const m of marks) {
      const d = Math.hypot(m.x - x, m.y - y);
      if (d < bestD) { bestD = d; best = m.id; }
    }
    return best;
  }

  function journey(from, to) { return planJourney(from, to, () => 1.5); }
  return {
    render, pick, journey,
    settle() {},
    walkToObject() { return false; },
    walkGround() { return false; },
    moveActor() { return false; },
    setOutfitOverride() {},
    pickIsland() { return null; }
  };
}
