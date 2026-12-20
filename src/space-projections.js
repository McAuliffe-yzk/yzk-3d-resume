import {stages} from './stories.js';

// Projection helper matching the default 35-degree island camera (az=0.49, el=0.43)
// so fallback hotspot pins align accurately over the rendered island plates.
const az = 0.49, el = 0.43, spanW = 24.5, spanH = 16.5;

function project(p) {
  const [x, y, z] = p;
  const rx = Math.cos(az) * x - Math.sin(az) * z;
  const rz = Math.sin(az) * x + Math.cos(az) * z;
  const ry = Math.cos(el) * (y - 1.1) - Math.sin(el) * rz;
  const u = Math.max(0.06, Math.min(0.94, 0.5 + rx / spanW));
  const v = Math.max(0.08, Math.min(0.92, 0.54 - ry / spanH));
  return [Number(u.toFixed(4)), Number(v.toFixed(4))];
}

export const spaceProjections = stages.map(s => ({
  id: s.id,
  camera: {az, el, w: spanW, h: spanH, center: [0, 1.1, 0]},
  objects: s.objects.map((o, idx) => {
    const [u, v] = project(o.p);
    return {id: o.id, index: idx + 1, u, v};
  })
}));
