import {createGallery} from './studio-gallery.js';
import {studioIds, works, channels, filmstripPhotos, startupCinemaKey} from './studio-catalog.js';
import {asset, stages} from './stories.js';
import {createRouteChart} from './route-chart.js';
import {createMapStill} from './space-still.js';
import {createAudio} from './audio.js';
import {photoUrl} from './photo-tex.js';

const $ = id => document.getElementById(id);
const site = $('atlas'), view = $('viewport'), note = $('note'), tip = $('tip'), sheet = $('sheet'), lightbox = $('lightbox'), filmstrip = $('filmstrip'), recruiter = $('recruiter'), portfolio2d = $('portfolio2d');
const buttons = [...document.querySelectorAll('[data-stop]')];
const letters = ['Sichuan Univ.', 'Zhejiang Univ.', 'Creator Studio', 'Prompt Master', 'Time Library', 'ByteDance · Next'];
const color = ['#ffcb94', '#7ce0ff', '#a8f2ff', '#ffd684', '#e8d29c', '#74f5e4'];
const outfitNames = ['随岛换装', '川大校服', '浙大科研', '偏光导演', '星匣创业', '藏书青衫', '字节极客', '踏剑飞行'];
const MAX_STAGE = stages.length - 1;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
const reduced = matchMedia('(prefers-reduced-motion: reduce)'), coarse = matchMedia('(pointer: coarse)');

function linkedStage() {
  const hash = location.hash.slice(1);
  return Math.max(0, stages.findIndex(s => s.id === hash));
}

const audio = createAudio();
['pointerdown', 'keydown', 'wheel'].forEach(ev => {
  window.addEventListener(ev, () => audio.unlock(), {once: true, passive: true});
});

let progress = linkedStage(), stage = progress, selection = null, flight = null, touring = false, tourDue = 0;
let yaw = 0, pitch = 0, zoom = 1, goalYaw = 0, goalPitch = 0, goalZoom = 1, world = null, worldState = 'new', marks = [];
let overview = 0, goalOverview = overview, onAscension = false, lastHint = '';
let filmStep = 0, outfitMode = 0, pendingSelect = null;
let lastMapDraw = -Infinity, lastFrame = 0, clock = 0, tipId = '', drag = null, wheelSum = 0, wheelTime = 0, wheelLock = 0;
let focusEntries = [], focusStage = -1, lastPointPos = '', lastKeyboard = null;
const pressed = new Set(), seen = new Set();
const STORAGE_KEY = 'yanzikun-islands-v3';

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  if (Array.isArray(saved)) for (const id of saved) seen.add(id);
} catch {}

site.style.setProperty('--spaceplate', 'url("' + asset('deep-space') + '")');
$('sheet-avatar').src = photoUrl('avatar-real');
$('recruiter-avatar').src = photoUrl('avatar-real');

// Populate the Left Vertical 35mm Filmstrip Reel with Yan Zikun's 10 personal photographs
const stripTrack = $('filmstrip-track');
filmstripPhotos.forEach(item => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'film-frame'; b.setAttribute('role', 'listitem');
  const img = document.createElement('img');
  img.src = photoUrl(item.key); img.alt = item.label; img.decoding = 'async';
  const cap = document.createElement('span'); cap.textContent = item.label;
  b.append(img, cap);
  b.onclick = () => openLightbox(item.key, '个人胶片 · ' + item.label);
  stripTrack.append(b);
});

// Start filmstrip collapsed on small mobile screens so 3D viewport remains spacious
if (innerWidth <= 740) {
  filmstrip.classList.add('collapsed');
  $('toggle-filmstrip').setAttribute('aria-pressed', 'false');
}
function setFilmstripOpen(open) {
  filmstrip.classList.toggle('collapsed', !open);
  $('toggle-filmstrip').setAttribute('aria-pressed', String(open));
}
$('toggle-filmstrip').onclick = () => setFilmstripOpen(filmstrip.classList.contains('collapsed'));
$('collapse-filmstrip').onclick = () => setFilmstripOpen(false);
// Prevent scrolling inside the filmstrip from triggering 3D island flight
filmstrip.addEventListener('wheel', e => e.stopPropagation(), {passive: true});

const gallery = createGallery(recordDiscovery, playing => audio.duck(playing));

function recordDiscovery(id) {
  if (seen.has(id)) return;
  seen.add(id);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen])); } catch {}
  updateCount();
}

const still = createMapStill($('mapStill'));
const currentMap = () => world || still;
const objects = () => stages[stage].objects;
function notePoint(id) { return marks.find(m => m.id === id); }
function updateCount() {
  const list = objects();
  $('count').textContent = '已探索 ' + list.filter(o => seen.has(o.id)).length + ' / ' + list.length;
}
function writeHash(n) { try { history.replaceState(null, '', '#' + stages[n].id); } catch {} }

function setChapter(n) {
  stage = n; const data = stages[n];
  audio.setStage(n);
  $('period').textContent = data.period; $('place').textContent = data.place;
  $('chapter-title').textContent = data.title; $('display-title').textContent = letters[n];
  site.style.setProperty('--peach', color[n]);
  buttons.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));

  // Show official circular SCU / ZJU / ByteDance emblem next to chapter display title!
  const logoEl = $('chapter-logo');
  if (data.logo) {
    logoEl.src = photoUrl(data.logo);
    logoEl.alt = data.title + '标识';
    logoEl.hidden = false;
  } else {
    logoEl.hidden = true;
  }

  updateCount();
  if (focusStage === stage) return;
  focusStage = stage;
  const cue = $('studio-cue');
  if (stage === 2) {
    cue.hidden = false; cue.textContent = '点巨幕打开「创作者 IP 战绩墙」 · 点左侧四屏直达各平台主页';
  } else if (stage === 3) {
    cue.hidden = false; cue.textContent = '点击正面「提示词大师大放映厅」进入「AI 产品评审厅」播放双实录视频';
  } else if (stage === 4) {
    cue.hidden = false; cue.textContent = '点击中央巨大转经筒加速运转 · 拜访四座思想藏书碑';
  } else {
    cue.hidden = true;
  }
  $('focus-objects').replaceChildren();
  focusEntries = objects().map(o => {
    const b = document.createElement('button');
    b.className = 'focus-object'; b.textContent = o.name; b.setAttribute('aria-label', '探索' + o.name);
    b.onclick = () => { lastKeyboard = b; select(o.id); };
    $('focus-objects').append(b); return {o, b};
  });
  updateHint();
}

function updateHint() {
  const hint = flight
    ? (flight.kind === 'ascend' ? '正在御剑登临 凌云飞升台' : '正在前往 ' + stages[flight.to].title)
    : onAscension
      ? '拖动环瞰六岛星环 · 点击下方任意岛屿御剑直降'
      : (coarse.matches ? '拖动环看 · 轻触岛上物件' : '拖动环看 · 点物件探索 · 滚轮切换岛屿');
  if (lastHint !== hint) { $('hint').textContent = hint; lastHint = hint; }
}

const ascPinsEl = $('ascension-pins');
const ascPinButtons = stages.map((s, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'asc-pin';
  const idx = document.createElement('i'); idx.textContent = '0' + (i + 1);
  const name = document.createElement('span'); name.textContent = s.title;
  b.append(idx, name);
  b.onclick = () => go(i);
  ascPinsEl.append(b);
  return b;
});

function syncAscensionUI() {
  const btn = $('toggle-ascension'), lbl = $('ascension-label');
  btn.setAttribute('aria-pressed', String(onAscension));
  lbl.textContent = onAscension ? '返回岛屿' : '飞升台';
  site.dataset.view = onAscension ? 'ascension' : 'island';
  ascPinsEl.hidden = !onAscension || !!flight;
  if (onAscension) {
    $('period').textContent = '全景俯瞰';
    $('place').textContent = '凌云飞升台 · 六岛星环';
    $('display-title').textContent = 'Ascension.';
    $('chapter-title').textContent = '凌云飞升台';
    $('count').textContent = '六岛全景 · 点击直降';
    $('chapter-logo').hidden = true;
    $('studio-cue').hidden = true;
    buttons.forEach(b => b.removeAttribute('aria-current'));
  } else {
    focusStage = -1;
    setChapter(stage);
  }
  updateHint();
}

function toggleAscension(instant = false) {
  if (flight) return;
  if (gallery.open) gallery.close();
  if (lightbox.open) lightbox.close();
  if (recruiter.open) recruiter.close();
  if (portfolio2d.open) close2D();
  if (sheet.open) sheet.close();
  if ($('chart').open) $('chart').close();
  closeNote(); hideTip(); showTour(false); pressed.clear();
  if (onAscension) {
    go(stage);
    return;
  }
  audio.unlock(); audio.flightStart();
  goalYaw = 0; goalPitch = 0; goalZoom = 1;
  if (instant || reduced.matches) {
    onAscension = true; overview = goalOverview = 1; flight = null;
    syncAscensionUI(); ensureWorld();
    return;
  }
  flight = {kind: 'ascend', from: stage, to: stage, start: performance.now(), duration: 2150, u: 0};
  goalOverview = 1; updateHint(); ensureWorld();
}

function approachIsland() { if (!onAscension) goalOverview = 0; updateHint(); }
function resetOverview() {
  if (flight) return;
  closeNote(); showTour(false); goalYaw = goalPitch = 0; goalZoom = 1;
  if (!onAscension) goalOverview = 0;
  updateHint();
}
function showTour(on) {
  touring = on; $('tour').setAttribute('aria-pressed', String(on));
  $('tour').querySelector('span').textContent = on ? '暂停' : '漫游';
}
function closeNote(restore = false) {
  const old = selection; selection = null; note.hidden = true; $('anchor-dot').hidden = $('leader').hidden = true;
  if (old) document.body.classList.remove('has-note');
  if (restore && lastKeyboard?.isConnected) lastKeyboard.focus({preventScroll: true});
  lastPointPos = '';
}

function openLightbox(photoKey, caption) {
  $('lightbox-img').src = photoUrl(photoKey);
  $('lightbox-cap').textContent = caption || '';
  if (!lightbox.open) lightbox.showModal();
}

function select(id) {
  if (flight || gallery.open || sheet.open || $('chart').open || lightbox.open || recruiter.open || portfolio2d.open) return;
  const o = objects().find(item => item.id === id); if (!o) return;
  audio.unlock();
  audio.interact(id);
  approachIsland(); showTour(false); hideTip();
  const repeat = selection?.id === id ? (selection.repeat || 0) + 1 : 0;
  if ((stage === 2 || stage === 3) && studioIds.has(id)) {
    closeNote(); pressed.clear(); currentMap().walkToObject(id);
    gallery.show(id, notePoint(id), lastKeyboard); return;
  }
  let response = o.fxLabels?.[repeat % o.fxLabels.length] || o.fxLabel;
  let memoryReel = false;
  if (stage === 2) {
    if (id === 'slate') { filmStep = 1; response = '第一镜打板完成！点击轨道摄影机，拍下这一镜。'; }
    if (id === 'camera' && filmStep >= 1) { filmStep = 2; response = '已收镜！点击右侧胶片放映机，上银幕看回忆短片。'; }
    if (id === 'projector') {
      memoryReel = filmStep === 2;
      response = memoryReel ? '正在放映《偏光之路》 · 时空回忆短片' : '放映机已启动。依次点场记板与摄影机，可解锁回忆短片。';
    }
  }
  selection = {id, active: true, repeat, memoryReel};
  currentMap().walkToObject(id);
  recordDiscovery(id);
  $('category').textContent = o.category; $('object-title').textContent = o.name;
  $('copy').textContent = o.copy; $('fx-label').textContent = response;

  const mWrap = $('note-metrics');
  if (o.metrics && o.metrics.length) {
    mWrap.replaceChildren(...o.metrics.map(m => {
      const cell = document.createElement('div');
      const v = document.createElement('b'); v.textContent = m.v;
      const l = document.createElement('span'); l.textContent = m.l;
      cell.append(v, l);
      return cell;
    }));
    mWrap.hidden = false;
  } else {
    mWrap.replaceChildren();
    mWrap.hidden = true;
  }

  const pWrap = $('note-photo-wrap'), pImg = $('note-photo');
  if (o.photo) {
    pImg.src = photoUrl(o.photo);
    pImg.alt = o.name;
    pImg.classList.toggle('is-emblem', o.photo.startsWith('logo-'));
    pWrap.hidden = false;
    pWrap.onclick = () => openLightbox(o.photo, o.name + ' · ' + o.category);
  } else {
    pWrap.hidden = true;
    pWrap.onclick = null;
  }

  const vBtn = $('note-video-btn');
  if (o.video) {
    vBtn.hidden = false;
    vBtn.onclick = () => {
      closeNote();
      gallery.openVideo(o.video, notePoint(id), lastKeyboard);
    };
  } else {
    vBtn.hidden = true;
    vBtn.onclick = null;
  }

  document.body.classList.add('has-note'); note.hidden = false; lastPointPos = '';
  const pt = notePoint(id); if (pt) placeNote(pt);
  if (lastKeyboard) $('close-note').focus({preventScroll: true});
}

function placeNote(point) {
  const w = innerWidth, h = innerHeight, ax = clamp(point.x, 7, w - 7), ay = clamp(point.y, 8, h - 8);
  const nw = note.offsetWidth || 292, nh = note.offsetHeight || 200, pad = 12, header = h < 500 ? 45 : 61, footer = h < 500 ? 45 : 72;
  const posKey = [Math.round(ax), Math.round(ay), w, h, nw, nh].join(',');
  if (lastPointPos === posKey) return; lastPointPos = posKey;
  const leftSafe = filmstrip.classList.contains('collapsed') ? pad : 120;
  const roomRight = w - ax, side = roomRight > nw + 36 || (roomRight > ax), offset = w < 650 ? 15 : 29;
  let nx = clamp(side ? ax + offset : ax - nw - offset, leftSafe, Math.max(leftSafe, w - nw - pad));
  let ny = clamp(ay - nh * .52, header, Math.max(header, h - nh - footer));
  if (ax > nx - 9 && ax < nx + nw + 9 && ay > ny - 8 && ay < ny + nh + 8) ny = clamp(ay > h / 2 ? ay - nh - 22 : ay + 22, header, Math.max(header, h - nh - footer));
  note.style.left = nx + 'px'; note.style.top = ny + 'px';
  const bx = clamp(ax, nx, nx + nw), by = clamp(ay, ny + 5, ny + nh - 5), dx = bx - ax, dy = by - ay;
  const lead = $('leader'), dot = $('anchor-dot'); lead.hidden = dot.hidden = false;
  dot.style.left = lead.style.left = ax + 'px'; dot.style.top = lead.style.top = ay + 'px';
  lead.style.width = Math.hypot(dx, dy) + 'px'; lead.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
}

function hideTip() {
  tip.hidden = true; tipId = ''; view.style.cursor = drag ? 'grabbing' : '';
  currentMap().setHovered?.(null);
}

function objectAt(x, y) {
  if (flight || onAscension || gallery.open || sheet.open || $('chart').open || lightbox.open || recruiter.open || portfolio2d.open) return null;
  const precise = currentMap().pick(x, y, stage);
  if (precise) return precise;
  if (stage === 2) {
    let best = null, radius = coarse.matches ? 14 : 7;
    for (const m of marks) {
      if (!channels.some(c => c.id === m.id)) continue;
      const d = Math.hypot(m.x - x, m.y - y);
      if (d < radius) { best = m.id; radius = d; }
    }
    return best;
  }
  return null;
}

let lastHover = 0;
function hover(x, y) {
  const now = performance.now(); if (now - lastHover < 48) return; lastHover = now;
  const id = objectAt(x, y), obj = id && objects().find(o => o.id === id);
  const hoverObjId = obj && selection?.id !== id ? id : null;
  currentMap().setHovered?.(hoverObjId);
  let label = hoverObjId ? obj.name : '';
  if (!label && !flight) {
    const island = currentMap().pickIsland?.(x, y);
    if (island != null && (onAscension || island !== stage)) label = '御剑直飞 · ' + stages[island].title;
    else if (island === stage && overview > .45) label = '进入 ' + stages[island].title;
  }
  if (!label) { hideTip(); return; }
  if (tipId !== label) { tip.textContent = label; tipId = label; audio.hover(); }
  tip.hidden = false;
  tip.style.left = clamp(x + 12, 8, innerWidth - (tip.offsetWidth || 66) - 8) + 'px';
  tip.style.top = clamp(y + 15, 42, innerHeight - 50) + 'px';
  view.style.cursor = 'pointer';
}

function ensureWorld() {
  if (worldState !== 'new') return; worldState = 'loading';
  const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
  import('./world.js').then(async ({createWorld}) => {
    await nextFrame(); await nextFrame();
    const next = createWorld($('mapWorld'), (dt, walking) => audio.step(dt, walking)), entry = stage;
    next.prime(entry); await nextFrame();
    while (flight || drag) await nextFrame();
    if (outfitMode > 0) next.setOutfitOverride(outfitMode - 1);
    const first = next.render(progress, yaw, pitch, zoom, clock, selection, flight, overview);
    world = next; marks = first || []; worldState = 'ready';
    hidePreloader();
    if (selection) world.walkToObject(selection.id);
    next.renderer.domElement.addEventListener('webglcontextlost', e => {
      e.preventDefault(); next.renderer.domElement.remove(); world = null; worldState = 'failed'; syncLayers(); setChapter(stage);
    }, {once: true});
    lastMapDraw = -Infinity; syncLayers();
    const warm = () => { if (world !== next) return; if (!flight && !drag && next.preload() === false) return; setTimeout(warm, 210); };
    setTimeout(warm, 210);
  }).catch(error => {
    console.warn('3D unavailable', error); worldState = 'failed'; syncLayers(); setChapter(stage); hidePreloader();
  });
}

function syncLayers() {
  $('mapWorld').style.visibility = world ? 'visible' : 'hidden';
  $('mapStill').style.visibility = world ? 'hidden' : 'visible';
}

function go(n, byTour = false) {
  if (gallery.open) gallery.close();
  if (lightbox.open) lightbox.close();
  if (recruiter.open) recruiter.close();
  if (portfolio2d.open) close2D();
  n = clamp(n, 0, MAX_STAGE); if (!byTour) showTour(false); if (sheet.open) sheet.close(); if ($('chart').open) $('chart').close();
  closeNote(); hideTip(); pressed.clear();
  if (onAscension) {
    onAscension = false;
    ascPinsEl.hidden = true;
    site.dataset.view = 'island';
    $('toggle-ascension').setAttribute('aria-pressed', 'false');
    $('ascension-label').textContent = '飞升台';
    audio.flightStart();
    flight = {kind: 'descend', from: stage, to: n, start: performance.now(), duration: reduced.matches ? 0 : 2250, u: 0};
    writeHash(n); goalOverview = 0; updateHint(); lastKeyboard = null; goalYaw = 0; goalPitch = 0; goalZoom = 1; ensureWorld();
    return;
  }
  if (Math.abs(n - progress) < .0001) {
    if (flight) currentMap().settle();
    progress = n; flight = null; approachIsland(); writeHash(n); return;
  }
  audio.flightStart();
  const from = progress, trip = currentMap().journey(from, n);
  flight = {
    from, to: n, trip, overviewFrom: overview, start: performance.now(),
    duration: reduced.matches ? 0 : (trip?.duration ?? Math.max(1300, Math.abs(n - from) * 3300))
  };
  writeHash(n); goalOverview = 0; updateHint(); lastKeyboard = null; goalYaw = 0; goalPitch = 0; goalZoom = 1; ensureWorld();
}

function onWheel(e) {
  if (gallery.open || sheet.open || $('chart').open || lightbox.open || recruiter.open || portfolio2d.open || note.contains(e.target) || filmstrip.contains(e.target)) return;
  e.preventDefault();
  if (e.ctrlKey || onAscension) { goalZoom = clamp(goalZoom * Math.exp(-e.deltaY * .0028), .78, 1.65); return; }
  const now = performance.now(), raw = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (now - wheelTime > 180 || Math.sign(raw) !== Math.sign(wheelSum)) wheelSum = 0; wheelTime = now;
  if (now < wheelLock || flight) return;
  wheelSum += raw * (e.deltaMode === 1 ? 14 : e.deltaMode === 2 ? innerHeight : 1);
  if (Math.abs(wheelSum) >= 48) {
    const next = clamp(stage + Math.sign(wheelSum), 0, MAX_STAGE); wheelSum = 0;
    if (next !== stage) { go(next); wheelLock = now + 740; }
  }
}

function routeTap(x, y, touch = false, pressedId = null) {
  if (flight) return;
  let id = pressedId || objectAt(x, y);
  if (!id && touch) for (const r of [5, 9]) {
    for (let n = 0; n < 8 && !id; n++) {
      const angle = n * Math.PI / 4; id = objectAt(x + r * Math.cos(angle), y + r * Math.sin(angle));
    }
    if (id) break;
  }
  if (id) { select(id); return; }
  const map = currentMap(), island = map.pickIsland?.(x, y);
  if (island != null && (onAscension || island !== stage)) { go(island); return; }
  if (onAscension) return;
  if (island === stage && overview > .35) { approachIsland(); closeNote(); showTour(false); return; }
  closeNote(); showTour(false); map.walkGround(x, y);
}

view.addEventListener('pointerdown', e => {
  if (e.button !== 0 || sheet.open || $('chart').open || lightbox.open || recruiter.open || portfolio2d.open) return;
  lastKeyboard = null; hideTip();
  drag = {pressedId: objectAt(e.clientX, e.clientY), id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false};
  view.setPointerCapture?.(e.pointerId); view.style.cursor = 'grabbing';
});
view.addEventListener('pointermove', e => {
  if (!drag) { if (e.pointerType !== 'touch') hover(e.clientX, e.clientY); return; }
  if (e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
  if (drag.moved && !flight) { goalYaw -= dx * .006; goalPitch = clamp(goalPitch + dy * .003, -.27, .6); }
  drag.x = e.clientX; drag.y = e.clientY;
});
view.addEventListener('pointerup', e => {
  if (!drag || drag.id !== e.pointerId) return;
  const was = drag; drag = null; view.style.cursor = '';
  if (!was.moved) routeTap(e.clientX, e.clientY, e.pointerType === 'touch', was.pressedId);
});
view.addEventListener('click', e => { if (e.detail === 0 && e.clientX + e.clientY > 0) routeTap(e.clientX, e.clientY); });
function endDrag() { drag = null; view.style.cursor = ''; }
view.addEventListener('pointercancel', endDrag); view.addEventListener('lostpointercapture', endDrag);
view.addEventListener('pointerleave', () => { if (!drag) hideTip(); });
window.addEventListener('wheel', onWheel, {passive: false});
window.addEventListener('hashchange', () => go(linkedStage()));
window.addEventListener('keydown', e => {
  if (gallery.open || sheet.open || $('chart').open || lightbox.open || recruiter.open || portfolio2d.open || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') { if (onAscension) { go(stage); return; } closeNote(true); hideTip(); return; }
  if (['w', 'a', 's', 'd'].includes(k)) {
    e.preventDefault(); pressed.add(k);
    if (!e.repeat) { approachIsland(); closeNote(); showTour(false); }
    return;
  }
  const n = flight?.to ?? stage;
  const dest = {arrowleft: n - 1, pageup: n - 1, arrowright: n + 1, pagedown: n + 1, home: 0, end: MAX_STAGE};
  if (k in dest) { e.preventDefault(); go(dest[k]); return; }
  if (['-', '=', '+'].includes(k)) { e.preventDefault(); goalZoom = clamp(goalZoom * (k === '-' ? .85 : 1.15), .72, 1.8); }
});
window.addEventListener('keyup', e => pressed.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => { pressed.clear(); endDrag(); });
$('close-note').onclick = () => closeNote(true);
$('zoom-in').onclick = () => { goalZoom = clamp(goalZoom * 1.16, .72, 1.8); };
$('zoom-out').onclick = () => { goalZoom = clamp(goalZoom / 1.16, .72, 1.8); };
$('home-view').onclick = resetOverview;
$('toggle-ascension').onclick = () => toggleAscension(false);
$('tour').onclick = () => {
  if (touring) { showTour(false); return; }
  closeNote(); showTour(true); if (stage === MAX_STAGE) go(0, true); tourDue = performance.now() + 3200;
};
$('toggle-sound').onclick = () => {
  const muted = audio.toggle();
  $('toggle-sound').setAttribute('aria-pressed', String(!muted));
  $('sound-label').textContent = muted ? '静音' : '音效';
  $('toggle-sound').classList.toggle('is-muted', muted);
};
$('cycle-outfit').onclick = () => {
  audio.outfit();
  outfitMode = (outfitMode + 1) % outfitNames.length;
  $('outfit-label').textContent = outfitMode === 0 ? '换装' : outfitNames[outfitMode];
  currentMap().setOutfitOverride?.(outfitMode === 0 ? null : outfitMode - 1);
};
buttons.forEach((b, i) => b.onclick = () => go(i));
document.querySelector('.brand').onclick = e => { e.preventDefault(); go(0); };

$('close-lightbox').onclick = () => lightbox.close();
lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });

// 30-Second Recruiter Quick-Scan Modal + One-Click Sword-Flight Verification
$('open-recruiter').onclick = () => {
  audio.unlock();
  pressed.clear(); showTour(false); hideTip();
  if (!recruiter.open) recruiter.showModal();
  $('close-recruiter').focus({preventScroll: true});
};

// Cinematic Preloader, First-Visit Onboarding Toast, Share Button & Embedded 2D Portfolio Drawer
let preloaderDone = false, toastTimer = 0;
function showToast(msg) {
  const el = $('site-toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}
function hidePreloader() {
  if (preloaderDone) return; preloaderDone = true;
  const p = $('preloader');
  if (p) { p.classList.add('is-ready'); setTimeout(() => { p.hidden = true; }, 520); }
  try {
    if (!localStorage.getItem('yanzikun-onboard-v1')) {
      const ob = $('onboard-toast');
      if (ob) {
        ob.hidden = false;
        const dismiss = () => { ob.hidden = true; try { localStorage.setItem('yanzikun-onboard-v1', '1'); } catch {} };
        $('close-onboard').onclick = dismiss;
        setTimeout(dismiss, 5800);
      }
    }
  } catch {}
}
setTimeout(hidePreloader, 2400);

let p2dLoaded = false;
function open2D() {
  audio.unlock(); audio.duck(true);
  pressed.clear(); showTour(false); hideTip();
  if (!p2dLoaded) {
    $('portfolio2d-frame').src = './2d/index.html?embed=1';
    p2dLoaded = true;
  }
  if (!portfolio2d.open) portfolio2d.showModal();
  $('close-2d').focus({preventScroll: true});
}
function close2D() {
  if (portfolio2d.open) portfolio2d.close();
  audio.duck(false);
}
$('open-2d').onclick = open2D;
$('close-2d').onclick = close2D;
portfolio2d.addEventListener('cancel', () => audio.duck(false));
portfolio2d.addEventListener('click', e => { if (e.target === portfolio2d) close2D(); });

window.addEventListener('message', e => {
  const msg = e.data;
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'yzk-close-2d') { close2D(); return; }
  if (msg.type === 'yzk-fly-3d') {
    const targetStage = Number(msg.stage);
    const targetObj = msg.obj || null;
    close2D();
    if (!Number.isFinite(targetStage)) return;
    if (stage === targetStage && !flight) {
      if (targetObj) select(targetObj);
    } else {
      pendingSelect = targetObj ? {stage: targetStage, id: targetObj} : null;
      go(targetStage);
    }
  }
});

$('share-site').onclick = async () => {
  const url = location.href;
  try {
    if (navigator.share && coarse.matches) {
      await navigator.share({title: 'Yan Zikun. · 闫子奇 3D 个人简历', url});
      return;
    }
  } catch {}
  try { await navigator.clipboard.writeText(url); } catch {}
  showToast('链接已复制，欢迎分享给朋友或面试官 ✓');
};
$('close-recruiter').onclick = () => recruiter.close();
recruiter.addEventListener('click', e => {
  const jump = e.target.closest('[data-jump-stage]');
  if (jump) {
    const targetStage = Number(jump.dataset.jumpStage);
    const targetObj = jump.dataset.jumpObj || null;
    recruiter.close();
    if (stage === targetStage && !flight) {
      if (targetObj) select(targetObj);
    } else {
      pendingSelect = targetObj ? {stage: targetStage, id: targetObj} : null;
      go(targetStage);
    }
    return;
  }
  if (e.target === recruiter) recruiter.close();
});
$('copy-email').onclick = async () => {
  try { await navigator.clipboard.writeText('scybyzk@163.com'); } catch {}
  const btn = $('copy-email');
  btn.textContent = '已复制邮箱 scybyzk@163.com ✓';
  setTimeout(() => { btn.textContent = '复制联系邮箱 scybyzk@163.com'; }, 2000);
};

const entriesEl = $('entries');
stages.forEach((s, i) => {
  const li = document.createElement('li');
  const btn = document.createElement('button'); btn.dataset.visit = String(i);
  const num = document.createElement('i'); num.textContent = '0' + (i + 1);
  const wrap = document.createElement('span');
  const b = document.createElement('b'); b.textContent = s.pillar + ' · ' + s.title + '（' + s.period + '）';
  const sm = document.createElement('small'); sm.textContent = s.intro;
  wrap.append(b, sm); btn.append(num, wrap); li.append(btn); entriesEl.append(li);
});

$('summary').onclick = () => { pressed.clear(); showTour(false); hideTip(); sheet.showModal(); $('close-sheet').focus({preventScroll: true}); };
$('close-sheet').onclick = () => sheet.close();
sheet.addEventListener('click', e => {
  const b = e.target.closest('[data-visit]'); if (b) { go(Number(b.dataset.visit)); return; }
  if (e.target === sheet) {
    const r = sheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sheet.close();
  }
});

function focusLabels() {
  for (const {o, b} of focusEntries) {
    const pt = notePoint(o.id), inside = pt && pt.x > 8 && pt.x < innerWidth - 8 && pt.y > 43 && pt.y < innerHeight - 35 && !flight;
    b.tabIndex = flight ? -1 : 0;
    b.style.left = (inside ? pt.x : innerWidth / 2) + 'px';
    b.style.top = (inside ? pt.y : innerHeight * .53) + 'px';
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { lastFrame = 0; return; }
  const dt = Math.min(.065, Math.max(.0001, (now - (lastFrame || now)) / 1000)); lastFrame = now;
  if (gallery.open || sheet.open || $('chart').open || lightbox.open || recruiter.open || portfolio2d.open) return;
  clock += dt;
  if (flight) {
    const t = flight.duration ? clamp((now - flight.start) / flight.duration, 0, 1) : 1;
    if (flight.kind === 'ascend') {
      flight.u = t;
      overview = ease(t);
      if (t === 1) {
        onAscension = true; overview = goalOverview = 1; flight = null; audio.flightLand();
        syncAscensionUI();
      }
    } else if (flight.kind === 'descend') {
      flight.u = t;
      overview = 1 - ease(t);
      progress = flight.to;
      if (t === 1) {
        const landed = flight.to;
        progress = landed; currentMap().settle(); overview = goalOverview = 0; flight = null; audio.flightLand();
        focusStage = -1; setChapter(landed);
        if (pendingSelect && pendingSelect.stage === landed) {
          const targetId = pendingSelect.id; pendingSelect = null;
          setTimeout(() => { if (!flight && stage === landed) select(targetId); }, 220);
        }
      }
    } else {
      const ramp = .09;
      const phase = t < ramp ? t * t / (2 * ramp) : t > 1 - ramp ? 1 - ramp - (1 - t) * (1 - t) / (2 * ramp) : t - ramp / 2;
      progress = flight.trip ? flight.trip.sample(t) : flight.from + (flight.to - flight.from) * phase / (1 - ramp);
      if (t === 1) {
        const landed = flight.to;
        progress = landed; currentMap().settle(); flight = null; audio.flightLand();
        if (touring) tourDue = now + 3200;
        if (pendingSelect && pendingSelect.stage === landed) {
          const targetId = pendingSelect.id;
          pendingSelect = null;
          setChapter(landed);
          setTimeout(() => { if (!flight && stage === landed) select(targetId); }, 220);
        }
      }
    }
  }
  if (touring && !flight && !onAscension && now >= tourDue) { if (stage >= MAX_STAGE) showTour(false); else go(stage + 1, true); }
  const nearest = flight
    ? (flight.kind ? (flight.kind === 'descend' ? flight.to : flight.from) : (Math.abs(progress - flight.to) < Math.abs(flight.to - flight.from) * 0.25 ? flight.to : Math.round(flight.from)))
    : Math.round(progress);
  if (!onAscension && stage !== nearest) setChapter(nearest);
  if (!flight) {
    overview += (goalOverview - overview) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 4.4));
    if (Math.abs(overview - goalOverview) < .001) overview = goalOverview;
  }
  updateHint();
  const smooth = reduced.matches ? 1 : 1 - Math.exp(-dt * 10);
  yaw += (goalYaw - yaw) * smooth; pitch += (goalPitch - pitch) * smooth; zoom += (goalZoom - zoom) * smooth;
  const dx = Number(pressed.has('d')) - Number(pressed.has('a')), dz = Number(pressed.has('s')) - Number(pressed.has('w'));
  if (!flight && !onAscension && (dx || dz)) currentMap().moveActor(dx, dz, dt);
  if (now - lastMapDraw >= (flight ? 12 : 30) || !marks.length) {
    lastMapDraw = now;
    try { marks = currentMap().render(progress, yaw, pitch, zoom, clock, selection, flight, overview) || []; }
    catch (error) {
      if (!world) throw error;
      world.renderer.domElement.remove(); world = null; worldState = 'failed'; syncLayers();
      marks = still.render(progress, yaw, pitch, zoom, clock, selection, flight, overview);
    }
    if (onAscension && !flight) {
      const im = currentMap().getIslandMarks?.() || [];
      ascPinsEl.hidden = im.length === 0;
      const byIdx = new Map(im.map(m => [m.index, m]));
      ascPinButtons.forEach((b, i) => {
        const m = byIdx.get(i);
        if (m && m.x > 30 && m.x < innerWidth - 30 && m.y > 68 && m.y < innerHeight - 86) {
          b.hidden = false; b.style.left = m.x + 'px'; b.style.top = m.y + 'px';
        } else {
          b.hidden = true;
        }
      });
    }
  }
  if (selection) { const pt = notePoint(selection.id); if (pt) placeNote(pt); }
  focusLabels();
}

globalThis.__ATLAS_DEBUG__ = {
  get world() { return world; },
  go, select, setChapter, gallery, open2D, close2D, toggleAscension,
  setOutfit: m => { outfitMode = m; currentMap().setOutfitOverride?.(m === 0 ? null : m - 1); }
};

const chart = createRouteChart($('chart'), stages, asset, n => go(n));
$('open-chart').onclick = () => { showTour(false); hideTip(); chart.open(stage); };
syncLayers(); setChapter(stage); requestAnimationFrame(frame); ensureWorld();
