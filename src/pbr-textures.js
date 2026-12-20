// Procedural Canvas PBR Texture Factory (Albedo + Bump/Normal + Roughness detail)
// Gives every architectural surface authentic stone paving, crimson brickwork,
// corrugated Chinese roof tiles, dark brushed titanium tech panels, temple mandala stones,
// and warm wood grain — eliminating the "flat plastic box" look with zero external files.

import * as T from './three.module.min.js';

const cache = new Map();

function makeCanvas(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function wrapTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor) tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildPair(key, w, h, repeatX, repeatY, drawFn) {
  const fullKey = `${key}_${repeatX}_${repeatY}`;
  if (cache.has(fullKey)) return cache.get(fullKey);
  const cCol = makeCanvas(w, h), cBmp = makeCanvas(w, h);
  if (!cCol || !cBmp) return {map: null, bumpMap: null};
  drawFn(cCol.getContext('2d'), cBmp.getContext('2d'), w, h);
  const pair = {
    map: wrapTex(cCol, repeatX, repeatY, true),
    bumpMap: wrapTex(cBmp, repeatX, repeatY, false)
  };
  cache.set(fullKey, pair);
  return pair;
}

// 1. Weathered Courtyard Flagstone Paving (SCU Warm Sandstone / ZJU Bluestone)
export function flagstoneMaps(variant = 'warm', rx = 4, ry = 3) {
  return buildPair('flagstone_' + variant, 512, 512, rx, ry, (c, b, w, h) => {
    const rng = seeded(variant === 'warm' ? 101 : 202);
    const warm = variant === 'warm';
    c.fillStyle = warm ? '#6e6050' : '#4a5768';
    c.fillRect(0, 0, w, h);
    b.fillStyle = '#222222';
    b.fillRect(0, 0, w, h);

    const rows = 4, cols = 4, rw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (rw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * rw + off + 4, y = r * rh + 4, sw = rw - 8, sh = rh - 8;
        const v = (rng() - 0.5) * 20;
        const base = warm ? [204 + v, 189 + v * 0.9, 165 + v * 0.8] : [182 + v, 194 + v, 208 + v];
        c.fillStyle = `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`;
        c.fillRect(x, y, sw, sh);
        // Subtle bevel highlight & stone wear
        c.strokeStyle = `rgba(255,250,240,0.18)`; c.lineWidth = 2;
        c.strokeRect(x + 1, y + 1, sw - 2, sh - 2);
        const bv = (175 + (rng() - 0.5) * 40) | 0;
        b.fillStyle = `rgb(${bv},${bv},${bv})`;
        b.fillRect(x, y, sw, sh);
        // Fine mineral speckles
        for (let k = 0; k < 28; k++) {
          const sx = x + rng() * sw, sy = y + rng() * sh, sz = 1 + rng() * 3;
          c.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(20,16,12,0.10)';
          c.fillRect(sx, sy, sz, sz);
        }
      }
    }
  });
}

// 2. Traditional Chinese / Academic Red Brickwork (SCU Red Gate + ZJU South Gate)
export function redBrickMaps(tone = 'crimson', rx = 2, ry = 2) {
  return buildPair('brick_' + tone, 512, 512, rx, ry, (c, b, w, h) => {
    const rng = seeded(tone === 'crimson' ? 303 : 404);
    c.fillStyle = tone === 'crimson' ? '#581518' : '#7b6f63';
    c.fillRect(0, 0, w, h);
    b.fillStyle = '#262626';
    b.fillRect(0, 0, w, h);

    const rows = 10, cols = 5, rw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (rw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * rw + off + 3, y = r * rh + 3, sw = rw - 6, sh = rh - 6;
        const v = (rng() - 0.5) * 24;
        const rgb = tone === 'crimson'
          ? [164 + v, 30 + v * 0.4, 34 + v * 0.4]
          : [158 + v, 62 + v * 0.5, 56 + v * 0.5];
        c.fillStyle = `rgb(${Math.max(20, rgb[0]) | 0},${Math.max(12, rgb[1]) | 0},${Math.max(12, rgb[2]) | 0})`;
        c.fillRect(x, y, sw, sh);
        const bv = (185 + (rng() - 0.5) * 35) | 0;
        b.fillStyle = `rgb(${bv},${bv},${bv})`;
        b.fillRect(x, y, sw, sh);
      }
    }
  });
}

// 3. Corrugated Chinese Slate-Blue Glazed Roof Tiles ("青瓦瓦楞")
export function roofTileMaps(rx = 3, ry = 2) {
  return buildPair('rooftile', 512, 512, rx, ry, (c, b, w, h) => {
    const cols = 16, cw = w / cols;
    for (let i = 0; i < cols; i++) {
      const x = i * cw;
      const gCol = c.createLinearGradient(x, 0, x + cw, 0);
      gCol.addColorStop(0, '#1c2834');
      gCol.addColorStop(0.28, '#3d5163');
      gCol.addColorStop(0.50, '#50677c');
      gCol.addColorStop(0.76, '#2d3e4e');
      gCol.addColorStop(1, '#192430');
      c.fillStyle = gCol; c.fillRect(x, 0, cw + 1, h);

      const gBmp = b.createLinearGradient(x, 0, x + cw, 0);
      gBmp.addColorStop(0, '#222222');
      gBmp.addColorStop(0.5, '#f0f0f0');
      gBmp.addColorStop(1, '#222222');
      b.fillStyle = gBmp; b.fillRect(x, 0, cw + 1, h);
    }
    // Horizontal tile overlap shadow seams
    for (let y = 0; y < h; y += 64) {
      c.fillStyle = 'rgba(8,14,22,0.48)'; c.fillRect(0, y, w, 6);
      c.fillStyle = 'rgba(180,210,235,0.16)'; c.fillRect(0, y + 6, w, 3);
      b.fillStyle = '#181818'; b.fillRect(0, y, w, 5);
    }
  });
}

// 4. Sleek Dark Obsidian-Titanium Architectural Tech Deck (Startup & ByteDance)
export function techDeckMaps(tint = 'navy', rx = 4, ry = 3) {
  return buildPair('techdeck_' + tint, 512, 512, rx, ry, (c, b, w, h) => {
    const rng = seeded(tint === 'navy' ? 505 : 606);
    c.fillStyle = tint === 'navy' ? '#131d2e' : '#112030';
    c.fillRect(0, 0, w, h);
    b.fillStyle = '#303030'; b.fillRect(0, 0, w, h);

    const step = 128;
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const x = col * step + 3, y = r * step + 3, s = step - 6;
        const v = (rng() - 0.5) * 10;
        const base = tint === 'navy' ? [34 + v, 47 + v, 66 + v] : [29 + v, 48 + v, 68 + v];
        c.fillStyle = `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`;
        c.fillRect(x, y, s, s);
        // Subtle brushed hairline + corner micro-fastener dots
        c.strokeStyle = 'rgba(130,210,255,0.14)'; c.lineWidth = 1.5;
        c.strokeRect(x + 1, y + 1, s - 2, s - 2);
        c.fillStyle = 'rgba(140,224,255,0.28)';
        for (const [dx, dy] of [[8, 8], [s - 10, 8], [8, s - 10], [s - 10, s - 10]]) c.fillRect(x + dx, y + dy, 3, 3);
        b.fillStyle = '#c8c8c8'; b.fillRect(x, y, s, s);
      }
    }
  });
}

// 5. Ancient Carved Octagonal Temple Mandala Stone (Time Library)
export function mandalaStoneMaps() {
  return buildPair('mandala', 512, 512, 1, 1, (c, b, w, h) => {
    const cx = w / 2, cy = h / 2;
    const g = c.createRadialGradient(cx, cy, 18, cx, cy, 256);
    g.addColorStop(0, '#364454');
    g.addColorStop(0.55, '#4b5b6c');
    g.addColorStop(1, '#2c3847');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    b.fillStyle = '#999999'; b.fillRect(0, 0, w, h);

    // Concentric carved rings & inlaid gilded brass geometry
    for (const [rad, col, lw] of [[236, '#b89452', 5], [192, '#222d3a', 6], [148, '#d4af64', 4], [104, '#222d3a', 5], [64, '#7cd8f0', 3]]) {
      c.strokeStyle = col; c.lineWidth = lw;
      c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.stroke();
      b.strokeStyle = '#202020'; b.lineWidth = lw + 2;
      b.beginPath(); b.arc(cx, cy, rad, 0, Math.PI * 2); b.stroke();
    }
    // 16 radial flagstone joints + subtle compass petals
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      c.strokeStyle = i % 2 === 0 ? 'rgba(218,180,104,0.45)' : 'rgba(20,28,38,0.65)';
      c.lineWidth = i % 2 === 0 ? 3 : 2;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64);
      c.lineTo(cx + Math.cos(a) * 246, cy + Math.sin(a) * 246);
      c.stroke();
      b.strokeStyle = '#222222'; b.lineWidth = 3;
      b.beginPath();
      b.moveTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64);
      b.lineTo(cx + Math.cos(a) * 246, cy + Math.sin(a) * 246);
      b.stroke();
    }
  });
}

// 6. Warm Timber / Carved Wood Grain (Book Shrines & Traditional Accents)
export function woodGrainMaps(rx = 1, ry = 1) {
  return buildPair('woodgrain', 256, 256, rx, ry, (c, b, w, h) => {
    c.fillStyle = '#4e3123'; c.fillRect(0, 0, w, h);
    b.fillStyle = '#888888'; b.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const wave = Math.sin(y * 0.14) * 12;
      c.fillStyle = y % 6 === 0 ? `rgba(32,18,12,0.34)` : `rgba(118,78,52,0.22)`;
      c.fillRect(0, y, w, 2);
      b.fillStyle = y % 6 === 0 ? '#555555' : '#b2b2b2';
      b.fillRect(0, y + (wave > 0 ? 0 : 1), w, 2);
    }
  });
}
