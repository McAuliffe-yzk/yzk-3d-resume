// Shared architectural craft helpers for museum-grade 3D islands:
// - Official backlit logo medallions (SCU, ZJU, ByteDance)
// - Animated GLSL reflective water pools & canals (ripples + golden lantern/moonlight specular glints)
// - Warm HDR-bloom courtyard lanterns (traditional Chinese bronze, modern glass bollard, temple paper)
// - Carved stone balustrades & sleek architectural glass-and-chrome railings
// - Procedural PBR textured material builders

import {photoTexture} from './photo-tex.js';

const waterVert = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const waterFrag = `
  uniform float clock;
  uniform vec3 deepCol;
  uniform vec3 shallowCol;
  uniform vec3 glintCol;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vUv * vec2(12.0, 4.5);
    float w1 = sin(p.x * 2.1 + clock * 1.45 + sin(p.y * 1.8 - clock * 0.9)) * 0.5 + 0.5;
    float w2 = sin(p.x * 3.8 - clock * 1.85 + p.y * 2.9) * 0.5 + 0.5;
    float ripple = w1 * 0.55 + w2 * 0.45;

    // Subtle shoreline caustics near pool edges
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float shore = 1.0 - smoothstep(0.0, 0.14, min(edgeX, edgeY));

    vec3 col = mix(deepCol, shallowCol, ripple * 0.58 + shore * 0.32);

    // Warm shimmering moonlight & golden lantern specular reflections on wave crests
    float spec = pow(clamp(w1 * w2 * 1.38, 0.0001, 1.0), 5.5);
    float st = (vUv.y - 0.52 + (w1 - 0.5) * 0.16) / 0.12;
    float streak = exp(-(st * st)) * (w2 * w2 * w2);
    col += glintCol * (spec * 0.95 + streak * 0.42);
    col += vec3(0.55, 0.85, 0.98) * shore * 0.18;

    gl_FragColor = vec4(col, 0.92);
    #include <colorspace_fragment>
  }
`;

export function makeCraft(k) {
  const {THREE: T, mesh, box, cylinder, ball, dynamic} = k;
  const finishes = new Map();

  function mat(color, surface = 'stone', emissive = 0, extra = {}) {
    const key = color + '|' + surface + '|' + emissive + '|' + (extra.opacity ?? 1) + '|' + (extra.map?.uuid ?? '');
    if (!finishes.has(key)) {
      const m = new T.MeshStandardMaterial({
        color,
        roughness: surface === 'metal' ? 0.28 : surface === 'glass' ? 0.12 : surface === 'water' ? 0.12 : surface === 'roof' ? 0.46 : surface === 'wood' ? 0.66 : 0.82,
        metalness: surface === 'metal' ? 0.72 : surface === 'glass' ? 0.28 : surface === 'water' ? 0.34 : surface === 'roof' ? 0.16 : 0.04,
        ...extra
      });
      if (emissive) { m.emissive.set(color); m.emissiveIntensity = emissive; }
      m.userData.surface = surface;
      finishes.set(key, m);
    }
    return finishes.get(key);
  }

  function texMat(maps, color = '#ffffff', surface = 'stone', bumpScale = 0.04, extra = {}) {
    return mat(color, surface, 0, {
      map: maps.map,
      bumpMap: maps.bumpMap,
      bumpScale,
      ...extra
    });
  }

  function liveMat(color, surface = 'light', intensity = 1.0, extra = {}) {
    const m = new T.MeshStandardMaterial({
      color, emissive: new T.Color(color), emissiveIntensity: intensity,
      roughness: surface === 'glass' ? 0.16 : 0.32,
      metalness: surface === 'metal' ? 0.56 : 0.12,
      ...extra
    });
    m.userData.surface = surface;
    return m;
  }

  function grp(parent, x = 0, y = 0, z = 0, ry = 0) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g;
  }

  // Animated Reflective Water Surface (for SCU Jinjiang Canal, ZJU Qizhen Pool, Career Reflection Pool)
  function createWaterMesh(parent, x, y, z, w, d, deepHex = '#0d2e3d', shallowHex = '#1d6678', glintHex = '#ffd694') {
    const clock = {value: 0};
    const wMat = new T.ShaderMaterial({
      uniforms: {
        clock,
        deepCol: {value: new T.Color(deepHex)},
        shallowCol: {value: new T.Color(shallowHex)},
        glintCol: {value: new T.Color(glintHex)}
      },
      vertexShader: waterVert,
      fragmentShader: waterFrag,
      transparent: true
    });
    const geo = new T.PlaneGeometry(w, d);
    geo.rotateX(-Math.PI / 2);
    const m = dynamic(mesh(parent, geo, wMat, x, y, z));
    k.ambient(t => { clock.value = t; });
    return m;
  }

  // Sculpted circular official emblem medallion with brushed gold frame & crisp backlit face
  function emblemMedallion(parent, photoKey, radius = 0.52, backingColor = '#f4f8fc', rimColor = '#e2ba68') {
    const g = new T.Group();
    parent.add(g);
    const rim = mat(rimColor, 'metal');
    const back = new T.MeshStandardMaterial({
      color: backingColor, emissive: backingColor, emissiveIntensity: 0.38, roughness: 0.38
    });
    const disc = cylinder(g, 0, 0, -0.025, radius + 0.04, radius + 0.05, 0.06, rim, 32);
    disc.rotation.x = Math.PI / 2;
    const face = cylinder(g, 0, 0, 0.012, radius, radius, 0.02, back, 32);
    face.rotation.x = Math.PI / 2;
    const ring = mesh(g, new T.TorusGeometry(radius + 0.025, 0.024, 8, 36), rim, 0, 0, 0.022);
    ring.name = 'Emblem rim';
    const tex = photoTexture(photoKey);
    const logoMat = new T.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.04, toneMapped: false});
    mesh(g, new T.CircleGeometry(radius * 0.90, 32), logoMat, 0, 0, 0.028);
    return g;
  }

  // Traditional Courtyard Lantern Post (HDR Bloom triggers natural optical golden halo!)
  function lanternPost(parent, x, y, z, col = '#ffbe62', poleColor = '#2a333f') {
    const p = grp(parent, x, y, z);
    const pole = mat(poleColor, 'metal');
    const brass = mat('#cfa45c', 'metal');
    cylinder(p, 0, 0.08, 0, 0.14, 0.19, 0.16, mat('#667382', 'stone'), 8);
    cylinder(p, 0, 0.56, 0, 0.038, 0.052, 0.88, pole, 8);
    box(p, 0, 1.04, 0, 0.26, 0.045, 0.26, brass);
    // Warm HDR emissive core (emissiveIntensity 2.6 triggers silky optical Bloom!)
    box(p, 0, 1.20, 0, 0.18, 0.26, 0.18, liveMat(col, 'light', 2.65));
    // Carved dark wooden corner ribs around the lantern glass
    for (const sx of [-0.095, 0.095]) for (const sz of [-0.095, 0.095]) {
      box(p, sx, 1.20, sz, 0.022, 0.27, 0.022, pole);
    }
    // Upturned pagoda lantern cap
    cylinder(p, 0, 1.38, 0, 0.03, 0.24, 0.13, brass, 6);
    ball(p, 0, 1.46, 0, 0.042, 0.042, 0.042, brass);
    return p;
  }

  // Sleek Modern Architectural Bollard Light (for Startup & ByteDance islands!)
  function modernBollard(parent, x, y, z, glowHex = '#72e8ff') {
    const p = grp(parent, x, y, z);
    const dark = mat('#1d2a3a', 'metal');
    const trim = mat('#8da4bc', 'metal');
    cylinder(p, 0, 0.34, 0, 0.085, 0.095, 0.68, dark, 12);
    cylinder(p, 0, 0.72, 0, 0.078, 0.078, 0.12, liveMat(glowHex, 'light', 2.8), 12);
    cylinder(p, 0, 0.80, 0, 0.092, 0.092, 0.045, trim, 12);
    return p;
  }

  // Carved Stone Balustrade (for classical academic islands)
  function balustrade(parent, x0, z0, x1, z1, y, stoneCol = '#c8d2dc', trimCol = '#8a99aa') {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), ang = Math.atan2(dx, dz);
    const g = grp(parent, (x0 + x1) * 0.5, y, (z0 + z1) * 0.5, ang);
    const st = mat(stoneCol, 'stone'), tr = mat(trimCol, 'stone');
    box(g, 0, 0.06, 0, 0.14, 0.12, len, tr);
    box(g, 0, 0.42, 0, 0.13, 0.07, len, st);
    const n = Math.max(2, Math.floor(len / 0.52));
    for (let i = 0; i <= n; i++) {
      const z = -len * 0.5 + (i / n) * len;
      const isEnd = i === 0 || i === n;
      box(g, 0, 0.25, z, isEnd ? 0.16 : 0.08, isEnd ? 0.48 : 0.34, isEnd ? 0.16 : 0.08, st);
      if (isEnd) ball(g, 0, 0.53, z, 0.085, 0.085, 0.085, st);
    }
    return g;
  }

  // Modern Glass-and-Chrome Architectural Railing (for Startup & ByteDance islands!)
  function glassRail(parent, x0, z0, x1, z1, y, accentHex = '#72e8ff') {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), ang = Math.atan2(dx, dz);
    const g = grp(parent, (x0 + x1) * 0.5, y, (z0 + z1) * 0.5, ang);
    const steel = mat('#7c94ae', 'metal');
    const dark = mat('#1d2b3c', 'metal');
    const glass = mat('#7cd8f8', 'glass', 0.08, {transparent: true, opacity: 0.24});
    box(g, 0, 0.04, 0, 0.10, 0.08, len, dark);
    box(g, 0, 0.26, 0, 0.025, 0.36, len - 0.06, glass);
    box(g, 0, 0.46, 0, 0.055, 0.032, len, steel);
    const n = Math.max(2, Math.floor(len / 1.4));
    for (let i = 0; i <= n; i++) {
      const z = -len * 0.5 + (i / n) * len;
      box(g, 0, 0.24, z, 0.055, 0.46, 0.055, dark);
      if (i === 0 || i === n) box(g, 0, 0.49, z, 0.065, 0.025, 0.065, liveMat(accentHex, 'light', 1.8));
    }
    return g;
  }

  return {mat, texMat, liveMat, grp, createWaterMesh, emblemMedallion, lanternPost, modernBollard, balustrade, glassRail};
}
