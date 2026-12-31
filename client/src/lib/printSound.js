// Synthesised printer sound (Web Audio, no files). Starts only after a tap, so browsers allow it.
let ctx;
const mk = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch { return null; } };
const noiseBuf = (c) => { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };

export function playPrint() {
  const c = mk(); if (!c) return () => {};
  const t0 = c.currentTime + 0.02, out = c.createGain(); out.gain.value = 0.9; out.connect(c.destination);
  const nodes = [];
  const tone = (f, at, dur, vol = .08, type = 'sine') => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + dur); o.connect(g).connect(out); o.start(t0 + at); o.stop(t0 + at + dur + .05); nodes.push(o); };
  const noise = (at, dur, f0, f1, vol, q = 1.2) => { const s = c.createBufferSource(); s.buffer = noiseBuf(c); const bp = c.createBiquadFilter(), g = c.createGain(); bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f0, t0 + at); bp.frequency.linearRampToValueAtTime(f1, t0 + at + dur); g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + Math.min(.05, dur / 3)); g.gain.setValueAtTime(vol, t0 + at + dur - .06); g.gain.linearRampToValueAtTime(0, t0 + at + dur); s.connect(bp).connect(g).connect(out); s.start(t0 + at, Math.random()); s.stop(t0 + at + dur + .05); nodes.push(s); };
  const motor = (at, dur) => {
    const o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(48, t0 + at); o.frequency.linearRampToValueAtTime(96, t0 + at + .5); lp.type = 'lowpass'; lp.frequency.value = 340;
    lfo.frequency.value = 22; lg.gain.value = 5; lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(.075, t0 + at + .3); g.gain.setValueAtTime(.075, t0 + at + dur - .3); g.gain.linearRampToValueAtTime(0, t0 + at + dur);
    o.connect(lp).connect(g).connect(out); o.start(t0 + at); lfo.start(t0 + at); o.stop(t0 + at + dur + .05); lfo.stop(t0 + at + dur + .05); nodes.push(o, lfo);
    noise(at, dur, 900, 700, .028, .7);            // roller hiss
  };
  // power on: two short beeps + relay click
  tone(880, 0, .12, .06); tone(1320, .14, .16, .06); noise(.02, .05, 2400, 1800, .05, 3);
  // page 1 (1.3s - 3.9s) and page 2 (3.9s - 6.5s): motor + carriage sweeps + line-feed clunks
  [[1.3, 2.5], [3.9, 2.5]].forEach(([s, d]) => {
    motor(s, d);
    for (let k = 0; k < Math.floor(d / .36); k++) { const at = s + .1 + k * .36; noise(at, .24, k % 2 ? 3400 : 1600, k % 2 ? 1600 : 3400, .05, 2.2); noise(at + .26, .03, 1200, 900, .06, 1.5); }
    tone(190, s + d - .08, .08, .05, 'triangle');   // paper settles
  });
  // finished: soft chime
  tone(1046, 6.5, .5, .07); tone(1568, 6.62, .7, .05);
  return () => { try { nodes.forEach((n) => n.stop()); out.disconnect(); } catch {} };
}
