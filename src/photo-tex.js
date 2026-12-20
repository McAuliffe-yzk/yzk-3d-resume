// Shared loader for authentic real-photo textures embedded in ATLAS_FILES or served from ./photos/
import * as T from './three.module.min.js';

const texCache = new Map();

export function photoUrl(key) {
  return globalThis.ATLAS_FILES?.['photo-' + key] || ('./photos/' + key + '.webp');
}

export function photoTexture(key) {
  if (texCache.has(key)) return texCache.get(key);
  const loader = new T.TextureLoader();
  const tex = loader.load(photoUrl(key));
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  texCache.set(key, tex);
  return tex;
}

export function photoMaterial(key) {
  return new T.MeshBasicMaterial({map: photoTexture(key), toneMapped: false});
}
