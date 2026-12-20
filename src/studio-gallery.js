// Bespoke Dual-Wing Showcase:
// 1) "AI 产品评审厅" (Startup Island — Prompt Master dual MP4 cinema + 3 AI Product Review Cards)
// 2) "创作者 IP 战绩墙" (Creator Island — Real Douyin 11.3w dashboard + 4 KPIs + 3 Viral AIGC/Content Cards + Platform Direct Links)
// Zero generic CRT TV templates, zero duplicated entries.

import {author, channels, works, videos, github, startupCinemaKey} from './studio-catalog.js';
import {photoUrl} from './photo-tex.js';

const glyphs = {
  launch: '<rect x="8" y="3.5" width="13" height="12" rx="1.8"/><path d="M8 8h13M5 9H3v11h13v-2"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  git: '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M6 8v8m12-8c0 8-12 1-12 8"/>'
};
const svg = k => '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + glyphs[k] + '</svg>';

const PRODUCT_KEYS = new Set(['promptmaster', 'xiazhongjing', 'xiuxinglu']);
const CONTENT_KEYS = new Set(['pianguang', 'yinianjian', 'novel']);

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
}

export function createGallery(markRead, onVideoState = () => {}) {
  const productWorks = works.filter(w => PRODUCT_KEYS.has(w.key));
  const contentWorks = works.filter(w => CONTENT_KEYS.has(w.key));

  const d = document.createElement('dialog');
  d.id = 'studio-viewer';
  d.setAttribute('aria-label', '闫子奇（Yan 子坤）AI 产品评审厅与创作者 IP 战绩墙');
  d.innerHTML = `
  <div class="studio-shell">
    <div class="studio-bar">
      <div class="studio-byline" aria-hidden="true"><i></i>YAN ZIKUN<span>SHOWCASE</span></div>
      <div class="studio-modes" role="group" aria-label="切换专属展厅">
        <button id="products-mode" type="button">AI 产品评审厅<small>2 视频 · 3 产品</small></button>
        <button id="creator-mode" type="button">创作者 IP 战绩墙<small>11.3w 粉 · 爆款</small></button>
      </div>
      <button class="round-key" id="studio-exit" type="button" aria-label="返回 3D 群岛">${svg('close')}</button>
    </div>

    <!-- Wing 1: Bespoke AI Product Review Cinema (Startup Island) -->
    <section id="product-wing" class="wing-scroll" aria-label="AI 产品评审放映厅">
      <div class="cinema-hero">
        <div class="cinema-player-col">
          <div class="cinema-screen-wrap">
            <video id="cinema-video" controls playsinline preload="metadata"></video>
          </div>
          <div class="cinema-switcher" id="video-playlist" role="group" aria-label="切换实播视频"></div>
        </div>
        <div class="cinema-brief-col">
          <span class="wing-kicker" id="video-badge"></span>
          <h2 id="video-title"></h2>
          <p id="video-desc"></p>
          <div class="kpi-strip">
            <div><b>3.5→1.5</b><span>30 组抽卡均值</span></div>
            <div><b>+133%</b><span>单人产能提升</span></div>
            <div><b>100+</b><span>一轮付费订单</span></div>
            <div><b>#1</b><span>初芯黑客松点火榜</span></div>
          </div>
          <div class="wing-actions">
            <a class="studio-link leading-link" href="https://promptmaster.novastarbox.com/login?returnTo=%2Fapp" target="_blank" rel="noopener noreferrer"><span>在线体验提示词大师</span>${svg('launch')}</a>
            <a class="studio-link" href="${github}/cinematic-prompt-master-skill" target="_blank" rel="noopener noreferrer">${svg('git')}<span>开源 Skill</span></a>
          </div>
        </div>
      </div>

      <div class="wing-section-head">
        <h3>核心 AI 产品矩阵</h3>
        <span>从多 Agent 商业产品、本地 Personal Agent 到 AI Coding 独立应用</span>
      </div>
      <div class="product-grid" id="product-grid"></div>
    </section>

    <!-- Wing 2: Bespoke Creator IP & Content Matrix Wall (Creator Island) -->
    <section id="creator-wing" class="wing-scroll" aria-label="创作者 IP 战绩墙" hidden>
      <div class="creator-hero">
        <div class="creator-shot-wrap">
          <img id="douyin-hero-img" alt="闫子奇抖音 11.3 万粉最新主页截图">
          <span class="shot-badge">抖音最新主页 · 632 部原创作品</span>
        </div>
        <div class="creator-brief-col">
          <span class="wing-kicker">全网 12w+ 粉丝 · AI × 青年成长自媒体矩阵</span>
          <h2>偏光片场 · ${author}</h2>
          <p>四年持续一线输出，用真实流量验证内容网感与爆款结构：《研一日记》50 集累计 500w+ 播放，《结果》51.4w、《秋招结束》24.3w、《科研进入 Agent 时代》18.3w。</p>
          <div class="kpi-strip">
            <div><b>11.3万</b><span>抖音粉丝</span></div>
            <div><b>120.7万</b><span>抖音获赞</span></div>
            <div><b>314.7万</b><span>单条播放峰值</span></div>
            <div><b>632部</b><span>原创作品沉淀</span></div>
          </div>
          <div class="platform-pills" id="platform-pills"></div>
        </div>
      </div>

      <div class="wing-section-head">
        <h3>代表 AIGC 影视与原创 IP 作品</h3>
        <span>从原创玄幻世界观到 AI 漫剧先导片与数字人短片全链路自制</span>
      </div>
      <div class="product-grid" id="content-grid"></div>
    </section>
  </div>`;
  document.body.append(d);

  const $ = sel => d.querySelector(sel);
  const videoEl = $('#cinema-video');
  const productWing = $('#product-wing');
  const creatorWing = $('#creator-wing');
  let activeWing = 'products', videoIdx = 0, returnTarget = null, lastCopy = 0;

  videoEl.addEventListener('play', () => onVideoState(true));
  videoEl.addEventListener('pause', () => onVideoState(false));
  videoEl.addEventListener('ended', () => onVideoState(false));

  $('#douyin-hero-img').src = photoUrl('douyin-new');

  // Populate dual MP4 video switcher pills
  const videoBtns = videos.map((v, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'vid-pill';
    b.innerHTML = svg('play') + '<span><b>' + escapeHtml(v.short) + '</b><small>' + escapeHtml(v.badge) + '</small></span>';
    b.onclick = () => showVideo(i, true);
    $('#video-playlist').append(b);
    return b;
  });

  // Render clean card grids (no generic movie-poster frames!)
  function renderCard(w, container) {
    const card = document.createElement('article');
    card.className = 'showcase-card';
    const tagsHtml = (w.labels || []).map(l => '<span>' + escapeHtml(l) + '</span>').join('');
    const linksHtml = [];
    if (w.url) {
      linksHtml.push('<a class="card-btn primary" href="' + escapeHtml(w.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(w.cta || '立即访问') + ' ↗</a>');
    }
    if (w.repo) {
      linksHtml.push('<a class="card-btn" href="' + escapeHtml(github + '/' + w.repo) + '" target="_blank" rel="noopener noreferrer">GitHub ↗</a>');
    }
    if (w.video) {
      linksHtml.push('<button type="button" class="card-btn primary" data-play-demo="1">▶ 播放实录视频</button>');
    }
    card.innerHTML = `
      <div class="card-media">
        <img alt="${escapeHtml(w.name)}">
        <em class="card-cat">${escapeHtml(w.category)}</em>
      </div>
      <div class="card-body">
        <h4>${escapeHtml(w.name)}</h4>
        <div class="card-tags">${tagsHtml}</div>
        <p>${escapeHtml(w.text)}</p>
        <div class="card-links">${linksHtml.join('')}</div>
      </div>`;
    card.querySelector('.card-media img').src = photoUrl(w.photo);
    const playBtn = card.querySelector('[data-play-demo]');
    if (playBtn) {
      playBtn.onclick = () => {
        productWing.scrollTo({top: 0, behavior: 'smooth'});
        showVideo(0, true);
      };
    }
    container.append(card);
  }

  productWorks.forEach(w => renderCard(w, $('#product-grid')));
  contentWorks.forEach(w => renderCard(w, $('#content-grid')));

  // Render crisp direct platform pills + copy handle button on Creator Wing
  const pillMap = new Map();
  channels.forEach(ch => {
    const a = document.createElement('a');
    a.className = 'plat-pill';
    a.href = ch.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.title = ch.guide;
    a.innerHTML = '<b>' + escapeHtml(ch.name) + '</b><span>' + escapeHtml(ch.action) + ' ↗</span>';
    $('#platform-pills').append(a);
    pillMap.set(ch.id, a);
  });
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button'; copyBtn.className = 'plat-pill copy-pill';
  copyBtn.innerHTML = svg('copy') + '<b>复制全网账号名</b><span>' + escapeHtml(author) + '</span>';
  copyBtn.onclick = async () => {
    try { await navigator.clipboard.writeText(author); } catch {}
    const span = copyBtn.querySelector('span');
    span.textContent = '已复制 ✓';
    const mark = ++lastCopy;
    setTimeout(() => { if (lastCopy === mark) span.textContent = author; }, 1800);
  };
  $('#platform-pills').append(copyBtn);

  function stopVideo() {
    try { videoEl.pause(); } catch {}
    onVideoState(false);
  }

  function showVideo(index, autoplay = false) {
    videoIdx = (index + videos.length) % videos.length;
    const v = videos[videoIdx];
    $('#video-badge').textContent = v.badge;
    $('#video-title').textContent = v.title;
    $('#video-desc').textContent = v.desc;
    videoBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === videoIdx)));
    if (videoEl.dataset.src !== v.src) {
      videoEl.dataset.src = v.src;
      videoEl.poster = photoUrl(v.poster);
      videoEl.src = v.src;
      videoEl.load();
    }
    if (autoplay) videoEl.play().catch(() => {});
  }

  function setWing(wing, highlightChannel = null) {
    activeWing = wing;
    if (wing !== 'products') stopVideo();
    productWing.hidden = wing !== 'products';
    creatorWing.hidden = wing !== 'creator';
    $('#products-mode').setAttribute('aria-pressed', String(wing === 'products'));
    $('#creator-mode').setAttribute('aria-pressed', String(wing === 'creator'));
    pillMap.forEach((el, id) => el.classList.toggle('is-active', id === highlightChannel));
    if (wing === 'products') showVideo(videoIdx, false);
  }

  function leave() {
    stopVideo();
    d.close();
  }

  $('#products-mode').onclick = () => setWing('products');
  $('#creator-mode').onclick = () => setWing('creator');
  $('#studio-exit').onclick = leave;
  d.onclick = e => { if (e.target === d) leave(); };
  d.addEventListener('close', () => {
    stopVideo();
    if (returnTarget?.isConnected) returnTarget.focus({preventScroll: true});
    returnTarget = null;
  });

  return {
    get open() { return d.open; },
    show(id, origin, focusBack = null) {
      returnTarget = focusBack;
      const ch = channels.find(c => c.id === id);
      if (id === startupCinemaKey) {
        setWing('products');
        markRead(startupCinemaKey);
        showVideo(0, false);
      } else if (ch) {
        setWing('creator', ch.id);
        markRead(ch.id);
      } else {
        setWing('creator');
        markRead(id);
      }
      if (!d.open) d.showModal();
    },
    showVideoCinema(idx = 0, focusBack = null) {
      returnTarget = focusBack;
      setWing('products');
      markRead(startupCinemaKey);
      if (!d.open) d.showModal();
      showVideo(idx, true);
    },
    close() { if (d.open) leave(); }
  };
}
