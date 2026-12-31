// הלוגיקה של המשחקים הקלאסיים: לוחות, חוקים ומחשב שמשחק מול הילד. בלי מסך ובלי גישה לנתונים
(function (root, make) { if (typeof module !== 'undefined') module.exports = make(require('./words.js')); else root.Puzzles = make({ WORDS, HIDE }); })(this, function ({ WORDS, HIDE }) {
  const rnd = n => Math.random() * n | 0, mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let real, hide; const isWord = w => (real ??= new Set(WORDS.split(' '))).has(w), rude = () => hide ??= HIDE.split(' ').map(w => w.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97))), okWord = w => !rude().includes(w);

  /* ---- הקוד הסודי ---- */
  function marks(guess, word) { // לכל אות: 2 במקום, 1 נמצאת במילה, 0 לא נמצאת. אות כפולה נספרת רק כמה פעמים שהיא במילה
    const out = [...guess].map((c, i) => c === word[i] ? 2 : 0), left = [...word].filter((c, i) => guess[i] !== c);
    [...guess].forEach((c, i) => { const k = out[i] ? -1 : left.indexOf(c); if (k >= 0) { out[i] = 1; left.splice(k, 1); } }); return out;
  }

  /* ---- לוח האותיות ---- */
  const near = (i, size) => { const x = i % size, y = i / size | 0, o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < size && y + b >= 0 && y + b < size) o.push((y + b) * size + x + a); return o; };
  function trace(cells, size, w) { // המסלול של מילה בלוח, משבצת אחר משבצת שכנה, או null
    const go = (p, k) => { if (k === w.length) return p; for (const j of p.length ? near(p.at(-1), size) : cells.keys()) if (cells[j] === w[k] && !p.includes(j)) { const r = go([...p, j], k + 1); if (r) return r; } return null; }; return go([], 0);
  }
  const FILL = 'eeeeeeaaaaaiiiioooootttnnnrrrsssllddgguummbbccpphhfwyk';
  function board(items, n, size) { // מניחים כמה שיותר מהמילים, ומשלימים אותיות. items: פריטים עם en, מהרצויה ביותר
    let best = null; for (let t = 0; t < 60; t++) {
      const cells = Array(size * size).fill(''), put = [], src = t < 20 ? items.slice(0, n + 4) : mix(items.slice(0, n * 5));
      for (const it of [...mix(src.slice(0, n)), ...src.slice(n)]) {
        if (put.length === n) break; const w = it.en; if (put.some(p => p.it.en.includes(w) || w.includes(p.it.en))) continue; let steps = 0;
        const go = (p, k) => { if (k === w.length) return p; if (++steps > 500) return null; const o = mix(p.length ? near(p.at(-1), size) : [...cells.keys()]).filter(j => !p.includes(j) && (!cells[j] || cells[j] === w[k])).sort((a, b) => !!cells[b] - !!cells[a]); for (const j of o.slice(0, 5)) { const r = go([...p, j], k + 1); if (r) return r; } return null; };
        const p = go([], 0); if (p) { p.forEach((j, k) => cells[j] = w[k]); put.push({ it, w, path: p }); }
      }
      if (best && put.length <= best.words.length) continue;
      for (let k = 0; k < 20; k++) { const c = cells.map(l => l || FILL[rnd(FILL.length)]); if (rude().some(w => !put.some(p => p.w.includes(w)) && trace(c, size, w))) continue; best = { cells: c, size, words: put }; break; }
      if (best?.words.length === n) break;
    } return best;
  }

  /* ---- סולם המילים ---- */
  const swap = (a, b) => { let k = -1; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { if (k >= 0) return -1; k = i; } return k; }; // המקום היחיד ששונה, או מינוס אחת
  const HARSH = /^(kill|hell|hang|drug|gun|bomb|dead|die|wine|beer|fat|hate|hit)$/; // מילים שהתוכנה מלמדת, ולא מתאימות כשלב בסולם
  function ladder(list, steps) { // list: פריטים, מהמתאימים ביותר. מחזיר מסלול של מילים מוכרות, ש-steps הוא אורכו הקצר ביותר
    const by = new Map(); for (const it of list) if (okWord(it.en) && !HARSH.test(it.en) && !by.has(it.en)) by.set(it.en, it); const words = [...by.keys()], cost = new Map(words.map((w, i) => [w, i]));
    const next = new Map(), of = w => { if (!next.has(w)) next.set(w, words.filter(v => v !== w && swap(w, v) >= 0)); return next.get(w); }; let best = null;
    for (const a of mix(words.slice(0, 60)).slice(0, 24)) {
      const from = new Map([[a, null]]), sum = new Map([[a, cost.get(a)]]); let edge = [a]; for (let d = 0; d < steps && edge.length; d++) { const to = new Map(); for (const w of edge) for (const v of of(w)) if (!from.has(v)) { const c = sum.get(w) + cost.get(v); if (!to.has(v) || c < to.get(v)[0]) to.set(v, [c, w]); } to.forEach(([c, w], v) => { from.set(v, w); sum.set(v, c); }); edge = [...to.keys()]; }
      for (const z of edge) { const s = sum.get(z) + Math.random() * 60; if (best && s >= best.s) continue; const path = []; for (let w = z; w; w = from.get(w)) path.unshift(by.get(w)); best = { s, path }; }
    } return best?.path || (steps > 3 ? ladder(list, steps - 1) : null);
  }
  function step(list, w, to) { // המילה הבאה בדרך הקצרה ביותר, לרמז במסלול חופשי
    const words = list.filter(okWord), seen = new Map([[to, null]]); let edge = [to]; while (edge.length && !seen.has(w)) { const o = []; for (const a of edge) for (const b of [...words, w]) if (!seen.has(b) && swap(a, b) >= 0) { seen.set(b, a); o.push(b); } edge = o; } return seen.get(w);
  }

  /* ---- גשם של אותיות ---- */
  function drop(fall, need) { // האות הבאה: קודם מה שחסר למילה, ובין לבין אותיות אחרות. fall: האותיות שבלוח
    const have = [...fall], miss = [...need].filter(c => { const k = have.indexOf(c); if (k >= 0) have.splice(k, 1); return k < 0; }); return miss.length && Math.random() < .7 ? miss[rnd(miss.length)] : FILL[rnd(FILL.length)];
  }

  /* ---- צוללות ---- */
  const SEA = 6;
  function fleet(sizes) { // צוללות שלא נוגעות זו בזו
    for (;;) {
      const subs = [], used = new Set(); for (const n of sizes) for (let t = 0; t < 80; t++) {
        const d = rnd(2), x = rnd(SEA - (d ? 0 : n - 1)), y = rnd(SEA - (d ? n - 1 : 0)), at = Array.from({ length: n }, (_, i) => (y + (d ? i : 0)) * SEA + x + (d ? 0 : i)); if (at.some(i => used.has(i) || near(i, SEA).some(j => used.has(j)))) continue; at.forEach(i => used.add(i)); subs.push({ at, d, hit: [] }); break;
      } if (subs.length === sizes.length) return subs;
    }
  }
  /* ---- רמז מהקשר: איפה מסתתרת הצוללת ----
     כל נוסח מקבל משבצת ומחזיר טקסט, תרגום ותנאי. התנאי קובע אילו משבצות מתאימות לרמז, ולכן יודעים אם הוא הובן גם כשהמים שם ריקים */
  const MARKS = { ship: ['ship', 'הספינה'], fish: ['fish', 'הדג'], crab: ['crab', 'הסרטן'], rock: ['rock', 'הסלע'], turtle: ['turtle', 'הצב'], octopus: ['octopus', 'התמנון'], penguin: ['penguin', 'הפינגווין'], anchor: ['anchor', 'העוגן'], island: ['desert-island', 'האי'], volcano: ['volcano', 'הר הגעש'], shell: ['spiral-shell', 'הצדף'] };
  const LET = 'ABCDEF', WN = ['', 'one', 'two', 'three', 'four', 'five', 'six'], HN = ['', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש'], OR = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
  const xy = i => [i % SEA, i / SEA | 0], DIR = { u: [0, -1, 'up', 'north', 'above', 'מעל', 'למעלה', 'צפונה', 'מצפון ל'], d: [0, 1, 'down', 'south', 'under', 'מתחת ל', 'למטה', 'דרומה', 'מדרום ל'], l: [-1, 0, 'left', 'west', 'to the left of', 'משמאל ל', 'שמאלה', 'מערבה', 'ממערב ל'], r: [1, 0, 'right', 'east', 'to the right of', 'מימין ל', 'ימינה', 'מזרחה', 'ממזרח ל'] };
  const sq = n => n === 1 ? 'one square' : `${WN[n]} squares`, hsq = n => n === 1 ? 'משבצת אחת' : `${n === 2 ? 'שתי' : HN[n]} משבצות`, bare = h => h === MARKS.volcano[1] ? h : h.slice(1);
  // m: סימני הדרך, [שם, משבצת]. כל נוסח מחזיר null כשהוא לא מתאים למקום הזה
  const rel = (i, [k, j]) => { const [x, y] = xy(i), [a, b] = xy(j), dx = x - a, dy = y - b; return { k, he: MARKS[k][1], dx, dy, x: a, y: b, line: !dx !== !dy, n: Math.abs(dx + dy), dir: dx && dy ? null : dx < 0 ? 'l' : dx > 0 ? 'r' : dy < 0 ? 'u' : 'd' }; };
  const pickRel = (i, m, ok) => mix(m).map(z => rel(i, z)).find(ok), off = (r, D, n) => c => { const [x, y] = xy(c); return x === r.x + D[0] * n && y === r.y + D[1] * n; };
  const straight = (id, t, n, say) => ({ id, t, f: (i, m) => { const r = pickRel(i, m, r => r.line && (n ? r.n === n : r.n > 1)); if (!r) return null; const D = DIR[r.dir], w = say(r, D); return w && { en: w[0], he: w[1], ok: off(r, D, r.n) }; } });
  const two = (i, m) => { const r = pickRel(i, m, r => r.dx && r.dy); return r && { r, V: DIR[r.dy < 0 ? 'u' : 'd'], W: DIR[r.dx < 0 ? 'l' : 'r'], v: Math.abs(r.dy), w: Math.abs(r.dx), ok: c => { const [x, y] = xy(c); return x === r.x + r.dx && y === r.y + r.dy; } }; };
  const at = (i, en, he) => ({ en, he, ok: c => c === i }), spotOf = i => { const [x, y] = xy(i); return [LET[x], WN[y + 1], y + 1, x]; };
  const CLUES = [
    { id: 'spot', t: 0, f: i => { const [l, n, d] = spotOf(i); return at(i, `${l}, ${n}.`, `${l}, ${HN[d]}`); } }, { id: 'small', t: 0, f: i => { const [l, n, d] = spotOf(i); return at(i, `${l.toLowerCase()}, ${n}.`, `${l}, ${HN[d]}`); } }, { id: 'go', t: 0, f: i => { const [l, n, d] = spotOf(i); return at(i, `Go to ${l} ${n}.`, `ללכת אל ${l}, ${HN[d]}`); } }, { id: 'look', t: 0, f: i => { const [l, n, d] = spotOf(i); return at(i, `Look in ${l} ${n}.`, `לחפש ב־${l}, ${HN[d]}`); } },
    { id: 'near', t: 0, f: (i, m) => { const r = pickRel(i, m, r => r.line && r.n === 1); return r && { en: `It is near the ${r.k}.`, he: `היא ליד ${r.he}`, ok: c => { const [x, y] = xy(c); return Math.max(Math.abs(x - r.x), Math.abs(y - r.y)) === 1; } }; } },
    { id: 'side', t: 1, f: (i, m) => { const r = pickRel(i, m, r => r.line && r.n === 1); if (!r) return null; const D = DIR[r.dir]; return { en: `It is ${D[4]} the ${r.k}.`, he: `היא ${D[5]}${/ל$/.test(D[5]) ? bare(r.he) : ' ' + r.he}`, ok: off(r, D, 1) }; } },
    { id: 'row', t: 1, f: (i, m) => { const r = pickRel(i, m, r => !r.dy && r.n < 6), [l, , , x] = spotOf(i); return r && at(i, `Find the ${r.k}. Stay in that row and go to ${l}.`, `למצוא את ${r.he}, להישאר בשורה הזאת וללכת אל ${l}`); } },
    { id: 'between', t: 1, f: (i, m) => { for (const a of mix(m)) for (const b of m) { const p = rel(i, a), q = rel(i, b); if (p.line && q.line && p.dir === { l: 'r', r: 'l', u: 'd', d: 'u' }[q.dir]) { const g = p.dx ? 0 : 1, lo = Math.min(xy(a[1])[g], xy(b[1])[g]), hi = Math.max(xy(a[1])[g], xy(b[1])[g]); return { en: `It is between the ${p.k} and the ${q.k}.`, he: `היא בין ${p.he} ובין ${q.he}`, ok: c => { const z = xy(c); return z[1 - g] === xy(a[1])[1 - g] && z[g] > lo && z[g] < hi; } }; } } return null; } },
    straight('steps', 2, 0, (r, D) => [`Start at the ${r.k} and go ${WN[r.n]} squares ${D[2]}.`, `להתחיל מ${r.he}, וללכת ${hsq(r.n)} ${D[6]}`]),
    { id: 'turn', t: 2, f: (i, m) => { const z = two(i, m); return z && { en: `Go to the ${z.r.k}. Then go ${sq(z.v)} ${z.V[2]} and ${sq(z.w)} ${z.W[2]}.`, he: `ללכת אל ${z.r.he}, ואז ${hsq(z.v)} ${z.V[6]} ו${hsq(z.w)} ${z.W[6]}`, ok: z.ok }; } },
    { id: 'not', t: 2, f: (i, m) => { const [x, y] = xy(i), r = pickRel(i, m, r => Math.max(Math.abs(r.dx), Math.abs(r.dy)) > 1 && Math.abs(r.dy) < 2); return r && { en: `It is in row ${WN[y + 1]}, but it is not near the ${r.k}.`, he: `היא בשורה ${HN[y + 1]}, אבל לא ליד ${r.he}`, ok: c => { const [a, b] = xy(c); return b === y && Math.max(Math.abs(a - r.x), Math.abs(b - r.y)) > 1; } }; } },
    { id: 'if', t: 3, f: (i, m) => { const z = two(i, m); return z && { en: `If you leave the ${z.r.k} and sail ${sq(z.w)} ${z.W[2]}, you will be ${sq(z.v)} ${z.V[2] === 'up' ? 'below' : 'above'} it.`, he: `אם יוצאים מ${z.r.he} ושטים ${hsq(z.w)} ${z.W[6]}, מגיעים ${hsq(z.v)} ${z.V[2] === 'up' ? 'מתחתיה' : 'מעליה'}`, ok: z.ok }; } },
    { id: 'moved', t: 3, f: (i, m) => { const [l] = spotOf(i), a = pickRel(i, m, r => !r.dy); if (!a) return null; const b = mix(m).map(z => rel(i, z)).find(r => r.k !== a.k); return b && at(i, `It was near the ${b.k}, but it has moved. Now it is in column ${l}, in the same row as the ${a.k}.`, `היא הייתה ליד ${b.he}, אבל זזה. עכשיו היא בטור ${l}, באותה שורה של ${a.he}`); } },
    { id: 'closer', t: 3, f: (i, m) => { const [, y] = xy(i), l = m.map(z => rel(i, z)).filter(r => Math.abs(r.dy) < 2).sort((a, b) => Math.abs(a.dx) - Math.abs(b.dx)), a = l[0], b = l.at(-1); return a && a !== b && Math.abs(b.dx) - Math.abs(a.dx) > 1 && { en: `It is somewhere in row ${WN[y + 1]}. It is much closer to the ${a.k} than to the ${b.k}.`, he: `היא איפשהו בשורה ${HN[y + 1]}, הרבה יותר קרוב אל ${a.he} מאשר אל ${b.he}`, ok: c => { const [p, q] = xy(c); return q === y && Math.abs(p - a.x) < Math.abs(p - b.x); } }; } },
    straight('seen', 4, 0, (r, D) => [`It was last seen ${sq(r.n)} ${D[3]} of the ${r.k}, and it has not moved since.`, `ראו אותה לאחרונה ${hsq(r.n)} ${D[7]} מ${r.he}, ומאז היא לא זזה`]),
    { id: 'either', t: 4, f: (i, m) => { const [x, y] = xy(i), r = pickRel(i, m, r => !r.dx && r.n > 1); if (!r) return null; const up = y < 3; return { en: `It is hiding in the same column as the ${r.k}, although nobody has seen it in the ${up ? 'southern' : 'northern'} half of the map.`, he: `היא מסתתרת באותו טור של ${r.he}, אבל אף אחד לא ראה אותה בחצי ה${up ? 'דרומי' : 'צפוני'} של המפה`, ok: c => { const [a, b] = xy(c); return a === x && (up ? b < 3 : b > 2); } }; } },
    { id: 'compass', t: 4, f: (i, m) => { const z = two(i, m); return z && { en: `Once you are ${sq(z.v)} ${z.V[3]} of the ${z.r.k}, turn ${z.W[3]} and keep going for ${sq(z.w)}.`, he: `ברגע שנמצאים ${hsq(z.v)} ${z.V[7]} מ${z.r.he}, פונים ${z.W[7]} וממשיכים ${hsq(z.w)}`, ok: z.ok }; } },
    { id: 'had', t: 5, f: (i, m) => { const r = pickRel(i, m, r => r.line && r.n === 2); if (!r) return null; const D = DIR[r.dir], B = DIR[{ l: 'r', r: 'l', u: 'd', d: 'u' }[r.dir]]; return { en: `Had it gone two squares further ${B[3]}, it would have hit the ${r.k}.`, he: `אילו התקדמה עוד שתי משבצות ${B[7]}, הייתה מתנגשת ב${bare(r.he)}`, ok: off(r, D, 2) }; } },
    { id: 'except', t: 5, f: (i, m) => { const [x, y] = xy(i), r = pickRel(i, m, r => !r.dy && r.n > 1); if (!r) return null; const e = x > r.x; return { en: `It could be anywhere in the row of the ${r.k}, except for the squares that touch it and everything to the ${e ? 'west' : 'east'} of it.`, he: `היא יכולה להיות בכל מקום בשורה של ${r.he}, חוץ מהמשבצות שנוגעות בו וכל מה ש${e ? 'ממערב' : 'ממזרח'} לו`, ok: c => { const [a, b] = xy(c); return b === y && (e ? a > r.x + 1 : a < r.x - 1); } }; } },
    { id: 'until', t: 5, f: (i, m) => { const z = two(i, m); return z && { en: `Not until you are ${sq(z.w)} ${z.W[3]} of the ${z.r.k} should you turn ${z.V[3]}. After ${sq(z.v)}, you will be right above it.`, he: `רק כשנמצאים ${hsq(z.w)} ${z.W[7]} מ${z.r.he} פונים ${z.V[7]}. אחרי ${hsq(z.v)} נמצאים בדיוק מעליה`, ok: z.ok }; } },
    { id: 'contrary', t: 6, f: (i, m) => { const r = pickRel(i, m, r => r.line && r.n === 1); if (!r) return null; const D = DIR[r.dir], B = DIR[{ l: 'r', r: 'l', u: 'd', d: 'u' }[r.dir]]; return { en: `Contrary to earlier reports, which placed it due ${B[3]} of the ${r.k}, it is lurking on the opposite side, almost within touching distance.`, he: `בניגוד לדיווחים קודמים, שלפיהם היא בדיוק ${B[7]} מ${r.he}, היא אורבת בצד הנגדי, כמעט במרחק נגיעה`, ok: off(r, D, 1) }; } },
    { id: 'were', t: 6, f: (i, m) => { const z = two(i, m); return z && z.w > 1 && { en: `Were you to set out from the ${z.r.k}, drift ${sq(z.w)} ${z.W[3]}ward and then veer ${z.V[3]} for ${z.v === 1 ? 'a single square' : sq(z.v)}, you would be floating directly over its hull.`, he: `אילו יצאתם מ${z.r.he}, נסחפתם ${hsq(z.w)} ${z.W[7]} ואז סטיתם ${z.V[7]} ${hsq(z.v)}, הייתם צפים בדיוק מעל הצוללת`, ok: z.ok }; } },
    { id: 'barring', t: 6, f: (i, m) => { const [x, y] = xy(i), r = pickRel(i, m, r => !r.dx && r.n > 1); if (!r) return null; const low = y > 2; return { en: `Barring the column it happens to share with the ${r.k}, nothing gives it away. The ${low ? 'upper' : 'lower'} three rows, at any rate, can safely be ruled out.`, he: `חוץ מהטור, שבמקרה הוא גם הטור של ${r.he}, שום דבר לא מסגיר אותה. את שלוש השורות ה${low ? 'עליונות' : 'תחתונות'}, בכל אופן, אפשר לפסול בביטחון`, ok: c => { const [a, b] = xy(c); return a === x && (low ? b > 2 : b < 3); } }; } }
  ];
  const seaMarks = subs => { const on = new Set(subs.flatMap(s => s.at)), out = []; for (const i of mix([...Array(SEA * SEA).keys()])) { if (out.length === 5) break; if (!on.has(i) && !out.some(j => near(i, SEA).includes(j))) out.push(i); } return mix(Object.keys(MARKS)).slice(0, out.length).map((k, n) => [k, out[n]]); }; // סימני הדרך שעל המפה
  const seaLines = () => { const out = new Set(), k = Object.keys(MARKS); for (const c of CLUES.filter(c => c.t < 2 && c.id !== 'row' && c.id !== 'between')) for (let i = 0; i < SEA * SEA; i++) if (c.id === 'near' || c.id === 'side') { for (const m of k) { const r = near(i, SEA).length && c.f(14, [[m, i]]); if (r) out.add(r.en); } } else out.add(c.f(i, []).en); return [...out]; }; // להקלטה
  // רמז אל אחת הצוללות. t: דרגה 0 עד 6. used: מה כבר נורה. seen: נוסחים אחרונים. bad: נוסחים שלא הובנו, וחוזרים קודם
  function clue(t, subs, marks, used, seen = [], bad = []) {
    const free = c => !used.has(c) && !marks.some(m => m[1] === c), left = mix(subs.flatMap(s => s.at.filter(i => !s.hit.includes(i)))), kinds = mix(CLUES).sort((a, b) => cost(a) - cost(b)); function cost(c) { return Math.abs(c.t - t) * 2 + (c.t > t ? 1 : 0) + (seen.includes(c.id) ? 3 - seen.indexOf(c.id) * .5 : 0) - (bad.includes(c.id) ? 1.5 : 0); }
    for (const c of kinds) for (const i of left) { const r = c.f(i, marks); if (!r) continue; const set = [...Array(SEA * SEA).keys()].filter(z => free(z) && r.ok(z)); if (set.includes(i) && set.length <= 4) return { id: c.id, t: c.t, en: r.en, he: r.he, set, i }; } return null;
  }

  function shoot(shots, subs, wit) { // לאן המחשב יורה. shots: מה שכבר נורה. wit: כמה הוא ממשיך פגיעה, מאפס עד אחת
    const free = i => !shots.has(i), dry = new Set(subs.filter(s => s.hit.length === s.at.length).flatMap(s => s.at.flatMap(i => near(i, SEA)))), all = [...Array(SEA * SEA).keys()].filter(free), hurt = subs.find(s => s.hit.length && s.hit.length < s.at.length);
    if (hurt && Math.random() < wit) { const h = hurt.hit, line = h.length > 1 ? Math.abs(h[0] - h[1]) >= SEA ? 1 : 0 : -1, o = h.flatMap(i => [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([a]) => line < 0 || (line ? !a : a)).map(([a, b]) => { const x = i % SEA + a, y = (i / SEA | 0) + b; return x < 0 || y < 0 || x >= SEA || y >= SEA ? -1 : y * SEA + x; })).filter(i => i >= 0 && free(i)); if (o.length) return o[rnd(o.length)]; }
    const o = all.filter(i => !dry.has(i)); return (o.length ? o : all)[rnd(o.length || all.length)];
  }

  /* ---- הקלף האחרון ---- */
  const HUES = ['red', 'blue', 'green', 'yellow'], NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const RIDDLE = [[], ['three minus two', 'half of two'], ['one plus one', 'half of four'], ['two plus one', 'one less than four'], ['two plus two', 'half of eight'], ['half of ten', 'one more than four'], ['three plus three', 'half a dozen'], ['the days in a week', 'one less than eight'], ['four plus four', 'twice four'], ['ten minus one', 'three times three']];
  const LIKE = { red: ['like a ripe tomato', 'like a strawberry'], blue: ['like a clear sky', 'like the deep sea'], green: ['like fresh grass', 'like a cucumber'], yellow: ['like a ripe lemon', 'like a baby chick'] };
  const deck = () => { let id = 0; const c = (o, n = 1) => Array.from({ length: n }, () => ({ id: id++, ...o })); return mix([...HUES.flatMap(h => [...NUM.keys()].slice(1).flatMap(n => c({ h, n }))), ...HUES.flatMap(h => c({ h, k: 'order' }, 4)), ...c({ k: 'star' }, 8)]); };
  const face = (c, h) => c.words ??= c.k ? '' : h > 3 ? [LIKE[c.h][rnd(2)], RIDDLE[c.n][rnd(2)]] : h > 2 ? [c.h, RIDDLE[c.n][rnd(2)]] : [c.h, NUM[c.n]]; // הטקסט שעל הקלף לפי דרגת הקושי
  const fits = (c, top, hue) => c.k === 'star' || c.h === hue || (c.k ? c.k === top.k : !top.k && c.n === top.n);
  const big = c => c.n > 5, odd = c => c.n % 2 === 1, even = c => c.n > 0 && c.n % 2 === 0, is = h => c => c.h === h;
  // הפקודות. t: דרגה. take: כמה קלפים לוקחים. skip: מוותרים על התור. give: איזה קלף נותנים ליריב. drop: איזה קלף מניחים בערימה. if: התנאי, ומה עושים כשהוא לא מתקיים
  const ORDERS = [
    { id: 'take1', t: 0, en: 'Take one card.', he: 'לקחת קלף אחד', take: 1 }, { id: 'take2', t: 0, en: 'Take two cards.', he: 'לקחת שני קלפים', take: 2 }, { id: 'take3', t: 0, en: 'Take three cards.', he: 'לקחת שלושה קלפים', take: 3 }, { id: 'stop', t: 0, en: 'Stop! No turn for you.', he: 'עצור! אין לך תור', skip: 1 },
    ...HUES.map(h => ({ id: 'give-' + h, t: 0, en: `Give me a ${h} card.`, he: `לתת לי קלף ${{ red: 'אדום', blue: 'כחול', green: 'ירוק', yellow: 'צהוב' }[h]}`, give: is(h) })),
    { id: 'give-big', t: 1, en: 'Give me a card with a big number, more than five.', he: 'לתת לי קלף עם מספר גדול, יותר מחמש', give: big }, { id: 'give-small', t: 1, en: 'Give me a card with a small number, less than five.', he: 'לתת לי קלף עם מספר קטן, פחות מחמש', give: c => c.n > 0 && c.n < 5 },
    { id: 'miss', t: 1, en: 'Sit down and wait. It is not your turn.', he: 'לשבת ולחכות. זה לא התור שלך', skip: 1 }, { id: 'take-eyes', t: 1, en: 'Take one card for every eye you have.', he: 'לקחת קלף אחד על כל עין שיש לך', take: 2 },
    { id: 'drop-red', t: 1, en: 'Good luck! Put a red card on the table.', he: 'מזל טוב! להניח קלף אדום על השולחן', drop: is('red') }, { id: 'drop-blue', t: 1, en: 'Good luck! Put a blue card on the table.', he: 'מזל טוב! להניח קלף כחול על השולחן', drop: is('blue') },
    { id: 'give-notred', t: 2, en: 'Give me any number card that is not red.', he: 'לתת לי קלף מספר כלשהו שאינו אדום', give: c => c.n && c.h !== 'red' }, { id: 'give-notgreen', t: 2, en: 'Give me any number card that is not green.', he: 'לתת לי קלף מספר כלשהו שאינו ירוק', give: c => c.n && c.h !== 'green' },
    { id: 'if-blue', t: 2, en: 'If you have a blue card, give it to me. If not, take one card.', he: 'אם יש לך קלף כחול, לתת לי אותו. אם לא, לקחת קלף אחד', give: is('blue'), take: 1 }, { id: 'if-yellow', t: 2, en: 'If you have a yellow card, put it on the table. If not, take one card.', he: 'אם יש לך קלף צהוב, להניח אותו על השולחן. אם לא, לקחת קלף אחד', drop: is('yellow'), take: 1 },
    { id: 'triangle', t: 2, en: 'How many sides does a triangle have? Take that many cards.', he: 'כמה צלעות יש למשולש? לקחת מספר כזה של קלפים', take: 3 }, { id: 'bike', t: 2, en: 'Take as many cards as the wheels on a bicycle.', he: 'לקחת קלפים כמספר הגלגלים באופניים', take: 2 }, { id: 'nothing', t: 2, en: 'Do not take any cards. Just skip your turn.', he: 'לא לקחת קלפים. רק לוותר על התור', skip: 1 },
    { id: 'highest', t: 3, en: 'Give me the card with the highest number you have.', he: 'לתת לי את הקלף עם המספר הגבוה ביותר שיש לך', give: (c, hand) => c.n && c.n === Math.max(...hand.map(x => x.n || 0)) }, { id: 'lowest', t: 3, en: 'Put your lowest number on the table.', he: 'להניח על השולחן את המספר הנמוך ביותר שלך', drop: (c, hand) => c.n && c.n === Math.min(...hand.map(x => x.n || 99)) },
    { id: 'even', t: 3, en: 'Get rid of one card with an even number.', he: 'להיפטר מקלף אחד עם מספר זוגי', drop: even }, { id: 'odd', t: 3, en: 'Hand over one card with an odd number.', he: 'למסור קלף אחד עם מספר אי זוגי', give: odd }, { id: 'neither', t: 3, en: 'Give me a number card that is neither red nor blue.', he: 'לתת לי קלף מספר שאינו אדום ואינו כחול', give: c => c.n && c.h !== 'red' && c.h !== 'blue' },
    { id: 'unless', t: 3, en: 'Take two cards, unless you have a green one. In that case, just skip your turn.', he: 'לקחת שני קלפים, אלא אם יש לך קלף ירוק. במקרה כזה רק לוותר על התור', if: is('green'), skip: 1, take: 2 }, { id: 'more-than', t: 3, en: 'If you have more than four cards, skip your turn. Otherwise, take one card.', he: 'אם יש לך יותר מארבעה קלפים, לוותר על התור. אחרת, לקחת קלף אחד', if: (c, hand) => hand.length > 4, skip: 1, take: 1 },
    { id: 'square', t: 4, en: 'Pick up one card fewer than the number of corners in a square.', he: 'להרים קלף אחד פחות ממספר הפינות בריבוע', take: 3 }, { id: 'though', t: 4, en: 'Although it is your turn, you are not allowed to play. Let me go instead.', he: 'אף על פי שזה התור שלך, אסור לך לשחק. לתת לי לשחק במקומך', skip: 1 },
    { id: 'whichever', t: 4, en: 'Hand over whichever number card is closest to nine.', he: 'למסור את קלף המספר הקרוב ביותר לתשע', give: (c, hand) => c.n && c.n === Math.max(...hand.map(x => x.n || 0)) }, { id: 'between', t: 4, en: 'Get rid of a card whose number lies between three and seven.', he: 'להיפטר מקלף שהמספר שלו נמצא בין שלוש לשבע', drop: c => c.n > 3 && c.n < 7 },
    { id: 'except', t: 4, en: 'I will accept any number card except a yellow one.', he: 'אקבל כל קלף מספר חוץ מצהוב', give: c => c.n && c.h !== 'yellow' }, { id: 'rather', t: 4, en: 'Rather than giving me a card, take a single one from the pile.', he: 'במקום לתת לי קלף, לקחת קלף אחד מהקופה', take: 1 }, { id: 'neither2', t: 4, en: 'Unless you are holding at least one red card, you must draw two. If you are, simply pass.', he: 'אלא אם יש לך לפחות קלף אדום אחד, חובה לקחת שניים. אם יש לך, פשוט לוותר על התור', if: is('red'), skip: 1, take: 2 },
    { id: 'should', t: 5, en: 'Should you happen to hold a blue card, surrender it. Failing that, draw one.', he: 'אם במקרה יש לך קלף כחול, למסור אותו. אם אין, לקחת קלף אחד', give: is('blue'), take: 1 },
    { id: 'bears', t: 5, en: 'Discard whichever card bears the lowest number.', he: 'להשליך את הקלף שעליו המספר הנמוך ביותר', drop: (c, hand) => c.n && c.n === Math.min(...hand.map(x => x.n || 99)) },
    { id: 'refrain', t: 5, en: 'Kindly refrain from drawing or playing this turn.', he: 'נא להימנע מלקיחת קלף ומהנחת קלף בתור הזה', skip: 1 },
    { id: 'provided', t: 5, en: 'Part with any number card, provided that it is not green.', he: 'להיפרד מקלף מספר כלשהו ולתת לי אותו, בתנאי שאינו ירוק', give: c => c.n && c.h !== 'green' },
    { id: 'half', t: 5, en: 'Draw half as many cards as a cat has legs.', he: 'לקחת חצי ממספר הרגליים של חתול', take: 2 },
    { id: 'exceeds', t: 6, en: 'Relinquish to me a card whose number exceeds six, however reluctant you may be.', he: 'לוותר לטובתי על קלף שהמספר שלו גדול משש, גם אם ממש לא מתחשק', give: c => c.n > 6 },
    { id: 'forthwith', t: 6, en: 'Under no circumstances may you draw. Forfeit your turn forthwith.', he: 'בשום אופן אסור לקחת קלף. לוותר מיד על התור', skip: 1 },
    { id: 'farbe', t: 6, en: 'Far be it from me to demand a red card. Hand me a number of any other hue.', he: 'חלילה לי לדרוש קלף אדום. לתת לי קלף מספר בכל גוון אחר', give: c => c.n && c.h !== 'red' },
    { id: 'beit', t: 6, en: 'Be it red or blue, one such card must be consigned to the pile.', he: 'אדום או כחול, קלף אחד כזה חייב לעבור לערימה', drop: c => c.h === 'red' || c.h === 'blue' },
    { id: 'lest', t: 6, en: 'Lest you triumph too soon, augment your hand by a pair of cards.', he: 'כדי שלא יבוא הניצחון מהר מדי, להגדיל את היד בזוג קלפים', take: 2 }
  ];
  function must(o, hand) { // מה הפקודה דורשת מהיד הזאת: { take }, { skip } או { ok, to }. null כשאי אפשר לבצע אותה
    if (o.if) return hand.some(c => o.if(c, hand)) ? { skip: 1 } : { take: o.take }; const f = o.give || o.drop, k = f && hand.filter(c => f(c, hand));
    if (f) return k.length ? { ok: c => k.includes(c), to: o.give ? 'me' : 'pile' } : o.take ? { take: o.take } : null; return o.skip ? { skip: 1 } : { take: o.take };
  }
  function orders(h, hand, n, seen = [], poor = []) { // כמה פקודות שאפשר לבצע עם היד הזאת, סביב דרגת הקושי, ובלי שתיים שמבקשות אותו דבר
    const out = [], sig = o => { const m = must(o, hand); return m.take ? 't' + m.take : m.skip ? 's' : o.id; }, l = mix(ORDERS.filter(o => must(o, hand) && (hand.length > 1 || !(o.give || o.drop)))).map(o => [Math.abs(o.t - h) + (seen.includes(o.id) ? 3 : 0) + (o.t > h ? 1 : 0) - (poor.includes(o.id) ? 1.5 : 0), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    for (const o of l) if (out.length < n && !out.some(x => sig(x) === sig(o))) out.push(o); return out;
  }
  const move = (hand, top, hue) => { const l = hand.filter(c => fits(c, top, hue)), s = l.filter(c => c.k !== 'star'); return (s.find(c => c.k && Math.random() < .7) || mix(s)[0] || l[0]) ?? null; }; // המהלך של המחשב
  const liked = hand => mix(HUES).sort((a, b) => hand.filter(is(b)).length - hand.filter(is(a)).length)[0];
  return { mix, isWord, okWord, marks, near, trace, board, swap, ladder, step, drop, SEA, MARKS, CLUES, seaLines, seaMarks, clue, fleet, shoot, HUES, NUM, deck, face, fits, ORDERS, must, orders, move, liked };
});
