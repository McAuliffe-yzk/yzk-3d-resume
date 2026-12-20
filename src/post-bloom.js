// Lightweight Zero-Dependency Multi-Pass Unreal-Style Selective Bloom + Filmic Tone Grading
// Renders the 3D scene to an offscreen HDR WebGLRenderTarget, extracts bright emissive highlights
// (lanterns, myriad valley lights, ByteDance bars, Prayer Wheel runes, flying sword, starlight river),
// blurs across dual-scale mip levels (1/2 and 1/4 res), and composites with ACES Filmic + subtle lens vignette.

import * as T from './three.module.min.js';

const quadVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Soft-knee luminance threshold extractor so only bright emissives & glints bloom
const brightFrag = `
  uniform sampler2D tScene;
  uniform float threshold;
  uniform float knee;
  varying vec2 vUv;
  vec3 safeHDR(vec3 c) {
    return vec3(
      (c.r >= 0.0 && c.r < 32.0) ? c.r : 0.0,
      (c.g >= 0.0 && c.g < 32.0) ? c.g : 0.0,
      (c.b >= 0.0 && c.b < 32.0) ? c.b : 0.0
    );
  }
  void main() {
    vec3 col = safeHDR(texture2D(tScene, vUv).rgb);
    float br = max(col.r, max(col.g, col.b));
    float rq = clamp(br - threshold + knee, 0.0, 2.0 * knee);
    rq = (rq * rq) / (4.0 * knee + 1e-5);
    float w = max(rq, br - threshold) / max(br, 1e-5);
    gl_FragColor = vec4(col * max(0.0, w), 1.0);
  }
`;

// 9-tap separable Gaussian blur
const blurFrag = `
  uniform sampler2D tInput;
  uniform vec2 texelStep;
  varying vec2 vUv;
  void main() {
    vec3 s = texture2D(tInput, vUv).rgb * 0.227027;
    s += texture2D(tInput, vUv + texelStep * 1.384615).rgb * 0.316216;
    s += texture2D(tInput, vUv - texelStep * 1.384615).rgb * 0.316216;
    s += texture2D(tInput, vUv + texelStep * 3.230769).rgb * 0.070270;
    s += texture2D(tInput, vUv - texelStep * 3.230769).rgb * 0.070270;
    gl_FragColor = vec4(s, 1.0);
  }
`;

// Final cinematic ACES Filmic composite + delicate nocturnal lens vignette
const compositeFrag = `
  uniform sampler2D tScene;
  uniform sampler2D tBloomA;
  uniform sampler2D tBloomB;
  uniform float bloomStrength;
  uniform float exposure;
  varying vec2 vUv;

  vec3 acesFilm(vec3 x) {
    const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  vec3 safeHDR(vec3 c) {
    return vec3(
      (c.r >= 0.0 && c.r < 32.0) ? c.r : 0.0,
      (c.g >= 0.0 && c.g < 32.0) ? c.g : 0.0,
      (c.b >= 0.0 && c.b < 32.0) ? c.b : 0.0
    );
  }

  void main() {
    vec3 base = safeHDR(texture2D(tScene, vUv).rgb);
    vec3 bloom = safeHDR(texture2D(tBloomA, vUv).rgb) * 0.55 + safeHDR(texture2D(tBloomB, vUv).rgb) * 0.72;
    vec3 hdr = (base + bloom * bloomStrength) * exposure;
    vec3 col = acesFilm(hdr);

    // Subtle cinematic edge vignette focusing the eye gently on the protagonist & island
    vec2 d = (vUv - 0.5) * vec2(1.22, 1.0);
    float vig = 1.0 - smoothstep(0.46, 1.05, dot(d, d)) * 0.34;
    col *= vig;

    // Tiny cool-shadow / warm-highlight filmic split balance
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col += mix(vec3(-0.004, 0.002, 0.010), vec3(0.010, 0.004, -0.004), smoothstep(0.22, 0.78, luma)) * 0.55;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <colorspace_fragment>
  }
`;

export function createCinemaBloom(renderer) {
  const gl = renderer.getContext();
  const isWebGL2 = renderer.capabilities.isWebGL2;
  const supportsHalf = isWebGL2 || !!gl.getExtension('OES_texture_half_float');
  const texType = supportsHalf ? T.HalfFloatType : T.UnsignedByteType;
  const rtOpts = (samples = 0) => ({
    type: texType,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
    samples: isWebGL2 ? samples : 0
  });

  const sceneRT = new T.WebGLRenderTarget(1, 1, {
    ...rtOpts(4),
    depthBuffer: true
  });
  const bloomA1 = new T.WebGLRenderTarget(1, 1, rtOpts(0));
  const bloomA2 = new T.WebGLRenderTarget(1, 1, rtOpts(0));
  const bloomB1 = new T.WebGLRenderTarget(1, 1, rtOpts(0));
  const bloomB2 = new T.WebGLRenderTarget(1, 1, rtOpts(0));

  const postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeo = new T.PlaneGeometry(2, 2);

  const brightMat = new T.ShaderMaterial({
    uniforms: {tScene: {value: null}, threshold: {value: 0.76}, knee: {value: 0.36}},
    vertexShader: quadVert, fragmentShader: brightFrag, depthTest: false, depthWrite: false
  });
  const blurMat = new T.ShaderMaterial({
    uniforms: {tInput: {value: null}, texelStep: {value: new T.Vector2()}},
    vertexShader: quadVert, fragmentShader: blurFrag, depthTest: false, depthWrite: false
  });
  const compMat = new T.ShaderMaterial({
    uniforms: {
      tScene: {value: null}, tBloomA: {value: null}, tBloomB: {value: null},
      bloomStrength: {value: 0.58}, exposure: {value: 1.02}
    },
    vertexShader: quadVert, fragmentShader: compositeFrag, depthTest: false, depthWrite: false
  });

  const quad = new T.Mesh(quadGeo, brightMat);
  const postScene = new T.Scene();
  postScene.add(quad);

  let curW = 0, curH = 0;

  function resize(pw, ph) {
    const w = Math.max(2, Math.round(pw)), h = Math.max(2, Math.round(ph));
    if (w === curW && h === curH) return;
    curW = w; curH = h;
    sceneRT.setSize(w, h);
    bloomA1.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
    bloomA2.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
    bloomB1.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2));
    bloomB2.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2));
  }

  function render(scene, camera) {
    const dpr = renderer.getPixelRatio();
    const size = renderer.getSize(new T.Vector2());
    resize(size.x * dpr, size.y * dpr);

    // 1. Render linear HDR scene into multisampled offscreen target (bypass double tone mapping!)
    const prevTM = renderer.toneMapping;
    renderer.toneMapping = T.NoToneMapping;
    renderer.setRenderTarget(sceneRT);
    renderer.clear();
    renderer.render(scene, camera);

    // 2. Extract bright emissives -> half-res bloomA1
    quad.material = brightMat;
    brightMat.uniforms.tScene.value = sceneRT.texture;
    renderer.setRenderTarget(bloomA1);
    renderer.render(postScene, postCam);

    // 3. Separable Gaussian blur pass 1 (half-res tight halo)
    quad.material = blurMat;
    blurMat.uniforms.tInput.value = bloomA1.texture;
    blurMat.uniforms.texelStep.value.set(1.25 / bloomA1.width, 0);
    renderer.setRenderTarget(bloomA2);
    renderer.render(postScene, postCam);

    blurMat.uniforms.tInput.value = bloomA2.texture;
    blurMat.uniforms.texelStep.value.set(0, 1.25 / bloomA1.height);
    renderer.setRenderTarget(bloomA1);
    renderer.render(postScene, postCam);

    // 4. Downsample & wide Gaussian blur pass 2 (quarter-res dreamy cinema glow)
    blurMat.uniforms.tInput.value = bloomA1.texture;
    blurMat.uniforms.texelStep.value.set(1.9 / bloomB1.width, 0);
    renderer.setRenderTarget(bloomB1);
    renderer.render(postScene, postCam);

    blurMat.uniforms.tInput.value = bloomB1.texture;
    blurMat.uniforms.texelStep.value.set(0, 1.9 / bloomB1.height);
    renderer.setRenderTarget(bloomB2);
    renderer.render(postScene, postCam);

    // 5. Final ACES Filmic composite to screen
    quad.material = compMat;
    compMat.uniforms.tScene.value = sceneRT.texture;
    compMat.uniforms.tBloomA.value = bloomA1.texture;
    compMat.uniforms.tBloomB.value = bloomB2.texture;
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
    renderer.toneMapping = prevTM;
  }

  return {render, resize};
}
