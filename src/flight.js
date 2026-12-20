// Free Direct Inter-Island Flight Engine (no fixed highway routes!).
// Computes a sweeping 3D rising arc directly between ANY departure island and ANY arrival island.

import {Vector3, CubicBezierCurve3} from './three.module.min.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
function smooth(a, b, v) {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function envelope(a, b, c, d, t) {
  return smooth(a, b, t) * (1 - smooth(c, d, t));
}

// Build a graceful free-flight 3D cubic bezier directly between ANY two world points
const _dir = new Vector3(), _side = new Vector3(), _c1 = new Vector3(), _c2 = new Vector3();
export function buildDirectCurve(departure, arrival) {
  _dir.subVectors(arrival, departure);
  const dist = Math.max(1, _dir.length());
  const horiz = Math.max(1, Math.hypot(_dir.x, _dir.z));
  // Subtle organic lateral sweep & heroic vertical lift proportional to flight distance
  _side.set(-_dir.z / horiz, 0, _dir.x / horiz);
  const lift = Math.min(18.0, 5.2 + dist * 0.13);
  const sweep = Math.min(14.0, dist * 0.12) * (_dir.x >= 0 ? 1 : -1);

  _c1.copy(departure).lerp(arrival, 0.28);
  _c1.y = Math.max(departure.y, arrival.y) + lift * 0.88;
  _c1.addScaledVector(_side, sweep);

  _c2.copy(departure).lerp(arrival, 0.72);
  _c2.y = Math.max(departure.y, arrival.y) + lift * 0.68;
  _c2.addScaledVector(_side, -sweep * 0.42);

  return new CubicBezierCurve3(departure.clone(), _c1.clone(), _c2.clone(), arrival.clone());
}

// Evaluate direct free-flight position at normalized u in [0, 1]
// Strictly satisfies sampleFlight(a, b, 0).equals(a) and sampleFlight(a, b, 1).equals(b).
export function sampleFlight(departure, arrival, u, out = new Vector3()) {
  const p = clamp01(u);
  if (p <= 0) return out.copy(departure);
  if (p >= 1) return out.copy(arrival);

  const dist = Math.max(1, departure.distanceTo(arrival));
  const dx = arrival.x - departure.x, dz = arrival.z - departure.z;
  const horiz = Math.max(1, Math.hypot(dx, dz));
  const sx = -dz / horiz, sz = dx / horiz;
  const lift = Math.min(18.0, 5.2 + dist * 0.13);
  const sweep = Math.min(14.0, dist * 0.12) * (dx >= 0 ? 1 : -1);

  const q = smooth(0.05, 0.95, p);
  const a = 1 - q;
  const c1x = departure.x + dx * 0.28 + sx * sweep;
  const c1y = Math.max(departure.y, arrival.y) + lift * 0.88;
  const c1z = departure.z + dz * 0.28 + sz * sweep;

  const c2x = departure.x + dx * 0.72 - sx * sweep * 0.42;
  const c2y = Math.max(departure.y, arrival.y) + lift * 0.68;
  const c2z = departure.z + dz * 0.72 - sz * sweep * 0.42;

  out.set(
    a * a * a * departure.x + 3 * a * a * q * c1x + 3 * a * q * q * c2x + q * q * q * arrival.x,
    a * a * a * departure.y + 3 * a * a * q * c1y + 3 * a * q * q * c2y + q * q * q * arrival.y,
    a * a * a * departure.z + 3 * a * a * q * c1z + 3 * a * q * q * c2z + q * q * q * arrival.z
  );
  // Gentle vertical takeoff/landing cushion
  const hoverLift = 0.85 * Math.sin(Math.PI * q) ** 1.4;
  out.y += hoverLift;
  return out;
}

export function routeLightSamples(a, b, count = 120) {
  const curve = buildDirectCurve(a, b), length = curve.getLength();
  return Array.from({length: count + 1}, (_, j) => ({
    u: j / count,
    distance: length * j / count,
    point: sampleFlight(a, b, j / count),
    shoreOpacity: 1
  }));
}
export function routeSampleOpacity() { return 1; }

export function flightPhase(u) {
  const p = clamp01(u);
  const suit = envelope(.004, .08, .92, .996, p);
  const air = envelope(.065, .18, .82, .935, p);
  const coast = envelope(.14, .36, .66, .87, p);
  const push = envelope(.06, .14, .24, .38, p);
  const cushion = .62 * envelope(.78, .84, .89, .94, p);
  const thrust = Math.max(push, cushion, .30 * coast);
  const brake = .92 * envelope(.68, .77, .86, .93, p);
  const tilt = .14 * coast + .06 * push - .09 * brake;
  const aim = envelope(.09, .24, .75, .88, p);
  return {suit, air, thrust, brake, coast, tilt, aim};
}

export function createFlight(T, scene, actor) {
  const position = new T.Vector3(), direction = new T.Vector3(), ahead = new T.Vector3(), behind = new T.Vector3();
  const rotation = new T.Euler(0, 0, 0, 'YXZ'), desired = new T.Quaternion();
  let active = false, phase = flightPhase(0), lastClock = 0;

  function update({u, clock = 0, dt = 1 / 60, departure, arrival, baseHeading}) {
    const p = clamp01(u);
    phase = flightPhase(p);
    lastClock = clock;
    sampleFlight(departure, arrival, p, position);
    const movingP = Math.max(0.06, Math.min(0.94, p));
    sampleFlight(departure, arrival, movingP - 0.002, behind);
    sampleFlight(departure, arrival, movingP + 0.002, ahead);
    direction.subVectors(ahead, behind).normalize();

    const heading = Math.atan2(direction.x, direction.z);
    const ground = Number.isFinite(baseHeading) ? baseHeading : heading;
    const delta = Math.atan2(Math.sin(heading - ground), Math.cos(heading - ground));
    const yaw = ground + delta * phase.air;
    const roll = phase.coast * (0.06 * Math.sin(p * Math.PI * 2) + 0.025 * Math.sin(clock * 0.86));
    rotation.set(phase.tilt, yaw, roll, 'YXZ');
    desired.setFromEuler(rotation);

    actor.group.position.copy(position);
    if (!active || dt > 0.25) actor.group.quaternion.copy(desired);
    else actor.group.quaternion.slerp(desired, 1 - Math.exp(-Math.max(0, dt) * 13));
    if (phase.air < 0.05) actor.group.quaternion.slerp(desired, 1 - phase.air / 0.05);
    active = true;
    actor.update(clock, 0, 0, 0, phase);
    return phase;
  }

  function clear() {
    if (!active) return;
    active = false;
    actor.update(lastClock, 0, 0, 0);
    const r = rotation.setFromQuaternion(actor.group.quaternion, 'YXZ');
    actor.group.rotation.set(0, r.y, 0, 'YXZ');
    phase = flightPhase(0);
  }

  return {update, clear, position, direction, get phase() { return phase; }};
}
