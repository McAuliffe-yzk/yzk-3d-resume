// High-Altitude Floating "凌云飞升台" (Cloud Observatory Ascension Terrace)
// Perched majestically above the southern rim of the 6-island amphitheater so the protagonist
// can stand at the carved white-jade overlook and view all 6 life-stage islands simultaneously.

import {mandalaStoneMaps} from './pbr-textures.js';
import {ascensionPosition} from './island-camera.js';

export function buildAscensionTerrace(T) {
  const root = new T.Group();
  root.name = '凌云飞升台';
  root.position.set(...ascensionPosition);

  const rockMat = new T.MeshStandardMaterial({color: '#202b3a', roughness: 0.92, metalness: 0.04, flatShading: true});
  const darkStone = new T.MeshStandardMaterial({color: '#2c394a', roughness: 0.78, metalness: 0.10});
  const jadeMat = new T.MeshStandardMaterial({color: '#e5e0d4', roughness: 0.52, metalness: 0.08});
  const goldMat = new T.MeshStandardMaterial({color: '#e8bf6a', emissive: '#946c22', emissiveIntensity: 0.25, roughness: 0.30, metalness: 0.80});
  const bronzeMat = new T.MeshStandardMaterial({color: '#4c3e30', roughness: 0.44, metalness: 0.65});

  const mMaps = mandalaStoneMaps();
  const altarTopMat = new T.MeshStandardMaterial({
    color: '#d8e0e8', map: mMaps.map, bumpMap: mMaps.bumpMap, bumpScale: 0.045,
    roughness: 0.62, metalness: 0.14
  });

  const flameMat = new T.MeshStandardMaterial({
    color: '#ffdf9e', emissive: '#ffaa44', emissiveIntensity: 2.35, roughness: 0.2, toneMapped: false
  });
  const cyanGlow = new T.MeshStandardMaterial({
    color: '#a2f2ff', emissive: '#54d8ff', emissiveIntensity: 1.75, roughness: 0.2, toneMapped: false
  });
  const goldGlow = new T.MeshStandardMaterial({
    color: '#ffe09c', emissive: '#ffb84c', emissiveIntensity: 1.55, roughness: 0.2, toneMapped: false
  });

  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  // --- 1. Sculpted Suspended Mountain Peak Rock Underside ---
  add(new T.CylinderGeometry(5.6, 1.35, 3.8, 9), rockMat, 0, -2.05, 0, 0, Math.PI / 9, 0);
  add(new T.CylinderGeometry(4.2, 0.35, 2.4, 7), rockMat, 0, -4.3, 0, 0, 0.4, 0);
  // Organic perimeter cliff crags encircling the rock rim
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.18;
    const r = 4.6 + (i % 3) * 0.42;
    const h = 1.4 + (i % 4) * 0.45;
    add(new T.DodecahedronGeometry(0.92 + (i % 3) * 0.22, 0), rockMat, Math.cos(a) * r, -0.75 - (i % 2) * 0.45, Math.sin(a) * r, i * 0.5, a, 0.2);
    if (i % 2 === 0) {
      add(new T.ConeGeometry(0.85, h, 6), rockMat, Math.cos(a + 0.22) * (r - 0.8), -2.4 - h * 0.3, Math.sin(a + 0.22) * (r - 0.8), Math.PI, a, 0);
    }
  }

  // --- 2. Two-Tier Carved White-Jade & Celestial Mandala Altar ---
  add(new T.CylinderGeometry(5.35, 5.65, 0.32, 8), darkStone, 0, 0.04, 0, 0, Math.PI / 8, 0);
  add(new T.CylinderGeometry(4.78, 4.98, 0.18, 8), jadeMat, 0, 0.26, 0, 0, Math.PI / 8, 0);
  add(new T.CylinderGeometry(4.56, 4.60, 0.05, 8), altarTopMat, 0, 0.355, 0, 0, Math.PI / 8, 0);

  // Glowing Gilded Outer Octagonal Trim + Inner Celestial Compass Ring
  add(new T.TorusGeometry(4.36, 0.032, 8, 8), goldGlow, 0, 0.39, 0, Math.PI / 2, 0, Math.PI / 8);
  add(new T.TorusGeometry(2.65, 0.026, 8, 48), cyanGlow, 0, 0.392, 0, Math.PI / 2, 0, 0);

  // Subtle carved protagonist overlooking dais at the northern balcony edge (z = -2.05)
  add(new T.CylinderGeometry(0.95, 1.08, 0.06, 24), jadeMat, 0, 0.38, -2.05);
  const standRing = add(new T.TorusGeometry(0.96, 0.024, 8, 36), cyanGlow, 0, 0.415, -2.05, Math.PI / 2, 0, 0);

  // Six delicate gilded directional needles inlaid on the stone pointing toward all 6 islands below!
  const bearings = [-27.4, -16.9, -6.5, 6.5, 16.9, 27.4];
  for (const deg of bearings) {
    const rad = (deg * Math.PI) / 180;
    const len = 1.65;
    const midR = 3.42;
    add(new T.BoxGeometry(0.045, 0.016, len), goldMat, Math.sin(rad) * midR, 0.39, -Math.cos(rad) * midR, 0, -rad, 0);
    // Tiny luminous star-node at the terrace rim marking each island's azimuth
    add(new T.OctahedronGeometry(0.085, 0), cyanGlow, Math.sin(rad) * 4.38, 0.44, -Math.cos(rad) * 4.38);
  }

  // --- 3. Low Curved White-Jade Balustrade Along Rear & Flanks (North 180° Overlook Stays 100% Open!) ---
  const segCount = 12;
  for (let i = 0; i < segCount; i++) {
    // Arc from East (0°) around South (+90°) to West (+180°) -> angles 0.12*PI .. 0.88*PI
    const a0 = 0.08 * Math.PI + (i / segCount) * 0.84 * Math.PI;
    const a1 = 0.08 * Math.PI + ((i + 1) / segCount) * 0.84 * Math.PI;
    const am = (a0 + a1) * 0.5;
    const r = 4.68;
    const span = r * (a1 - a0);
    add(new T.BoxGeometry(span + 0.05, 0.34, 0.11), jadeMat, Math.cos(am) * r, 0.54, Math.sin(am) * r, 0, -am + Math.PI / 2, 0);
    add(new T.BoxGeometry(span + 0.07, 0.06, 0.16), jadeMat, Math.cos(am) * r, 0.73, Math.sin(am) * r, 0, -am + Math.PI / 2, 0);
    if (i % 2 === 0) {
      add(new T.BoxGeometry(0.16, 0.46, 0.16), jadeMat, Math.cos(a0) * r, 0.60, Math.sin(a0) * r);
    }
  }
  // Minimal low stone curb on the open northern balcony edge so nothing blocks the panoramic vista
  for (let i = 0; i < 6; i++) {
    const a0 = -0.06 * Math.PI - (i / 6) * 0.88 * Math.PI;
    const a1 = -0.06 * Math.PI - ((i + 1) / 6) * 0.88 * Math.PI;
    const am = (a0 + a1) * 0.5;
    const r = 4.68;
    const span = r * Math.abs(a1 - a0);
    add(new T.BoxGeometry(span + 0.04, 0.12, 0.14), jadeMat, Math.cos(am) * r, 0.42, Math.sin(am) * r, 0, -am + Math.PI / 2, 0);
  }

  // --- 4. Four Carved Jade "望云柱" Observatory Pillars with Warm Glowing Flame Braziers ---
  const pillarCoords = [
    [-3.85, -0.35, 3.05],
    [ 3.85, -0.35, 3.05],
    [-2.75,  2.85, 3.45],
    [ 2.75,  2.85, 3.45]
  ];
  const flames = [];
  for (const [px, pz, h] of pillarCoords) {
    const pg = new T.Group();
    pg.position.set(px, 0.38, pz);
    root.add(pg);
    const pAdd = (g, m, y) => { const o = new T.Mesh(g, m); o.position.y = y; pg.add(o); return o; };
    pAdd(new T.CylinderGeometry(0.32, 0.42, 0.28, 8), darkStone, 0.14);
    pAdd(new T.CylinderGeometry(0.24, 0.30, 0.14, 8), goldMat, 0.34);
    pAdd(new T.CylinderGeometry(0.15, 0.19, h - 0.72, 12), jadeMat, 0.41 + (h - 0.72) * 0.5);
    pAdd(new T.TorusGeometry(0.18, 0.03, 8, 16), goldMat, h - 0.36).rotation.x = Math.PI / 2;
    // Bronze palace brazier cup + luminous flame crystal
    pAdd(new T.CylinderGeometry(0.34, 0.16, 0.24, 8), bronzeMat, h - 0.22);
    const fl = pAdd(new T.OctahedronGeometry(0.19, 0), flameMat, h + 0.04);
    fl.scale.set(0.85, 1.35, 0.85);
    flames.push({mesh: fl, baseY: h + 0.04, phase: px * 0.7 + pz});
  }

  // --- 5. Two Ethereal Revolving Celestial Rings Encircling the Floating Peak ---
  const outerRing = add(new T.TorusGeometry(6.35, 0.036, 8, 64), goldGlow, 0, -0.55, 0, Math.PI / 2, 0, 0);
  const lowerRing = add(new T.TorusGeometry(4.45, 0.028, 8, 48), cyanGlow, 0, -1.85, 0, Math.PI / 2, 0, 0);

  // Subtle warm terrace sanctuary point light highlighting the protagonist & white jade floor
  const terraceLight = new T.PointLight(0xffe0ad, 4.2, 14, 1.6);
  terraceLight.position.set(0, 3.6, -0.8);
  root.add(terraceLight);

  return {
    group: root,
    update(clock) {
      outerRing.rotation.z = clock * 0.14;
      lowerRing.rotation.z = -clock * 0.22;
      standRing.scale.setScalar(1.0 + 0.03 * Math.sin(clock * 2.4));
      for (const f of flames) {
        f.mesh.rotation.y = clock * 1.1 + f.phase;
        f.mesh.position.y = f.baseY + 0.04 * Math.sin(clock * 3.1 + f.phase);
      }
    }
  };
}
