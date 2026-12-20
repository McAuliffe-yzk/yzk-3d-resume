import {author, works, channels, pad} from './studio-catalog.js';
import {photoUrl} from './photo-tex.js';

const posterCache = new Map();

function drawCoverImage(ctx, img, W, H, yBottom = H) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const s = Math.max(W / iw, yBottom / ih);
  const dw = iw * s, dh = ih * s;
  ctx.drawImage(img, (W - dw) * 0.5, (yBottom - dh) * 0.5, dw, dh);
}

function paintPosterFrame(ctx, item, index, W, H, img) {
  const g = ctx.createRadialGradient(W * 0.62, H * 0.42, 18, W * 0.52, H * 0.52, W * 0.68);
  g.addColorStop(0, (item.color || '#6ce8ff') + '44');
  g.addColorStop(0.55, '#101a2c');
  g.addColorStop(1, '#070b15');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    drawCoverImage(ctx, img, W, H, H);
    ctx.restore();
  }

  // Editorial bottom gradient vignette + crisp caption
  const fade = ctx.createLinearGradient(0, H - 190, 0, H);
  fade.addColorStop(0, 'rgba(6,11,22,0)');
  fade.addColorStop(0.42, 'rgba(6,11,22,0.72)');
  fade.addColorStop(1, 'rgba(6,11,22,0.95)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, H - 190, W, 190);

  ctx.fillStyle = item.color || '#7ae8ff';
  ctx.font = '700 15px ui-monospace, Menlo, monospace';
  ctx.fillText(pad(index + 1) + '  /  ' + item.title.toUpperCase() + (item.video ? '  ·  ▶ 含实拍视频' : ''), 38, H - 82);
  ctx.fillStyle = '#f5fbff';
  ctx.font = '700 32px "PingFang SC", "Avenir Next", sans-serif';
  ctx.fillText(item.name, 38, H - 36);
}

export function poster(index, onLoad) {
  const item = works[index];
  if (posterCache.has(item.key)) return posterCache.get(item.key);
  const c = document.createElement('canvas');
  c.width = 720; c.height = 518;
  const ctx = c.getContext('2d');
  paintPosterFrame(ctx, item, index, c.width, c.height, null);

  if (item.photo && typeof Image !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      paintPosterFrame(ctx, item, index, c.width, c.height, img);
      onLoad?.();
    };
    img.src = photoUrl(item.photo);
  }
  posterCache.set(item.key, c);
  return c;
}

export function drawChannel(canvas, index, onReady) {
  const ch = channels[index];
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  function render(img) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, ch.color);
    g.addColorStop(1, '#09111e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.72;
      drawCoverImage(ctx, img, W, H, H);
      ctx.restore();
      const shade = ctx.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, 'rgba(8,14,26,0.58)');
      shade.addColorStop(0.55, 'rgba(8,14,26,0.28)');
      shade.addColorStop(1, 'rgba(8,14,26,0.88)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);

    ctx.strokeStyle = ch.light; ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, W - 28, H - 28);

    ctx.fillStyle = ch.light;
    ctx.font = '700 17px ui-monospace, Menlo, monospace';
    ctx.fillText('CH ' + pad(index + 1) + ' · ' + ch.en, 28, 48);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 38px "PingFang SC", sans-serif';
    ctx.fillText(ch.name, 28, H - 56);

    ctx.fillStyle = 'rgba(235,248,255,0.88)';
    ctx.font = '600 16px "PingFang SC", sans-serif';
    ctx.fillText('@' + author + (ch.id === 'douyin' ? ' · 11.3w粉' : ''), 28, H - 26);
  }

  render(null);
  if (ch.photo && typeof Image !== 'undefined') {
    const img = new Image();
    img.onload = () => { render(img); onReady?.(); };
    img.src = photoUrl(ch.photo);
  }
}

export function channelCanvas(index, onReady) {
  const c = document.createElement('canvas');
  c.width = 360; c.height = 272;
  drawChannel(c, index, onReady);
  return c;
}

export function drawMarquee(ctx, W, H, time) {
  ctx.save();
  const bar = ctx.createLinearGradient(0, H - 96, 0, H);
  bar.addColorStop(0, 'rgba(7,13,24,0)');
  bar.addColorStop(1, 'rgba(7,13,24,0.88)');
  ctx.fillStyle = bar;
  ctx.fillRect(0, H - 96, W, 96);

  ctx.fillStyle = '#7ce8ff';
  ctx.font = '700 18px ui-monospace, Menlo, monospace';
  ctx.fillText('YAN ZIKUN CINEMA · CLICK SCREEN FOR VIDEOS & 09 WORKS', 34, H - 56);

  const idx = Math.floor(time / 2.6) % works.length;
  const item = works[idx];
  ctx.fillStyle = '#f2fbff';
  ctx.font = '700 28px "PingFang SC", sans-serif';
  ctx.fillText(pad(idx + 1) + '  ' + item.name + ' · ' + item.category, 34, H - 20);
  ctx.restore();
}
