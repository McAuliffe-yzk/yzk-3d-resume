import {Vector3} from './three.module.min.js';

export function departurePoints(walks) {
  return walks.map(walk => new Vector3(...walk.points[walk.spawn ?? 0]));
}

export const padFraction = len => Math.min(.20, len / 38);

// Free direct journey between ANY two islands (no forced intermediate stops!)
export function planJourney(from, to, distanceAt) {
  const hops = Math.max(1, Math.abs(to - from));
  const startWalk = distanceAt(Math.round(from));
  const walkMs = startWalk > 1e-5 ? Math.min(900, Math.max(180, 1000 * startWalk / 4.8)) : 0;
  const flyMs = Math.min(3900, 2650 + (hops - 1) * 320);
  const duration = walkMs + flyMs;
  const walkFrac = duration > 0 ? walkMs / duration : 0;
  return {
    duration,
    walkFrac,
    sample(t) {
      if (t <= 0) return from;
      if (t >= 1) return to;
      if (t <= walkFrac && walkFrac > 1e-6) {
        // Tiny monotonic pre-step during walk-to-launch so sample() stays strictly monotonic
        return from + (to - from) * (t / walkFrac) * 0.04;
      }
      const flyT = walkFrac < 1 ? (t - walkFrac) / (1 - walkFrac) : t;
      const eased = 0.04 + 0.96 * flyT;
      return from + (to - from) * eased;
    }
  };
}
