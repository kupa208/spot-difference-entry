// Tiny WebAudio chimes, synthesized on the spot. No samples, no network.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', gain = 0.08) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function unlockAudio() { ensureContext(); }
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

// A bright two-note lantern chime that climbs with the combo.
export function playFind(combo = 1) {
  const lift = Math.min(combo - 1, 6) * 40;
  tone(880 + lift, 0, 0.22, 'sine', 0.09);
  tone(1318 + lift, 0.07, 0.3, 'sine', 0.07);
  tone(1760 + lift, 0.14, 0.24, 'triangle', 0.035);
}

export function playMiss() {
  tone(196, 0, 0.18, 'triangle', 0.07);
  tone(147, 0.05, 0.22, 'triangle', 0.06);
}

export function playHint() {
  tone(659, 0, 0.2, 'sine', 0.06);
  tone(988, 0.09, 0.28, 'sine', 0.055);
}

export function playClick() { tone(587, 0, 0.09, 'triangle', 0.045); }

export function playFanfare() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.42, 'triangle', 0.075));
  tone(1568, 0.55, 0.6, 'sine', 0.06);
}

export function playTick() { tone(1175, 0, 0.06, 'square', 0.018); }
