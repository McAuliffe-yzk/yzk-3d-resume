/*
 * 《剑来》青墨夜山水 · 月白蓝光长卷 (Jianlai Guofeng Ink-Wash Mountains & Time River).
 * Renders a layered 360-degree Guofeng mountain-and-mist panorama with a moonlit sky,
 * drifting sea-of-clouds haze, parallax starlight, and 3,000 flowing blue-white Time-River particles.
 */
const plateVertex = `
  varying vec2 screenUV;
  void main() {
    screenUV = uv;
    gl_Position = vec4(position.xy, 0.99999, 1.0);
  }
`;

const plateFragment = `
  uniform vec2 fieldShift;
  uniform float clock;
  uniform float viewportAspect;
  varying vec2 screenUV;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(17.1, 9.7);
      a *= 0.5;
    }
    return v;
  }
  // Sharp Chinese Shan-Shui peak ridge profile (steep Karst / Xianxia spires)
  float mountainRidge(float x, float freq, float seed) {
    float h = 0.0;
    h += abs(sin(x * freq + seed)) * 0.52;
    h += pow(max(0.0001, 1.0 - abs(sin(x * freq * 1.73 + seed * 2.1))), 1.7) * 0.34;
    h += fbm(vec2(x * freq * 2.8 + seed, seed)) * 0.28;
    return h;
  }

  // Procedural warm valley lights ("万家灯火") scattered organically along dark mountain foothills
  float valleyLights(vec2 p, float t, float density) {
    vec2 g = floor(p);
    vec2 f = fract(p) - 0.5;
    float h = hash(g);
    float cluster = smoothstep(0.42, 0.78, fbm(g * 0.11 + 2.3));
    if (h < (1.0 - density * cluster)) return 0.0;
    vec2 jitter = (vec2(hash(g + 13.7), hash(g + 41.3)) - 0.5) * 0.58;
    float d = length(f - jitter);
    float twinkle = 0.74 + 0.26 * sin(t * (1.2 + hash(g + 7.1) * 2.4) + h * 40.0);
    float core = exp(-d * d * 85.0);
    float halo = exp(-d * d * 12.0) * 0.34;
    return (core + halo) * twinkle;
  }

  void main() {
    vec2 uv = screenUV;
    float panX = uv.x * 2.6 + fieldShift.x * 4.2;
    float y = uv.y + fieldShift.y * 0.42;

    // 1. Deep, dim nocturnal obsidian-indigo sky (low-key mood for dramatic chiaroscuro)
    vec3 zenith = vec3(0.008, 0.014, 0.032);
    vec3 midSky = vec3(0.015, 0.032, 0.064);
    vec3 horizonMist = vec3(0.042, 0.078, 0.125);
    vec3 col = mix(horizonMist, midSky, smoothstep(0.12, 0.56, y));
    col = mix(col, zenith, smoothstep(0.48, 0.96, y));

    // 2. Quiet understated pale moon in upper right sky (restrained glow so night stays dark)
    vec2 moonPos = vec2(0.79 - fieldShift.x * 0.35, 0.80 - fieldShift.y * 0.25);
    vec2 aspectDelta = (uv - moonPos) * vec2(viewportAspect, 1.0);
    float md = length(aspectDelta);
    col += vec3(0.24, 0.42, 0.62) * exp(-md * 5.0) * 0.20;
    col += vec3(0.68, 0.80, 0.92) * exp(-md * 16.0) * 0.26;
    float moonDisc = 1.0 - smoothstep(0.032, 0.036, md);
    float craters = fbm(aspectDelta * 55.0 + 3.2);
    col = mix(col, vec3(0.84, 0.90, 0.96) * (0.84 + 0.16 * craters), moonDisc);

    // 3. Subtle dark-indigo night clouds
    float cloudBand = fbm(vec2(panX * 1.4 - clock * 0.015, y * 4.2));
    col += vec3(0.07, 0.14, 0.22) * smoothstep(0.50, 0.84, cloudBand) * smoothstep(0.25, 0.72, y) * (1.0 - smoothstep(0.78, 0.98, y)) * 0.18;

    // 4. Five organic painterly ink-wash mountain ranges with misty valleys & warm "万家灯火"
    // Layer 5 (Farthest ethereal blue-ink high mountain range touching the night mist)
    float r5 = 0.34 + mountainRidge(panX * 0.48 + 0.8, 1.15, 0.7) * 0.28;
    if (y < r5) {
      float rim = smoothstep(r5 - 0.015, r5, y);
      float valleyMist = smoothstep(r5, r5 - 0.24, y);
      vec3 m5 = mix(vec3(0.016, 0.032, 0.062), vec3(0.036, 0.066, 0.108), valleyMist * 0.62);
      m5 += vec3(0.18, 0.32, 0.46) * rim * 0.22;
      col = mix(col, m5, 0.82);
    }

    // Layer 4 (Far dark slate peaks)
    float r4 = 0.26 + mountainRidge(panX * 0.68 + 1.6, 1.45, 1.9) * 0.26;
    if (y < r4) {
      float rim = smoothstep(r4 - 0.012, r4, y);
      float valleyMist = smoothstep(r4, r4 - 0.22, y);
      vec3 m4 = mix(vec3(0.014, 0.028, 0.056), vec3(0.032, 0.062, 0.102), valleyMist * 0.60);
      m4 += vec3(0.18, 0.34, 0.48) * rim * 0.20;
      col = mix(col, m4, 0.94);
    }

    // Subtle dark mist ribbon
    float mist3 = fbm(vec2(panX * 2.1 + clock * 0.022, y * 7.5 + 1.4));
    float m3y = (y - 0.28) / 0.08;
    col = mix(col, vec3(0.07, 0.14, 0.21), smoothstep(0.45, 0.80, mist3) * exp(-(m3y * m3y)) * 0.24);

    // Layer 3 (Mid-far dark mountain ridges + distant warm town lights along lower slopes)
    float r3 = 0.18 + mountainRidge(panX * 0.92 + 2.4, 1.8, 3.7) * 0.26;
    if (y < r3) {
      float rim = smoothstep(r3 - 0.010, r3, y);
      float valleyMist = smoothstep(r3, r3 - 0.20, y);
      vec3 m3 = mix(vec3(0.012, 0.024, 0.048), vec3(0.028, 0.056, 0.092), valleyMist * 0.65);
      m3 += vec3(0.20, 0.36, 0.50) * rim * 0.18;
      // Distant foothill settlement lights ("远山万家灯火")
      float townBand = smoothstep(r3 - 0.02, r3 - 0.11, y) * smoothstep(0.04, 0.15, y);
      float litFar = valleyLights(vec2(panX * 36.0, y * 92.0), clock, 0.36) * townBand;
      m3 += vec3(1.0, 0.68, 0.30) * litFar * 0.85;
      col = m3;
    }

    // Quiet low valley haze carrying a hint of warm reflected lantern glow
    float mist2 = fbm(vec2(panX * 2.6 - clock * 0.030, y * 8.5 + 4.1));
    float m2y = (y - 0.19) / 0.07;
    col = mix(col, vec3(0.09, 0.13, 0.18), smoothstep(0.42, 0.78, mist2) * exp(-(m2y * m2y)) * 0.28);

    // Layer 2 (Near velvet-black mountain foothills filled with glowing warm amber "万家灯火")
    float r2 = 0.11 + mountainRidge(panX * 1.28 + 5.1, 2.1, 6.4) * 0.20;
    if (y < r2) {
      float rim = smoothstep(r2 - 0.008, r2, y);
      float valleyMist = smoothstep(r2, 0.0, y);
      vec3 m2 = mix(vec3(0.007, 0.014, 0.028), vec3(0.018, 0.030, 0.052), valleyMist * 0.70);
      m2 += vec3(0.22, 0.38, 0.52) * rim * 0.16;
      // Warm golden-amber village/city windows glowing across the dark lower valley
      float nearBand = smoothstep(r2 - 0.015, r2 - 0.07, y) * smoothstep(0.01, 0.08, y);
      float litA = valleyLights(vec2(panX * 26.0 + 3.1, y * 68.0), clock, 0.42) * nearBand;
      float litB = valleyLights(vec2(panX * 48.0 + 9.4, y * 124.0), clock * 1.15, 0.38) * nearBand;
      m2 += vec3(1.0, 0.74, 0.34) * litA * 1.05 + vec3(1.0, 0.56, 0.22) * litB * 0.85;
      // Soft warm ambient bounce in the lowest valley mist from myriad lights
      m2 += vec3(0.18, 0.095, 0.035) * nearBand * (0.22 + 0.16 * mist2);
      col = m2;
    }

    // Bottom dark nocturnal cloud floor
    float mist1 = fbm(vec2(panX * 3.1 + clock * 0.036, y * 9.0 + 7.2));
    col = mix(col, vec3(0.04, 0.06, 0.09), smoothstep(0.38, 0.80, mist1) * (1.0 - smoothstep(0.0, 0.16, y)) * 0.42);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const dustVertex = `
  attribute float starSize;
  attribute float starFlux;
  attribute vec3 tint;
  uniform vec3 home;
  uniform float parallax;
  uniform float density;
  uniform float viewportAspect;
  varying float flux;
  varying vec3 spectral;
  void main() {
    vec3 absolutePosition = home + position + (cameraPosition - home) * (1. - parallax);
    vec4 eye = viewMatrix * vec4(absolutePosition, 1.);
    if (eye.z >= -.1) {
      gl_Position = vec4(2., 2., 2., 1.);
    } else if (projectionMatrix[2][3] < -.5) {
      gl_Position = projectionMatrix * eye;
      gl_Position.z = min(gl_Position.z, gl_Position.w * .99997);
    } else {
      vec2 projected = eye.xy / (-eye.z * vec2(.49 * viewportAspect, .49));
      gl_Position = vec4(projected, .99996, 1.);
    }
    gl_PointSize = max(1.2, starSize * density);
    spectral = tint;
    flux = starFlux;
  }
`;
const dustFragment = `
  varying vec3 spectral;
  varying float flux;
  void main() {
    vec2 p = (gl_PointCoord - .5) * 2.;
    float r = dot(p, p);
    float intensity = exp(-4.2 * r) * (1. - smoothstep(.65, 1., r));
    gl_FragColor = vec4(spectral, flux * intensity);
    #include <colorspace_fragment>
  }
`;

// Flowing blue-white Time River & Jianlai sword-mist particles across the 6-island mountain valley
const streamVertex = `
  attribute float phase;
  attribute float radius;
  attribute float speed;
  attribute float psize;
  attribute vec3 col;
  uniform float clock;
  uniform float density;
  varying vec3 vCol;
  varying float vAlpha;
  void main() {
    float t = fract(phase + clock * speed);
    vec3 p = mix(vec3(28.0, 14.0, 30.0), vec3(-265.0, -56.0, -296.0), t);
    float swirl = phase * 31.4159 + clock * 0.42;
    p.x += cos(swirl) * radius + sin(t * 11.0 + clock * 0.24) * 10.0;
    p.y += sin(swirl * 1.25) * radius * 0.48 + cos(t * 7.0) * 4.5;
    p.z += sin(swirl) * radius * 0.72;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float distScale = clamp(96.0 / max(8.0, -mv.z), 0.7, 3.6);
    gl_PointSize = psize * density * distScale;
    vCol = col;
    float fade = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.90, 1.0, t));
    vAlpha = fade * (0.50 + 0.50 * sin(clock * 2.5 + phase * 38.0));
  }
`;
const streamFragment = `
  varying vec3 vCol;
  varying float vAlpha;
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    float r = dot(p, p);
    float core = exp(-5.4 * r);
    float halo = exp(-1.6 * r) * 0.40;
    float a = (core + halo) * (1.0 - smoothstep(0.75, 1.0, r)) * vAlpha;
    gl_FragColor = vec4(vCol * (1.0 + core * 0.55), a);
    #include <colorspace_fragment>
  }
`;

function rng(seed) {
  let value = seed;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function starShell(T, index) {
  const random = rng(2801 + index * 883);
  const count = [1800, 950, 520][index];
  const radius = [380, 175, 92][index];
  const positions = new Float32Array(count * 3), tones = new Float32Array(count * 3);
  const sizes = new Float32Array(count), flux = new Float32Array(count);
  const palette = [[.66, .89, 1.0], [.90, .97, 1.0], [.48, .80, 1.0], [.80, .94, 1.0], [1.0, .98, .92]];
  for (let i = 0; i < count; i++) {
    const z = 0.08 + 0.92 * random(), longitude = random() * Math.PI * 2; // stars primarily above mountain horizon
    const r = radius * (.76 + .48 * random()), ring = Math.sqrt(Math.max(0, 1 - z * z)) * r;
    positions.set([Math.cos(longitude) * ring, z * r, Math.sin(longitude) * ring], i * 3);
    tones.set(palette[Math.floor(random() * palette.length)], i * 3);
    const strength = random() ** 2;
    sizes[i] = 1.05 + index * .20 + strength * (1.8 + index * .26);
    flux[i] = .16 + strength * (.58 + index * .08);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
  geometry.setAttribute('tint', new T.BufferAttribute(tones, 3));
  geometry.setAttribute('starSize', new T.BufferAttribute(sizes, 1));
  geometry.setAttribute('starFlux', new T.BufferAttribute(flux, 1));
  return geometry;
}

function buildTimeRiverParticles(T) {
  const random = rng(9173);
  const count = 2800;
  const positions = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  const radius = new Float32Array(count);
  const speed = new Float32Array(count);
  const psize = new Float32Array(count);
  const col = new Float32Array(count * 3);
  const palette = [
    [1.0, 0.78, 0.40], // Warm Lantern Gold
    [1.0, 0.66, 0.28], // Deep Amber Hearthlight
    [0.54, 0.86, 1.0], // Quiet Moon Cyan
    [0.92, 0.96, 1.0], // Pale Silver Starlight
    [1.0, 0.86, 0.56]  // Soft Firefly Gold
  ];
  for (let i = 0; i < count; i++) {
    phase[i] = random();
    radius[i] = 5.0 + (random() ** 1.35) * 48.0;
    speed[i] = 0.005 + random() * 0.014;
    psize[i] = 1.5 + (random() ** 2) * 3.6;
    col.set(palette[Math.floor(random() * palette.length)], i * 3);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(positions, 3));
  geo.setAttribute('phase', new T.BufferAttribute(phase, 1));
  geo.setAttribute('radius', new T.BufferAttribute(radius, 1));
  geo.setAttribute('speed', new T.BufferAttribute(speed, 1));
  geo.setAttribute('psize', new T.BufferAttribute(psize, 1));
  geo.setAttribute('col', new T.BufferAttribute(col, 3));
  const mat = new T.ShaderMaterial({
    uniforms: {clock: {value: 0}, density: {value: 1.5}},
    vertexShader: streamVertex,
    fragmentShader: streamFragment,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false
  });
  const pts = new T.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = -1;
  return {pts, mat};
}

export function buildCosmos(T, scene) {
  const sky = new T.Group(); sky.name = 'Jianlai Ink-Mountain Cosmos'; scene.add(sky);
  const fieldUniforms = {
    fieldShift: {value: new T.Vector2(0, 0)},
    clock: {value: 0},
    viewportAspect: {value: 1.6}
  };
  const backdrop = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: fieldUniforms, vertexShader: plateVertex, fragmentShader: plateFragment,
      depthWrite: false, depthTest: false, toneMapped: false
    })
  );
  backdrop.frustumCulled = false; backdrop.renderOrder = -10; sky.add(backdrop);

  const shells = [0, 1, 2].map(i => {
    const mat = new T.ShaderMaterial({
      uniforms: {
        home: {value: new T.Vector3()},
        parallax: {value: [.016, .048, .105][i]},
        density: {value: 1.5},
        viewportAspect: {value: 1.6}
      },
      vertexShader: dustVertex, fragmentShader: dustFragment,
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false
    });
    const points = new T.Points(starShell(T, i), mat);
    points.frustumCulled = false; points.renderOrder = -5 + i; sky.add(points);
    return mat;
  });

  const river = buildTimeRiverParticles(T);
  sky.add(river.pts);

  const dir = new T.Vector3();
  let tAccum = 0, lastNow = 0;
  return {
    update(camera) {
      const now = performance.now() * 0.001;
      if (lastNow) tAccum += Math.min(0.08, now - lastNow);
      lastNow = now;
      camera.getWorldDirection(dir);
      const az = Math.atan2(dir.x, dir.z), el = Math.asin(Math.max(-1, Math.min(1, dir.y)));
      fieldUniforms.fieldShift.value.set(az * .085, el * .09);
      fieldUniforms.clock.value = tAccum;
      fieldUniforms.viewportAspect.value = camera.aspect || 1.6;
      const density = Math.min(2, globalThis.devicePixelRatio || 1);
      for (const m of shells) {
        m.uniforms.density.value = density;
        m.uniforms.viewportAspect.value = camera.aspect || 1.6;
      }
      river.mat.uniforms.clock.value = tAccum;
      river.mat.uniforms.density.value = density;
    }
  };
}
