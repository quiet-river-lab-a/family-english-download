// המוקד: החוקים. בונה משמרת לפי השלב, ובודק החלטות. בלי מסך, ורץ גם בבדיקות. השיחות ב-calls.js, שנבנה מ-src/content/moked*.txt
// שיחה: {kind: grid|short|long|secret, who, at, team, urg, parts:[{t, v}], why, end, ask?, n, id}. pair: שתי שיחות שמצלצלות יחד
'use strict';
(root => {
  const C = root.MokedCalls || (typeof require !== 'undefined' ? require('./calls.js') : null);
  const WHO = { boy: 'נועם', girl: 'שירה', grandpa: 'סבא אליהו', grandma: 'סבתא רבקה', fisher: 'שלמה הדייג', baker: 'יוסף האופה', teacher: 'המורה אברהם', librarian: 'אמינה מהספרייה', keeper: 'דן מגן החיות', driver: 'בני הנהג' };
  // איפה כל מקום על המפה, באחוזים מלמעלה ומשמאל: מרכז, ואזור לחיצה. en: מה שכתוב על השלט
  const AT = { school: [12, 14, 'School', 'בית הספר'], hospital: [34.5, 14, 'Hospital', 'בית החולים'], library: [65, 14, 'Library', 'הספרייה'], bakery: [87, 15, 'Bakery', 'המאפייה'], market: [11, 46, 'Market', 'השוק'], station: [35, 45, 'Station', 'תחנת הרכבת'], park: [66, 43, 'Park', 'הפארק'], harbour: [90, 45, 'Harbour', 'הנמל'], museum: [12, 78, 'Museum', 'המוזיאון'], pool: [37.5, 81, 'Pool', 'הבריכה'], zoo: [65, 80, 'Zoo', 'גן החיות'], clock: [89, 78, 'Clock tower', 'מגדל השעון'] };
  const ROWS = [['school', 'hospital', 'library', 'bakery'], ['market', 'station', 'park', 'harbour'], ['museum', 'pool', 'zoo', 'clock']];
  const TEAM = { fire: ['כבאית', 'אש, עשן וסולם גבוה'], amb: ['אמבולנס', 'מי שחולה או נפצע'], fix: ['תיקונים', 'מה שהתקלקל'], boat: ['סירת חילוץ', 'מי שנתקע במים'], vet: ['רופא חיות', 'חיה שצריכה עזרה'], bike: ['שליח', 'להביא ולהחזיר'] };
  function dice(seed) { let a = seed >>> 0; const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; const i = n => r() * n | 0, one = l => l[i(l.length)], mix = l => { l = [...l]; for (let k = l.length; k--;) { const j = i(k + 1); [l[k], l[j]] = [l[j], l[k]]; } return l; }; return { r, i, one, mix }; }
  const band = n => n < 2 ? 1 : n < 4 ? 2 : n < 6 ? 3 : n < 8 ? 4 : 5, high = n => n < 4 ? 0 : n < 9 ? 1 : 2, spotOf = n => n < 4 ? 0 : n < 6 ? 1 : 2, STORY = C.secret.length;

  const long = i => { const c = C.long[i]; return { kind: 'long', id: 'c' + i, n: c.n, who: c.who, at: c.at, team: c.team, urg: c.urg, parts: [{ t: c.say, v: c.v }], ask: c.ask, why: c.why, end: c.end, title: c.title }; };
  // שיחה קצרה: בעיה אחת במקום אחד, באותו קול
  function short(d, i, n, places, whos) {
    const s = C.short[i], by = Object.keys(s.v).filter(w => !whos.has(w)), at = s.at.filter(p => !places.has(p)); if (!by.length || !at.length) return null; const who = d.one(by), p = d.one(at), sp = C.spots[p][spotOf(n)];
    return { kind: 'short', id: 's' + i, n, who, at: p, team: s.team, urg: s.urg, parts: [{ t: s.say, v: s.v[who] }, { t: sp.t, v: sp.v[who] }], why: s.why, end: s.end };
  }
  // שיחה של מקום בלבד, לשלב של המילים הראשונות: שומעים איפה, ומוצאים במפה
  const where = (d, places, whos) => { for (const p of d.mix(Object.keys(C.spots))) { if (places.has(p)) continue; const sp = C.spots[p][0], by = Object.keys(sp.v).filter(w => !whos.has(w)); if (!by.length) continue; const who = d.one(by); return { kind: 'where', id: 'w' + p, n: 2, who, at: p, team: d.one(['fix', 'amb', 'bike']), auto: 1, parts: [{ t: sp.t, v: sp.v[who] }], why: '', end: '' }; } return null; };
  const secret = (k, n) => { const s = C.secret[k], h = high(n); return { kind: 'secret', id: 'x' + k, k, n, who: s.who, at: s.at, team: 'bike', parts: [{ t: s.t[h], v: s.v[h] }], why: 'זאת שיחה פרטית. שליח על אופניים אוסף בשקט ומביא למחסן', he: s.he, pic: s.pic }; };

  // משמרת שלמה. seen: מה שכבר נשמע, כדי שלא יחזור לפני שכל השאר נשמעו. part: כמה חלקים מההפתעה כבר נאספו
  function shift({ n, day, seed, seen = [], part = 0 }) {
    const d = dice(seed * 7919 + day * 104729 + n * 31), out = [], old = new Set(seen);
    if (n < 2) {
      const g = d.one(C.grid.filter((_, i) => i % C.grid.length === (day + seed) % C.grid.length)), rows = d.mix(g.n), cols = d.mix(g.a), cell = k => { const c = k[0], y = +k.slice(1); return ROWS[rows.indexOf(y)][cols.indexOf(c)]; };
      const keys = d.mix(Object.keys(g.v)).slice(0, 7).map(k => ({ kind: 'grid', id: 'g' + k, n: 1, who: g.v[k][0], at: cell(k), team: d.one(['fire', 'amb', 'fix', 'vet', 'bike']), auto: 1, parts: [{ t: `${k[0]}, ${k.slice(1)}`, v: g.v[k][1] }], why: `נאמרה האות ${k[0]}, ואחריה המספר ${k.slice(1)}`, end: '' })); out.push(...keys);
      if (part < STORY) out.push(secret(part, n)); return { n, day, grid: { cols, rows }, list: out };
    }
    const places = new Set(), whos = new Set(), teams = {}, take = c => { places.add(c.at); whos.add(c.who); teams[c.team] = (teams[c.team] || 0) + 1; return c; }, fits = c => c && !places.has(c.at) && !whos.has(c.who) && (teams[c.team] || 0) < 2; if (part < STORY) whos.add(C.secret[part].who);
    const top = Math.min(n, 7), pool = () => { const l = C.short.map((s, i) => [s, i]).filter(([s]) => s.n <= top && s.n >= Math.max(2, top - 1)), fresh = l.filter(([, i]) => !old.has('s' + i)); return [...d.mix(fresh), ...d.mix(l.filter(x => !fresh.includes(x)))]; };
    const next = ok => { for (const [, i] of pool()) { const c = short(d, i, n, places, whos); if (fits(c) && (!ok || ok(c)) && !out.some(x => x.id === c.id)) return take(c); } return null; };
    if (n >= 8) { const l = C.long.map((c, i) => [c, i]).filter(([c]) => c.n <= n && c.n >= n - 3), fresh = d.mix(l.filter(([, i]) => !old.has('c' + i))).sort((a, b) => b[0].n - a[0].n); for (const [, i] of [...fresh, ...d.mix(l.filter(x => !fresh.includes(x)))]) { const c = long(i); if (out.length < 4 && fits(c)) out.push(take(c)); } }
    // שתי שיחות יחד: אחת דחופה בבירור מהשנייה
    let two = null; if (n >= 3) for (let k = 0; k < 12 && !two; k++) { const a = next(c => c.urg === 3); if (!a) break; const b = next(c => c.urg === 1); if (b) two = d.r() < .5 ? [a, b] : [b, a]; else { places.delete(a.at); whos.delete(a.who); teams[a.team]--; } }
    if (n === 2) for (let i = 0; i < 4; i++) { const c = where(d, places, whos); if (c) { out.push(c); places.add(c.at); whos.add(c.who); } }
    const want = n >= 8 ? 4 : n >= 3 ? 3 : 5; while (out.length < want) { const c = next(); if (!c) break; out.push(c); }
    const mixed = n === 2 ? out : d.mix(out); if (two) { two[0].pair = two[1].pair = 1; mixed.splice(1 + d.i(mixed.length), 0, ...two); } if (part < STORY) mixed.push(secret(part, n)); return { n, day, list: mixed };
  }
  const judge = (c, at, team) => (at === c.at ? 1 : 0) + (c.auto || c.kind === 'secret' || team === c.team ? 1 : 0), text = c => c.parts.map(p => p.t).join(' ');
  const RANKS = [0, 10, 26, 50, 80, 120, 170, 230, 300], NAMES = ['קו ראשון', 'אוזן ערה', 'קול רגוע', 'אוזן חדה', 'קו חם', 'משמרת לילה', 'אוזן זהב', 'הקול של העיר', 'אגדה במוקד'], rank = l => RANKS.reduce((r, k, i) => l >= k ? i : r, 0);
  // סוף הסיפור: תמי עצמה מתקשרת, ואז מגיעים כולם
  const last = n => ({ kind: 'last', id: 'last', n, who: 'tami', at: 'clock', team: '', parts: [C.tami.call[high(n)]], why: 'תמי ליד מגדל השעון, ולשם צריך לשלוח את כולם' });
  const news = (c, r, k = 0) => { if (r >= 2 && c.end) return c.end; const l = C.oops.filter(([n]) => n === (c.n < 4 ? 2 : c.n < 8 ? 4 : 8)); return l[k % l.length][1]; };
  // הרמה מתחילה מהדרגה שהילד רואה, ולא מההערכה הפנימית, שיכולה להיות גבוהה ממנה. מי שמצליח עולה שלב בכל משמרת, עד שלושה שלבים מעל הדרגה
  const START = [1, 5, 9, 14, 19, 26, 32, 38, 44, 50, 57, 64, 71, 79, 87, 94], stageOf = v => START.reduce((a, x, i) => v >= x ? i + 1 : a, 1), base = who => { const v = who.level?.by?.l || who.level?.all || 0; return v ? stageOf(v) : who.stage.l; };
  const topOf = who => Math.min(16, base(who) + 3, Math.max(base(who), who.stage.l) + 1), lowOf = who => Math.max(1, base(who) - 2), level = (st, who) => Math.max(lowOf(who), Math.min(topOf(who), base(who) + st.tilt));
  const settle = (st, part, who) => { const n = level(st, who), to = k => { st.tilt = k - base(who); st.run = 0; }; if (part >= .85) { if (n < who.stage.l && n < topOf(who)) to(n + 1); else if (++st.run >= 2 && n < topOf(who)) to(n + 1); } else { st.run = 0; if (part < .5 && n > lowOf(who)) to(n - 1); } };
  const texts = () => [...C.short.map(s => s.end), ...C.long.map(s => s.end), ...C.oops.map(o => o[1])];
  const fresh = (seed = Math.random() * 1e9 | 0) => ({ v: 1, seed, day: 1, at: 0, lights: 0, part: 0, seen: [], done: [], n: 0, calm: 0, tilt: 0, run: 0 });
  const load = s => s && s.v === 1 && Number.isInteger(s.day) && Array.isArray(s.seen) ? { ...fresh(s.seed), ...s } : fresh();
  root.Moked = { C, WHO, AT, ROWS, TEAM, RANKS, NAMES, STORY, stageOf, band, high, shift, judge, text, rank, fresh, load, dice, secret, last, news, level, settle, texts };
  if (typeof module !== 'undefined') module.exports = root.Moked;
})(globalThis);
