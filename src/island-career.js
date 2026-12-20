// Island 5: 事业 · 实习沉淀 → 字节跳动 (2026–未来 · AI 创新策略经理 · 内容运营)
// Distinct Modern ByteDance HQ Architectural Plaza (breaks away from white stone slabs!):
// - Sleek dark titanium-grid tech terrace (PBR) + glass-and-chrome architectural railings + cyan bollards
// - Front Mirror-Dark Reflective Pool (animated GLSL water reflecting the glowing ByteDance 4 bars!)
// - Masterwork Official 3D Extruded ByteDance 4-Bar Sculpture + Luminous Glass Curtain-Wall HQ Tower Facade
// - Refined 数影未来 AI Manju Desk, 上海浦光星奕 Mirafans Pod & Radar, AI Strategy Console, and Spacetime Stargate

import {makeCraft} from './island-craft.js';
import {techDeckMaps} from './pbr-textures.js';

export const careerWalk = {
  points: [
    [0.0, 0.26, 3.15],    // 0: spawn (arrival court)
    [-2.75, 0.26, 2.75],  // 1: manju
    [-4.35, 0.26, 1.45],  // 2: mirafans
    [-1.45, 0.26, 1.65],  // 3: left approach
    [0.0, 0.26, 1.55],    // 4: bytedance_tower
    [1.95, 0.26, 1.65],   // 5: right approach
    [4.25, 0.26, 1.65],   // 6: future_gate
    [2.85, 0.26, 2.85]    // 7: ai_strategy
  ],
  links: [
    [0, 1, 0.45], [1, 2, 0.42], [1, 3, 0.45], [0, 3, 0.46],
    [0, 4, 0.48], [3, 4, 0.46], [4, 5, 0.46], [5, 6, 0.42],
    [0, 7, 0.45], [5, 7, 0.44], [6, 7, 0.40]
  ],
  spawn: 0,
  visits: {
    manju: 1,
    mirafans: 2,
    bytedance_tower: 4,
    ai_strategy: 7,
    future_gate: 6
  }
};

function makeCanvas(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

export function buildCareer(k) {
  const {THREE: T, group: root, mesh, box, cylinder, ball, hit, dynamic} = k;
  const {mat, texMat, liveMat, grp, createWaterMesh, emblemMedallion, modernBollard, glassRail} = makeCraft(k);

  const deckPBR = texMat(techDeckMaps('cyan', 5, 3), '#bfe0f4', 'metal', 0.04);
  const hull = mat('#1a2a3f', 'metal');
  const slateDark = mat('#111c2c', 'stone');
  const silver = mat('#9cb8d4', 'metal');
  const glass = mat('#7ce4ff', 'glass', 0.14, {transparent: true, opacity: 0.34});
  const iceGlow = liveMat('#58dcff', 'light', 1.75);
  const pureGlow = liveMat('#e8fbff', 'light', 1.9);

  const hubLight = new T.PointLight(0x7ae6ff, 4.0, 13, 1.7);
  hubLight.position.set(0, 4.2, 0.4);
  root.add(hubLight);

  // --- 1. Sleek Modern ByteDance HQ Dark-Titanium Plaza + Mirror Reflection Pool + Glass Railings ---
  box(root, 0, 0.10, 0.22, 13.1, 0.24, 7.25, slateDark);
  box(root, 0, 0.24, 0.20, 12.6, 0.055, 6.8, deckPBR);
  box(root, 0, 0.272, 2.38, 11.4, 0.012, 0.045, iceGlow);
  box(root, 0, 0.272, -1.65, 11.4, 0.012, 0.045, pureGlow);

  // Front Mirror-Dark Reflection Pool framing the arrival plaza (animated GLSL water reflecting ByteDance cyan-blue!)
  box(root, 0, 0.04, 4.18, 12.0, 0.18, 1.24, slateDark);
  createWaterMesh(root, 0, 0.17, 4.18, 11.6, 1.02, '#071b30', '#104468', '#68e8ff');
  // Sleek illuminated glass bridge across the mirror pool
  box(root, 0, 0.24, 4.18, 2.45, 0.08, 1.32, hull);
  for (const sx of [-1.20, 1.20]) box(root, sx, 0.29, 4.18, 0.045, 0.025, 1.30, iceGlow);

  glassRail(root, -6.15, -3.15, 6.15, -3.15, 0.27, '#58dcff');
  glassRail(root, -6.15, -3.15, -6.15, 3.50, 0.27, '#58dcff');
  glassRail(root, 6.15, -3.15, 6.15, 3.50, 0.27, '#78e6dc');

  for (const [lx, lz, col] of [[-5.65, 3.15, '#3C8CFF'], [5.65, 3.15, '#78E6DC'], [-2.05, 3.22, '#00C8D2'], [2.05, 3.22, '#78E6DC']]) {
    modernBollard(root, lx, 0.27, lz, col);
  }

  // --- 2. Centerpiece: 字节跳动官方精确四柱 3D 雕塑 + 总部玻璃幕墙标识墙 (`bytedance_tower`) ---
  const tower = hit('bytedance_tower', grp(root, 0.15, 0.27, -1.65));
  box(tower, 0, 0.16, 0.05, 5.3, 0.32, 2.65, hull);
  box(tower, 0, 0.35, 0.05, 5.05, 0.08, 2.42, silver);
  box(tower, 0, 0.40, 1.26, 4.95, 0.03, 0.06, iceGlow);

  // Sleek ByteDance HQ Glass Curtain-Wall Facade with subtle warm backlit interior office floors!
  const hqGlass = mat('#7ad6f8', 'glass', 0.22, {transparent: true, opacity: 0.44});
  box(tower, 0, 2.22, -0.78, 4.72, 3.70, 0.16, hqGlass);
  // Subtle backlit architectural floor glow bands behind the glass curtain wall
  for (const fy of [1.05, 2.15, 3.12]) {
    box(tower, 0, fy, -0.88, 4.35, 0.24, 0.04, liveMat('#9eeeff', 'light', 0.55));
  }
  for (const mx of [-2.35, -1.56, -0.78, 0.0, 0.78, 1.56, 2.35]) {
    box(tower, mx, 2.22, -0.78, 0.06, 3.76, 0.22, silver);
  }
  for (const my of [0.38, 1.48, 2.58, 3.68, 4.08]) {
    box(tower, 0, my, -0.78, 4.78, 0.06, 0.22, silver);
  }
  // Luminous ByteDance corporate wordmark signboard
  const bdSign = makeCanvas(640, 140);
  if (bdSign) {
    const bc = bdSign.getContext('2d');
    bc.fillStyle = '#f6fbff'; bc.fillRect(0, 0, 640, 140);
    bc.fillStyle = '#325AB4';
    bc.font = '800 54px "Avenir Next", "PingFang SC", sans-serif';
    bc.textAlign = 'center'; bc.textBaseline = 'middle';
    bc.fillText('ByteDance  字节跳动', 320, 72);
    const bTex = new T.CanvasTexture(bdSign); bTex.colorSpace = T.SRGBColorSpace;
    mesh(tower, new T.PlaneGeometry(3.45, 0.72), new T.MeshBasicMaterial({map: bTex, toneMapped: false}), 0, 3.55, -0.64);
  }

  // Official ByteDance 4-Bar 3D Extruded Sculpture using EXACT 24x24 official SVG trapezoid coordinates!
  const officialBars = [
    {col: '#325AB4', pts: [[0.0, 2.572], [4.115, 3.6362], [4.115, 20.3716], [0.0, 21.428]]},
    {col: '#3C8CFF', pts: [[6.5291, 10.8965], [10.6441, 11.9606], [10.6441, 20.9392], [6.5291, 22.0034]]},
    {col: '#00C8D2', pts: [[13.3325, 9.2568], [17.4553, 8.1926], [17.4553, 19.2996], [13.3325, 18.2354]]},
    {col: '#78E6DC', pts: [[19.8772, 1.4685], [24.0, 2.5326], [24.0, 21.4752], [19.8772, 22.5315]]}
  ];
  const bars = [];
  const sc = 0.118;
  for (const spec of officialBars) {
    const shape = new T.Shape();
    spec.pts.forEach(([x, y], idx) => {
      const sx = (x - 12.0) * sc;
      const sy = (24.0 - y) * sc;
      if (idx === 0) shape.moveTo(sx, sy); else shape.lineTo(sx, sy);
    });
    shape.closePath();
    const geo = new T.ExtrudeGeometry(shape, {depth: 0.36, bevelEnabled: true, bevelThickness: 0.032, bevelSize: 0.026, bevelSegments: 3});
    geo.translate(0, 0, -0.18);
    const bm = liveMat(spec.col, 'light', 1.35);
    const barG = dynamic(grp(tower, 0, 0.56, 0.24));
    mesh(barG, geo, bm, 0, 0, 0);
    bars.push({g: barG, mat: bm, baseY: 0.56});
  }

  const bdSeal = emblemMedallion(tower, 'logo-bytedance', 0.42, '#f6fbff', '#3C8CFF');
  bdSeal.position.set(0, 0.46, 1.38);

  const crownHalo = dynamic(mesh(tower, new T.TorusGeometry(1.78, 0.024, 8, 42), pureGlow, 0, 0.50, 0.24));
  crownHalo.rotation.x = Math.PI / 2;
  k.landmark('bytedance_tower', [0.15, 3.25, -1.65], (level, t) => {
    bars.forEach((b, i) => {
      const wave = Math.sin(t * (2.2 + level * 4.8) - i * 0.78);
      b.g.position.y = b.baseY + (0.08 + level * 0.28) * wave;
      b.mat.emissiveIntensity = 1.15 + level * 1.65 + 0.22 * wave;
    });
    crownHalo.rotation.z = t * (0.8 + level * 2.5);
    crownHalo.position.y = 0.50 + level * 0.16;
  });

  // --- 3. 实习①：数影未来 · AI 漫剧分镜灯箱台 (`manju`) ---
  const manju = hit('manju', grp(root, -3.25, 0.27, 2.35, 0.30));
  box(manju, 0, 0.42, 0, 1.98, 0.84, 0.98, hull);
  const deskTop = grp(manju, 0, 0.88, 0); deskTop.rotation.x = 0.22;
  box(deskTop, 0, 0, 0, 2.08, 0.08, 1.08, silver);
  const frameColors = ['#66dcff', '#ff9b70', '#c892ff', '#72f0be', '#ffd06e', '#ff789e'];
  const frameMats = [];
  for (let i = 0; i < 6; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    const fm = liveMat(frameColors[i], 'light', 1.1);
    frameMats.push(fm);
    box(deskTop, -0.62 + col * 0.62, 0.055, -0.22 + row * 0.44, 0.50, 0.03, 0.34, fm);
  }
  const calBar = dynamic(box(deskTop, 0, 0.10, 0, 0.045, 0.055, 0.98, liveMat('#aefeff', 'light', 2.4)));
  k.landmark('manju', [-3.25, 1.55, 2.35], (level, t) => {
    const sweep = Math.sin(t * (1.4 + level * 3.8));
    calBar.position.x = sweep * 0.88;
    frameMats.forEach((fm, i) => {
      const colX = -0.62 + (i % 3) * 0.62;
      const near = Math.max(0, 1 - Math.abs(sweep * 0.88 - colX) * 1.9);
      fm.emissiveIntensity = 0.85 + level * 1.4 + near * (0.9 + level * 1.4);
    });
  });

  // --- 4. 实习②：上海浦光星奕 · Mirafans 镜界全息数字人舱 & 28+ 竞品雷达 (`mirafans`) ---
  const mira = hit('mirafans', grp(root, -4.65, 0.27, 0.15, 0.36));
  cylinder(mira, 0, 0.18, 0, 0.86, 0.96, 0.36, hull, 20);
  cylinder(mira, 0, 1.24, 0, 0.74, 0.74, 1.72, glass, 20);
  cylinder(mira, 0, 2.12, 0, 0.86, 0.80, 0.14, hull, 20);
  const holoMat = liveMat('#6cf4ff', 'glass', 1.9, {transparent: true, opacity: 0.78});
  const holo = dynamic(grp(mira, 0, 0.45, 0));
  ball(holo, 0, 1.18, 0, 0.15, 0.17, 0.15, holoMat);
  cylinder(holo, 0, 0.78, 0, 0.16, 0.12, 0.50, holoMat, 12);
  cylinder(holo, -0.08, 0.30, 0, 0.06, 0.05, 0.48, holoMat, 8);
  cylinder(holo, 0.08, 0.30, 0, 0.06, 0.05, 0.48, holoMat, 8);
  const scanRing = dynamic(mesh(mira, new T.TorusGeometry(0.64, 0.022, 8, 24), liveMat('#ff94d2', 'light', 2.2), 0, 1.2, 0));
  scanRing.rotation.x = Math.PI / 2;
  cylinder(mira, 0.96, 0.52, -0.18, 0.05, 0.07, 1.04, silver, 8);
  const dishGrp = dynamic(grp(mira, 0.96, 1.06, -0.18));
  cylinder(dishGrp, 0, 0, 0.06, 0.30, 0.08, 0.11, silver, 14).rotation.x = Math.PI * 0.42;
  ball(dishGrp, 0, 0.04, 0.16, 0.045, 0.045, 0.045, liveMat('#52ff9b', 'light', 2.2));
  k.landmark('mirafans', [-4.65, 1.95, 0.15], (level, t) => {
    holo.rotation.y = t * (0.8 + level * 2.5);
    scanRing.position.y = 1.22 + Math.sin(t * (1.9 + level * 4.2)) * 0.66;
    dishGrp.rotation.y = t * (1.4 + level * 4.5);
  });

  // --- 5. AI 创新策略全息中枢台 (`ai_strategy`) ---
  const strat = hit('ai_strategy', grp(root, 3.15, 0.27, 2.35, -0.35));
  box(strat, 0, 0.44, 0, 1.95, 0.88, 0.86, hull);
  box(strat, 0, 0.90, 0, 2.02, 0.06, 0.92, silver);
  const sCanvas = makeCanvas(512, 288);
  let sTex = null, sCtx = null;
  if (sCanvas) {
    sCtx = sCanvas.getContext('2d');
    sTex = new T.CanvasTexture(sCanvas); sTex.colorSpace = T.SRGBColorSpace;
    const screen = mesh(strat, new T.PlaneGeometry(1.88, 1.06), new T.MeshBasicMaterial({map: sTex, toneMapped: false}), 0, 1.56, -0.06);
    screen.rotation.x = -0.10;
    box(strat, 0, 1.56, -0.12, 1.98, 1.16, 0.08, hull);
  }
  let sDraw = -1;
  k.landmark('ai_strategy', [3.15, 1.85, 2.35], (level, t) => {
    if (sCtx && t - sDraw > 0.12) {
      sDraw = t;
      const c = sCtx;
      c.fillStyle = '#091526'; c.fillRect(0, 0, 512, 288);
      c.strokeStyle = '#5ee6ff'; c.lineWidth = 4; c.strokeRect(4, 4, 504, 280);
      c.fillStyle = '#a4f2ff'; c.font = '700 22px sans-serif';
      c.fillText('AI 创新策略中枢 · 内容运营', 22, 40);
      const items = [['AIGC 创作赋能', 0.86, '#5ce6ff'], ['亿级内容生态', 0.92, '#62f5c8'], ['创作者增长策略', 0.88, '#9ec2ff']];
      items.forEach(([label, val, col], i) => {
        const y = 78 + i * 62;
        c.fillStyle = '#d8efff'; c.font = '600 18px sans-serif'; c.fillText(label, 24, y);
        c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(24, y + 10, 464, 18);
        const w = 464 * Math.min(1, val * (0.78 + 0.14 * Math.sin(t * 2 + i) + level * 0.22));
        c.fillStyle = col; c.fillRect(24, y + 10, w, 18);
      });
      sTex.needsUpdate = true;
    }
  });

  // --- 6. 未来时空星门 (`future_gate`) ---
  const gate = hit('future_gate', grp(root, 4.65, 0.27, 0.25, -0.52));
  box(gate, 0, 0.22, 0, 2.35, 0.44, 0.88, hull);
  mesh(gate, new T.TorusGeometry(1.55, 0.16, 12, 36), hull, 0, 2.02, 0);
  const gRing1 = dynamic(mesh(gate, new T.TorusGeometry(1.36, 0.042, 8, 36), liveMat('#66e8ff', 'light', 2.2), 0, 2.02, 0));
  const gRing2 = dynamic(mesh(gate, new T.TorusGeometry(1.10, 0.030, 8, 36), liveMat('#f0fcff', 'light', 2.4), 0, 2.02, 0));
  const portalGlow = liveMat('#76e8ff', 'glass', 1.2, {transparent: true, opacity: 0.24, side: T.DoubleSide});
  mesh(gate, new T.CircleGeometry(1.32, 32), portalGlow, 0, 2.02, 0);
  k.landmark('future_gate', [4.65, 2.35, 0.25], (level, t) => {
    gRing1.rotation.z = t * (0.7 + level * 2.8);
    gRing2.rotation.z = -t * (1.1 + level * 3.6);
    portalGlow.opacity = 0.18 + level * 0.42 + 0.06 * Math.sin(t * 2.4);
    portalGlow.emissiveIntensity = 1.0 + level * 2.2;
  });

  k.ambient(t => {
    iceGlow.emissiveIntensity = 1.3 + 0.42 * Math.sin(t * 2.2);
  });
}
