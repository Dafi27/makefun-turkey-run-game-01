// Synthesised sound effects with WebAudio: no audio files, nothing fetched.
// Every effect is a tiny oscillator/noise recipe, built fresh on each call.

let audioContext = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureAudio() {
  if (muted) return null;
  try {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') void audioContext.resume();
    return audioContext;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, vol, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

function noiseBurst(dur, vol, lowpass) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

export function playJumpSound() {
  tone(280, 0.16, 'square', 0.12, 620);
}

export function playCornSound() {
  tone(880, 0.09, 'sine', 0.16);
  setTimeout(() => tone(1320, 0.12, 'sine', 0.14), 60);
}

export function playHideSound() {
  tone(520, 0.12, 'triangle', 0.12, 260);
}

export function playHitSound() {
  noiseBurst(0.22, 0.3, 900);
  tone(140, 0.25, 'sawtooth', 0.18, 60);
}

export function playGobbleSound() {
  // A turkey's gobble: three fast warbling blips.
  for (let i = 0; i < 3; i++) {
    setTimeout(() => tone(320 + i * 40, 0.09, 'sawtooth', 0.14, 180), i * 95);
  }
}

export function playCaughtSound() {
  tone(392, 0.22, 'sawtooth', 0.16);
  setTimeout(() => tone(311, 0.22, 'sawtooth', 0.16), 200);
  setTimeout(() => tone(233, 0.5, 'sawtooth', 0.18), 400);
}

export function playEscapeSound() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => setTimeout(() => tone(n, 0.28, 'triangle', 0.16), i * 130));
}

export function playClickSound() {
  tone(660, 0.06, 'sine', 0.1);
}
