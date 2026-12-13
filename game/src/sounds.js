// Synthesized WebAudio: water, splashes, the bite bell and the catch jingle.
// No audio files; everything is oscillators and filtered noise.
let ctx = null, master = null;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startWater();
  } catch { ctx = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, filterFreq, vol = 0.2, delay = 0, type = 'lowpass') {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
function startWater() {
  // Gentle looping lap of water: slow-filtered noise, very quiet.
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 0.14; lg.gain.value = 0.025;
  lfo.connect(lg); lg.connect(g.gain);
  src.connect(f); f.connect(g); g.connect(master); src.start(); lfo.start();
}
export const sfx = {
  cast()   { noise(0.35, 1600, 0.12, 0, 'bandpass'); },
  splash() { noise(0.4, 900, 0.28); tone(320, 0.18, 'sine', 0.08, 140); },
  nibble() { tone(880, 0.07, 'sine', 0.06); },
  bite()   { tone(1318, 0.16, 'triangle', 0.22); tone(1760, 0.22, 'triangle', 0.2, null, 0.09); },
  hook()   { noise(0.2, 1200, 0.25); tone(520, 0.14, 'triangle', 0.16, 780); },
  reel()   { tone(1900 + Math.random() * 500, 0.03, 'square', 0.015); },
  snap()   { noise(0.15, 3000, 0.3, 0, 'highpass'); tone(220, 0.3, 'sawtooth', 0.1, 90); },
  escape() { noise(0.5, 700, 0.2); tone(400, 0.4, 'sine', 0.1, 160); },
  catchJingle(rare) {
    const notes = rare ? [659, 784, 988, 1319, 1568] : [659, 784, 988, 1319];
    notes.forEach((n, i) => tone(n, 0.32, 'triangle', 0.18, null, i * 0.1));
    noise(0.5, 600, 0.18);
  },
  coin()   { tone(1568, 0.1, 'square', 0.07); tone(2093, 0.22, 'square', 0.07, null, 0.07); },
  buy()    { tone(784, 0.12, 'triangle', 0.16); tone(1047, 0.2, 'triangle', 0.16, null, 0.09); },
  denied() { tone(196, 0.2, 'square', 0.08); },
  dayEnd() { [523, 659, 784, 1047].forEach((n, i) => tone(n, 0.5, 'triangle', 0.15, null, i * 0.16)); },
};
export function setMuted(m) { if (master) master.gain.value = m ? 0 : 0.5; }
