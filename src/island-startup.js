// Island 3: 创业 · 链星匣 & 提示词大师 (2026.07–今 · 联合创始人 & AI 产品)
// Distinct Dark Obsidian-Titanium Architectural Tech Deck (zero white stone slab!):
// - Procedural brushed tech-deck PBR floor + recessed cyan/gold LED floor seams
// - Modern glass-and-chrome architectural railings + sleek illuminated bollard lights
// - Overhead studio-truss Cinema Pavilion framing real `prompt-master.webp`
// - 6-Stage Multi-Agent Crystal Tower, Growth Star-Map Globe, Igniter #1 Pillar, ZheKeSong Stage

import {photoMaterial} from './photo-tex.js';
import {makeCraft} from './island-craft.js';
import {techDeckMaps} from './pbr-textures.js';

export const startupWalk = {
  points: [
    [0.0, 0.26, 3.15],    // 0: spawn (front plaza)
    [-2.75, 0.26, 2.75],  // 1: growth_globe
    [-4.25, 0.26, 1.45],  // 2: igniter
    [-1.45, 0.26, 1.65],  // 3: promptbox
    [1.15, 0.26, 1.55],   // 4: cinema_startup
    [3.85, 0.26, 1.85],   // 5: zhekesong
    [2.55, 0.26, 2.95]    // 6: front-right return
  ],
  links: [
    [0, 1, 0.45], [1, 2, 0.42], [1, 3, 0.45], [0, 3, 0.48],
    [3, 4, 0.46], [4, 5, 0.42], [0, 6, 0.45], [4, 6, 0.44], [5, 6, 0.40]
  ],
  spawn: 0,
  visits: {
    cinema_startup: 4,
    promptbox: 3,
    growth_globe: 1,
    igniter: 2,
    zhekesong: 5
  }
};

function makeCanvas(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

export function buildStartup(k) {
  const {THREE: T, group: root, mesh, box, cylinder, ball, hit, dynamic} = k;
  const {mat, texMat, liveMat, grp, modernBollard, glassRail} = makeCraft(k);

  const deckPBR = texMat(techDeckMaps('navy', 5, 3), '#c8dcf0', 'metal', 0.04);
  const obsidian = mat('#1a2535', 'metal');
  const slateDark = mat('#121a26', 'stone');
  const steel = mat('#8da4bc', 'metal');
  const gold = mat('#e4ba6a', 'metal');
  const stripCyan = liveMat('#6ce8ff', 'light', 1.6);
  const stripGold = liveMat('#ffd07a', 'light', 1.5);

  const stageLight = new T.PointLight(0x88dcff, 3.8, 13, 1.7);
  stageLight.position.set(1.2, 4.0, 0.5);
  root.add(stageLight);

  // --- 1. Sleek Stepped Dark Obsidian-Titanium Tech Deck + Glass Railings + Modern Bollards ---
  box(root, 0, 0.10, 0.22, 13.1, 0.24, 7.25, slateDark);
  box(root, 0, 0.24, 0.20, 12.6, 0.055, 6.8, deckPBR);
  // Glowing recessed circuit-style LED trim channels along the dark tech deck
  box(root, 0, 0.272, 2.38, 11.4, 0.012, 0.045, stripCyan);
  box(root, 0, 0.272, -1.25, 11.4, 0.012, 0.045, stripGold);
  for (const sx of [-6.12, 6.12]) box(root, sx, 0.272, 0.20, 0.045, 0.012, 6.4, stripCyan);

  glassRail(root, -6.15, -3.15, 6.15, -3.15, 0.27, '#6ce8ff');
  glassRail(root, -6.15, -3.15, -6.15, 3.50, 0.27, '#6ce8ff');
  glassRail(root, 6.15, -3.15, 6.15, 3.50, 0.27, '#ffd07a');

  for (const [lx, lz, col] of [[-5.65, 3.15, '#6ce8ff'], [5.65, 3.15, '#ffd07a'], [-2.05, 3.22, '#6ce8ff'], [2.05, 3.22, '#ffd07a']]) {
    modernBollard(root, lx, 0.27, lz, col);
  }

  // --- 2. Centerpiece: 「影视级提示词大师」超大双视频放映厅 (`cinema_startup`) ---
  const cinema = hit('cinema_startup', grp(root, 1.85, 0.27, -1.75, -0.10));
  box(cinema, 0, 0.34, 0, 6.32, 0.68, 1.56, obsidian);
  box(cinema, 0, 0.70, 0, 6.46, 0.08, 1.64, gold);
  // Architectural framing pillars + overhead studio spotlight truss
  for (const sx of [-3.06, 3.06]) {
    box(cinema, sx, 2.55, -0.18, 0.22, 3.72, 0.30, obsidian);
    box(cinema, sx, 2.55, -0.01, 0.055, 3.45, 0.05, stripCyan);
  }
  box(cinema, 0, 4.44, -0.18, 6.44, 0.22, 0.36, obsidian);
  box(cinema, 0, 4.30, 0.02, 5.95, 0.05, 0.05, stripGold);
  // 3 Overhead cinema studio spotlights projecting downward
  for (const sx of [-1.8, 0, 1.8]) {
    box(cinema, sx, 4.48, 0.24, 0.24, 0.14, 0.26, steel);
    ball(cinema, sx, 4.38, 0.32, 0.06, 0.06, 0.06, liveMat('#fff0c8', 'light', 2.4));
  }
  // Giant Cinema Screen displaying real `prompt-master.webp`!
  box(cinema, 0, 2.58, -0.22, 5.98, 3.28, 0.16, slateDark);
  mesh(cinema, new T.PlaneGeometry(5.74, 3.02), photoMaterial('prompt-master'), 0, 2.58, -0.12);

  // Luminous floating Play Ring beacon
  const playHaloMat = liveMat('#76f2ff', 'light', 2.2);
  const playOrb = dynamic(mesh(cinema, new T.TorusGeometry(0.38, 0.036, 8, 32), playHaloMat, 0, 1.38, 0.08));
  const playTri = dynamic(mesh(cinema, new T.ConeGeometry(0.19, 0.28, 3), liveMat('#ffffff', 'light', 2.6), 0.02, 1.38, 0.08));
  playTri.rotation.z = -Math.PI / 2;
  k.landmark('cinema_startup', [1.85, 2.75, -1.75], (level, t) => {
    playOrb.rotation.z = t * (0.9 + level * 3.0);
    playOrb.scale.setScalar(0.95 + 0.12 * Math.sin(t * 2.8) + level * 0.24);
    playHaloMat.emissiveIntensity = 1.8 + level * 2.5;
  });

  // --- 3. 星匣 6 阶段多 Agent 流水线魔方 (`promptbox`) ---
  const tower = hit('promptbox', grp(root, -2.55, 0.27, -1.05));
  cylinder(tower, 0, 0.20, 0, 1.42, 1.58, 0.40, obsidian, 8);
  cylinder(tower, 0, 0.43, 0, 1.28, 1.28, 0.07, gold, 8);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    box(tower, Math.cos(a) * 1.04, 2.05, Math.sin(a) * 1.04, 0.07, 3.25, 0.07, steel);
  }
  const stageColors = ['#58d8ff', '#62f2c8', '#a0f270', '#ffd466', '#ff9b5e', '#ff6e9c'];
  const cubes = [];
  for (let i = 0; i < 6; i++) {
    const cg = dynamic(grp(tower, 0, 0.82 + i * 0.46, 0));
    const em = liveMat(stageColors[i], 'light', 1.65);
    const sz = 0.98 - i * 0.04;
    box(cg, 0, 0, 0, sz, 0.28, sz, obsidian);
    box(cg, 0, 0, 0, sz + 0.04, 0.08, sz + 0.04, em);
    cubes.push({g: cg, mat: em, baseY: 0.82 + i * 0.46});
  }
  const crown = dynamic(mesh(tower, new T.TorusGeometry(0.92, 0.036, 8, 32), liveMat('#8ef2ff', 'light', 2.2), 0, 3.72, 0));
  crown.rotation.x = Math.PI / 2;
  k.landmark('promptbox', [-2.55, 2.75, -1.05], (level, t) => {
    cubes.forEach((c, i) => {
      const pulse = 0.5 + 0.5 * Math.sin(t * (2.6 + level * 5.2) - i * 0.85);
      c.g.rotation.y = (i % 2 ? 1 : -1) * (t * (0.28 + level * 1.25) + i * 0.35);
      c.g.position.y = c.baseY + level * (0.07 * i) + 0.025 * Math.sin(t * 2 + i);
      c.mat.emissiveIntensity = 1.25 + level * 1.85 + pulse * (0.65 + level * 0.85);
    });
    crown.rotation.z = t * (0.7 + level * 2.4);
  });

  // --- 4. 商业化与出海增长星图仪 (`growth_globe`) ---
  const growth = hit('growth_globe', grp(root, -3.55, 0.27, 2.25));
  cylinder(growth, 0, 0.46, 0, 0.82, 0.94, 0.92, obsidian, 18);
  cylinder(growth, 0, 0.95, 0, 0.88, 0.88, 0.06, gold, 18);
  const globeGrp = dynamic(grp(growth, 0, 1.56, 0));
  const globeGlass = mat('#6ae6ff', 'glass', 0.35, {transparent: true, opacity: 0.42});
  ball(globeGrp, 0, 0, 0, 0.52, 0.52, 0.52, globeGlass);
  const orbitMat = liveMat('#ffd67a', 'light', 2.0);
  const o1 = dynamic(mesh(globeGrp, new T.TorusGeometry(0.68, 0.020, 8, 32), orbitMat));
  const o2 = dynamic(mesh(globeGrp, new T.TorusGeometry(0.62, 0.018, 8, 32), liveMat('#76f2ff', 'light', 2.0)));
  o1.rotation.x = 0.85; o2.rotation.y = 0.72;
  k.landmark('growth_globe', [-3.55, 1.85, 2.25], (level, t) => {
    globeGrp.rotation.y = t * (0.45 + level * 2.1);
    o1.rotation.z = t * (0.7 + level * 2.6);
    o2.rotation.x = t * (0.55 + level * 2.3);
    orbitMat.emissiveIntensity = 1.6 + level * 2.2;
  });

  // --- 5. 初芯黑客松点火榜 #1 光柱 (`igniter`) ---
  const igniter = hit('igniter', grp(root, -4.85, 0.27, 0.15));
  cylinder(igniter, 0, 0.22, 0, 0.82, 0.96, 0.44, obsidian, 8);
  cylinder(igniter, 0, 0.48, 0, 0.68, 0.74, 0.08, gold, 8);
  const flameMat = liveMat('#ffaa4a', 'light', 2.4);
  const coreFlame = dynamic(mesh(igniter, new T.ConeGeometry(0.36, 1.48, 8), flameMat, 0, 1.28, 0));
  const haloRing = dynamic(mesh(igniter, new T.TorusGeometry(0.56, 0.025, 8, 28), liveMat('#ffe088', 'light', 2.2), 0, 1.05, 0));
  haloRing.rotation.x = Math.PI / 2;
  k.landmark('igniter', [-4.85, 1.88, 0.15], (level, t) => {
    coreFlame.rotation.y = t * (0.9 + level * 3.8);
    coreFlame.scale.set(1 + level * 0.16, 0.95 + level * 0.35 + 0.08 * Math.sin(t * 6), 1 + level * 0.16);
    flameMat.emissiveIntensity = 2.0 + level * 2.6;
    haloRing.position.y = 1.05 + Math.sin(t * 2.5) * 0.18 + level * 0.32;
  });

  // --- 6. 天猫校园 OPC & 浙客松赛事舞台 (`zhekesong`) ---
  const stage = hit('zhekesong', grp(root, 4.15, 0.27, 1.65, -0.36));
  box(stage, 0, 0.38, 0, 2.25, 0.76, 1.12, obsidian);
  box(stage, 0, 0.79, 0, 2.34, 0.06, 1.18, gold);
  const zCanvas = makeCanvas(512, 240);
  if (zCanvas) {
    const c = zCanvas.getContext('2d');
    c.fillStyle = '#0c1628'; c.fillRect(0, 0, 512, 240);
    c.strokeStyle = '#ffbc62'; c.lineWidth = 5; c.strokeRect(6, 6, 500, 228);
    c.fillStyle = '#ffe29c'; c.font = '700 26px sans-serif'; c.fillText('浙客松 · 天猫校园 OPC 赛道', 24, 52);
    c.fillStyle = '#76eaff'; c.font = '800 44px monospace'; c.fillText('220+ 项目 · 400+ 选手', 24, 134);
    c.fillStyle = '#cde4f5'; c.font = '600 20px sans-serif'; c.fillText('浙大双创学院 × 华为 × 智谱 联合协办', 24, 198);
    const zTex = new T.CanvasTexture(zCanvas); zTex.colorSpace = T.SRGBColorSpace;
    box(stage, 0, 1.48, -0.18, 2.18, 1.08, 0.10, obsidian);
    mesh(stage, new T.PlaneGeometry(2.06, 0.96), new T.MeshBasicMaterial({map: zTex, toneMapped: false}), 0, 1.48, -0.11);
  }
  const stageRing = dynamic(mesh(stage, new T.TorusGeometry(0.45, 0.022, 8, 24), liveMat('#ffbc62', 'light', 1.8), 0, 2.18, -0.14));
  k.landmark('zhekesong', [4.15, 1.92, 1.65], (level, t) => {
    stageRing.rotation.y = t * (0.9 + level * 3.0);
    stageRing.scale.setScalar(0.95 + level * 0.25);
  });

  k.ambient(t => {
    stripCyan.emissiveIntensity = 1.3 + 0.35 * Math.sin(t * 2.1);
    stripGold.emissiveIntensity = 1.2 + 0.35 * Math.cos(t * 1.8);
  });
}
