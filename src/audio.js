// Soothing Guofeng Pentatonic Ambient Sound Engine ("剑来 · 山水古琴泛音")
// Uses physical-modeled Karplus-Strong plucked guqin/guzheng strings fed into a lush
// 4-second valley convolution reverb + whisper-soft mountain breeze, plus graceful jade/sword SFX.

export function createAudio() {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  let ctx = null, master = null, musicGain = null, sfxGain = null, reverb = null, dryBus = null;
  let muted = false, ducked = false, unlocked = false, currentStage = 0;
  let noteTimer = null, stepTimer = 0, breezeNode = null;

  // Gentle D-major pentatonic guqin/guzheng harmonic registers (Hz) — zero harsh dissonance!
  // Slightly different melodic moods per island, always serene and spacious.
  const scales = [
    [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99], // 0 SCU: Warm D pentatonic
    [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25], // 1 ZJU: Clear C pentatonic
    [293.66, 329.63, 392.00, 440.00, 493.88, 587.33, 659.25, 783.99], // 2 Creator: G pentatonic
    [261.63, 293.66, 349.23, 392.00, 440.00, 523.25, 587.33, 698.46], // 3 Startup: F pentatonic
    [220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33], // 4 Library: Deep A minor pentatonic
    [293.66, 329.63, 369.99, 440.00, 587.33, 659.25, 739.99, 880.00]  // 5 Career: Bright ethereal D
  ];

  // Build a silky stereo valley impulse response for natural acoustic space
  function makeValleyReverb(audioCtx) {
    const dur = 3.8, rate = audioCtx.sampleRate, len = Math.floor(rate * dur);
    const buf = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const decay = Math.pow(1 - i / len, 2.65);
        const white = (Math.random() * 2 - 1) * decay;
        lp = lp * 0.72 + white * 0.28; // warm dark valley reflections
        data[i] = lp * 0.65;
      }
    }
    const conv = audioCtx.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  // Warm plucked silk-string guqin/guzheng voice (natural soft attack, silky exponential decay)
  function pluck(freq, vol = 0.085, duration = 3.4, delay = 0, harmonic = false) {
    if (!ctx || ctx.state !== 'running' || muted) return;
    const now = ctx.currentTime + delay;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(vol, now + 0.018);
    out.gain.exponentialRampToValueAtTime(vol * 0.36, now + 0.45);
    out.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(harmonic ? freq * 3.8 : freq * 4.5, now);
    filt.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.15), now + duration * 0.75);

    // Fundamental + soft 2nd & 3rd overtone give authentic wooden-body silk-string warmth
    const ratios = harmonic ? [[2, 0.7], [3, 0.22]] : [[1, 0.78], [2, 0.24], [3, 0.07]];
    for (const [r, amp] of ratios) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * r, now);
      // Tiny graceful guqin pitch slide on attack
      if (!harmonic && r === 1) {
        osc.frequency.setValueAtTime(freq * 0.992, now);
        osc.frequency.exponentialRampToValueAtTime(freq, now + 0.09);
      }
      g.gain.value = amp;
      osc.connect(g); g.connect(filt);
      osc.start(now); osc.stop(now + duration + 0.06);
      osc.onended = () => { osc.disconnect(); g.disconnect(); };
    }
    filt.connect(out);
    out.connect(dryBus);
    out.connect(reverb);
  }

  // Ultra-subtle breathing mountain breeze (filtered pink noise)
  function startMountainBreeze() {
    if (!ctx || breezeNode) return;
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      data[i] = (b0 + b1 + b2) * 0.14;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = 340; filt.Q.value = 0.9;
    const g = ctx.createGain(); g.gain.value = 0.045;
    src.connect(filt); filt.connect(g); g.connect(musicGain);
    src.start();
    breezeNode = src;
  }

  let motifIdx = 0;
  function scheduleNextPhrase() {
    if (noteTimer) clearTimeout(noteTimer);
    if (!ctx || muted || ducked || document.hidden) {
      noteTimer = setTimeout(scheduleNextPhrase, 2400);
      return;
    }
    const scale = scales[currentStage] || scales[0];
    // Spacious, meditative 2-3 note guqin phrase with generous silence between phrases
    const pattern = [0, 2, 3, 4, 5, 3, 2, 1, 4, 6, 5, 3];
    const base = pattern[motifIdx % pattern.length];
    motifIdx++;
    const f1 = scale[base % scale.length];
    const f2 = scale[(base + 2) % scale.length];
    const bass = scale[0] * 0.5;

    // Gentle low open string every other phrase
    if (motifIdx % 2 === 1) pluck(bass, 0.068, 4.6, 0, false);
    pluck(f1, 0.062, 3.6, 0.15, false);
    if (Math.random() > 0.32) pluck(f2, 0.044, 3.2, 1.15 + Math.random() * 0.45, Math.random() > 0.55);

    noteTimer = setTimeout(scheduleNextPhrase, 3600 + Math.random() * 2400);
  }

  function ensure() {
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0.0001 : 0.85;
      master.connect(ctx.destination);

      musicGain = ctx.createGain();
      musicGain.gain.value = 0.0001;
      musicGain.connect(master);

      dryBus = ctx.createGain();
      dryBus.gain.value = 0.52;
      dryBus.connect(musicGain);

      reverb = makeValleyReverb(ctx);
      const wet = ctx.createGain();
      wet.gain.value = 0.72;
      reverb.connect(wet);
      wet.connect(musicGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.82;
      sfxGain.connect(master);

      startMountainBreeze();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!unlocked && ctx.state === 'running') {
      unlocked = true;
      updateMusicGain();
      scheduleNextPhrase();
    }
    return true;
  }

  function updateMusicGain() {
    if (!ctx || !musicGain) return;
    const now = ctx.currentTime;
    const target = (muted || ducked) ? 0.0001 : 0.78;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setTargetAtTime(target, now, 0.45);
  }

  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        unlocked = true; updateMusicGain();
        if (!noteTimer) scheduleNextPhrase();
      }).catch(() => {});
    } else {
      unlocked = true; updateMusicGain();
      if (!noteTimer) scheduleNextPhrase();
    }
  }

  function setMuted(m) {
    muted = Boolean(m);
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(muted ? 0.0001 : 0.85, now, 0.09);
    }
    updateMusicGain();
    return muted;
  }
  function toggle() { unlock(); return setMuted(!muted); }
  function duck(on) { ducked = Boolean(on); updateMusicGain(); }
  function setStage(idx) {
    currentStage = Math.max(0, Math.min(scales.length - 1, Math.round(idx)));
  }

  function jadeChime(freq, dur = 0.9, vol = 0.08, delay = 0) {
    if (muted || !ensure() || ctx.state !== 'running') return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(sfxGain);
    if (reverb) g.connect(reverb);
    osc.start(now); osc.stop(now + dur + 0.05);
    osc.onended = () => { osc.disconnect(); g.disconnect(); };
  }

  function softWind(dur, vol = 0.07, freq = 640, delay = 0) {
    if (muted || !ensure() || ctx.state !== 'running') return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin(Math.PI * (i / len));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = freq; filt.Q.value = 1.4;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(filt); filt.connect(g); g.connect(sfxGain);
    src.start(ctx.currentTime + delay);
  }

  function hover() { jadeChime(1174.66, 0.22, 0.022); }

  function step(dt, walking) {
    if (!walking || muted || !ctx || ctx.state !== 'running') { stepTimer = 0; return; }
    stepTimer += dt;
    if (stepTimer >= 0.44) {
      stepTimer = 0;
      softWind(0.05, 0.032, 340 + Math.random() * 100);
    }
  }

  function outfit() {
    jadeChime(587.33, 0.5, 0.06, 0);
    jadeChime(880.00, 0.7, 0.055, 0.07);
    jadeChime(1174.66, 0.9, 0.045, 0.14);
  }

  function flightStart() {
    // Crisp Jianlai flying-sword unsheathing ring ("剑鸣") + sweeping mountain wind
    jadeChime(880.0, 1.35, 0.09, 0);
    jadeChime(1318.5, 1.15, 0.06, 0.04);
    jadeChime(1760.0, 0.95, 0.04, 0.09);
    softWind(1.1, 0.09, 780, 0.05);
  }

  function flightLand() {
    jadeChime(440.0, 0.85, 0.075, 0);
    jadeChime(587.33, 0.95, 0.055, 0.08);
    softWind(0.35, 0.05, 380, 0.02);
  }

  function interact(id) {
    if (!ensure()) return;
    if (id === 'wheel' || id === 'jianlai' || id === 'daodejing') {
      // Resonant deep bronze bell + guqin harmonic
      jadeChime(293.66, 2.2, 0.11, 0);
      jadeChime(587.33, 1.8, 0.065, 0.05);
      jadeChime(880.00, 1.4, 0.04, 0.12);
    } else if (id === 'slate') {
      softWind(0.05, 0.12, 1600);
      jadeChime(740, 0.25, 0.07, 0.02);
    } else if (id === 'cinema_startup' || id === 'screening' || id === 'promptbox') {
      [440, 587.33, 659.25, 880].forEach((f, i) => jadeChime(f, 0.9, 0.055, i * 0.055));
    } else {
      const s = scales[currentStage] || scales[0];
      jadeChime(s[3], 0.65, 0.065, 0);
      jadeChime(s[5], 0.95, 0.055, 0.08);
    }
  }

  return {
    unlock, toggle, setMuted, duck, setStage,
    hover, step, outfit, flightStart, flightLand, interact,
    get muted() { return muted; }
  };
}
