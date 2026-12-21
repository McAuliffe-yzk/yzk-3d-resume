import * as T from './three.module.min.js';
import {makeIsland, prepareIsland, anchors} from './geometry.js';
import {buildCosmos} from './cosmos.js';
import {createFlight} from './flight.js';
import {createTimeFlow} from './classic-route.js';
import {departurePoints, planJourney, padFraction} from './trip.js';
import {setVoyageCamera, setAscensionCamera} from './voyage-camera.js';
import {buildDistantIsland} from './distant-island.js';
import {buildAscensionTerrace} from './island-ascension.js';
import {ascensionPosition, ascensionStandLocal} from './island-camera.js';
import {createAvatar} from './avatar.js';
import {walks, walkingSurface} from './walkways.js';
import {createCinemaBloom} from './post-bloom.js';

const clamp = T.MathUtils.clamp, mix = T.MathUtils.lerp;
const eased = t => t * t * (3 - 2 * t);
const COUNT = anchors.length;

function studioEnvironment(renderer) {
  const data = new Uint8Array(192 * 96 * 4);
  for (let y = 0; y < 96; y++) for (let x = 0; x < 192; x++) {
    const u = x / 192, v = y / 96, h = Math.sin(Math.PI * v);
    const cool = Math.exp(-((u - .72) ** 2 / .014 + (v - .46) ** 2 / .042));
    const ice = Math.exp(-((u - .22) ** 2 / .008 + (v - .30) ** 2 / .024)), p = (y * 192 + x) * 4;
    data[p] = Math.min(255, 24 + h * 22 + cool * 90 + ice * 200);
    data[p + 1] = Math.min(255, 30 + h * 28 + cool * 160 + ice * 220);
    data[p + 2] = Math.min(255, 44 + h * 40 + cool * 230 + ice * 240); data[p + 3] = 255;
  }
  const map = new T.DataTexture(data, 192, 96, T.RGBAFormat);
  map.colorSpace = T.SRGBColorSpace; map.mapping = T.EquirectangularReflectionMapping; map.needsUpdate = true;
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromEquirectangular(map);
  pm.dispose(); map.dispose(); return rt.texture;
}

export function createWorld(view, onStep = () => {}) {
  const renderer = new T.WebGLRenderer({alpha: false, antialias: true, powerPreference: 'high-performance'});
  renderer.setClearColor(0x040812, 1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.96;
  const bloom = createCinemaBloom(renderer);
  const scene = new T.Scene(); scene.environment = studioEnvironment(renderer); scene.environmentIntensity = .28;
  scene.fog = new T.FogExp2(0x050a16, .0040);
  const camera = new T.PerspectiveCamera(35, 1, .15, 1000);
  const cosmos = buildCosmos(T, scene);
  const ascension = buildAscensionTerrace(T);
  scene.add(ascension.group);
  const ascensionSpot = new T.Vector3(...ascensionPosition).add(new T.Vector3(...ascensionStandLocal));
  const hemi = new T.HemisphereLight(0x6e98c8, 0x161d2a, .42);
  const key = new T.DirectionalLight(0xdce8fa, 1.18), rim = new T.DirectionalLight(0x6cc8f5, 1.48), fill = new T.DirectionalLight(0xffb86a, .26);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 90});
  key.shadow.camera.updateProjectionMatrix(); key.shadow.normalBias = .018; key.shadow.bias = -.00016;
  // Chiaroscuro Protagonist Key Light, Active Landmark Warm Focus Light, and 3D Hover Highlight Light
  const heroLight = new T.PointLight(0xffe0ad, 5.2, 9.2, 1.75);
  const focusLight = new T.PointLight(0xffc978, 0.0, 11.0, 1.65);
  const hoverLight = new T.PointLight(0x88eaff, 0.0, 6.5, 1.7);
  scene.add(hemi, key, key.target, rim, rim.target, fill, fill.target, heroLight, focusLight, hoverLight);
  let hoveredId = null, hoverAmount = 0;
  const hoverCenter = new T.Vector3();

  // 6-Island Low-Key Nocturnal Chiaroscuro + Warm Lantern Moods:
  const lighting = [
    [0xffcfa0, 0x62b4e8, 0x6e8cb4, 0x181c26, 0xffad5c, 1.18, 1.38, .44, .28, .25], // 0 SCU (warm lantern courtyard)
    [0xcce4ff, 0x58b8f0, 0x648ab8, 0x151e2c, 0xffb86c, 1.12, 1.52, .42, .26, .24], // 1 ZJU (moonlit stone + lanterns)
    [0xffc68e, 0x62aee8, 0x6680a6, 0x1a1820, 0xffa452, 1.20, 1.44, .42, .30, .25], // 2 Creator (cinema stage glow)
    [0xead8be, 0x5cc4f2, 0x6488b2, 0x161d2a, 0xffb464, 1.15, 1.50, .42, .28, .25], // 3 Startup (screen glow + night)
    [0xffdfb0, 0x5cbce8, 0x6484ae, 0x161c28, 0xffb862, 1.16, 1.55, .42, .28, .26], // 4 Library (golden prayer wheel)
    [0xd2ecff, 0x54d4f5, 0x5e88b8, 0x121d2c, 0x70d8f0, 1.14, 1.62, .44, .28, .26]  // 5 Career/ByteDance (crisp night contrast)
  ].map(row => [...row.slice(0, 5).map(v => new T.Color(v)), ...row.slice(5)]);
  const keyAngles = [[-12, 22, 14], [-14, 20, 13], [-12, 22, 14], [-14, 20, 13], [-15, 21, 13], [-16, 18, 12]].map(v => new T.Vector3(...v).normalize());
  const rimAngles = [[10, 10, -11], [12, 11, -13], [10, 10, -11], [13, 10, -13], [13, 12, -13], [14, 10, -14]].map(v => new T.Vector3(...v).normalize());
  const sunDirection = new T.Vector3(), rimDirection = new T.Vector3();
  const skies = [0x050914, 0x040915, 0x060a14, 0x050915, 0x050914, 0x040a18].map(c => new T.Color(c));

  const lightColors = [key.color, rim.color, hemi.color, hemi.groundColor, fill.color];
  function setLight(fromIdx, toIdx, u) {
    const a = lighting[clamp(fromIdx, 0, COUNT - 1)], b = lighting[clamp(toIdx, 0, COUNT - 1)];
    for (let i = 0; i < lightColors.length; i++) lightColors[i].lerpColors(a[i], b[i], u);
    sunDirection.lerpVectors(keyAngles[clamp(fromIdx, 0, COUNT - 1)], keyAngles[clamp(toIdx, 0, COUNT - 1)], u).normalize();
    rimDirection.lerpVectors(rimAngles[clamp(fromIdx, 0, COUNT - 1)], rimAngles[clamp(toIdx, 0, COUNT - 1)], u).normalize();
    key.intensity = mix(a[5], b[5], u); rim.intensity = mix(a[6], b[6], u);
    hemi.intensity = mix(a[7], b[7], u); fill.intensity = mix(a[8], b[8], u);
    scene.environmentIntensity = mix(a[9], b[9], u);
    scene.fog.color.lerpColors(skies[clamp(fromIdx, 0, COUNT - 1)], skies[clamp(toIdx, 0, COUNT - 1)], u);
  }

  const surfaces = walks.map(w => walkingSurface(w));
  const islands = [], cameraFrustum = new T.Frustum(), viewProjection = new T.Matrix4();
  function load(i) {
    if (islands[i]) return islands[i];
    const model = makeIsland(i); prepareIsland(model.group);
    model.group.name = 'Chapter ' + (i + 1); model.group.position.copy(anchors[i]); scene.add(model.group);
    model.bounds = new T.Sphere(anchors[i].clone(), 19.5);
    model.targets = []; model.opaque = []; model.walkSurface = surfaces[i];
    model.group.traverse(m => {
      if (!m.isMesh) return;
      if (m.userData.hitId) model.targets.push(m);
      if (!m.material.transparent || m.material.opacity > .72) model.opaque.push(m);
    });
    model.group.updateWorldMatrix(true, true);
    model.distant = buildDistantIsland(T, model.group);
    if (model.distant) {
      model.distant.name = 'Horizon ' + (i + 1); model.distant.position.copy(anchors[i]); model.distant.visible = false;
      scene.add(model.distant); model.distant.updateWorldMatrix(true, true);
      model.distantTargets = []; model.distant.traverse(m => { if (m.isMesh) model.distantTargets.push(m); });
    }
    islands[i] = model; return model;
  }

  const forward = new T.Vector3(), target = new T.Vector3(), projected = new T.Vector3(), objectCenter = new T.Vector3(), focusCenter = new T.Vector3();
  let w = 0, h = 0, lastShadowAt = new T.Vector3(Infinity, Infinity, Infinity), shadowClock = -1, lastClock = 0, focusAmount = 0, lastFocus = null, lastP = 0;
  let outfitOverride = null;
  const raycaster = new T.Raycaster(), ndc = new T.Vector2();
  const actor = createAvatar(T), player = actor.group;
  player.traverse(o => { if (o.isMesh) o.castShadow = false; });
  scene.add(player); const flyer = createFlight(T, scene, actor);

  const footShadow = new T.Mesh(new T.PlaneGeometry(1.13, .65), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: {weight: {value: .48}},
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vUv;uniform float weight;void main(){float r=length((vUv-.5)*2.);gl_FragColor=vec4(.014,.018,.020,weight*(1.-smoothstep(.0,1.,r)));}'
  }));
  footShadow.rotation.x = -Math.PI / 2; footShadow.renderOrder = 1; scene.add(footShadow);

  const ports = departurePoints(walks);
  const course = createTimeFlow(scene);
  const pinLight = new T.Group(), pinMat = new T.MeshBasicMaterial({color: 0xd4fbff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, toneMapped: false});
  const arc = new T.RingGeometry(.62, .66, 20, 1, .2, 1.11);
  for (let i = 0; i < 4; i++) { const tick = new T.Mesh(arc, pinMat); tick.rotation.z = i * Math.PI / 2; pinLight.add(tick); }
  pinLight.rotation.x = -Math.PI / 2; scene.add(pinLight);

  const overviewCamera = camera.clone();
  const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const avatars = ports.map(p => ({p: p.clone(), heading: .29, desired: .29, route: [], walking: false, targetId: null, arrivedId: null, manual: 0}));
  let lastStation = -1, azimuth = .44, aboard = false, navSign = 1, lastOverview = 0;
  let islandMarks = [];
  const travel = new T.Vector3(), desiredDir = new T.Vector3(), flightStart = new T.Vector3(), flightEnd = new T.Vector3();

  function interactive() { return Math.abs(lastP - Math.round(lastP)) < .001; }
  function selectPath(model, state, end, id) {
    const points = model.walkSurface.route(state.p, end);
    if (!points.length) return false;
    state.route = points; state.targetId = id; state.arrivedId = null; state.manual = 0; state.walking = true;
    return true;
  }
  function walkToObject(id) {
    if (!interactive()) return false;
    const i = Math.round(lastP), model = load(i), state = avatars[i];
    const n = model.walkSurface.visits[id]; if (n === undefined) return false;
    return selectPath(model, state, model.walkSurface.nodes[n], id);
  }
  function setRay(x, y) {
    const bounds = view.getBoundingClientRect?.() || {left: 0, top: 0, width: w, height: h};
    const u = (x - bounds.left) / (bounds.width || w), v = (y - bounds.top) / (bounds.height || h);
    if (u < 0 || v < 0 || u > 1 || v > 1) return false;
    ndc.set(2 * u - 1, 1 - 2 * v); raycaster.near = 0; raycaster.far = Infinity; raycaster.setFromCamera(ndc, camera); return true;
  }
  function visibleHit(hit) {
    for (let o = hit.object; o; o = o.parent) if (!o.visible) return false;
    return hit.object.material.opacity > .07;
  }
  function pick(x, y, stageIndex = Math.round(lastP)) {
    if (!interactive() || stageIndex !== Math.round(lastP) || !setRay(x, y)) return null;
    const model = load(stageIndex); model.group.updateWorldMatrix(true, true);
    const target = raycaster.intersectObjects(model.targets, false).find(visibleHit); if (!target) return null;
    raycaster.far = target.distance + .008;
    const front = raycaster.intersectObjects(model.opaque, false).find(visibleHit);
    raycaster.far = Infinity;
    return !front || front.distance >= target.distance - .025 || front.object.userData.hitId === target.object.userData.hitId ? target.object.userData.hitId : null;
  }
  function pickIsland(x, y) {
    if ((!interactive() && lastOverview < .5) || !setRay(x, y)) return null;
    let which = null, nearest = Infinity;
    for (let i = 0; i < islands.length; i++) {
      const model = islands[i]; if (!model || (!model.group.visible && !model.distant?.visible) || !raycaster.ray.intersectsSphere(model.bounds)) continue;
      raycaster.far = nearest;
      const meshes = model.distant?.visible ? model.distantTargets : model.opaque;
      const hit = raycaster.intersectObjects(meshes, false).find(visibleHit);
      if (hit && hit.distance < nearest) { nearest = hit.distance; which = i; }
    }
    raycaster.far = Infinity; return which;
  }
  function walkGround(x, y) {
    if (!interactive() || !setRay(x, y)) return false;
    const i = Math.round(lastP), model = load(i);
    const hit = raycaster.intersectObjects(model.opaque, false).find(visibleHit); if (!hit || hit.object.userData.hitId) return false;
    const pt = hit.point.clone().sub(anchors[i]), near = model.walkSurface.closest(pt.x, pt.z, pt.y);
    if (near.gap > .16 || Math.abs(near.p.y - pt.y) > .28) return false;
    const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    if (Math.abs(normal.y) < .65) return false;
    return selectPath(model, avatars[i], near.p, null);
  }
  function moveActor(dx, dz, dt) {
    if (!interactive() || !Number.isFinite(dx + dz + dt) || !(dt > 0) || (!dx && !dz)) return false;
    const i = Math.round(lastP), model = load(i), state = avatars[i], p = state.p;
    desiredDir.set(Math.cos(azimuth) * dx + Math.sin(azimuth) * dz, 0, -Math.sin(azimuth) * dx + Math.cos(azimuth) * dz);
    const step = 2.55 * Math.min(dt, .1); desiredDir.normalize().multiplyScalar(step);
    const dest = model.walkSurface.closest(p.x + desiredDir.x, p.z + desiredDir.z, p.y).p;
    if (Math.abs(dest.y - p.y) > .27) return false;
    state.route = []; state.targetId = state.arrivedId = null;
    const vx = dest.x - p.x, vz = dest.z - p.z;
    if (Math.hypot(vx, vz) < .001) { state.walking = false; return false; }
    state.desired = Math.atan2(vx, vz); state.manual = .12; state.walking = true; p.copy(dest); return true;
  }
  function setOutfitOverride(val) { outfitOverride = val; lastStation = -1; }
  function setHovered(id) { hoveredId = id || null; }
  function actorState() {
    const stage = Math.round(lastP), a = avatars[stage];
    return {
      stage, x: a.p.x, y: a.p.y, z: a.p.z, heading: a.heading,
      walking: a.walking, targetId: a.targetId, arrivedId: a.arrivedId, outfit: lastStation, travelling: aboard, seal: flyer.phase.suit,
      worldX: player.position.x, worldY: player.position.y, worldZ: player.position.z
    };
  }

  const paths = [];
  function padRoute(i) {
    const state = avatars[i], cached = paths[i];
    if (cached && cached.start.distanceToSquared(state.p) < 1e-8) return cached;
    const pts = [state.p.clone(), ...surfaces[i].route(state.p, ports[i])];
    const d = [0]; for (let n = 1; n < pts.length; n++) d.push(d[n - 1] + pts[n].distanceTo(pts[n - 1]));
    return paths[i] = {start: state.p.clone(), pts, d, length: d.at(-1)};
  }
  function poseOnPadRoute(stage, fraction, sign, clock, dt) {
    const {pts, d, length} = padRoute(stage); const dist = fraction * length;
    let j = 1; while (j < pts.length - 1 && d[j] < dist) j++;
    const state = avatars[stage];
    player.position.copy(anchors[stage]);
    if (pts.length === 1 || length < .01) { player.position.add(state.p); player.rotation.set(0, state.heading, 0); actor.update(clock, 0, 0); return; }
    const u = clamp((dist - d[j - 1]) / Math.max(.0001, d[j] - d[j - 1]), 0, 1);
    travel.copy(pts[j - 1]).lerp(pts[j], u); player.position.add(travel);
    travel.subVectors(pts[j], pts[j - 1]);
    const yaw = Math.atan2(travel.x * sign, travel.z * sign);
    state.heading += Math.atan2(Math.sin(yaw - state.heading), Math.cos(yaw - state.heading)) * (1 - Math.exp(-dt * 13));
    state.desired = state.heading; player.rotation.set(0, state.heading, 0);
    actor.update(clock, 1, 0);
    onStep(dt, true);
  }
  function tickGround(station, dt, clock, action) {
    const a = avatars[station];
    a.manual = Math.max(0, a.manual - dt); let budget = 3.44 * dt;
    if (interactive()) while (a.route.length && budget > 0) {
      const next = a.route[0]; travel.subVectors(next, a.p); const gap = travel.length();
      if (gap < .002) { a.route.shift(); continue; }
      a.desired = Math.atan2(travel.x, travel.z);
      const amount = Math.min(budget, gap); a.p.addScaledVector(travel, amount / gap); budget -= amount;
      if (gap <= amount + .001) { a.p.copy(next); a.route.shift(); }
    }
    if (!a.route.length && a.targetId) {
      a.arrivedId = a.targetId; a.targetId = null;
      const pin = islands[station].landmarks.find(o => o.id === a.arrivedId);
      if (pin) a.desired = Math.atan2(pin.p.x - a.p.x, pin.p.z - a.p.z);
    }
    a.walking = a.manual > 0 || a.route.length > 0;
    onStep(dt, a.walking);
    const turn = Math.atan2(Math.sin(a.desired - a.heading), Math.cos(a.desired - a.heading));
    a.heading += turn * (1 - Math.exp(-dt * 12));
    const hoverLift = outfitOverride === COUNT ? 0.58 + 0.08 * Math.sin(clock * 3.0) : 0;
    player.position.copy(anchors[station]).add(a.p); player.position.y += hoverLift;
    player.rotation.set(0, a.heading, 0);
    const swordPreview = outfitOverride === COUNT ? {suit: 1, air: 0.8, thrust: 0.4, brake: 0, coast: 0.6, tilt: 0, aim: 0} : null;
    actor.update(clock, Number(a.walking), action?.id === a.arrivedId && action?.active ? 1 : 0, 0, swordPreview);
  }

  view.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-label', '闫子奇的 3D 个人简历群岛，拖动环看，点击实物或地面，滚轮切换岛屿');
  renderer.domElement.setAttribute('role', 'img');

  function render(p, yaw, pitch, zoom, clock, selection, moving, overview = 0) {
    const frameDelta = Math.min(.09, Math.max(.001, clock - lastClock)); lastClock = clock;
    lastOverview = overview;
    ascension.update(clock);

    const ascKind = moving?.kind === 'ascend' || moving?.kind === 'descend' ? moving.kind : null;
    const hasFlight = !!(ascKind || (moving && Math.abs(moving.to - moving.from) > 1e-5));
    const fromIdx = hasFlight ? clamp(Math.round(moving.from), 0, COUNT - 1) : clamp(Math.round(p), 0, COUNT - 1);
    const toIdx = hasFlight ? clamp(Math.round(moving.to), 0, COUNT - 1) : fromIdx;
    const rawDirect = ascKind ? clamp(moving.u ?? 0, 0, 1) : (hasFlight ? clamp((p - moving.from) / (moving.to - moving.from), 0, 1) : 0);
    const station = ascKind === 'ascend' ? fromIdx : ascKind === 'descend' ? toIdx : (hasFlight ? (rawDirect < 0.5 ? fromIdx : toIdx) : fromIdx);

    if (Math.abs(p - lastP) > .65) { lastFocus = null; focusAmount = 0; }
    if (Math.abs(p - lastP) > .000002) navSign = Math.sign(p - lastP);
    lastP = p;
    load(station);
    if (overview > .005 || ascKind) for (let i = 0; i < COUNT; i++) load(i);
    if (hasFlight) { load(fromIdx); load(toIdx); }

    const width = view.clientWidth || 1, height = view.clientHeight || 1;
    if (w !== width || h !== height) {
      w = width; h = height;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 730 ? 1.6 : 1.74));
      renderer.setSize(w, h, false);
    }
    const narrow = w <= 740 && h > w;
    setLight(fromIdx, toIdx, hasFlight && !ascKind ? eased(rawDirect) : 0);
    // Clear high-altitude air on the Ascension Terrace so ALL 6 islands shine crisply below
    scene.fog.density = mix(0.0040, 0.0012, clamp(overview, 0, 1));

    const onLand = !hasFlight;
    const onTerrace = onLand && overview > 0.5;
    const walkFrac = hasFlight && !ascKind ? (moving.trip?.walkFrac ?? 0) : 0;
    const walkingToPad = hasFlight && !ascKind && walkFrac > 1e-4 && rawDirect < 0.04;
    const u = ascKind ? rawDirect : (hasFlight ? clamp((rawDirect - 0.04) / 0.96, 0, 1) : 0);

    const outfit = outfitOverride !== null && outfitOverride < COUNT ? outfitOverride : station;
    if (outfit !== lastStation) { actor.setOutfit(outfit); lastStation = outfit; }

    let activeFlight = null;
    if (onTerrace) {
      flyer.clear();
      player.position.copy(ascensionSpot);
      player.rotation.set(0, Math.PI, 0); // Facing North (-Z) overlooking all 6 islands!
      actor.update(clock, 0, 0, 0, null);
      onStep(frameDelta, false);
    } else if (onLand) {
      flyer.clear(); tickGround(station, frameDelta, clock, selection);
    } else if (walkingToPad) {
      flyer.clear();
      poseOnPadRoute(fromIdx, clamp(rawDirect / 0.04, 0, 1), 1, clock, frameDelta);
    } else if (ascKind === 'ascend') {
      flightStart.copy(anchors[fromIdx]).add(ports[fromIdx]);
      flightEnd.copy(ascensionSpot);
      flyer.update({u, clock, dt: frameDelta, departure: flightStart, arrival: flightEnd, baseHeading: avatars[fromIdx].heading});
      onStep(frameDelta, false);
      activeFlight = {departure: flightStart, arrival: flightEnd, u};
    } else if (ascKind === 'descend') {
      flightStart.copy(ascensionSpot);
      flightEnd.copy(anchors[toIdx]).add(ports[toIdx]);
      flyer.update({u, clock, dt: frameDelta, departure: flightStart, arrival: flightEnd, baseHeading: Math.PI});
      onStep(frameDelta, false);
      activeFlight = {departure: flightStart, arrival: flightEnd, u};
    } else {
      flightStart.copy(anchors[fromIdx]).add(ports[fromIdx]);
      flightEnd.copy(anchors[toIdx]).add(ports[toIdx]);
      flyer.update({u, clock, dt: frameDelta, departure: flightStart, arrival: flightEnd, baseHeading: avatars[fromIdx].heading});
      onStep(frameDelta, false);
      activeFlight = {departure: flightStart, arrival: flightEnd, u};
    }

    aboard = !onLand && !walkingToPad;
    const atPad = u < .17 || u > .83, closestPad = u < .5 ? flightStart : flightEnd;
    const clearance = aboard ? Math.max(0, player.position.y - closestPad.y) : 0;
    const contact = aboard ? (atPad ? 1 - eased(clamp(clearance / .93, 0, 1)) : 0) : 1;
    pinLight.visible = aboard && contact > .1 && flyer.phase.suit > .001;
    if (pinLight.visible) {
      pinLight.position.copy(closestPad); pinLight.position.y += .024;
      pinMat.opacity = .93 * contact * flyer.phase.suit;
      pinLight.rotation.z = .65 * clock;
      pinLight.scale.setScalar(.82 + .28 * flyer.phase.suit);
    }
    footShadow.visible = contact > .005;
    if (footShadow.visible) {
      footShadow.position.copy(player.position); footShadow.position.y += (.016 - clearance);
      footShadow.material.uniforms.weight.value = .48 * contact; footShadow.scale.setScalar(1 + (1 - contact) * .33);
    }
    const mid = aboard ? Math.sin(Math.PI * u) ** 2 : 0;
    if (!aboard) forward.copy(onTerrace ? ascensionSpot : anchors[station]);
    else {
      forward.copy(player.position);
      if (!ascKind) {
        const settle = eased(clamp(Math.min(u, 1 - u) / .32, 0, 1));
        forward.addScaledVector(ports[u < .5 ? fromIdx : toIdx], settle - 1);
      }
    }
    target.copy(forward); target.y += .76 + .21 * mid;
    const closest = islands[station], pin = !onTerrace && selection ? closest.landmarks.find(v => v.id === selection.id) : null;
    if (pin) {
      objectCenter.copy(anchors[station]).add(pin.p);
      if (!lastFocus) focusCenter.copy(objectCenter); else focusCenter.lerp(objectCenter, 1 - Math.exp(-frameDelta * 6));
      lastFocus = pin.id;
    }
    focusAmount += (Number(!!pin) - focusAmount) * (1 - Math.exp(-frameDelta * 4.5));
    if (!pin && focusAmount < .001) { focusAmount = 0; lastFocus = null; }
    if (lastFocus && overview < 0.5) target.lerp(focusCenter, focusAmount * .40);

    const legDirection = hasFlight ? travel.subVectors(flightEnd, flightStart) : travel.set(0, 0, -1);
    const shot = setVoyageCamera(camera, overviewCamera, {width: w, height: h, yaw: overview > .01 ? 0 : yaw, pitch: overview > .01 ? 0 : pitch, zoom: overview > .01 ? 1 : zoom, overview, mid, u, direction: flyer.direction, legDirection, focus: focusAmount, focusTarget: target});
    if (overview > 0.004) {
      const ascShot = setAscensionCamera(camera, {width: w, height: h, yaw, pitch, zoom, blend: eased(clamp(overview, 0, 1))});
      azimuth = ascShot.azimuth;
    } else {
      azimuth = shot.azimuth;
    }
    // Update chiaroscuro protagonist follow light, active exhibit focus light, and 3D hover highlight light
    heroLight.position.set(player.position.x, player.position.y + 2.35, player.position.z + (onTerrace ? -1.15 : 1.15));
    heroLight.intensity = aboard ? 6.8 : 5.2;
    focusLight.position.set(focusCenter.x, focusCenter.y + 2.1, focusCenter.z + 1.4);
    focusLight.intensity = focusAmount * 5.8 * (1 - clamp(overview, 0, 1));
    const hPin = !hasFlight && !onTerrace && hoveredId ? closest.landmarks.find(v => v.id === hoveredId) : null;
    if (hPin) hoverCenter.copy(anchors[station]).add(hPin.p);
    hoverAmount += (Number(!!hPin) - hoverAmount) * (1 - Math.exp(-frameDelta * 9.0));
    hoverLight.position.set(hoverCenter.x, hoverCenter.y + 0.9, hoverCenter.z + 0.85);
    hoverLight.intensity = hoverAmount * 4.4;
    course.update(reduceMotion ? 0 : clock, activeFlight);
    cameraFrustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const travelShadow = lastShadowAt.distanceTo(forward), shadowAge = clock - shadowClock;
    if (!Number.isFinite(travelShadow) || (travelShadow > .22 && shadowAge > .15) || (closest.ambient.length && shadowAge > (narrow ? .7 : .42))) {
      key.target.position.copy(forward); key.position.copy(forward).addScaledVector(sunDirection, 38);
      rim.target.position.copy(forward); rim.position.copy(forward).addScaledVector(rimDirection, 24);
      fill.target.position.copy(forward); fill.position.set(forward.x + 9, forward.y + 4, forward.z + 10);
      renderer.shadowMap.needsUpdate = true; lastShadowAt.copy(forward); shadowClock = clock;
    }

    const screenMarks = [];
    islandMarks = [];
    for (let i = 0; i < islands.length; i++) {
      const item = islands[i]; if (!item) continue;
      const inView = cameraFrustum.intersectsSphere(item.bounds);
      const hero = i === station;
      const nearFlight = aboard && (i === fromIdx || i === toIdx) && player.position.distanceTo(anchors[i]) < 28;
      // On the Ascension Terrace (overview > 0.05), keep ALL 6 islands at FULL crisp detail!
      const full = overview > 0.05 || ascKind != null || hero || nearFlight || !item.distant;
      item.group.visible = inView && full; if (item.distant) item.distant.visible = inView && !full;
      if (overview > 0.35 && !hasFlight) {
        const labelPos = anchors[i].clone(); labelPos.y += 7.8;
        projected.copy(labelPos).project(camera);
        if (projected.z < 1 && projected.z > -1) {
          islandMarks.push({index: i, x: (projected.x * .5 + .5) * w, y: (.5 - projected.y * .5) * h});
        }
      }
      if (!item.group.visible) continue;
      for (const run of item.ambient) run(clock, frameDelta);
      for (const lm of item.landmarks) {
        const on = i === station && pin === lm && selection?.active && !onTerrace;
        const isHov = i === station && !hasFlight && !onTerrace && hoveredId === lm.id && !on;
        const targetAct = on ? 1.0 : (isHov ? 0.36 : 0.0);
        lm.activity += (targetAct - lm.activity) * (1 - Math.exp(-frameDelta * 6.5));
        if (lm.run && (i === station || overview > 0.1 || lm.activity > .002)) lm.run(lm.activity, clock, on ? selection : null);
        if (i === station && !hasFlight && !onTerrace && Math.abs(p - i) < .31) {
          const pos = lm.p.clone().add(anchors[i]); projected.copy(pos).project(camera);
          if (projected.z < 1 && projected.z > -1) {
            const ux = projected.x * .5 + .5, vy = .5 - projected.y * .5;
            screenMarks.push({id: lm.id, x: ux * w, y: vy * h, u: ux, v: vy});
          }
        }
      }
    }

    cosmos.update(camera); bloom.render(scene, camera);
    return screenMarks;
  }

  function journey(from, to) { return planJourney(from, to, i => padRoute(i).length); }
  function settle() {
    avatars.forEach((v, i) => {
      v.p.copy(ports[i]); v.heading = v.desired = .29; v.route = []; v.walking = false; v.manual = 0; v.targetId = v.arrivedId = null;
    }); paths.length = 0;
  }
  function preload() {
    const here = Math.round(lastP);
    const order = [here + 1, here - 1, here + 2, here - 2, here + 3, here - 3, here + 4, here - 4, here + 5, here - 5];
    const next = order.find(i => i >= 0 && i < COUNT && !islands[i]);
    if (next == null) return false; load(next); return true;
  }
  function getIslandMarks() { return islandMarks; }
  return {render, renderer, scene, camera, pick, pickIsland, preload, prime: load, journey, settle, walkToObject, walkGround, moveActor, actorState, setOutfitOverride, setHovered, getIslandMarks};
}
