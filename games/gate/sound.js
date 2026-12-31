// צלילי השער: חותמת, נייר, פעמון, מטבע ורוח ים. הכול מחושב בזמן אמת
'use strict';
const Snd = (() => {
  let ac, out, on = true; const now = () => ac.currentTime;
  function noise(d, f, v, t = 0, q = 1, type = 'bandpass') { const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = v; s.connect(l); l.connect(g); g.connect(out); s.start(now() + t); }
  function tone(f, d, v, t = 0, type = 'sine') { const o = ac.createOscillator(), g = ac.createGain(), a = now() + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .008); g.gain.exponentialRampToValueAtTime(.0004, a + d); o.connect(g); g.connect(out); o.start(a); o.stop(a + d + .05); }
  const bell = (f, t = 0, v = .1) => { tone(f, 1.8, v, t); tone(f * 2.01, 1, v * .4, t); tone(f * 2.98, .5, v * .2, t); };
  const fx = {
    paper: () => { noise(.18, 3200, .16); noise(.12, 1900, .1, .08); }, stamp: () => { noise(.12, 160, .9, 0, .7, 'lowpass'); tone(82, .2, .32, 0, 'triangle'); noise(.05, 1800, .2, .01); }, tap: () => noise(.05, 1500, .14),
    good: () => { bell(659, 0, .07); bell(988, .1, .07); }, bad: () => { tone(196, .3, .12, 0, 'triangle'); tone(147, .45, .12, .16, 'triangle'); }, lamp: () => { bell(1319, 0, .05); bell(1760, .07, .04); }, step: () => { for (let i = 0; i < 4; i++) noise(.06, 380, .09, i * .26); },
    morning: () => [523, 659, 784].forEach((f, i) => bell(f, i * .22, .07)), evening: () => [784, 659, 523].forEach((f, i) => bell(f, i * .3, .06)), clock: () => { for (let i = 0; i < 8; i++) { bell(294, i * 1.15, .16); tone(147, 2.4, .1, i * 1.15); } }, tick: () => noise(.03, 3800, .16)
  };
  function start() { if (ac) { ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = on ? 1 : 0; out.connect(ac.destination); sea(); }
  function sea() { const n = ac.sampleRate * 6, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) x[i] = y = y * .985 + (Math.random() * 2 - 1) * .015; for (let i = 0; i < 4000; i++) { const k = i / 4000; x[i] = x[i] * k + x[n - 4000 + i] * (1 - k); } const s = ac.createBufferSource(), g = ac.createGain(), l = ac.createOscillator(), m = ac.createGain(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / ac.sampleRate; g.gain.value = .22; l.frequency.value = .12; m.gain.value = .12; l.connect(m); m.connect(g.gain); s.connect(g); g.connect(out); s.start(); l.start(); }
  return { start, fx: new Proxy(fx, { get: (o, k) => () => { if (ac && on) o[k](); } }), set on(v) { on = !!v; if (out) out.gain.value = on ? 1 : 0; }, hush: v => ac && (v ? ac.suspend() : ac.resume()) };
})();
