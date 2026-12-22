/* Small synthesised sounds. No audio files. Silent until the visitor has clicked something,
   and off completely when they mute it. */
let ctx = null, muted = false, noiseBuf = null;
const live = () => {
  if (muted || typeof window === 'undefined') return null;
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { return null; }
  return ctx;
};
export const setMuted = (on) => { muted = on; };
export const isMuted = () => muted;
/* tone: from Hz slides to Hz over `time` seconds. */
export function tone({ from = 220, to = from, time = 0.15, gain = 0.2, type = 'sine', delay = 0 } = {}) {
  const c = live(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + time);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + time + 0.02);
}
/* noise: filtered hiss. pass: lowpass | bandpass | highpass. */
export function noise({ time = 0.2, gain = 0.2, pass = 'lowpass', from = 900, to = from, q = 0.8, delay = 0, attack = 0.002 } = {}) {
  const c = live(); if (!c) return;
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + delay;
  s.buffer = noiseBuf; s.loop = true; f.type = pass; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + time);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + time + 0.02);
}
export const click = () => noise({ time: 0.03, gain: 0.08, pass: 'highpass', from: 2400 });
export const thud = (p = 1) => { tone({ from: 130, to: 46, time: 0.17, gain: 0.5 * p }); noise({ time: 0.09, gain: 0.3 * p, from: 1500, to: 300 }); };
