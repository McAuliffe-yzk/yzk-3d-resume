// Island 0: 学业① · 四川大学 (2020–2024 · 成都望江)
// High-craft architectural diorama:
// - Weathered warm flagstone courtyard (PBR) + crimson-brick upper terrace with imperial ramp ("御路石")
// - Masterwork 川大大红门: 4 vermilion pillars on carved marble drum-stones ("抱鼓石"), layered dougong brackets,
//   corrugated glazed slate roof tiles (PBR), golden "四川大学" plaque, swaying HDR-bloom palace lanterns
// - Dedicated white-marble Sichuan University 1896 Crest Stele + Golden Autumn Ginkgo Trees
// - Animated GLSL Reflective Jinjiang Canal + Arched Stone Bridge + Sculpted EV Concept Coupe

import {makeCraft} from './island-craft.js';
import {flagstoneMaps, redBrickMaps, roofTileMaps, woodGrainMaps} from './pbr-textures.js';

export const scuWalk = {
  points: [
    [0.0, 0.24, 3.05],    // 0: spawn (front courtyard center)
    [-2.10, 0.24, 2.55],  // 1: evstage
    [-3.45, 0.24, 0.85],  // 2: reactor
    [-1.75, 0.24, 1.15],  // 3: center-left
    [0.0, 0.24, 0.85],    // 4: foot of grand steps
    [0.0, 1.05, -0.55],   // 5: upper terrace -> 川大大红门 (`archway`)
    [3.15, 0.24, 0.85],   // 6: trophy
    [2.25, 0.24, 2.55]    // 7: watch
  ],
  links: [
    [0, 1, 0.45], [1, 2, 0.42], [1, 3, 0.45], [0, 4, 0.50],
    [3, 4, 0.45], [4, 5, 0.42], [4, 6, 0.45], [6, 7, 0.42], [0, 7, 0.45], [0, 6, 0.45]
  ],
  spawn: 0,
  visits: {
    archway: 5,
    reactor: 2,
    trophy: 6,
    evstage: 1,
    watch: 7
  }
};

export function buildSCU(k) {
  const {THREE: T, group: root, mesh, box, cylinder, ball, hit, dynamic} = k;
  const {mat, texMat, liveMat, grp, createWaterMesh, emblemMedallion, lanternPost, balustrade} = makeCraft(k);

  function beam(parent, a, b, r, m, seg = 8) {
    const s = new T.Vector3(...a), e = new T.Vector3(...b), d = e.clone().sub(s);
    const c = cylinder(parent, 0, 0, 0, r, r, d.length(), m, seg);
    c.position.copy(s).lerp(e, 0.5);
    c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return c;
  }

  // Procedural PBR Materials (zero flat plastic!)
  const paving = texMat(flagstoneMaps('warm', 5, 3), '#e6dccb', 'stone', 0.055);
  const redBrick = texMat(redBrickMaps('crimson', 2, 2), '#e2d8d6', 'brick', 0.05);
  const roofMat = texMat(roofTileMaps(3, 2), '#d8e4f0', 'roof', 0.06);
  const roofHi = texMat(roofTileMaps(2, 1), '#eef4fa', 'roof', 0.05);
  const woodMat = texMat(woodGrainMaps(1, 1), '#d6c2b0', 'wood', 0.04);

  const stone = mat('#cfc0a6', 'stone');
  const stoneDark = mat('#7c6e5b', 'stone');
  const sandstone = mat('#9e6249', 'brick');
  const marble = mat('#eee7da', 'stone');
  const redGate = mat('#a61d22', 'brick');
  const redDeep = mat('#6e1216', 'wood');
  const gold = mat('#e4b862', 'metal');
  const brass = mat('#c2944f', 'metal');
  const iron = mat('#2a323b', 'metal');
  const steel = mat('#8fa2b0', 'metal');
  const glass = mat('#9ed8e6', 'glass', 0.10, {transparent: true, opacity: 0.34});

  const warmGlow = new T.PointLight(0xffcb88, 3.8, 12, 1.75);
  warmGlow.position.set(0, 3.8, 0.2);
  root.add(warmGlow);

  // --- 1. Stepped Sandstone Flagstone Courtyard + Animated Reflective Jinjiang Canal ---
  box(root, 0, 0.11, 0.25, 13.0, 0.26, 7.2, stoneDark);
  box(root, 0, 0.225, 0.20, 12.6, 0.05, 6.8, paving);
  // Warm carved edge curbs & side stone balustrades
  balustrade(root, -6.2, -3.15, 6.2, -3.15, 0.25, '#d8cab2', '#8f7e68');
  balustrade(root, -6.2, -3.15, -6.2, 3.55, 0.25, '#d8cab2', '#8f7e68');
  balustrade(root, 6.2, -3.15, 6.2, 3.55, 0.25, '#d8cab2', '#8f7e68');

  // Four warm HDR-bloom traditional lanterns at outer walkway nodes
  for (const [lx, lz] of [[-5.75, 3.25], [5.75, 3.25], [-1.58, 3.34], [1.58, 3.34]]) {
    lanternPost(root, lx, 0.25, lz, '#ffba56', '#3d2a24');
  }

  // Animated Reflective Jinjiang Jade Canal + Stone Arch Bridge
  box(root, 0, 0.03, 4.35, 12.5, 0.18, 1.44, stoneDark);
  createWaterMesh(root, 0, 0.16, 4.35, 12.1, 1.18, '#0c303a', '#1e6e7a', '#ffcf82');
  box(root, -3.85, 0.24, 3.70, 4.85, 0.16, 0.18, stone);
  box(root, 3.85, 0.24, 3.70, 4.85, 0.16, 0.18, stone);
  box(root, 0, 0.22, 5.00, 12.3, 0.18, 0.18, stone);

  const bridge = grp(root, 0, 0.24, 4.35);
  for (let i = -4; i <= 4; i++) {
    const z = i * 0.19, lift = 0.24 * Math.cos((i / 4) * Math.PI * 0.5);
    box(bridge, 0, lift, z, 2.25, 0.11, 0.21, marble);
    for (const s of [-1, 1]) {
      box(bridge, s * 1.04, lift + 0.22, z, 0.10, 0.34, 0.14, sandstone);
      if (i === -4 || i === 0 || i === 4) ball(bridge, s * 1.04, lift + 0.43, z, 0.065, 0.065, 0.065, marble);
    }
  }

  // --- 2. Upper Red-Brick Terrace with Imperial Ramp & Masterwork「川大大红门」 (`archway`) ---
  box(root, 0, 0.64, -2.20, 6.72, 0.82, 2.34, redBrick);
  box(root, 0, 1.055, -2.20, 6.92, 0.07, 2.52, marble);
  // Grand marble staircase with central carved imperial stone slab ("御路石")
  for (let s = 0; s < 6; s++) box(root, 0, 0.30 + s * 0.135, 0.02 - s * 0.19, 2.25, 0.135, 0.24, marble);
  const ramp = box(root, 0, 0.68, -0.45, 0.58, 0.08, 1.38, stone);
  ramp.rotation.x = 0.61;
  balustrade(root, -3.32, -0.98, -1.20, -0.98, 1.09, '#e4dac8', '#96846d');
  balustrade(root, 1.20, -0.98, 3.32, -0.98, 1.09, '#e4dac8', '#96846d');

  const pav = hit('archway', grp(root, 0, 1.09, -2.28));

  // Flanking textured red-brick wing walls with warm glowing Chinese moon-lattice windows
  for (const sx of [-1, 1]) {
    box(pav, sx * 2.88, 0.78, -0.06, 0.82, 1.56, 0.40, redBrick);
    box(pav, sx * 2.88, 0.12, -0.06, 0.90, 0.24, 0.48, marble);
    box(pav, sx * 2.88, 1.62, -0.06, 0.98, 0.14, 0.62, roofMat);
    box(pav, sx * 2.88, 1.72, -0.06, 0.92, 0.06, 0.12, gold);
    // Warm lattice window
    box(pav, sx * 2.88, 0.92, 0.15, 0.40, 0.48, 0.04, liveMat('#ffd07e', 'light', 1.15));
    box(pav, sx * 2.88, 0.92, 0.18, 0.42, 0.035, 0.03, redDeep);
    box(pav, sx * 2.88, 0.92, 0.18, 0.035, 0.50, 0.03, redDeep);
  }

  // Four tall square vermilion pillars ("四根大红方柱") with carved white-marble drum-stones ("抱鼓石") & dougong brackets
  const pillarXs = [-2.32, -0.98, 0.98, 2.32];
  const pillarHs = [2.32, 3.14, 3.14, 2.32];
  pillarXs.forEach((px, idx) => {
    const ph = pillarHs[idx];
    // Stepped carved white-marble base + flanking drum-stones (抱鼓石)
    box(pav, px, 0.15, 0.0, 0.58, 0.30, 0.60, marble);
    box(pav, px, 0.35, 0.0, 0.46, 0.11, 0.48, stone);
    for (const ds of [-1, 1]) {
      const drum = cylinder(pav, px, 0.26, ds * 0.34, 0.14, 0.14, 0.10, marble, 14);
      drum.rotation.z = Math.PI / 2;
    }
    // Tall square vermilion pillar
    box(pav, px, 0.38 + ph * 0.5, 0.0, 0.36, ph, 0.38, redGate);
    // Layered Dougong bracket cluster (斗拱) beneath eaves
    box(pav, px, 0.38 + ph + 0.05, 0.0, 0.48, 0.10, 0.50, redDeep);
    box(pav, px, 0.38 + ph + 0.13, 0.0, 0.56, 0.08, 0.58, gold);
    box(pav, px, 0.38 + ph + 0.20, 0.0, 0.62, 0.07, 0.66, redDeep);
  });

  // "品"字三间 cross-beams & PBR corrugated slate-blue glazed tile roofs ("青瓦重檐飞檐")
  box(pav, 0, 2.84, 0.0, 2.04, 0.56, 0.36, redDeep);
  box(pav, 0, 3.16, 0.0, 2.22, 0.10, 0.48, gold);
  for (const sx of [-1, 1]) {
    box(pav, sx * 1.65, 2.22, 0.0, 1.28, 0.40, 0.32, redDeep);
    box(pav, sx * 1.65, 2.45, 0.0, 1.40, 0.08, 0.42, gold);
    box(pav, sx * 1.65, 2.86, 0.0, 1.82, 0.14, 1.32, roofMat);
    box(pav, sx * 1.65, 3.02, 0.0, 1.48, 0.19, 0.92, roofHi);
    box(pav, sx * 1.65, 3.16, 0.0, 1.38, 0.09, 0.15, gold);
    const horn = box(pav, sx * 2.58, 2.96, 0.60, 0.34, 0.08, 0.22, roofHi);
    horn.rotation.z = sx * 0.42; horn.rotation.x = -0.24;
  }

  // Grand central double-tier PBR corrugated glazed roof + golden dragon-tail finials (鸱吻)
  box(pav, 0, 3.68, 0.0, 3.12, 0.16, 1.74, roofMat);
  box(pav, 0, 3.88, 0.0, 2.58, 0.22, 1.28, roofHi);
  box(pav, 0, 4.09, 0.0, 2.08, 0.19, 0.78, roofMat);
  box(pav, 0, 4.25, 0.0, 1.98, 0.11, 0.18, gold);
  for (const sx of [-1, 1]) {
    box(pav, sx * 1.02, 4.38, 0.0, 0.14, 0.26, 0.15, gold);
    for (const sz of [-1, 1]) {
      const horn = box(pav, sx * 1.64, 3.79, sz * 0.90, 0.40, 0.08, 0.22, roofHi);
      horn.rotation.z = sx * 0.44; horn.rotation.x = -sz * 0.28;
    }
  }

  // Crisp Golden "四川大学" Calligraphy Plaque
  const plaqueCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (plaqueCanvas) {
    plaqueCanvas.width = 512; plaqueCanvas.height = 160;
    const pc = plaqueCanvas.getContext('2d');
    pc.fillStyle = '#520f12'; pc.fillRect(0, 0, 512, 160);
    pc.strokeStyle = '#eec56e'; pc.lineWidth = 8; pc.strokeRect(8, 8, 496, 144);
    pc.strokeStyle = 'rgba(238,197,110,0.45)'; pc.lineWidth = 2; pc.strokeRect(18, 18, 476, 124);
    pc.fillStyle = '#ffdf84';
    pc.font = '700 84px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
    pc.textAlign = 'center'; pc.textBaseline = 'middle';
    pc.fillText('四 川 大 学', 256, 84);
    const pTex = new T.CanvasTexture(plaqueCanvas); pTex.colorSpace = T.SRGBColorSpace;
    mesh(pav, new T.PlaneGeometry(1.70, 0.53), new T.MeshBasicMaterial({map: pTex, toneMapped: false}), 0, 2.84, 0.21);
  }

  // Dedicated White-Marble Sichuan University 1896 Crest Stele (cleanly beside the stairs!)
  const stele = grp(pav, -2.06, 0, 0.94);
  box(stele, 0, 0.12, 0, 0.98, 0.24, 0.46, stoneDark);
  box(stele, 0, 0.72, 0, 0.80, 0.98, 0.22, marble);
  box(stele, 0, 1.25, 0, 0.90, 0.09, 0.28, redGate);
  const scuSeal = emblemMedallion(stele, 'logo-scu', 0.36, '#ffffff', '#e4b862');
  scuSeal.position.set(0, 0.74, 0.13);

  // Warm HDR-Bloom swaying red palace lanterns under side eaves + drifting golden ginkgo leaves
  const lanternMat = liveMat('#ff7c3a', 'light', 2.4);
  const lanterns = [];
  for (const sx of [-1, 1]) {
    const l = dynamic(grp(pav, sx * 1.65, 1.98, 0.22));
    cylinder(l, 0, -0.13, 0, 0.018, 0.018, 0.26, gold, 6);
    ball(l, 0, -0.34, 0, 0.15, 0.19, 0.15, lanternMat);
    cylinder(l, 0, -0.17, 0, 0.09, 0.09, 0.05, gold, 10);
    cylinder(l, 0, -0.51, 0, 0.08, 0.08, 0.05, gold, 10);
    lanterns.push(l);
  }
  const leafGeo = new T.BoxGeometry(0.11, 0.018, 0.09);
  const leafMat = liveMat('#ffd668', 'light', 0.95);
  const ginkgoLeaves = [];
  for (let i = 0; i < 16; i++) {
    ginkgoLeaves.push({mesh: dynamic(mesh(pav, leafGeo, leafMat, 0, 0, 0)), a: i * 0.40, r: 2.3 + (i % 4) * 0.42});
  }
  k.landmark('archway', [0.0, 4.15, -2.28], (level, t) => {
    lanternMat.emissiveIntensity = 2.0 + level * 2.4 + 0.22 * Math.sin(t * 2.3);
    lanterns.forEach((l, i) => { l.rotation.z = (0.06 + level * 0.14) * Math.sin(t * (1.8 + level * 2.2) + i * 1.5); });
    ginkgoLeaves.forEach((g, i) => {
      const ang = g.a + t * (0.35 + level * 1.45), drop = (t * (0.45 + level * 1.1) + i * 0.27) % 1;
      g.mesh.position.set(Math.cos(ang) * g.r, 3.85 - drop * 2.75, -0.1 + Math.sin(ang) * (g.r * 0.65));
      g.mesh.rotation.set(t * 2 + i, ang, Math.sin(t * 3 + i) * 0.8);
      g.mesh.scale.setScalar(0.55 + level * 0.75);
    });
  });

  // --- 3. Back-Left Quadrant: 光催化制氢反应釜 (`reactor`) ---
  const reactor = hit('reactor', grp(root, -4.75, 0.25, 0.35, 0.24));
  box(reactor, 0, 0.40, 0, 1.62, 0.80, 0.98, stoneDark);
  box(reactor, 0, 0.83, 0, 1.72, 0.07, 1.06, stone);
  box(reactor, -0.48, 1.18, -0.10, 0.48, 0.62, 0.44, iron);
  const meterGlow = liveMat('#52f5de', 'light', 1.6);
  box(reactor, -0.48, 1.30, 0.13, 0.32, 0.20, 0.03, meterGlow);
  cylinder(reactor, 0.14, 0.92, 0, 0.31, 0.35, 0.11, steel, 18);
  cylinder(reactor, 0.14, 1.48, 0, 0.27, 0.27, 0.96, glass, 20);
  const liquidMat = liveMat('#3cc0e6', 'glass', 0.85, {transparent: true, opacity: 0.62});
  cylinder(reactor, 0.14, 1.34, 0, 0.22, 0.22, 0.64, liquidMat, 18);
  cylinder(reactor, 0.14, 1.98, 0, 0.30, 0.30, 0.09, brass, 18);
  beam(reactor, [0.68, 0.87, -0.12], [0.68, 1.88, -0.12], 0.034, steel);
  beam(reactor, [0.68, 1.80, -0.12], [0.42, 1.66, 0.0], 0.030, brass);
  const uvBulb = liveMat('#a88cff', 'light', 1.6);
  ball(reactor, 0.40, 1.64, 0, 0.075, 0.075, 0.075, uvBulb);
  const uvConeMat = liveMat('#b68cff', 'light', 1.4, {transparent: true, opacity: 0.16, side: T.DoubleSide});
  const uvCone = dynamic(mesh(reactor, new T.ConeGeometry(0.26, 0.52, 16, 1, true), uvConeMat, 0.24, 1.48, 0));
  uvCone.rotation.z = -1.15;
  const bubbleGeo = new T.SphereGeometry(0.034, 10, 8), bubbleMat = liveMat('#dcffff', 'light', 1.8);
  const bubbles = [];
  for (let i = 0; i < 12; i++) bubbles.push({mesh: dynamic(mesh(reactor, bubbleGeo, bubbleMat, 0.14, 1.12, 0)), a: i * 1.37, r: 0.045 + (i % 3) * 0.05, off: i / 12});
  k.landmark('reactor', [-4.75, 1.92, 0.35], (level, t) => {
    uvBulb.emissiveIntensity = 1.1 + level * 3.2;
    uvConeMat.opacity = 0.08 + level * 0.34;
    liquidMat.emissiveIntensity = 0.65 + level * 1.45;
    bubbles.forEach(b => {
      const cyc = (t * (0.45 + level * 1.35) + b.off) % 1;
      b.mesh.position.set(0.14 + Math.cos(b.a + t * 2.4) * b.r, 1.06 + cyc * 0.78, Math.sin(b.a + t * 2.4) * b.r);
      b.mesh.scale.setScalar(0.55 + Math.sin(cyc * Math.PI) * (0.55 + level * 0.65));
    });
  });

  // --- 4. Back-Right Quadrant: 挑战杯调研沙盘 (`trophy`) ---
  const trophy = hit('trophy', grp(root, 4.55, 0.25, 0.35, -0.24));
  box(trophy, 0, 0.42, 0, 1.75, 0.82, 1.18, woodMat);
  box(trophy, 0, 0.86, 0, 1.88, 0.08, 1.30, brass);
  box(trophy, 0, 0.91, 0, 1.70, 0.04, 1.14, mat('#17283b', 'metal'));
  const pins = [[-0.56, -0.22], [-0.30, 0.24], [-0.06, -0.28], [0.16, 0.22], [0.40, -0.20], [0.60, 0.12], [-0.42, -0.02]];
  const pinMats = [], pinMeshes = [];
  pins.forEach(([px, pz], idx) => {
    const pm = liveMat(idx % 2 === 0 ? '#ffd074' : '#6ceeff', 'light', 1.35);
    pinMats.push(pm);
    pinMeshes.push(dynamic(cylinder(trophy, px, 1.08, pz, 0.026, 0.038, 0.26, pm, 8)));
  });
  for (let i = 0; i < pins.length - 1; i++) beam(trophy, [pins[i][0], 0.96, pins[i][1]], [pins[i + 1][0], 0.96, pins[i + 1][1]], 0.010, gold, 5);
  const cup = dynamic(grp(trophy, 0, 1.04, 0));
  cylinder(cup, 0, 0.08, 0, 0.18, 0.22, 0.15, woodMat, 12);
  cylinder(cup, 0, 0.27, 0, 0.055, 0.085, 0.24, gold, 12);
  const cupMat = liveMat('#fad064', 'metal', 0.72);
  cylinder(cup, 0, 0.55, 0, 0.22, 0.10, 0.36, cupMat, 16);
  mesh(cup, new T.TorusGeometry(0.22, 0.024, 8, 20), cupMat, 0, 0.55, 0).rotation.x = Math.PI / 2;
  k.landmark('trophy', [4.55, 1.82, 0.35], (level, t) => {
    cup.rotation.y = t * (0.6 + level * 2.2);
    cup.position.y = 1.04 + level * 0.26 + 0.04 * Math.sin(t * 2.6);
    pinMeshes.forEach((pm, i) => {
      const wave = 0.5 + 0.5 * Math.sin(t * 3.8 - i * 0.7), s = 0.7 + level * (0.9 + 0.8 * wave);
      pm.scale.y = s; pm.position.y = 0.95 + 0.13 * s;
      pinMats[i].emissiveIntensity = 0.85 + level * (1.6 + 1.1 * wave);
    });
  });

  // --- 5. Front-Left Quadrant: Sculpted BYD×SCU EV Concept Coupe Stage (`evstage`) ---
  const evstage = hit('evstage', grp(root, -3.55, 0.25, 2.35, 0.40));
  cylinder(evstage, 0, 0.08, 0, 1.15, 1.26, 0.16, iron, 28);
  const rimLight = liveMat('#52f2cf', 'light', 1.65);
  mesh(evstage, new T.TorusGeometry(1.16, 0.028, 8, 36), rimLight, 0, 0.17, 0).rotation.x = Math.PI / 2;
  const turntable = dynamic(grp(evstage, 0, 0.17, 0));
  cylinder(turntable, 0, 0.035, 0, 1.08, 1.08, 0.07, mat('#243342', 'metal'), 28);

  // Sculpted fastback coupe profile via ExtrudeGeometry (curved hood, sleek windshield, spoiler — NO gray brick!)
  const carShape = new T.Shape();
  carShape.moveTo(-0.84, 0.14);
  carShape.lineTo(-0.86, 0.25);
  carShape.quadraticCurveTo(-0.62, 0.38, -0.34, 0.39);
  carShape.lineTo(-0.10, 0.56);
  carShape.quadraticCurveTo(0.18, 0.58, 0.46, 0.43);
  carShape.lineTo(0.78, 0.38);
  carShape.lineTo(0.84, 0.24);
  carShape.lineTo(0.80, 0.14);
  carShape.closePath();
  const carGeo = new T.ExtrudeGeometry(carShape, {depth: 0.72, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 3});
  carGeo.translate(0, 0, -0.36);
  carGeo.rotateY(-Math.PI / 2);
  const carBody = mat('#dce8f4', 'metal');
  const carGlass = mat('#13293a', 'glass', 0.08);
  mesh(turntable, carGeo, carBody, 0, 0.02, 0);
  // Tinted fastback cabin canopy
  box(turntable, 0, 0.46, -0.04, 0.68, 0.16, 0.72, carGlass);
  // 4 sculpted alloy wheels
  for (const wx of [-0.41, 0.41]) for (const wz of [-0.52, 0.52]) {
    cylinder(turntable, wx, 0.18, wz, 0.145, 0.145, 0.10, iron, 16).rotation.z = Math.PI / 2;
    cylinder(turntable, wx * 1.04, 0.18, wz, 0.085, 0.085, 0.03, steel, 12).rotation.z = Math.PI / 2;
  }
  const headLamp = liveMat('#fff0be', 'light', 1.8), tailLamp = liveMat('#ff4a5a', 'light', 2.0);
  box(turntable, 0, 0.29, 0.87, 0.68, 0.04, 0.03, headLamp); // Full-width LED DRL lightbar
  box(turntable, 0, 0.33, -0.87, 0.70, 0.045, 0.03, tailLamp); // Full-width LED taillight bar
  cylinder(evstage, -0.95, 0.96, -0.68, 0.028, 0.034, 1.80, steel, 8);
  const flag = dynamic(box(evstage, -0.58, 1.54, -0.68, 0.66, 0.38, 0.03, liveMat('#36be9e', 'cloth', 0.42)));
  k.landmark('evstage', [-3.55, 1.32, 2.35], (level, t) => {
    turntable.rotation.y = 0.4 + level * Math.PI + t * (0.12 + level * 0.65);
    headLamp.emissiveIntensity = 1.4 + level * 2.8;
    flag.rotation.y = Math.sin(t * (2.6 + level * 3.2)) * (0.12 + level * 0.22);
  });

  // --- 6. Front-Right Quadrant: 航星计划腕表展柜 (`watch`) ---
  const watch = hit('watch', grp(root, 3.65, 0.25, 2.35, -0.45));
  box(watch, 0, 0.46, 0, 0.88, 0.92, 0.88, woodMat);
  box(watch, 0, 0.46, 0.45, 0.66, 0.66, 0.03, brass);
  box(watch, 0, 0.94, 0, 0.96, 0.06, 0.96, brass);
  box(watch, 0, 1.42, 0, 0.80, 0.88, 0.80, glass);
  const dialGrp = dynamic(grp(watch, 0, 1.40, 0));
  mesh(dialGrp, new T.TorusGeometry(0.22, 0.030, 10, 26), gold, 0, 0, 0);
  cylinder(dialGrp, 0, 0, -0.015, 0.21, 0.21, 0.04, mat('#15243e', 'metal'), 22).rotation.x = Math.PI / 2;
  const handMin = dynamic(box(dialGrp, 0, 0.065, 0.025, 0.020, 0.14, 0.015, liveMat('#ffe7b0', 'light', 1.6)));
  const handHr = dynamic(box(dialGrp, 0.040, 0, 0.028, 0.095, 0.022, 0.015, liveMat('#88dcff', 'light', 1.6)));
  const orbitMat = liveMat('#ffcf78', 'light', 1.45);
  const orbitRing = dynamic(mesh(watch, new T.TorusGeometry(0.34, 0.015, 8, 32), orbitMat, 0, 1.40, 0));
  k.landmark('watch', [3.65, 1.66, 2.35], (level, t) => {
    dialGrp.rotation.y = Math.sin(t * 0.9) * 0.28 + level * t * 0.8;
    handMin.rotation.z = -t * (0.9 + level * 5.2);
    handHr.rotation.z = -t * (0.25 + level * 1.4);
    orbitRing.rotation.set(0.65 + t * (0.4 + level * 1.8), t * (0.7 + level * 2.1), 0.3);
  });

  // Iconic SCU Golden Autumn Ginkgo Trees ("望江银杏") flanking the back corners
  const ginkgoCanopy = mat('#d9a838', 'leaf');
  const ginkgoBright = mat('#f2c852', 'leaf');
  const trunkMat = mat('#523a2c', 'wood');
  const ginkgos = [];
  [[-5.45, -2.45, 2.6], [5.45, -2.45, 2.5]].forEach(([gx, gz, gh], i) => {
    const tr = dynamic(grp(root, gx, 0.24, gz));
    cylinder(tr, 0, gh * 0.42, 0, 0.08, 0.13, gh * 0.85, trunkMat, 8);
    ball(tr, 0, gh * 0.88, 0, 0.72, 0.56, 0.68, ginkgoCanopy);
    ball(tr, 0.34, gh * 0.78, 0.22, 0.48, 0.40, 0.45, ginkgoBright);
    ball(tr, -0.32, gh * 0.82, -0.18, 0.45, 0.38, 0.44, ginkgoBright);
    ginkgos.push({tr, phase: i * 1.4});
  });

  k.ambient(t => {
    ginkgos.forEach(g => { g.tr.rotation.z = 0.025 * Math.sin(t * 1.2 + g.phase); });
  });
}
