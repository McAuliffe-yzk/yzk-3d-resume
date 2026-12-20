import * as T from './three.module.min.js';
import {scuWalk} from './island-scu.js';
import {zjuWalk} from './island-zju.js';
import {creatorWalk} from './island-creator.js';
import {startupWalk} from './island-startup.js';
import {libraryWalk} from './island-library.js';
import {careerWalk} from './island-career.js';

const clamp = T.MathUtils.clamp, mix = T.MathUtils.lerp;

export const walks = [scuWalk, zjuWalk, creatorWalk, startupWalk, libraryWalk, careerWalk].map(walk => ({
  ...walk,
  points: walk.points.map(p => p.slice()),
  links: walk.links.map(e => e.slice()),
  visits: {...walk.visits}
}));

export function walkingSurface(definition) {
  const nodes = definition.points.map(p => new T.Vector3(...p));
  const edges = definition.links.map(([a, b, r]) => ({a, b, r}));
  function closest(x, z, elevation) {
    let best = null, score = Infinity;
    for (const edge of edges) {
      const a = nodes[edge.a], b = nodes[edge.b], dx = b.x - a.x, dz = b.z - a.z;
      const s = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
      const cx = a.x + dx * s, cz = a.z + dz * s, ox = x - cx, oz = z - cz, length = Math.hypot(ox, oz);
      const distance = length - edge.r;
      const y = mix(a.y, b.y, s);
      const rank = distance + (elevation === undefined ? 0 : Math.max(0, Math.abs(y - elevation) - .08) * 2);
      if (rank < score) {
        const factor = length > edge.r ? edge.r / length : 1;
        best = {p: new T.Vector3(cx + ox * factor, y, cz + oz * factor), edge, gap: distance};
        score = rank;
      }
    }
    return best;
  }
  function clear(a, b) {
    const n = Math.max(1, Math.ceil(a.distanceTo(b) / .16));
    for (let i = 1; i < n; i++) {
      const u = i / n, y = mix(a.y, b.y, u), near = closest(mix(a.x, b.x, u), mix(a.z, b.z, u), y);
      if (near.gap > .006 || Math.abs(near.p.y - y) > .105) return false;
    }
    return true;
  }
  function route(start, dest) {
    if (clear(start, dest)) return [dest.clone()];
    const pts = [start, ...nodes, dest], last = pts.length - 1;
    const neighbors = pts.map(() => []);
    function link(a, b) { const w = pts[a].distanceTo(pts[b]); neighbors[a].push([b, w]); neighbors[b].push([a, w]); }
    for (const edge of edges) link(edge.a + 1, edge.b + 1);
    for (let i = 1; i < last; i++) {
      if (clear(start, pts[i])) link(0, i);
      if (clear(dest, pts[i])) link(last, i);
    }
    const dist = pts.map(() => Infinity), prev = pts.map(() => -1), used = new Set();
    dist[0] = 0;
    while (used.size < pts.length) {
      let a = -1;
      for (let i = 0; i < pts.length; i++) if (!used.has(i) && Number.isFinite(dist[i]) && (a < 0 || dist[i] < dist[a])) a = i;
      if (a < 0 || a === last) break;
      used.add(a);
      for (const [b, w] of neighbors[a]) if (dist[a] + w < dist[b]) { dist[b] = dist[a] + w; prev[b] = a; }
    }
    if (!Number.isFinite(dist[last])) return [];
    const result = [];
    for (let i = last; i > 0; i = prev[i]) result.unshift(pts[i].clone());
    return result;
  }
  return {closest, route, nodes, spawn: definition.spawn, visits: definition.visits};
}
