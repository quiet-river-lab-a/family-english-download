// כללי המשחק, בלי מסך. רץ גם בבדיקות
(root => {
  'use strict';
  const LAND = 'maptsunhlog', NEW = { river: 'edri', cave: 'bckw', city: 'fxjvyzq' }, LANDS = ['harbour', 'forest', 'pass', 'library'], ORDER = [...LAND + 'edri' + 'bckw' + 'fxjvyzq'], WORDS = { map: 'map', tap: 'tap', mat: 'mat', sun: 'sun', nut: 'nut', man: 'man', ant: 'ant', pan: 'pan', hut: 'hut', hat: 'hat', log: 'log', pot: 'pot', lamp: 'lamp', mug: 'mug', ...Object.fromEntries('net pig dog egg pen tent nest ring drum red hen ten bat cat cup cap bag bell bed rock duck web milk crab bug key book clock fox box flag fish frog sock six fan jam axe kite'.split(' ').map(w => [w, w])) };
  const KEY = { m: 'map', a: 'ant', p: 'pan', t: 'tap', s: 'sun', u: 'umbrella', n: 'nut', h: 'hat', l: 'lamp', o: 'octopus', g: 'gift', e: 'egg', d: 'dog', r: 'ring', i: 'ink', b: 'bell', c: 'cat', k: 'key', w: 'web', f: 'fox', x: 'box', j: 'jam', v: 'violin', y: 'yarn', z: 'zebra', q: 'question' }; // מילה שנשמעת אחרי שם האות
  const NEAR = ['mn', 'nh', 'un', 'uh', 'hm', 'ao', 'ag', 'og', 'lt', 'pg', 'bd', 'bp', 'dp', 'dq', 'pq', 'bq', 'gq', 'ec', 'co', 'oe', 'il', 'it', 'ij', 'ft', 'fj', 'rn', 'vu', 'vy', 'vw', 'wm', 'kx', 'sz', 'xz', 'gj', 'cg', 'ck', 'yj', 'gy', 'uy']; // אותיות דומות למראה או לצליל. לא נפגשות זו מול זו עד ששתיהן מוכרות
  const RES = ['wood', 'stone', 'food', 'gold'], MAX = 6, FIRM = 3;
  // מבנים: מחיר, מה הם נותנים, ואיזה מבנה צריך קודם
  const BUILD = {
    gate: { name: 'שער הממלכה', cost: { wood: 3, stone: 3 } }, saw: { name: 'המנסרה', cost: { wood: 5, stone: 3 }, gives: 'wood', say: 'מעכשיו כל עץ נותן כפול' }, mill: { name: 'טחנת הרוח', cost: { wood: 5, stone: 5 }, gives: 'food', say: 'מעכשיו השדות נותנים כפול' },
    huta: { name: 'בית על השביל', cost: { wood: 6, food: 3 } }, hutb: { name: 'הבית ליד הגבעה', cost: { wood: 7, stone: 4, food: 4 } }, hutc: { name: 'הבית ליד הנהר', cost: { wood: 8, stone: 4, food: 4 } },
    crane: { name: 'המנוף במחצבה', cost: { wood: 9, food: 3 }, gives: 'stone', say: 'מעכשיו המחצבה נותנת כפול' }, arch: { name: 'בית הכתבים', cost: { stone: 9, wood: 6, gold: 3 } }, bridge: { name: 'הגשר הגדול', cost: { wood: 10, stone: 10, food: 5 } }, tower: { name: 'מגדל האור', cost: { stone: 12, wood: 6, food: 4 } },
    huta2: { name: 'בית אבן על השביל', cost: { stone: 8, wood: 6, gold: 4 }, from: 'huta' }, hutb2: { name: 'בית אבן ליד הגבעה', cost: { stone: 8, wood: 6, gold: 4 }, from: 'hutb' }, hutc2: { name: 'בית אבן ליד הנהר', cost: { stone: 8, wood: 6, gold: 4 }, from: 'hutc' }
  };
  // הסיפור: כל צעד הוא מה שהגחלילית מראה עכשיו
  const STORY = [
    { do: 'seal', l: 'm', at: 'gate' }, { do: 'seal', l: 'a', at: 'gate' }, { do: 'call', at: 'gate', n: 3 }, { do: 'seal', l: 'p', at: 'gate' }, { do: 'lock', at: 'gate' }, { do: 'word', w: 'map', at: 'gate' },
    { do: 'work', r: 'wood' }, { do: 'work', r: 'stone' }, { do: 'build', b: ['gate'] },
    { do: 'seal', l: 't', at: 'tap' }, { do: 'seal', l: 's', at: 'tap' }, { do: 'call', at: 'tap', n: 4 }, { do: 'word', w: 'tap', at: 'tap' },
    { do: 'build', b: ['saw'] }, { do: 'firm' }, { do: 'seal', l: 'u', at: 'tower' }, { do: 'seal', l: 'n', at: 'tower' }, { do: 'call', at: 'tower', n: 4 }, { do: 'word', w: 'sun', at: 'tower' }, { do: 'word', w: 'man', at: 'in' },
    { do: 'build', b: ['mill', 'crane'], n: 1 }, { do: 'firm' }, { do: 'seal', l: 'h', at: 'huta' }, { do: 'call', at: 'huta', n: 4 }, { do: 'word', w: 'hut', at: 'huta' }, { do: 'build', b: ['mill', 'crane', 'hutb', 'hutc'], n: 2 },
    { do: 'firm' }, { do: 'seal', l: 'l', at: 'saw' }, { do: 'seal', l: 'o', at: 'saw' }, { do: 'call', at: 'saw', n: 4 }, { do: 'seal', l: 'g', at: 'saw' }, { do: 'call', at: 'saw', n: 4 }, { do: 'word', w: 'log', at: 'saw' },
    { do: 'build', b: ['arch', 'mill', 'crane', 'hutb', 'hutc'], n: 5 }, { do: 'firm' }, { do: 'tale' }, { do: 'build', b: ['bridge', 'tower'], n: 2 }, { do: 'firm' }, { do: 'word', w: 'lamp', at: 'tower' }, { do: 'area', a: 'river' }, { do: 'area', a: 'cave' }, { do: 'area', a: 'city' }, ...LANDS.map(a => ({ do: 'area', a })), { do: 'free' }
  ];
  const HOME = ['huta', 'hutb', 'hutc'];
  const fresh = () => ({ v: 1, step: 0, res: { wood: 0, stone: 0, food: 0, gold: 0 }, L: {}, W: {}, built: [], turn: 0, day: '', last: '', done: 0, area: { river: 0, cave: 0, city: 0, ...Object.fromEntries(LANDS.map(a => [a, 0])) }, seen: [], end: 0 });
  const known = st => ORDER.filter(l => st.L[l]), firm = (st, l) => (st.L[l]?.s || 0) >= FIRM;
  const words = st => Object.keys(WORDS).filter(w => [...w].every(c => st.L[c]));
  function load(x) { // כל שדה נבדק, שמירה לא תקינה לא מפילה את המשחק
    const st = fresh(), n = (v, m) => Number.isSafeInteger(v) && v >= 0 ? Math.min(v, m) : 0; if (!x || x.v !== 1) return st;
    st.step = n(x.step, STORY.length - 1); for (const r of RES) st.res[r] = n(x.res?.[r], 999); for (const l of ORDER) if (x.L?.[l]) st.L[l] = { s: n(x.L[l].s, MAX), n: n(x.L[l].n, 1e6), t: n(x.L[l].t, 1e7), k: n(x.L[l].k, 1e6) };
    for (const w of Object.keys(WORDS)) if (x.W?.[w]) st.W[w] = { s: n(x.W[w].s, MAX), n: n(x.W[w].n, 1e6), t: n(x.W[w].t, 1e7) };
    st.built = (Array.isArray(x.built) ? x.built : []).filter((b, i, a) => (BUILD[b] || b === 'tap') && a.indexOf(b) === i); st.turn = n(x.turn, 1e7); st.done = n(x.done, 1e6); st.day = typeof x.day === 'string' ? x.day.slice(0, 10) : ''; st.last = ORDER.includes(x.last) ? x.last : ''; for (const a of [...Object.keys(NEW), ...LANDS]) st.area[a] = n(x.area?.[a], 99); st.seen = (Array.isArray(x.seen) ? x.seen : []).filter(v => typeof v === 'string' && v.length < 24).slice(-300); st.end = n(x.end, 3); return st; // מי שסיים את העיר לפני שנוספו הארצות ממשיך מהן: הצעד השמור הוא עכשיו הנמל
  }
  const meet = (st, l) => { st.L[l] ||= { s: 0, n: 0, t: st.turn, k: 0 }; };
  function mark(st, l, ok, help) { // תשובה על אות. הצלחה אחרי עזרה לא מקדמת
    const x = st.L[l]; if (!x) return; st.turn++; st.done++; x.n++; x.t = st.turn; st.last = l; if (ok && !help) x.s = Math.min(MAX, x.s + 1); else if (!ok) { x.k++; x.s = Math.max(0, x.s - (x.s > FIRM ? 2 : 1)); }
  }
  function markWord(st, w, ok, help) { const x = st.W[w] ||= { s: 0, n: 0, t: 0 }; st.turn++; st.done++; x.n++; x.t = st.turn; if (ok && !help) x.s = Math.min(MAX, x.s + 1); else if (!ok) x.s = Math.max(0, x.s - 1); }
  const pickBy = (l, f, rnd) => { const w = l.map(x => Math.max(.01, f(x))); let r = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) if ((r -= w[i]) <= 0) return l[i]; return l[l.length - 1]; };
  // האות הבאה: חלשות קודם, אחריהן מי שלא נפגשה מזמן. אף פעם לא פעמיים ברצף
  const next = (st, rnd = Math.random, not = []) => { const l = known(st).filter(x => x !== st.last && !not.includes(x)), a = l.length ? l : known(st); return pickBy(a, x => { const o = st.L[x]; return (o.s < FIRM ? 9 - o.s : 1) + Math.min(4, (st.turn - o.t) / 14); }, rnd); };
  const near = (a, b) => NEAR.some(p => p.includes(a) && p.includes(b));
  function others(st, l, n, rnd = Math.random) { // מסיחים: דומות רק כשכבר מבדילים
    const all = known(st).filter(x => x !== l), ok = all.filter(x => !near(l, x) || firm(st, l) && firm(st, x)), src = ok.length >= Math.min(n, 1) ? ok : all, out = []; const p = [...src];
    while (out.length < n && p.length) out.push(p.splice(Math.floor(rnd() * p.length), 1)[0]); return out;
  }
  const nextWord = (st, rnd = Math.random, not = []) => { const a = words(st).filter(w => !not.includes(w)), l = a.length ? a : words(st); return pickBy(l, w => { const o = st.W[w]; return (o ? 5 - Math.min(4, o.s) : 5) + (o ? Math.min(4, (st.turn - o.t) / 16) : 2); }, rnd); };
  const otherWords = (st, w, n, rnd = Math.random) => { const a = words(st).filter(x => x !== w).sort(() => rnd() - .5), alike = x => [...x].filter((c, i) => w[i] === c).length; if ((st.W[w]?.s || 0) >= 2) a.sort((x, y) => alike(y) - alike(x)); return a.slice(0, n); };
  const weak = st => known(st).filter(l => !firm(st, l));
  const can = (st, b) => Object.entries(BUILD[b].cost).every(([r, n]) => st.res[r] >= n), lacks = (st, b) => Object.entries(BUILD[b].cost).filter(([r, n]) => st.res[r] < n).map(([r]) => r);
  const pay = (st, b) => { for (const [r, n] of Object.entries(BUILD[b].cost)) st.res[r] -= n; st.built.push(b); };
  const rate = (st, r) => Object.entries(BUILD).some(([b, x]) => x.gives === r && st.built.includes(b)) ? 2 : 1;
  const step = st => STORY[st.step];
  const open = st => { const s = step(st); if (s.do === 'build') return s.b.filter(b => !st.built.includes(b)); if (s.do === 'free') return Object.keys(BUILD).filter(b => !st.built.includes(b) && (!BUILD[b].from || st.built.includes(BUILD[b].from))); return []; };
  const passed = st => { const s = step(st); if (s.do === 'firm') return !weak(st).length; if (s.do === 'build') return s.b.filter(b => st.built.includes(b)).length >= (s.n || 1); return false; };
  const forward = st => { if (st.step < STORY.length - 1) st.step++; while (passed(st) && st.step < STORY.length - 1) st.step++; };
  const has = (st, w) => { const i = STORY.findIndex(s => s.do === 'word' && s.w === w); return st.step > i; }; // האם המילה הזאת כבר שינתה את העולם
  // השלב שממנו מתחילים הוא של הדרגה שהילד רואה, ולא ההערכה הפנימית שיכולה להיות גבוהה ממנה בהרבה
  const START = [1, 5, 9, 14, 19, 26, 32, 38, 44, 50, 57, 64, 71, 79, 87, 94], stageOf = w => { const v = w?.level?.by?.r || w?.level?.all || 0; return v ? START.reduce((a, x, i) => v >= x ? i + 1 : a, 1) : w?.stage?.r || 1; };
  root.K = { stageOf, LANDS, NEW, ORDER, WORDS, KEY, RES, BUILD, STORY, HOME, FIRM, fresh, load, known, firm, words, meet, mark, markWord, next, others, nextWord, otherWords, weak, can, lacks, pay, rate, step, open, passed, forward, has, near };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.K;
})(typeof globalThis !== 'undefined' ? globalThis : this);
