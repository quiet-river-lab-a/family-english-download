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
  return { mix, isWord, okWord, marks, near, trace, board, swap, ladder, step, drop, SEA, fleet, shoot, HUES, NUM, deck, face, fits, ORDERS, must, orders, move, liked };
});
