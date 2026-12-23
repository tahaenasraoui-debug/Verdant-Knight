/**
 * Procedural Web Audio engine for The Verdant Knight: Songs of Aethelgard.
 * Provides retro chiptune SFX, Shire/Hollow Knight inspired ambient music loops
 * (sanctuary, focus rain/owl, delve, battle + Phase 2 intensification), and
 * soft campfire/rain noise beds without external audio files.
 */

const SCENE_TRACKS = {
  title: {
    tempoMs: 420,
    wave: 'triangle',
    bassWave: 'sine',
    vol: 0.045,
    melody: [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 329.63, 293.66],
    bass: [146.83, 146.83, 110.0, 110.0, 123.47, 123.47, 110.0, 146.83],
  },
  sanctuary: {
    tempoMs: 460,
    wave: 'triangle',
    bassWave: 'sine',
    vol: 0.04,
    // Gentle Shire Dorian folk arpeggio
    melody: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63],
    bass: [146.83, 146.83, 196.0, 196.0, 130.81, 130.81, 146.83, 110.0],
  },
  focus: {
    tempoMs: 720,
    wave: 'sine',
    bassWave: 'sine',
    vol: 0.032,
    // Quiet concentration chords + wide rest gaps
    melody: [261.63, 0, 392.0, 0, 329.63, 0, 440.0, 0],
    bass: [130.81, 0, 130.81, 0, 146.83, 0, 110.0, 0],
  },
  delve: {
    tempoMs: 360,
    wave: 'triangle',
    bassWave: 'triangle',
    vol: 0.042,
    // Brooding Hollow-inspired minor pulse
    melody: [246.94, 293.66, 369.99, 493.88, 369.99, 329.63, 293.66, 220.0],
    bass: [123.47, 123.47, 98.0, 98.0, 110.0, 110.0, 92.5, 98.0],
  },
  battle: {
    tempoMs: 220,
    wave: 'square',
    bassWave: 'sawtooth',
    vol: 0.036,
    melody: [293.66, 349.23, 440.0, 349.23, 523.25, 440.0, 392.0, 329.63],
    bass: [146.83, 146.83, 116.54, 116.54, 130.81, 130.81, 110.0, 123.47],
  },
};

export function createAudioEngine() {
  let ctx = null;
  let noiseBuffer = null;
  let ambienceNode = null;
  let ambienceFilter = null;
  let ambienceGain = null;

  const state = {
    scene: 'sanctuary',
    phase2: false,
    muted: false,
    music: true,
    sfx: true,
    ambience: true,
  };

  let stepIdx = 0;
  let musicTimer = null;

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) ctx = new Ctor();
      } catch (err) {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function ensureNoiseBuffer(a) {
    if (noiseBuffer) return noiseBuffer;
    const len = Math.floor(a.sampleRate * 2);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const ch = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      ch[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
    }
    noiseBuffer = buf;
    return buf;
  }

  function tone(freq = 440, dur = 0.08, type = 'square', vol = 0.08, when = 0, ignoreSfxPref = false) {
    if (state.muted || (!ignoreSfxPref && !state.sfx) || freq <= 0) return;
    const a = ensureContext();
    if (!a) return;
    try {
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = type;
      o.frequency.value = freq;
      const t0 = a.currentTime + when;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      o.connect(g);
      g.connect(a.destination);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
      o.start(t0);
      o.stop(t0 + dur + 0.03);
    } catch (err) {}
  }

  function stopAmbience() {
    try {
      if (ambienceNode) {
        ambienceNode.stop();
        ambienceNode.disconnect();
      }
      if (ambienceFilter) ambienceFilter.disconnect();
      if (ambienceGain) ambienceGain.disconnect();
    } catch (err) {}
    ambienceNode = null;
    ambienceFilter = null;
    ambienceGain = null;
  }

  function syncAmbience() {
    if (state.muted || !state.ambience || (typeof document !== 'undefined' && document.hidden)) {
      stopAmbience();
      return;
    }
    const a = ensureContext();
    if (!a) return;
    const isFocus = state.scene === 'focus';
    const isDark = state.scene === 'delve' || state.scene === 'battle';
    const targetFreq = isFocus ? 1050 : isDark ? 360 : 520;
    const targetGain = isFocus ? 0.055 : isDark ? 0.018 : 0.028;

    if (!ambienceNode) {
      try {
        const src = a.createBufferSource();
        src.buffer = ensureNoiseBuffer(a);
        src.loop = true;
        const filt = a.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.value = targetFreq;
        const gain = a.createGain();
        gain.gain.value = targetGain;
        src.connect(filt);
        filt.connect(gain);
        gain.connect(a.destination);
        src.start();
        ambienceNode = src;
        ambienceFilter = filt;
        ambienceGain = gain;
      } catch (err) {
        stopAmbience();
      }
    } else if (ambienceFilter && ambienceGain) {
      ambienceFilter.frequency.setTargetAtTime(targetFreq, a.currentTime, 0.25);
      ambienceGain.gain.setTargetAtTime(targetGain, a.currentTime, 0.25);
    }
  }

  function playMusicStep() {
    if (state.muted || !state.music || (typeof document !== 'undefined' && document.hidden)) return;
    const a = ensureContext();
    if (!a || a.state !== 'running') return;

    const track = SCENE_TRACKS[state.scene] || SCENE_TRACKS.sanctuary;
    const i = stepIdx % track.melody.length;
    stepIdx += 1;

    const pitchShift = state.scene === 'battle' && state.phase2 ? 1.122 : 1;
    const mel = track.melody[i];
    const bas = track.bass[i];
    const dur = (track.tempoMs / 1000) * 0.78;
    if (mel > 0) tone(mel * pitchShift, dur, track.wave, track.vol, 0, true);
    if (bas > 0) tone(bas * pitchShift, dur * 1.1, track.bassWave, track.vol * 0.7, 0, true);

    // Subtle owl call every 16 beats during Focus Grove rain ambience
    if (state.scene === 'focus' && stepIdx % 16 === 0) {
      tone(660, 0.14, 'sine', 0.025, 0.15, true);
      tone(587.33, 0.26, 'sine', 0.022, 0.34, true);
    }
  }

  function restartLoop() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    syncAmbience();
    if (state.muted || !state.music || typeof window === 'undefined') return;
    const track = SCENE_TRACKS[state.scene] || SCENE_TRACKS.sanctuary;
    const ms = state.scene === 'battle' && state.phase2 ? Math.round(track.tempoMs * 0.8) : track.tempoMs;
    musicTimer = setInterval(playMusicStep, ms);
  }

  function setScene(nextScene) {
    const clean = Object.hasOwn(SCENE_TRACKS, nextScene) ? nextScene : 'sanctuary';
    if (state.scene === clean) return;
    state.scene = clean;
    if (clean !== 'battle') state.phase2 = false;
    stepIdx = 0;
    restartLoop();
  }

  function setPhase2(active) {
    const next = Boolean(active);
    if (state.phase2 === next) return;
    state.phase2 = next;
    restartLoop();
  }

  function setPrefs(prefs = {}) {
    if (typeof prefs.muted === 'boolean') state.muted = prefs.muted;
    if (typeof prefs.music === 'boolean') state.music = prefs.music;
    if (typeof prefs.sfx === 'boolean') state.sfx = prefs.sfx;
    if (typeof prefs.ambience === 'boolean') state.ambience = prefs.ambience;
    restartLoop();
  }

  function unlock() {
    ensureContext();
    restartLoop();
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    stopAmbience();
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopMusic();
      else restartLoop();
    });
  }

  const sfx = {
    click: () => tone(540, 0.05, 'square', 0.06),
    slash: () => {
      tone(320, 0.06, 'sawtooth', 0.08);
      tone(180, 0.08, 'square', 0.07, 0.05);
    },
    shield: () => tone(240, 0.1, 'triangle', 0.1),
    hurt: () => tone(140, 0.11, 'sawtooth', 0.09),
    heal: () => {
      tone(523, 0.08, 'triangle', 0.09);
      tone(659, 0.1, 'triangle', 0.09, 0.07);
    },
    soul: () => {
      tone(659, 0.09, 'sine', 0.085);
      tone(880, 0.12, 'triangle', 0.085, 0.06);
    },
    brew: () => {
      [440, 587, 740].forEach((f, i) => tone(f, 0.09, 'triangle', 0.09, i * 0.07));
    },
    find: () => {
      tone(523, 0.07, 'square', 0.08);
      tone(659, 0.07, 'square', 0.08, 0.07);
      tone(784, 0.1, 'square', 0.08, 0.14);
    },
    rare: () => {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.1, 'square', 0.08, i * 0.07));
    },
    level: () => {
      [440, 554, 659, 880].forEach((f, i) => tone(f, 0.12, 'square', 0.09, i * 0.08));
    },
    phase2: () => {
      [196, 233, 293, 392].forEach((f, i) => tone(f, 0.13, 'sawtooth', 0.09, i * 0.06));
    },
    win: () => {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.13, 'triangle', 0.1, i * 0.07));
    },
  };

  return {
    sfx,
    setScene,
    setPhase2,
    setPrefs,
    unlock,
    stopMusic,
    getState: () => ({ ...state }),
  };
}
