'use strict';
// חיזוק וחידוד של הקול בזמן ההשמעה. קובצי הקול עצמם לא משתנים.
// הסדר: ניקוי רעם נמוך, הדגשה עדינה של העיצורים, צמצום הפער בין חלש לחזק, עוצמה אחידה לכל הקטעים, ובלימה לפני עיוות
const Voice = (() => {
  const LOUD = -13, PEAK = 10 ** (-1.5 / 20), db = x => 10 * Math.log10(x + 1e-12);
  function filter(x, [b0, b1, b2, a0, a1, a2]) {
    const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
    return y;
  }
  const at = (rate, f, q) => { const w = 2 * Math.PI * f / rate; return [Math.cos(w), Math.sin(w) / (2 * q)]; };
  const high = (rate, f, q) => { const [c, l] = at(rate, f, q); return [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + l, -2 * c, 1 - l]; };
  const bell = (rate, f, q, g) => { const [c, l] = at(rate, f, q), A = 10 ** (g / 40); return [1 + l * A, -2 * c, 1 - l * A, 1 + l / A, -2 * c, 1 - l / A]; };
  const shelf = (rate, f, q, g) => {
    const [c, l] = at(rate, f, q), A = 10 ** (g / 40), s = 2 * Math.sqrt(A) * l;
    return [A * (A + 1 + (A - 1) * c + s), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - s), A + 1 - (A - 1) * c + s, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - s];
  };
  // העוצמה שהאוזן שומעת, לפי תקן השידור: שקט בין מילים לא נספר
  function loudness(x, rate) {
    const k = filter(filter(x, shelf(rate, 1682, .7072, 4)), high(rate, 38.1, .5)), n = Math.round(rate * .4), hop = Math.round(rate * .1), P = [];
    for (let i = hop - n; i < k.length; i += hop) { let s = 0; for (let j = Math.max(0, i), e = Math.min(k.length, i + n); j < e; j++) s += k[j] * k[j]; P.push(s / n); }
    const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1), a = P.filter(p => db(p) - .691 > -70), m = mean(a) / 10;
    return db(mean(a.filter(p => p > m))) - .691;
  }
  function squeeze(x, rate) { // מה שחזק מהממוצע יורד, וכך העיצורים השקטים עולים יחסית לתנועות
    const up = Math.exp(-1 / (rate * .004)), down = Math.exp(-1 / (rate * .07)), from = loudness(x, rate) - 8, y = new Float32Array(x.length); let e = 0;
    for (let i = 0; i < x.length; i++) { const p = x[i] * x[i], c = p > e ? up : down; e = c * e + (1 - c) * p; const over = db(e) - from; y[i] = over > 0 ? x[i] * 10 ** (-over * .5 / 20) : x[i]; }
    return y;
  }
  function limit(x, rate, gain) { // רואה את השיא מראש ומנמיך לקראתו בהדרגה, בלי לחתוך את הגל
    const n = x.length, w = Math.round(rate * .004), back = 1 - Math.exp(-1 / (rate * .05)), need = new Float32Array(n), y = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = Math.abs(x[i] * gain); need[i] = p > PEAK ? PEAK / p : 1; }
    let g = 1; const low = new Float32Array(n + w), Q = []; let h = 0;
    for (let i = 0; i < n + w; i++) { // low[i]: הערך הנמוך בין i-w ל-i
      if (i < n) { while (Q.length > h && need[Q[Q.length - 1]] >= need[i]) Q.pop(); Q.push(i); }
      while (h < Q.length && Q[h] < i - w) h++;
      const m = h < Q.length ? need[Q[h]] : 1; g = m < g ? m : g + (m - g) * back; low[i] = g;
    }
    let s = 0; for (let i = 0; i < w; i++) s += low[i];
    for (let i = 0; i < n; i++) { s += low[i + w] - (i ? low[i - 1] : 0); y[i] = x[i] * gain * Math.min(s / (w + 1), need[i]); }
    return y;
  }
  function shape(x, rate, crisp) { // crisp: הקול המהוקצע, עם עוד קצת הדגשה לעיצורים
    if (!(loudness(x, rate) > -60)) return x;
    let y = filter(x, high(rate, 110, .707));
    y = filter(y, bell(rate, 320, .9, -2.5)); y = filter(y, bell(rate, 3000, .8, 4)); y = filter(y, shelf(rate, 5500, .707, 3)); if (crisp) y = filter(y, bell(rate, 3600, .9, 2.5));
    y = squeeze(y, rate); let gain = 10 ** ((LOUD - loudness(y, rate)) / 20), z = limit(y, rate, gain);
    for (let k = 0; k < 2; k++) { gain *= 10 ** (Math.min(3, LOUD - loudness(z, rate)) / 20); z = limit(y, rate, gain); } // השלמת מה שהבלימה הורידה
    return z;
  }
  function wav(x, rate) {
    const v = new DataView(new ArrayBuffer(44 + x.length * 2)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    s(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, x.length * 2, true);
    for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
    return v.buffer;
  }
  return { LOUD, PEAK, loudness, shape, wav };
})();
if (typeof module !== 'undefined') module.exports = Voice;
