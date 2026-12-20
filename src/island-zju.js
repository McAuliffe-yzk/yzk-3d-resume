// Island 1: 学业② · 浙江大学 (2024–2027 · 杭州紫金港)
// Distinct Zijingang Campus Landscape (breaks away from flat concrete slab!):
// - Front Reflecting Qizhen Lake Pool (animated GLSL water) crossed by a white-granite ceremonial arch bridge
// - Emerald Lawn Terraces & Iconic ZJU Evergreen Cedar Pines ("雪松")
// - Unobstructed Masterwork 浙江大学紫金港校区南大门: PBR red-brick masonry, recessed shadowed vault arches,
//   fluted white Doric columns with gilded motto collars, crimson "浙江大学" calligraphy fascia, and ZJU Eagle Crest
// - 4 spacious perimeter ZJU AI-for-Science research installations.

import {makeCraft} from './island-craft.js';
import {flagstoneMaps, redBrickMaps} from './pbr-textures.js';

export const zjuWalk = {
  points: [
    [0.0, 0.28, 3.05],    // 0: spawn (front plaza center)
    [0.0, 0.28, -0.35],   // 1: qiushi (clear view of ZJU South Gate)
    [-2.55, 0.28, 2.35],  // 2: basin (front-left)
    [-3.15, 0.28, 0.35],  // 3: terminal (mid-left)
    [2.45, 0.28, 2.35],   // 4: topology (front-right)
    [3.25, 0.28, 0.35],   // 5: ascend (mid-right)
    [0.0, 0.28, 1.35]     // 6: central plaza hub
  ],
  links: [
    [0, 6, 0.50], [6, 1, 0.50], [0, 2, 0.45], [2, 3, 0.44],
    [3, 6, 0.46], [6, 5, 0.46], [0, 4, 0.45], [4, 5, 0.44], [2, 6, 0.45], [4, 6, 0.45]
  ],
  spawn: 0,
  visits: {
    qiushi: 1,
    basin: 2,
    terminal: 3,
    topology: 4,
    ascend: 5
  }
};

function makeCanvas(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

export function buildZJU(k) {
  const {THREE: T, group: root, mesh, box, cylinder, ball, hit, dynamic} = k;
  const {mat, texMat, liveMat, grp, createWaterMesh, emblemMedallion, lanternPost, balustrade} = makeCraft(k);

  function beam(parent, a, b, r, m, seg = 8) {
    const s = new T.Vector3(...a), e = new T.Vector3(...b), d = e.clone().sub(s);
    const c = cylinder(parent, 0, 0, 0, r, r, d.length(), m, seg);
    c.position.copy(s).lerp(e, 0.5);
    c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return c;
  }

  // Procedural PBR Materials
  const coolFlagstone = texMat(flagstoneMaps('cool', 5, 3), '#d6e2ee', 'stone', 0.05);
  const zjuBrick = texMat(redBrickMaps('zju', 2, 2), '#e4d8d4', 'brick', 0.05);

  const slate = mat('#47576a', 'stone');
  const qiushiBlue = mat('#1d5ca8', 'metal');
  const steel = mat('#94a8bc', 'metal');
  const darkMetal = mat('#223348', 'metal');
  const waterMat = mat('#1c7394', 'water', 0.24);
  const creamStone = mat('#eee8dc', 'stone');
  const warmGranite = mat('#cfc5b4', 'stone');
  const vaultDark = mat('#141c28', 'stone');
  const lawnMat = mat('#2d5842', 'leaf');
  const pineMat = mat('#1f4c3d', 'leaf');
  const gold = mat('#e0b660', 'metal');

  const plazaGlow = new T.PointLight(0xa4e6ff, 3.6, 12, 1.75);
  plazaGlow.position.set(0.0, 3.8, -0.4);
  root.add(plazaGlow);

  // --- 1. Zijingang Campus Terrace + Emerald Lawn Beds + Reflecting Qizhen Lake Pool & Bridge ---
  box(root, 0, 0.13, 0.2, 13.0, 0.28, 7.2, slate);
  box(root, 0, 0.265, 0.2, 12.6, 0.05, 6.8, coolFlagstone);
  // Ceremonial central avenue framed with sleek marble & Qiushi-blue inlay borders (keeps PBR flagstones visible!)
  for (const sx of [-1.14, 1.14]) {
    box(root, sx, 0.298, 0.78, 0.09, 0.014, 5.2, creamStone);
    box(root, sx * 0.92, 0.301, 0.78, 0.03, 0.012, 5.1, qiushiBlue);
  }
  // Lush landscaped lawn strips framing the left & right front gardens (breaks concrete slab look!)
  for (const sx of [-1, 1]) {
    box(root, sx * 4.55, 0.31, -2.50, 2.65, 0.06, 1.05, lawnMat);
    box(root, sx * 4.55, 0.30, -1.96, 2.75, 0.08, 0.08, creamStone);
  }
  // Front Qizhen Lake Reflective Water Feature + Twin-Curb Stone Bridge
  box(root, 0, 0.04, 4.22, 12.2, 0.18, 1.32, slate);
  createWaterMesh(root, 0, 0.17, 4.22, 11.8, 1.08, '#0c273e', '#1a5a7e', '#a4e8ff');
  box(root, -3.75, 0.26, 3.62, 4.75, 0.14, 0.16, creamStone);
  box(root, 3.75, 0.26, 3.62, 4.75, 0.14, 0.16, creamStone);
  box(root, 0, 0.24, 4.82, 12.0, 0.16, 0.16, creamStone);
  const zBridge = grp(root, 0, 0.26, 4.22);
  for (let i = -3; i <= 3; i++) {
    const z = i * 0.22, lift = 0.20 * Math.cos((i / 3) * Math.PI * 0.5);
    box(zBridge, 0, lift, z, 2.30, 0.10, 0.24, creamStone);
    for (const s of [-1, 1]) box(zBridge, s * 1.08, lift + 0.20, z, 0.09, 0.30, 0.12, qiushiBlue);
  }

  balustrade(root, -6.15, -3.15, 6.15, -3.15, 0.29, '#dce4ec', '#7c8ea2');
  balustrade(root, -6.15, -3.15, -6.15, 3.50, 0.29, '#dce4ec', '#7c8ea2');
  balustrade(root, 6.15, -3.15, 6.15, 3.50, 0.29, '#dce4ec', '#7c8ea2');
  for (const [lx, lz] of [[-5.75, 3.25], [5.75, 3.25], [-1.58, 3.30], [1.58, 3.30]]) {
    lanternPost(root, lx, 0.29, lz, '#ffcf86', '#283c54');
  }

  // Iconic ZJU Evergreen Cedar Pines ("雪松 / 报告树") flanking the South Gate lawns
  for (const [tx, tz, th] of [[-4.85, -2.55, 2.7], [4.85, -2.55, 2.6]]) {
    const pine = grp(root, tx, 0.33, tz);
    cylinder(pine, 0, 0.42, 0, 0.08, 0.12, 0.85, mat('#483529', 'wood'), 8);
    for (let tier = 0; tier < 4; tier++) {
      cylinder(pine, 0, 0.85 + tier * 0.44, 0, 0.06, 0.74 - tier * 0.14, 0.62, pineMat, 10);
    }
  }

  // --- 2. Unobstructed Masterwork: 浙江大学紫金港校区南大门 (`qiushi`) ---
  const qiushi = hit('qiushi', grp(root, 0.0, 0.29, -2.05));
  box(qiushi, 0, 0.10, 0, 6.90, 0.20, 1.16, warmGranite);
  box(qiushi, 0, 0.23, 0, 6.60, 0.08, 1.00, creamStone);

  // 6 Sturdy PBR Red-Brick Piers + Fluted White Doric Columns + Gilded Motto Bands
  const pierXs = [-2.88, -1.82, -0.76, 0.76, 1.82, 2.88];
  pierXs.forEach((px, idx) => {
    const centerPier = idx === 2 || idx === 3;
    const h = centerPier ? 2.46 : 2.10;
    box(qiushi, px, 0.26 + h * 0.5, 0, centerPier ? 0.38 : 0.32, h, 0.60, zjuBrick);
    cylinder(qiushi, px, 0.26 + h * 0.5, 0.31, 0.12, 0.14, h - 0.18, creamStone, 16);
    box(qiushi, px, 0.33, 0.31, 0.36, 0.14, 0.36, creamStone);
    box(qiushi, px, 0.26 + h - 0.04, 0.31, 0.36, 0.10, 0.36, creamStone);
    // Subtle carved gilded motto collar band on each column
    cylinder(qiushi, px, 0.26 + h * 0.52, 0.31, 0.132, 0.132, 0.10, gold, 16);
  });

  // 5 Deep Shadowed Semicircular Arched Vaults with Cream-Stone Archivolts & Keystones
  const archSpans = [
    {x: -2.35, w: 0.76, h: 1.66, top: 2.36},
    {x: -1.29, w: 0.76, h: 1.66, top: 2.36},
    {x: 0.0, w: 1.16, h: 1.98, top: 2.70},
    {x: 1.29, w: 0.76, h: 1.66, top: 2.36},
    {x: 2.35, w: 0.76, h: 1.66, top: 2.36}
  ];
  for (const a of archSpans) {
    const spandrelH = a.top - a.h + 0.16;
    box(qiushi, a.x, a.h + spandrelH * 0.5, 0, a.w + 0.08, spandrelH, 0.56, zjuBrick);
    // Recessed dark architectural vault liner for crisp 3D depth inside each arch
    box(qiushi, a.x, a.h + 0.06, -0.02, a.w - 0.04, 0.12, 0.52, vaultDark);
    mesh(qiushi, new T.TorusGeometry(a.w * 0.48, 0.058, 8, 22, Math.PI), creamStone, a.x, a.h - 0.04, 0.29);
    // Carved keystone crowning the apex of every arch
    box(qiushi, a.x, a.h + a.w * 0.46, 0.30, 0.12, 0.16, 0.10, creamStone);
  }

  // Classical white-stone cornice & elevated central entablature ("红白相间三段式")
  box(qiushi, 0, 2.42, 0.04, 6.76, 0.18, 0.80, creamStone);
  box(qiushi, 0, 2.88, 0.04, 3.04, 0.74, 0.82, creamStone);
  box(qiushi, 0, 3.29, 0.04, 3.22, 0.12, 0.90, zjuBrick);
  box(qiushi, 0, 3.39, 0.04, 3.34, 0.08, 0.94, creamStone);

  // High-res "浙江大学" crimson calligraphy signboard
  const zjuSign = makeCanvas(512, 144);
  if (zjuSign) {
    const zc = zjuSign.getContext('2d');
    zc.fillStyle = '#f4eee2'; zc.fillRect(0, 0, 512, 144);
    zc.strokeStyle = '#9e3c36'; zc.lineWidth = 6; zc.strokeRect(6, 6, 500, 132);
    zc.fillStyle = '#a81e22';
    zc.font = '700 76px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
    zc.textAlign = 'center'; zc.textBaseline = 'middle';
    zc.fillText('浙 江 大 学', 256, 76);
    const zTex = new T.CanvasTexture(zjuSign); zTex.colorSpace = T.SRGBColorSpace;
    mesh(qiushi, new T.PlaneGeometry(2.50, 0.64), new T.MeshBasicMaterial({map: zTex, toneMapped: false}), 0, 2.88, 0.47);
  }

  // Clean standalone crest pedestal crowning the top center of ZJU South Gate
  box(qiushi, 0, 3.57, 0.04, 1.12, 0.28, 0.44, creamStone);
  const zjuMainSeal = emblemMedallion(qiushi, 'logo-zju', 0.48, '#ffffff', '#1d5ca8');
  zjuMainSeal.position.set(0, 4.04, 0.30);

  // Orbiting Campus Ambassador crystal emblems
  const badges = [];
  const badgeColors = ['#66d2ff', '#ff7b7b', '#ffc85c'];
  for (let i = 0; i < 3; i++) {
    const bm = liveMat(badgeColors[i], 'light', 1.5);
    badges.push({mesh: dynamic(mesh(qiushi, new T.OctahedronGeometry(0.13, 0), bm, 0, 4.06, 0.30)), mat: bm, phase: (i / 3) * Math.PI * 2});
  }
  k.landmark('qiushi', [0.0, 3.65, -2.05], (level, t) => {
    badges.forEach(b => {
      const a = b.phase + t * (0.7 + level * 1.9);
      b.mesh.position.set(Math.cos(a) * (0.94 + level * 0.25), 4.06 + level * 0.24 + 0.08 * Math.sin(t * 2.4 + b.phase), 0.30 + Math.sin(a) * (0.42 + level * 0.16));
      b.mesh.rotation.y = a * 2;
      b.mat.emissiveIntensity = 1.2 + level * 2.2;
    });
  });

  // --- 3. Mid-Left Quadrant: 智水预警大屏终端 (`terminal`) ---
  const terminal = hit('terminal', grp(root, -4.65, 0.29, 0.25, 0.48));
  box(terminal, 0, 0.44, 0, 1.48, 0.88, 0.64, darkMetal);
  const hood = grp(terminal, 0, 1.34, -0.05); hood.rotation.x = -0.14;
  box(hood, 0, 0, 0, 1.52, 0.88, 0.14, darkMetal);
  box(hood, 0, 0, 0.05, 1.44, 0.80, 0.05, qiushiBlue);
  const hCanvas = makeCanvas(512, 300);
  let hTex = null, hCtx = null;
  if (hCanvas) {
    hCtx = hCanvas.getContext('2d'); hTex = new T.CanvasTexture(hCanvas); hTex.colorSpace = T.SRGBColorSpace;
    mesh(hood, new T.PlaneGeometry(1.36, 0.72), new T.MeshBasicMaterial({map: hTex, toneMapped: false}), 0, 0, 0.095);
  }
  const beaconMat = liveMat('#ffb54a', 'light', 1.8);
  ball(terminal, 0.56, 1.92, -0.05, 0.075, 0.085, 0.075, beaconMat);
  let lastDraw = -1;
  k.landmark('terminal', [-4.65, 1.92, 0.25], (level, t) => {
    const col = new T.Color('#ffb54a').lerp(new T.Color('#42f59b'), level);
    beaconMat.color.copy(col); beaconMat.emissive.copy(col);
    if (hCtx && t - lastDraw > 0.14) {
      lastDraw = t;
      const c = hCtx;
      c.fillStyle = '#0b1826'; c.fillRect(0, 0, 512, 300);
      c.fillStyle = '#183858'; c.fillRect(0, 0, 512, 42);
      c.fillStyle = '#8eeeff'; c.font = '700 18px sans-serif';
      c.fillText('SWAT-QUAL2K-LSTM · 流域预警平台 V1.0', 16, 28);
      c.strokeStyle = '#ffd17a'; c.lineWidth = 3; c.beginPath();
      for (let x = 22; x <= 490; x += 8) {
        const y = 160 + Math.sin(x * 0.023 + t * 1.5) * 42;
        x === 22 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
      c.strokeStyle = level > 0.35 ? '#48f5a8' : '#64dcff'; c.lineWidth = 3.5; c.beginPath();
      for (let x = 22; x <= 490; x += 8) {
        const y = 156 + Math.sin(x * 0.023 + t * 1.5 - 0.16) * 40;
        x === 22 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
      c.fillStyle = '#eefaff'; c.font = '700 19px monospace';
      c.fillText('R² = 0.9304 · SCI Q2 一作 · 软著第 2', 26, 268);
      hTex.needsUpdate = true;
    }
  });

  // --- 4. Front-Left Quadrant: 长江流域水系沙盘 (`basin`) ---
  const basin = hit('basin', grp(root, -3.75, 0.29, 2.25, 0.20));
  box(basin, 0, 0.25, 0, 2.35, 0.50, 1.65, darkMetal);
  box(basin, 0, 0.52, 0, 2.22, 0.05, 1.54, slate);
  const riverPts = [[-0.92, 0.58, -0.44], [-0.55, 0.58, -0.16], [-0.15, 0.58, 0.10], [0.22, 0.58, -0.08], [0.58, 0.58, 0.14], [0.92, 0.58, 0.36]];
  const riverCurve = new T.CatmullRomCurve3(riverPts.map(p => new T.Vector3(...p)));
  const riverTube = mesh(basin, new T.TubeGeometry(riverCurve, 34, 0.13, 8, false), waterMat);
  riverTube.scale.y = 0.28; riverTube.position.y = 0.42;
  const buoyMats = [], readingBars = [];
  riverPts.forEach(([rx, , rz], i) => {
    const bm = liveMat(i % 2 === 0 ? '#68f4ff' : '#ffd27a', 'light', 1.35);
    buoyMats.push(bm);
    ball(basin, rx, 0.70, rz, 0.06, 0.06, 0.06, bm);
    readingBars.push(dynamic(box(basin, rx, 0.88, rz, 0.05, 0.22, 0.05, bm)));
  });
  const pulseOrb = dynamic(mesh(basin, new T.SphereGeometry(0.085, 12, 8), liveMat('#ccffff', 'light', 2.4), 0, 0.88, 0));
  k.landmark('basin', [-3.75, 1.32, 2.25], (level, t) => {
    const u = (t * (0.28 + level * 0.72)) % 1;
    const pt = riverCurve.getPointAt(u);
    pulseOrb.position.set(pt.x, 0.86 + Math.sin(u * Math.PI * 5) * 0.11, pt.z);
    buoyMats.forEach((bm, i) => {
      const glow = Math.max(0, 1 - Math.abs(u - i / 5) * 4.5);
      bm.emissiveIntensity = 1.0 + level * 1.8 + glow * (1.4 + level * 1.5);
      const h = 0.8 + level * 1.1 + glow * (0.9 + level * 1.1);
      readingBars[i].scale.y = h; readingBars[i].position.y = 0.78 + 0.11 * h;
    });
  });

  // --- 5. Front-Right Quadrant: 拓扑注意力神经塔 (`topology`) ---
  const topo = hit('topology', grp(root, 3.65, 0.29, 2.15));
  cylinder(topo, 0, 0.16, 0, 0.78, 0.90, 0.32, darkMetal, 16);
  cylinder(topo, 0, 0.35, 0, 0.64, 0.68, 0.07, qiushiBlue, 16);
  const layers = [], layerColors = ['#66e2ff', '#ffd475', '#72f8c2'];
  for (let l = 0; l < 3; l++) {
    const lg = dynamic(grp(topo, 0, 0.88 + l * 0.62, 0));
    const lm = liveMat(layerColors[l], 'light', 1.55);
    mesh(lg, new T.TorusGeometry(0.52 - l * 0.07, 0.020, 8, 24), lm).rotation.x = Math.PI / 2;
    const count = 6 - l;
    for (let j = 0; j < count; j++) {
      const a = (j / count) * Math.PI * 2, rad = 0.52 - l * 0.07;
      ball(lg, Math.cos(a) * rad, 0, Math.sin(a) * rad, 0.074, 0.074, 0.074, lm);
      beam(lg, [0, 0, 0], [Math.cos(a) * rad, 0, Math.sin(a) * rad], 0.013, steel, 5);
    }
    ball(lg, 0, 0, 0, 0.115, 0.115, 0.115, liveMat('#ffffff', 'light', 2.0));
    layers.push({g: lg, mat: lm, baseY: 0.88 + l * 0.62, dir: l % 2 ? -1 : 1});
  }
  k.landmark('topology', [3.65, 2.35, 2.15], (level, t) => {
    layers.forEach((l, i) => {
      l.g.rotation.y = t * l.dir * (0.45 + level * 1.9 + i * 0.15);
      l.g.position.y = l.baseY + (0.06 + level * 0.16) * Math.sin(t * 2.2 + i * 1.1);
      l.mat.emissiveIntensity = 1.2 + level * 2.2;
    });
  });

  // --- 6. Mid-Right Quadrant: 昇腾智算机柜阵列 (`ascend`) ---
  const ascend = hit('ascend', grp(root, 4.75, 0.29, 0.15, -0.45));
  const fans = [], ledBars = [];
  for (let r = 0; r < 2; r++) {
    const rx = (r - 0.5) * 1.04;
    box(ascend, rx, 1.14, 0, 0.86, 2.28, 0.84, darkMetal);
    box(ascend, rx, 2.31, 0, 0.92, 0.07, 0.90, qiushiBlue);
    for (let f = 0; f < 3; f++) {
      const fy = 0.52 + f * 0.58;
      cylinder(ascend, rx - 0.16, fy, 0.43, 0.18, 0.18, 0.05, steel, 14).rotation.x = Math.PI / 2;
      const rotor = dynamic(grp(ascend, rx - 0.16, fy, 0.46));
      for (let b = 0; b < 4; b++) {
        const blade = box(rotor, 0, 0, 0, 0.29, 0.055, 0.02, qiushiBlue);
        blade.rotation.z = (b / 4) * Math.PI;
      }
      fans.push(rotor);
    }
    for (let j = 0; j < 6; j++) {
      const lm = liveMat('#52e2ff', 'light', 1.15);
      box(ascend, rx + 0.22, 0.36 + j * 0.31, 0.43, 0.22, 0.08, 0.03, lm);
      ledBars.push({mat: lm, idx: r * 6 + j});
    }
  }
  k.landmark('ascend', [4.75, 2.05, 0.15], (level, t) => {
    fans.forEach((f, i) => { f.rotation.z = t * (2.5 + level * 14.0) * (i % 2 ? 1 : -1); });
    ledBars.forEach(lb => {
      const wave = 0.5 + 0.5 * Math.sin(t * (3.0 + level * 6.5) - lb.idx * 0.55);
      lb.mat.emissiveIntensity = 0.75 + level * 2.4 * wave + 0.55 * wave;
    });
  });

  k.ambient(() => {});
}
