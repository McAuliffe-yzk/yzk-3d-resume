// Independent Islands Nocturnal Valley Environment + Dynamic Rising Flight Path!
// - When NOT flying: islands float completely independently with ZERO permanent bridges, docks, or connecting lines.
// - During free flight (A -> B): a luminous moon-cyan & pale-gold starlight river dynamically rises
//   out of the dark night sky right beneath the character's trajectory in sync with their heading,
//   then gracefully dissolves back into night air upon landing.

import * as T from './three.module.min.js';
import {islandPositions} from './island-camera.js';
import {sampleFlight} from './flight.js';

const homes = islandPositions.map(p => new T.Vector3(...p));

// Atmospheric Nocturnal Cloud-Sea Layers + 260 Twinkling Warm Amber "万家灯火" Valley Lights
// (Eliminated spiky low-poly 3D cones that broke immersion — smooth painterly depth now comes
// seamlessly from multi-layer ink-wash sky ridges, volumetric mist strata, and valley hearthlights!)
function addMountainPeaksAndValleyLights(parent) {
  let seed = 881;
  const rng = () => ((seed = Math.imul(48271, seed) % 2147483647) >>> 0) / 4294967296;
  const dummy = new T.Object3D();
  const spanCount = homes.length - 1;

  // Soft volumetric nocturnal sea-of-clouds wisps drifting below & between the floating islands
  const mistMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vUv; void main(){
      vec2 p=(vUv-.5)*2.;
      float d=dot(p,p);
      float a=exp(-2.6*d)*(1.-smoothstep(.58,1.,d))*.12;
      gl_FragColor=vec4(.22,.36,.52,a);
    }`
  });
  const mistGeo = new T.PlaneGeometry(1, 1);
  mistGeo.rotateX(-Math.PI / 2);
  const clouds = [];
  for (let j = 0; j < 28; j++) {
    const i = j % spanCount;
    const cl = new T.Mesh(mistGeo, mistMat);
    cl.position.copy(homes[i]).lerp(homes[i + 1], (j % 6) * 0.20);
    cl.position.x += (rng() - 0.5) * 58;
    cl.position.y -= 7.5 + rng() * 14;
    cl.position.z += (rng() - 0.5) * 48;
    const sx = 28 + rng() * 36, sz = 16 + rng() * 24;
    cl.scale.set(sx, 1, sz);
    cl.renderOrder = -2;
    parent.add(cl);
    clouds.push({mesh: cl, baseX: cl.position.x, phase: j * 0.72});
  }

  // 260 warm glowing valley lights ("万家灯火") + gentle golden firefly motes in dark valleys below
  const lanternCount = 260;
  const lanternGeo = new T.SphereGeometry(0.16, 6, 5);
  const lanternMat = new T.MeshBasicMaterial({color: 0xffffff, toneMapped: false});
  const lanterns = new T.InstancedMesh(lanternGeo, lanternMat, lanternCount);
  const lanternPalette = [
    new T.Color('#ffc466'), new T.Color('#ffe09a'), new T.Color('#ff9d42'),
    new T.Color('#ffebb4'), new T.Color('#ffa854')
  ];
  const lanternBase = [];
  for (let j = 0; j < lanternCount; j++) {
    const leg = j % spanCount;
    const u = rng();
    const p = homes[leg].clone().lerp(homes[leg + 1], u);
    // Natural village clusters in the valleys below the floating islands
    const clusterOff = (j % 2 ? 1 : -1) * (12 + rng() * 44);
    p.x += clusterOff + (rng() - 0.5) * 8;
    p.y -= 6.5 + rng() * 20;
    p.z += (rng() - 0.5) * 38;
    const sz = 0.35 + (rng() ** 1.4) * 1.15;
    lanternBase.push({p, sz, phase: rng() * Math.PI * 2});
    dummy.position.copy(p);
    dummy.scale.setScalar(sz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    lanterns.setMatrixAt(j, dummy.matrix);
    lanterns.setColorAt(j, lanternPalette[j % lanternPalette.length]);
  }
  lanterns.instanceColor.needsUpdate = true;
  lanterns.frustumCulled = false;
  parent.add(lanterns);

  return {clouds, lanterns, lanternBase};
}

// Dynamic Rising Luminous River Shader — rises synchronously underneath the character's flight direction
const dynamicRiverVertex = `
  uniform float headU;
  uniform float riverPower;
  varying vec2 vFlow;
  varying float vRise;
  void main() {
    vFlow = uv;
    // Vertices smoothly rise upward from beneath (-2.4m) right as the flight crest reaches them
    float emerge = smoothstep(headU + 0.14, headU - 0.02, uv.x);
    vRise = emerge;
    vec3 pos = position;
    pos.y -= (1.0 - emerge) * 2.4;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const dynamicRiverFragment = `
  uniform float clock;
  uniform float headU;
  uniform float riverPower;
  uniform float halo;
  varying vec2 vFlow;
  varying float vRise;
  void main() {
    float u = vFlow.x;
    float lane = abs(vFlow.y);

    // Strictly hidden ahead of the sword tip; rises & unfurls synchronously as the character flies forward
    float frontMask = smoothstep(headU + 0.045, headU - 0.015, u);
    float tailFade = smoothstep(max(0.0, headU - 0.54), max(0.01, headU - 0.05), u);
    float endSoft = smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.95, 1.0, u));
    float env = frontMask * tailFade * endSoft * riverPower;
    if (env < 0.004) discard;

    float edge = 1.0 - smoothstep(0.48, 1.0, lane);
    float rt = (lane - 0.58) / 0.11;
    float ct = lane / 0.16;
    float st = (u - headU) / 0.06;
    float rail = exp(-(rt * rt));
    float center = exp(-(ct * ct));
    float surge = exp(-(st * st));

    float wave1 = fract(u * 18.0 - clock * 2.1);
    float wave2 = fract(u * 32.0 - clock * 3.4 + 0.4);
    float stream = smoothstep(0.06, 0.55, wave1) * (1.0 - smoothstep(0.55, 0.96, wave1));
    float spark = smoothstep(0.18, 0.48, wave2) * (1.0 - smoothstep(0.48, 0.82, wave2));

    vec3 cyanTint = vec3(0.34, 0.78, 0.98);
    vec3 warmGold = vec3(1.0, 0.78, 0.44);
    vec3 pureWhite = vec3(0.92, 0.98, 1.0);
    vec3 baseCol = mix(cyanTint, warmGold, 0.34 * rail + 0.36 * surge);
    vec3 col = baseCol * (0.24 + 0.34 * edge) + mix(baseCol, pureWhite, 0.52) * (center * (0.48 + 0.32 * stream) + rail * 0.52 + surge * 0.72 + spark * 0.38);
    float alpha = (0.28 * edge + 0.22 * center + 0.20 * rail + 0.26 * surge) * env;

    if (halo > 0.5) {
      col = mix(cyanTint, warmGold, 0.30 * surge) * (0.46 + 0.44 * surge);
      alpha = 0.24 * pow(max(0.0001, 1.0 - lane), 1.55) * env;
    }
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

export function createTimeFlow(scene) {
  const group = new T.Group(); group.name = '无桥独立夜景与动态飞行流光'; scene.add(group);
  const {clouds, lanterns, lanternBase} = addMountainPeaksAndValleyLights(group);

  // Dynamic free-flight luminous river (core + outer halo), invisible when not flying!
  const SEG = 110;
  function makeDynamicRibbon(width) {
    const vCount = (SEG + 1) * 2;
    const positions = new Float32Array(vCount * 3);
    const uvs = new Float32Array(vCount * 2);
    const idx = [];
    for (let j = 0; j <= SEG; j++) {
      const u = j / SEG;
      uvs[j * 4] = u; uvs[j * 4 + 1] = -1;
      uvs[j * 4 + 2] = u; uvs[j * 4 + 3] = 1;
      const v = j * 2;
      if (j < SEG) idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
    }
    const geo = new T.BufferGeometry();
    const posAttr = new T.BufferAttribute(positions, 3);
    posAttr.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('uv', new T.BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    return {geo, posAttr, width};
  }

  const coreBuf = makeDynamicRibbon(1.45);
  const haloBuf = makeDynamicRibbon(3.85);
  const sharedClock = {value: 0}, sharedHead = {value: 0}, sharedPower = {value: 0};

  const coreMat = new T.ShaderMaterial({
    vertexShader: dynamicRiverVertex, fragmentShader: dynamicRiverFragment,
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false,
    uniforms: {clock: sharedClock, headU: sharedHead, riverPower: sharedPower, halo: {value: 0}}
  });
  const haloMat = new T.ShaderMaterial({
    vertexShader: dynamicRiverVertex, fragmentShader: dynamicRiverFragment,
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false,
    uniforms: {clock: sharedClock, headU: sharedHead, riverPower: sharedPower, halo: {value: 1}}
  });

  const coreMesh = new T.Mesh(coreBuf.geo, coreMat);
  const haloMesh = new T.Mesh(haloBuf.geo, haloMat);
  coreMesh.frustumCulled = haloMesh.frustumCulled = false;
  coreMesh.visible = haloMesh.visible = false;
  coreMesh.renderOrder = 1; haloMesh.renderOrder = 0;
  group.add(haloMesh, coreMesh);

  // 72 Dynamic Rising Starlight Particles that only appear and surge during active flight
  const pCount = 72;
  const packets = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({toneMapped: false}), pCount);
  packets.instanceMatrix.setUsage(T.DynamicDrawUsage);
  packets.frustumCulled = false;
  packets.visible = false;
  const pColA = new T.Color('#80eaff'), pColB = new T.Color('#ffd888'), pColMix = new T.Color();
  for (let i = 0; i < pCount; i++) {
    pColMix.copy(pColA).lerp(pColB, (i % 4) * 0.26);
    packets.setColorAt(i, pColMix);
  }
  packets.instanceColor.needsUpdate = true;
  group.add(packets);

  const work = new T.Object3D(), pt = new T.Vector3(), pPrev = new T.Vector3(), pNext = new T.Vector3();
  const tan = new T.Vector3(), lat = new T.Vector3(), front = new T.Vector3(0, 0, 1);
  let lastPathKey = '', power = 0, lastClock = 0;
  const activeDep = new T.Vector3(), activeArr = new T.Vector3();
  let lastHeadU = 0;

  function rebuildRibbonGeometry(dep, arr) {
    const key = dep.x.toFixed(2) + ',' + dep.z.toFixed(2) + '->' + arr.x.toFixed(2) + ',' + arr.z.toFixed(2);
    if (key === lastPathKey) return;
    lastPathKey = key;
    activeDep.copy(dep); activeArr.copy(arr);

    for (const buf of [coreBuf, haloBuf]) {
      const arrPos = buf.posAttr.array;
      for (let j = 0; j <= SEG; j++) {
        const u = j / SEG;
        sampleFlight(dep, arr, u, pt);
        sampleFlight(dep, arr, Math.max(0, u - 0.006), pPrev);
        sampleFlight(dep, arr, Math.min(1, u + 0.006), pNext);
        tan.subVectors(pNext, pPrev);
        const hLen = Math.hypot(tan.x, tan.z) || 1;
        const nx = -tan.z / hLen, nz = tan.x / hLen;
        const yOff = pt.y - 0.24; // sits gracefully right beneath the flying sword
        const half = buf.width * 0.5;
        const base = j * 6;
        arrPos[base] = pt.x - nx * half;
        arrPos[base + 1] = yOff;
        arrPos[base + 2] = pt.z - nz * half;
        arrPos[base + 3] = pt.x + nx * half;
        arrPos[base + 4] = yOff;
        arrPos[base + 5] = pt.z + nz * half;
      }
      buf.posAttr.needsUpdate = true;
    }
  }

  return {
    // Pass activeFlight = {departure, arrival, u} when airborne, or null when landed/idle
    update(seconds, activeFlight = null) {
      const dt = Math.min(0.08, Math.max(0.001, seconds - lastClock));
      lastClock = seconds;
      sharedClock.value = seconds;

      // Smoothly rise during flight, smoothly dissolve back to 0 when landed (zero static bridges!)
      const targetPower = activeFlight ? Math.sin(Math.PI * Math.max(0, Math.min(1, activeFlight.u))) ** 0.35 : 0;
      power += (targetPower - power) * (1 - Math.exp(-dt * (activeFlight ? 9.5 : 5.2)));
      if (!activeFlight && power < 0.008) power = 0;
      sharedPower.value = power;

      if (activeFlight) {
        rebuildRibbonGeometry(activeFlight.departure, activeFlight.arrival);
        lastHeadU = activeFlight.u;
      }
      sharedHead.value = lastHeadU;

      const showRiver = power > 0.008 && lastPathKey !== '';
      coreMesh.visible = haloMesh.visible = packets.visible = showRiver;

      if (showRiver) {
        for (let i = 0; i < pCount; i++) {
          // Particles rise and stream right around & slightly behind the active flight crest
          const localSpan = ((i / pCount) + seconds * 0.34) % 1;
          const u = Math.max(0.01, Math.min(0.99, lastHeadU + 0.05 - localSpan * 0.48));
          sampleFlight(activeDep, activeArr, u, pt);
          sampleFlight(activeDep, activeArr, Math.min(1, u + 0.008), pNext);
          tan.subVectors(pNext, pt).normalize();
          lat.set(-tan.z, 0, tan.x).normalize();
          const spread = Math.sin(i * 2.7 + seconds * 1.4) * (0.35 + (i % 4) * 0.36);
          const riseOff = -0.35 + Math.sin(localSpan * Math.PI) * 0.65 - (1 - Math.min(1, localSpan * 4)) * 1.1;
          work.position.copy(pt).addScaledVector(lat, spread);
          work.position.y += riseOff;
          work.quaternion.setFromUnitVectors(front, tan);
          const sz = (0.042 + (i % 3) * 0.022) * Math.sin(localSpan * Math.PI) * power;
          work.scale.set(sz, sz, sz * 4.2);
          work.updateMatrix();
          packets.setMatrixAt(i, work.matrix);
        }
        packets.instanceMatrix.needsUpdate = true;
      }

      // Gentle drifting valley mist & twinkling warm "万家灯火" lights
      for (const cl of clouds) {
        cl.mesh.position.x = cl.baseX + Math.sin(seconds * 0.14 + cl.phase) * 3.2;
      }
      for (let j = 0; j < lanternBase.length; j++) {
        const lb = lanternBase[j];
        const pulse = lb.sz * (0.80 + 0.28 * Math.sin(seconds * 1.8 + lb.phase));
        work.position.set(lb.p.x, lb.p.y + Math.sin(seconds * 0.65 + lb.phase) * 0.35, lb.p.z);
        work.rotation.set(0, 0, 0);
        work.scale.setScalar(pulse);
        work.updateMatrix();
        lanterns.setMatrixAt(j, work.matrix);
      }
      lanterns.instanceMatrix.needsUpdate = true;
    }
  };
}
