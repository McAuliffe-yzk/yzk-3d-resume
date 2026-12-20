// Island 4: 精神书库 · 时空藏书阁 (Spiritual Reading Sanctuary)
// COMPLETELY REPLACED rectangular concrete slab with a 3-Tier Octagonal Ancient Stone Lotus Mandala Sanctuary!
// Features procedural mandala PBR stonework, warm amber temple paper lanterns,
// 3-tier counter-rotating gilded-bronze Giant Prayer Wheel with HDR-bloom scripture spines,
// orbiting illuminated parchment scrolls, and 4 carved-wood & brass book shrines.

import {photoMaterial} from './photo-tex.js';
import {makeCraft} from './island-craft.js';
import {mandalaStoneMaps, woodGrainMaps} from './pbr-textures.js';

export const libraryWalk = {
  points: [
    [0.0, 0.28, 3.25],    // 0: spawn (front mandala stair apron)
    [-2.85, 0.28, 2.75],  // 1: jianlai
    [-4.35, 0.28, 1.35],  // 2: daodejing
    [-1.65, 0.28, 1.75],  // 3: left approach to wheel
    [0.0, 0.28, 1.65],    // 4: wheel
    [1.85, 0.28, 1.75],   // 5: right approach
    [4.25, 0.28, 1.45],   // 6: musk
    [2.85, 0.28, 2.80]    // 7: pianguang_book
  ],
  links: [
    [0, 1, 0.45], [1, 2, 0.42], [1, 3, 0.45], [0, 3, 0.46],
    [0, 4, 0.48], [3, 4, 0.46], [4, 5, 0.46], [5, 6, 0.42],
    [0, 7, 0.45], [5, 7, 0.44], [6, 7, 0.40]
  ],
  spawn: 0,
  visits: {
    wheel: 4,
    jianlai: 1,
    daodejing: 2,
    musk: 6,
    pianguang_book: 7
  }
};

export function buildLibrary(k) {
  const {THREE: T, group: root, mesh, box, cylinder, ball, hit, dynamic} = k;
  const {mat, texMat, liveMat, grp} = makeCraft(k);

  const wheelGlow = new T.PointLight(0xffd690, 4.2, 13, 1.7);
  wheelGlow.position.set(0, 4.0, 0.2);
  root.add(wheelGlow);

  // Procedural PBR Materials (Octagonal Mandala Stone + Warm Carved Timber!)
  const mandalaMat = texMat(mandalaStoneMaps(), '#dce2ea', 'stone', 0.06);
  const woodMat = texMat(woodGrainMaps(1, 1), '#d8c2ac', 'wood', 0.045);
  const darkStone = mat('#2a3442', 'stone');
  const bronze = mat('#b5894b', 'metal');
  const gold = mat('#e8c06a', 'metal');
  const inkTeal = mat('#1d3d4a', 'metal');
  const warmAmber = liveMat('#ffbe5c', 'light', 2.4);

  // --- 1. Stepped Octagonal Ancient Stone Lotus Sanctuary (NO square parking lot!) ---
  // Outer carved octagonal stone plinth (radius 6.6m, covers all 4 shrines + walkways cleanly!)
  cylinder(root, 0, 0.11, 0.35, 6.45, 6.75, 0.24, darkStone, 8);
  cylinder(root, 0, 0.26, 0.35, 6.15, 6.28, 0.07, mandalaMat, 8);
  // Subtle gilded inlaid outer compass ring
  mesh(root, new T.TorusGeometry(5.65, 0.032, 8, 8), gold, 0, 0.30, 0.35).rotation.set(Math.PI / 2, 0, Math.PI / 8);
  // Inner luminous mandala circles around the Prayer Wheel
  const ringGlow = liveMat('#ffd688', 'light', 1.25);
  for (const r of [2.55, 3.85]) {
    mesh(root, new T.TorusGeometry(r, 0.028, 8, 48), ringGlow, 0, 0.305, -0.75).rotation.x = Math.PI / 2;
  }

  // 8 Carved Bronze & Warm Amber Paper Temple Lanterns placed symmetrically on the 8 octagon vertices!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(a) * 5.75, pz = 0.35 + Math.sin(a) * 5.25;
    if (pz > 3.6 && Math.abs(px) < 1.8) continue;
    const lp = grp(root, px, 0.29, pz);
    cylinder(lp, 0, 0.14, 0, 0.16, 0.22, 0.28, darkStone, 8);
    cylinder(lp, 0, 0.56, 0, 0.06, 0.08, 0.62, woodMat, 8);
    box(lp, 0, 0.96, 0, 0.24, 0.30, 0.24, warmAmber);
    for (const sx of [-0.125, 0.125]) for (const sz of [-0.125, 0.125]) box(lp, sx, 0.96, sz, 0.024, 0.31, 0.024, bronze);
    cylinder(lp, 0, 1.18, 0, 0.02, 0.28, 0.16, bronze, 6);
  }

  // --- 2. Centerpiece: 巨大三层鎏金青铜时空转经筒藏书塔 (`wheel`) ---
  const wheel = hit('wheel', grp(root, 0, 0.29, -0.85));
  // 2-tier carved octagonal lotus pedestal with embossed bronze petals
  cylinder(wheel, 0, 0.22, 0, 2.38, 2.68, 0.44, darkStone, 8);
  cylinder(wheel, 0, 0.50, 0, 2.08, 2.28, 0.16, bronze, 8);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const petal = box(wheel, Math.cos(a) * 2.18, 0.52, Math.sin(a) * 2.18, 0.44, 0.18, 0.12, gold);
    petal.rotation.y = -a + Math.PI / 2; petal.rotation.x = 0.32;
  }

  // Central luminous crystal-gold spindle running neatly inside the 3 drums (stops under the golden finial spire!)
  const spindleMat = liveMat('#8ef2ff', 'light', 1.65);
  cylinder(wheel, 0, 2.85, 0, 0.24, 0.24, 4.65, spindleMat, 16);

  // 3 towering counter-rotating Prayer-Wheel Library Drums filled with glowing scripture slats
  const drumSpecs = [
    {y: 1.54, r: 1.64, h: 1.48, dir: 1, col: '#1c3242', glow: '#ffcf76', books: 20},
    {y: 3.16, r: 1.32, h: 1.32, dir: -1, col: '#223e50', glow: '#8ef0ff', books: 16},
    {y: 4.58, r: 0.98, h: 1.12, dir: 1, col: '#1a2d3d', glow: '#ffe08e', books: 12}
  ];
  const drums = [];
  for (const spec of drumSpecs) {
    const dg = dynamic(grp(wheel, 0, spec.y, 0));
    cylinder(dg, 0, 0, 0, spec.r, spec.r, spec.h, mat(spec.col, 'metal'), 24);
    for (const s of [-1, 1]) {
      cylinder(dg, 0, s * (spec.h * 0.5 + 0.06), 0, spec.r + 0.14, spec.r + 0.14, 0.12, gold, 24);
      mesh(dg, new T.TorusGeometry(spec.r + 0.17, 0.032, 8, 36), liveMat(spec.glow, 'light', 1.9), 0, s * (spec.h * 0.42), 0).rotation.x = Math.PI / 2;
    }
    const stripMat = liveMat(spec.glow, 'light', 1.45);
    for (let b = 0; b < spec.books; b++) {
      const a = (b / spec.books) * Math.PI * 2;
      const spine = box(dg, Math.cos(a) * (spec.r + 0.03), 0, Math.sin(a) * (spec.r + 0.03), 0.11, spec.h * 0.78, 0.06, b % 3 === 0 ? stripMat : gold);
      spine.rotation.y = -a + Math.PI / 2;
    }
    drums.push({g: dg, dir: spec.dir, mat: stripMat});
  }

  // Ornate gilded finial spire + glowing star-crystal crown
  cylinder(wheel, 0, 5.42, 0, 0.10, 0.64, 0.58, gold, 16);
  const crownGem = dynamic(mesh(wheel, new T.OctahedronGeometry(0.28, 0), liveMat('#fff0c8', 'light', 2.4), 0, 5.95, 0));

  // Orbiting glowing scripture pages & dual tilted astrolabe rings
  const ringA = dynamic(mesh(wheel, new T.TorusGeometry(2.38, 0.028, 8, 48), liveMat('#88eaff', 'light', 1.8), 0, 2.95, 0));
  const ringB = dynamic(mesh(wheel, new T.TorusGeometry(2.05, 0.024, 8, 48), liveMat('#ffd67a', 'light', 1.8), 0, 3.35, 0));
  const pageGeo = new T.BoxGeometry(0.28, 0.36, 0.014);
  const pageMat = liveMat('#fff0d2', 'light', 1.4);
  const pages = [];
  for (let i = 0; i < 12; i++) {
    pages.push({mesh: dynamic(mesh(wheel, pageGeo, pageMat, 0, 2.2, 0)), a: (i / 12) * Math.PI * 2, r: 2.18 + (i % 3) * 0.35, y: 1.55 + (i % 4) * 0.92});
  }
  k.landmark('wheel', [0, 3.45, -0.85], (level, t) => {
    const spd = 0.26 + level * 1.45;
    drums.forEach((d, idx) => {
      d.g.rotation.y = t * d.dir * (spd + idx * 0.10);
      d.mat.emissiveIntensity = 1.2 + level * 2.2;
    });
    crownGem.rotation.y = t * 1.2;
    crownGem.position.y = 5.95 + Math.sin(t * 2.4) * 0.12 + level * 0.25;
    ringA.rotation.set(0.65 + t * (0.20 + level * 0.95), t * 0.35, 0.32);
    ringB.rotation.set(-0.55 - t * 0.24, -t * (0.28 + level * 1.15), 0.72);
    pages.forEach((p, i) => {
      const ang = p.a + t * (0.35 + level * 1.15);
      p.mesh.position.set(Math.cos(ang) * p.r, p.y + Math.sin(t * 1.8 + i) * 0.24 + level * 0.25, Math.sin(ang) * p.r);
      p.mesh.rotation.set(Math.sin(t + i) * 0.3, -ang, 0.22);
    });
  });

  // --- 3. Shrine 1: 《剑来》青衫剑匣碑 (`jianlai`) ---
  const jian = hit('jianlai', grp(root, -3.25, 0.29, 2.15, 0.38));
  box(jian, 0, 0.42, 0, 1.38, 0.84, 0.86, woodMat);
  box(jian, 0, 0.87, 0, 1.48, 0.06, 0.96, gold);
  box(jian, -0.22, 1.45, 0, 0.28, 1.10, 0.22, inkTeal);
  const swordAura = liveMat('#82f0ff', 'light', 1.8);
  const sword = dynamic(grp(jian, 0.24, 1.35, 0));
  box(sword, 0, 0.22, 0, 0.06, 0.88, 0.024, swordAura);
  box(sword, 0, -0.22, 0, 0.24, 0.045, 0.05, gold);
  cylinder(sword, 0, -0.36, 0, 0.025, 0.025, 0.24, inkTeal, 8);
  k.landmark('jianlai', [-3.25, 1.75, 2.15], (level, t) => {
    sword.position.y = 1.35 + level * 0.42 + Math.sin(t * 2.2) * 0.06;
    sword.rotation.y = t * (0.4 + level * 2.8);
    swordAura.emissiveIntensity = 1.4 + level * 2.6;
  });

  // --- 4. Shrine 2: 《道德经》太极星象仪 (`daodejing`) ---
  const dao = hit('daodejing', grp(root, -4.35, 0.29, 0.35, 0.45));
  cylinder(dao, 0, 0.42, 0, 0.72, 0.84, 0.84, darkStone, 16);
  cylinder(dao, 0, 0.87, 0, 0.78, 0.78, 0.06, bronze, 16);
  const yinyang = dynamic(grp(dao, 0, 1.45, 0));
  const r1 = dynamic(mesh(yinyang, new T.TorusGeometry(0.46, 0.024, 8, 32), gold));
  const r2 = dynamic(mesh(yinyang, new T.TorusGeometry(0.36, 0.020, 8, 32), liveMat('#86ecff', 'light', 1.6)));
  const orbYin = dynamic(mesh(yinyang, new T.SphereGeometry(0.10, 12, 8), liveMat('#eefaff', 'light', 2.0), 0.22, 0, 0));
  const orbYang = dynamic(mesh(yinyang, new T.SphereGeometry(0.10, 12, 8), liveMat('#ffd278', 'light', 2.0), -0.22, 0, 0));
  k.landmark('daodejing', [-4.35, 1.85, 0.35], (level, t) => {
    r1.rotation.set(t * (0.4 + level * 1.8), t * 0.6, 0.3);
    r2.rotation.set(-t * 0.5, t * (0.7 + level * 2.2), 0.9);
    const a = t * (0.9 + level * 3.0);
    orbYin.position.set(Math.cos(a) * 0.22, Math.sin(a * 0.7) * 0.12, Math.sin(a) * 0.22);
    orbYang.position.set(-Math.cos(a) * 0.22, -Math.sin(a * 0.7) * 0.12, -Math.sin(a) * 0.22);
  });

  // --- 5. Shrine 3: 《埃隆·马斯克传》星舰发射台 (`musk`) ---
  const musk = hit('musk', grp(root, 4.35, 0.29, 0.45, -0.42));
  cylinder(musk, 0, 0.36, 0, 0.84, 0.94, 0.72, darkStone, 16);
  box(musk, -0.52, 1.32, -0.22, 0.16, 1.32, 0.16, mat('#6a7b8c', 'metal'));
  const rocket = dynamic(grp(musk, 0, 0.85, 0));
  cylinder(rocket, 0, 0.56, 0, 0.17, 0.19, 1.12, mat('#dce6f2', 'metal'), 16);
  cylinder(rocket, 0, 1.28, 0, 0.02, 0.17, 0.34, mat('#eef5ff', 'metal'), 16);
  const flame = dynamic(mesh(rocket, new T.ConeGeometry(0.15, 0.45, 12), liveMat('#ff9c44', 'light', 2.6), 0, -0.18, 0));
  flame.rotation.x = Math.PI;
  k.landmark('musk', [4.35, 1.95, 0.45], (level, t) => {
    rocket.position.y = 0.85 + level * 0.62 + (level > 0.1 ? Math.sin(t * 28) * 0.015 : 0);
    flame.scale.setScalar(0.35 + level * 1.15 + 0.15 * Math.sin(t * 22));
  });

  // --- 6. Shrine 4: 原创长篇《偏光而行》原稿台 (`pianguang_book`) ---
  const novel = hit('pianguang_book', grp(root, 3.15, 0.29, 2.25, -0.35));
  box(novel, 0, 0.42, 0, 1.48, 0.84, 0.92, woodMat);
  box(novel, 0, 0.87, 0, 1.56, 0.06, 1.00, gold);
  const bookStand = dynamic(grp(novel, 0, 1.46, 0));
  box(bookStand, 0, 0, -0.04, 0.74, 0.96, 0.08, inkTeal);
  mesh(bookStand, new T.PlaneGeometry(0.68, 0.90), photoMaterial('novel-cover'), 0, 0, 0.01);
  const prismBeam = dynamic(mesh(novel, new T.CylinderGeometry(0.02, 0.02, 1.45, 8), liveMat('#8ef4ff', 'light', 2.0), 0.55, 1.38, 0));
  prismBeam.rotation.z = 0.78;
  k.landmark('pianguang_book', [3.15, 1.75, 2.25], (level, t) => {
    bookStand.position.y = 1.46 + level * 0.18 + Math.sin(t * 1.9) * 0.04;
    bookStand.rotation.y = Math.sin(t * 0.8) * 0.18 + level * 0.35;
    prismBeam.scale.y = 0.75 + level * 0.55;
  });

  k.ambient(t => {
    ringGlow.emissiveIntensity = 0.95 + 0.30 * Math.sin(t * 1.6);
  });
}
