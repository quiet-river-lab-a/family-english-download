// הצלילים של המוקד: טלפון, אופנוע, פעמון וערב בעיר, ומשמיע ההקלטות של המתקשרים. הצלילים מחושבים בזמן אמת
'use strict';
const Snd = (() => {
  let ac, out, on = true, cur = null; const buf = {}, now = () => ac.currentTime;
  function noise(d, f, v, t = 0, q = 1, type = 'bandpass') { const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = v; s.connect(l); l.connect(g); g.connect(out); s.start(now() + t); }
  function tone(f, d, v, t = 0, type = 'sine', to = 0) { const o = ac.createOscillator(), g = ac.createGain(), a = now() + t; o.type = type; o.frequency.value = f; if (to) o.frequency.linearRampToValueAtTime(to, a + d); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .008); g.gain.exponentialRampToValueAtTime(.0004, a + d); o.connect(g); g.connect(out); o.start(a); o.stop(a + d + .05); }
  const bell = (f, t = 0, v = .1) => { tone(f, 1.4, v, t); tone(f * 2.01, .8, v * .4, t); };
  const siren = (a, b) => { for (let i = 0; i < 3; i++) { tone(a, .26, .05, i * .5, 'triangle'); tone(b, .26, .05, i * .5 + .25, 'triangle'); } };
  const fx = {
    tap: () => noise(.05, 1500, .14), ring: () => { for (const t of [0, .42]) for (let i = 0; i < 6; i++) { tone(i % 2 ? 1180 : 940, .07, .05, t + i * .05); } }, pick: () => { noise(.05, 900, .3); tone(420, .06, .05, .03, 'triangle'); }, hang: () => { noise(.06, 500, .3); noise(.05, 300, .3, .1); },
    fire: () => siren(520, 700), amb: () => siren(640, 860), boat: () => { tone(160, .7, .1, 0, 'sawtooth'); tone(160, .7, .1, .85, 'sawtooth'); }, fix: () => { tone(330, .14, .07, 0, 'square'); tone(330, .2, .07, .2, 'square'); }, vet: () => { tone(494, .14, .06, 0, 'square'); tone(494, .2, .06, .2, 'square'); }, bike: () => { bell(1760, 0, .07); bell(1760, .16, .07); },
    good: () => { bell(659, 0, .07); bell(988, .1, .07); }, bad: () => { tone(196, .3, .12, 0, 'triangle'); tone(147, .45, .12, .16, 'triangle'); }, light: () => { bell(1319, 0, .05); bell(1760, .07, .04); }, evening: () => [784, 659, 523].forEach((f, i) => bell(f, i * .3, .06)), party: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => bell(f, i * .2, .08)), clock: () => { for (let i = 0; i < 7; i++) bell(294, i * .9, .13); }
  };
  function start() { if (ac) { ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.connect(ac.destination); }
  // ההקלטות ארוזות יחד. bytes: ההקלטה עצמה מתוך הקובץ המאוחד, לפי voices.js
  const pack = {}, bytes = async v => { const [n, at, len] = MokedVoices[v] || (() => { throw new Error('אין הקלטה ' + v); })(); pack[n] ||= fetch(`voice/${n}.ogg`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error('הקלטה לא נטענה ' + n))).catch(e => { delete pack[n]; throw e; }); return (await pack[n]).slice(at, at + len); };
  const get = v => buf[v] ||= bytes(v).then(b => new Promise((y, n) => ac.decodeAudioData(b, y, n))).catch(e => { delete buf[v]; throw e; });
  function stop() { const c = cur; cur = null; if (!c) return; c.src?.pause?.(); try { c.src?.stop?.(); } catch { } clearTimeout(c.t); c.end(false); }
  // משמיע חלקים אחד אחרי השני. לאט: נגן רגיל, כי הוא שומר על גובה הקול. מחזיר true אם נגמר ולא הופסק
  async function say(vs, slow) {
    stop(); if (!ac || !on) return false; let done; const c = cur = { end: v => done(v) }, wait = new Promise(y => { done = y; }); (async () => {
      for (const [i, v] of vs.entries()) {
        if (slow) { const u = URL.createObjectURL(new Blob([await bytes(v)], { type: 'audio/ogg' })), a = c.src = new Audio(u); if (cur !== c) return; a.playbackRate = .78; a.preservesPitch = true; await new Promise((y, n) => { a.onended = y; a.onerror = () => n(new Error('אין הקלטה ' + v)); a.play().catch(n); }); URL.revokeObjectURL(u); }
        else { const b = await get(v); if (cur !== c) return; const s = c.src = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); await new Promise(y => { s.onended = y; s.start(); }); } if (cur !== c) return; if (i < vs.length - 1) await new Promise(y => { c.t = setTimeout(y, 260); }); if (cur !== c) return;
      } cur = null; done(true);
    })().catch(e => { console.error(e); if (cur === c) cur = null; done(false); }); return wait;
  }
  return { start, say, stop, load: vs => ac && vs.forEach(v => get(v).catch(() => 0)), get talking() { return !!cur; }, fx: new Proxy(fx, { get: (o, k) => () => { if (ac && on) o[k]?.(); } }), set on(v) { on = !!v; if (out) out.gain.value = on ? 1 : 0; if (!on) stop(); }, hush: v => ac && (v ? ac.suspend() : ac.resume()) };
})();
