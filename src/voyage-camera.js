import {Vector3, MathUtils} from './three.module.min.js';
import {ascensionPosition, ascensionLookCenter} from './island-camera.js';

const {clamp, lerp, degToRad} = MathUtils;
const offset = new Vector3();
const ascPos = new Vector3(), ascLook = new Vector3(), ascBasePos = new Vector3();

// Normal single-island & mid-flight tracking camera (35° lens, right-hand island, low-left title)
export function setVoyageCamera(camera, _unused, {width: w, height: h, yaw = 0, pitch = 0, zoom = 1, mid = 0, u = 0, focus = 0, focusTarget}) {
  const aspect = w / h, narrow = w <= 740 && h > w;
  const az = .49 + yaw + .15 * Math.sin(2 * Math.PI * u);
  const elevation = clamp(.43 + pitch + .085 * mid + .035 * focus, .08, 1.23);
  const mult = 1 + .055 * Math.sin(2 * Math.PI * u) ** 2 - .49 * mid;
  const portraitCompensation = narrow ? 1 + Math.min(.055, .12 * Math.abs(Math.sin(yaw * .5))) : 1;
  const spanW = (narrow ? 23.8 : 30.85) * mult * portraitCompensation / zoom;
  const spanH = (narrow ? 20 : 20.9) * mult / zoom;
  const distance = Math.max(spanW / aspect, spanH) / (2 * Math.tan(degToRad(35 / 2))) * lerp(1, narrow ? .8 : .76, focus);
  const anchorX = narrow ? .5 : lerp(.608, .524, Math.max(mid, focus)), anchorY = narrow ? (h <= 640 ? .59 : .54) : .48;
  offset.set(Math.sin(az) * Math.cos(elevation), Math.sin(elevation), Math.cos(az) * Math.cos(elevation)).multiplyScalar(distance);
  camera.fov = 35; camera.aspect = aspect; camera.setViewOffset(w, h, (.5 - anchorX) * w, (.5 - anchorY) * h, w, h);
  camera.position.copy(focusTarget).add(offset); camera.up.set(0, 1, 0); camera.lookAt(focusTarget);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  return {azimuth: az, elevation, distance, anchorX, anchorY};
}

// Grand Panoramic Observatory Camera behind & above the Jade Ascension Terrace (凌云飞升台),
// framing the foreground terrace + protagonist + ALL 6 crescent-amphitheater islands in one sweeping shot!
export function setAscensionCamera(camera, {width: w, height: h, yaw = 0, pitch = 0, zoom = 1, blend = 1}) {
  const aspect = w / h, narrow = w <= 740 && h > w;
  const panYaw = clamp(yaw, -0.58, 0.58);
  const panPitch = clamp(pitch, -0.24, 0.34);
  const zf = clamp(zoom, 0.78, 1.68);

  const [tx, ty, tz] = ascensionPosition;
  const [lx, ly, lz] = ascensionLookCenter;

  // Position behind & elevated over the southern rim of the Ascension Terrace
  const backDist = (narrow ? 26.5 : 21.5) / zf;
  const liftY = (narrow ? 15.2 : 12.6) / Math.pow(zf, 0.65) + panPitch * 11.5;
  ascBasePos.set(
    tx + Math.sin(panYaw) * backDist,
    ty + liftY,
    tz + Math.cos(panYaw) * backDist
  );
  ascLook.set(
    lx + Math.sin(panYaw) * 14.0,
    ly - panPitch * 16.0 + (narrow ? -2.0 : 1.0),
    lz
  );

  const targetFov = narrow ? 52 : (aspect < 1.35 ? 49 : 46);
  const b = clamp(blend, 0, 1);

  if (b >= 0.999) {
    camera.clearViewOffset();
    camera.fov = targetFov;
    camera.aspect = aspect;
    camera.position.copy(ascBasePos);
    camera.up.set(0, 1, 0);
    camera.lookAt(ascLook);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  } else {
    // Smooth cinematic blend between Voyage Camera (already set on camera) and Ascension Vista
    const prevPos = camera.position.clone();
    const prevDir = new Vector3(); camera.getWorldDirection(prevDir);
    const prevLook = prevPos.clone().addScaledVector(prevDir, 60);
    camera.clearViewOffset();
    camera.fov = lerp(camera.fov, targetFov, b);
    camera.aspect = aspect;
    camera.position.lerpVectors(prevPos, ascBasePos, b);
    ascPos.lerpVectors(prevLook, ascLook, b);
    camera.up.set(0, 1, 0);
    camera.lookAt(ascPos);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  return {azimuth: panYaw};
}
