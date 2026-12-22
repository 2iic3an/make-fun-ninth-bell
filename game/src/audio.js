// THE NINTH BELL — fully synthesized WebAudio bank. No audio files:
// rain on the window, a ticking clock, paper, brass, book-thuds, the
// harbour bell and the vault wheel are all built from oscillators and
// filtered noise at run time.

let ctx = null;
let master = null;
let muted = false;
let rainGain = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.85;
  master.connect(ctx.destination);
  startRain();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.85;
  return muted;
}

export function isMuted() {
  return muted;
}

function noiseBuffer(seconds) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28; // brown-ish, soft
    data[i] = last * 2.4;
  }
  return buf;
}

function startRain() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(3);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.052; // present but never louder than the clock
  src.connect(filter).connect(rainGain).connect(master);
  src.start();
  // slow swell so the storm breathes
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(rainGain.gain);
  lfo.start();
}

function tone(freq, dur, { type = 'sine', gain = 0.18, at = 0, slide = 0, attack = 0.008 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.15, at = 0, freq = 1200, q = 0.8, type = 'bandpass' } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(Math.max(0.1, dur));
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

export const sfx = {
  hover() { tone(1400, 0.03, { type: 'sine', gain: 0.015 }); },
  click() { noise(0.05, { gain: 0.08, freq: 2400 }); tone(620, 0.05, { type: 'triangle', gain: 0.05 }); },
  paper() { noise(0.28, { gain: 0.1, freq: 3200, q: 0.5 }); noise(0.2, { gain: 0.06, freq: 1900, at: 0.09 }); },
  keypad() { tone(880, 0.09, { type: 'square', gain: 0.035 }); },
  keypadBad() { tone(196, 0.22, { type: 'square', gain: 0.05 }); tone(185, 0.26, { type: 'square', gain: 0.05, at: 0.12 }); },
  drawer() { noise(0.55, { gain: 0.14, freq: 420, q: 1.4 }); tone(98, 0.5, { type: 'triangle', gain: 0.06, slide: -30 }); },
  book() { noise(0.14, { gain: 0.16, freq: 300, q: 1.1 }); tone(140, 0.16, { type: 'sine', gain: 0.1, slide: -50 }); },
  bookWrong() { noise(0.3, { gain: 0.12, freq: 500 }); tone(233, 0.3, { type: 'triangle', gain: 0.06, slide: -70 }); },
  compartment() {
    noise(0.7, { gain: 0.13, freq: 360, q: 1.2 });
    tone(523, 0.5, { gain: 0.07, at: 0.35 });
    tone(784, 0.7, { gain: 0.07, at: 0.5 });
  },
  pickup() { tone(659, 0.14, { type: 'triangle', gain: 0.09 }); tone(988, 0.22, { type: 'triangle', gain: 0.09, at: 0.09 }); },
  keyJingle() {
    for (let i = 0; i < 5; i++) tone(2600 + Math.random() * 1400, 0.09, { gain: 0.035, at: i * 0.055 });
  },
  unlock() { noise(0.08, { gain: 0.12, freq: 3000 }); tone(392, 0.18, { type: 'triangle', gain: 0.09, at: 0.07 }); tone(587, 0.3, { type: 'triangle', gain: 0.09, at: 0.16 }); },
  locked() { noise(0.09, { gain: 0.14, freq: 900 }); noise(0.09, { gain: 0.11, freq: 700, at: 0.13 }); },
  oil() { noise(0.8, { gain: 0.07, freq: 800, q: 2.2 }); tone(300, 0.7, { type: 'sine', gain: 0.03, slide: 160 }); },
  ratchet() {
    for (let i = 0; i < 9; i++) noise(0.04, { gain: 0.1, freq: 2600, at: i * 0.11 });
    tone(196, 1.0, { type: 'triangle', gain: 0.04, slide: 60 });
  },
  tick(high) { noise(0.035, { gain: 0.05, freq: high ? 3400 : 2600 }); },
  bell(times = 1) {
    for (let i = 0; i < times; i++) {
      const at = i * 0.95;
      // harbour bell: inharmonic partials, long decay
      tone(392, 2.6, { gain: 0.16, at });
      tone(587, 2.0, { gain: 0.07, at });
      tone(784, 1.5, { gain: 0.05, at });
      tone(1108, 0.9, { gain: 0.025, at });
      noise(0.06, { gain: 0.05, freq: 4200, at });
    }
  },
  dial() { noise(0.05, { gain: 0.12, freq: 2100 }); tone(740, 0.06, { type: 'triangle', gain: 0.05 }); },
  wheelCreak() {
    tone(82, 1.1, { type: 'sawtooth', gain: 0.035, slide: 38 });
    noise(1.0, { gain: 0.05, freq: 620, q: 3 });
  },
  wheelScreech() {
    tone(1240, 0.7, { type: 'sawtooth', gain: 0.028, slide: -520 });
    noise(0.6, { gain: 0.06, freq: 3800, q: 4 });
  },
  clunk() { tone(74, 0.4, { type: 'sine', gain: 0.22, slide: -24 }); noise(0.16, { gain: 0.16, freq: 260 }); },
  vaultOpen() {
    sfx.clunk();
    noise(2.2, { gain: 0.12, freq: 240, q: 1.1, at: 0.15 });
    tone(65, 2.2, { type: 'sine', gain: 0.14, at: 0.15, slide: 22 });
    tone(523, 1.4, { gain: 0.07, at: 1.1 });
    tone(659, 1.4, { gain: 0.07, at: 1.35 });
    tone(784, 2.0, { gain: 0.08, at: 1.6 });
    tone(1046, 2.4, { gain: 0.06, at: 1.9 });
  },
  thunder() {
    noise(2.4, { gain: 0.13, freq: 130, q: 0.7, type: 'lowpass' });
    tone(48, 2.0, { type: 'sine', gain: 0.1, slide: -14 });
  },
};
