// לוגיקת הלמידה: מה נרכש, באיזה שלב הלומד, ומה כדאי לתרגל עכשיו. בלי גישה לקבצים ובלי מסך.
// הכול מחושב מיומן התשובות, ולכן שום ציון לא נשמר בנפרד.
(function (root, make) { if (typeof module !== 'undefined') module.exports = make(); else root.Learn = make(); })(this, function () {
  const GAMES = {
    story: { s: 'r', n: 'שעת סיפור', d: 'מה יקרה בסוף?' },
    pic: { s: 'r', n: 'מה בתמונה?', d: 'מוצאים את המילה' },
    race: { s: 'r', n: 'מרוץ המילים', d: 'דקה אחת, כמה שיותר' },
    pairs: { s: 'r', n: 'זוגות', d: 'מחברים כל מילה לבן הזוג שלה' },
    gap: { s: 'r', n: 'המילה החסרה', d: 'מי ברח מהמשפט?' },
    mem: { s: 'r', n: 'קלפי זיכרון', d: 'הופכים קלפים ומוצאים זוגות', plus: 1 },
    sort: { s: 'r', n: 'כל מילה לסל שלה', d: 'כל דבר חוזר למקום שלו', plus: 1 },
    mean: { s: 'r', n: 'מה כתוב כאן?', d: 'מפענחים את ההודעה', plus: 1 },
    fix: { s: 'r', n: 'בלש הטעויות', d: 'מוצאים מה לא בסדר במשפט', plus: 1 },
    hear: { s: 'l', n: 'מה שמעתי?', d: 'מקשיבים ובוחרים ציור' },
    pop: { s: 'l', n: 'בלונים', d: 'שומעים מילה ומפוצצים', plus: 1, as: 'hear' },
    dict: { s: 'l', n: 'אוזן חדה', d: 'מילים שנשמעות דומה' },
    tale: { s: 'l', n: 'סיפור באוזניות', d: 'סיפור שרק שומעים' },
    echo: { s: 'l', n: 'משפט באוזן', d: 'שומעים משפט ובונים אותו', plus: 1 },
    spell: { s: 'w', n: 'בונים מילה', d: 'אות אחר אות' },
    miss: { s: 'w', n: 'האות שברחה', d: 'מחזירים אותה למקום' },
    sent: { s: 'w', n: 'רכבת המילים', d: 'מסדרים משפט' },
    type: { s: 'w', n: 'כותבים מהזיכרון', d: 'מילה שלמה, בלי אותיות מוכנות', plus: 1, hard: 1 },
    cross: { s: 'w', n: 'תשבץ', d: 'מילים שמצטלבות', plus: 1, hard: 1, as: 'type' }
  };
  // המשחקים הקלאסיים: לא מתרגלים בהם פריט אחר פריט, ולכן הם לא ברשימה שממנה בוחרים מה לתרגל. התשובות נספרות כמו בכל משחק מוסיף, והמסכים ב-ui/classics.js
  // p: סוג הפריט שהמשחק מתרגל. בלי p, מילים
  const CLASSIC = {
    chain: { s: 'r', p: 'sent', n: 'שרשרת', d: 'מילה מושכת מילה, מול יריב', plus: 1, hard: 1, from: 2 },
    code: { s: 'w', n: 'הקוד הסודי', d: 'שישה ניסיונות לפתוח את הכספת', plus: 1, hard: 1, from: 2, as: 'type' },
    board: { s: 'w', n: 'לוח האותיות', d: 'כמה מילים מסתתרות כאן?', plus: 1, hard: 1, from: 2 },
    fall: { s: 'w', n: 'גשם של אותיות', d: 'לפני שהכול מתמלא', plus: 1, hard: 1, from: 2, as: 'spell' },
    ladder: { s: 'w', n: 'סולם המילים', d: 'מחליפים אות אחת, ומטפסים', plus: 1, hard: 1, from: 2, as: 'miss' },
    subs: { s: 'r', p: 'sent', n: 'צוללות', d: 'מי יטביע את מי?', plus: 1, hard: 1, from: 1 },
    cards: { s: 'r', p: 'sent', n: 'הקלף האחרון', d: 'מי יישאר בלי קלפים?', plus: 1, hard: 1, from: 1 }
  };
  // משחק העיר לא בנוי מסבבים, ולכן הוא לא ברשימה שממנה בוחרים מה לתרגל. התשובות שלו נספרות כמו בשאר המשחקים
  // כך גם כל משחק גדול אחר. nameGame: השם שלו, לדוח
  const BIG = { city: { n: 'הרחוב הראשון', s: 'r', hard: 1, from: 3, to: 8 }, kingdom: { n: 'הממלכה האבודה', s: 'r', hard: 1, to: 12 }, gate: { n: 'שומר השער', s: 'r', plus: 1, hard: 1 }, moked: { n: 'המוקד', s: 'l', plus: 1, hard: 1 } }, gameOf = g => GAMES[g] || CLASSIC[g] || BIG[g] || { n: g, hard: 1 }, nameGame = (id, n) => { if (!GAMES[id]) BIG[id] = { s: 'r', hard: 1, ...BIG[id], n }; };
  // from, to: השלב הראשון והאחרון שהמשחק מתאים להם, רק כשזה לא נגזר מהתוכן שלו. ראו range
  // plus: משחק שמוסיף תרגול, בלי להוסיף דרישה למה שנחשב נרכש. hard: טעות מקרבת את החזרה הבאה, ולא מבטלת מה שנרכש. as: אותו סוג משימה כמו משחק אחר
  const SKILLS = { r: 'קריאה', w: 'כתיבה', l: 'שמיעה' };
  // ספים של תוכנית הלימוד הבסיסית. נקודת פתיחה, לכיוון לפי נתונים אמיתיים
  const T = { most: 400, days: 3, games: 2, backDays: 2, softDays: 2, ruleLast: 20, ruleMin: 12, ruleOk: .8, probe: 10, probeOk: 9, gaps: [1, 3, 7, 16, 35, 60], perDay: 20, round: 8, active: 14 };

  const probeOf = st => st > 4 ? 2 : 1; // בשלבים הגדולים בודקים פי שניים פריטים לפני שמוותרים על שלב
  const norm = s => String(s).toLowerCase().replace(/[\[\]“”"]/g, '').replace(/\s+/g, ' ').trim();
  const plain = s => String(s).replace(/[\[\]]/g, '');
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = (a, f = x => x) => { const s = new Set(); return a.filter(x => !s.has(f(x)) && s.add(f(x))); };
  const DAYS = {}, dayNo = d => DAYS[d] ??= Math.round(Date.parse(d + 'T00:00:00Z') / 864e5); // אותם ימים חוזרים ביומן אלפי פעמים

  /* ---- רשימות מילים שההורה כותב ---- */
  const wordId = w => 'w:' + norm(w.en) + '|' + (w.type || 'other');
  const banks = new WeakMap();
  function words(base) { // כל המילים שהתוכנה מכירה, מהבסיסיות והלאה
    if (!banks.has(base)) banks.set(base, uniq([...base.stages.flatMap(s => [...s.words, ...s.fresh]), ...(base.extra || [])].map(w => ({ ...w, id: wordId(w) })), w => w.id)); return banks.get(base);
  }
  const isHe = s => /[\u05d0-\u05ea]/.test(s), bare = s => s.replace(/[\u0591-\u05c7"'׳״]/g, '').trim(), senses = he => he.split(/,| או /).map(bare).filter(Boolean);
  const lead = /^(to|a|an|the) (?=.)/i; // to go, a cat
  // הצעות תוך כדי הקלדה, באנגלית או בעברית: קודם מילה זהה, אחר כך התחלה זהה, ובסוף כתיב קרוב
  function suggest(base, text, n = 6) {
    const all = words(base), he = isHe(text), q = he ? bare(text) : norm(text).replace(/’/g, "'"); if (!q) return [];
    const rank = he ? w => { const s = senses(w.he); return s.includes(q) ? 0 : s.some(x => x === 'ל' + q) ? 1 : q.length > 1 && s.some(x => x.startsWith(q)) ? 2 : q.length > 1 && s.some(x => x.startsWith('ל' + q)) ? 3 : 9; }
      : w => { const e = norm(w.en); return e === q ? 0 : e.startsWith(q) ? 1 : q.length > 2 && e.split(' ').some(x => x.startsWith(q)) ? 2 : 9; };
    const out = all.map(w => [rank(w), w]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || (a[0] ? a[1].en.length - b[1].en.length : 0)).map(x => ({ ...x[1], exact: !x[0] }));
    if (!he && !out.length && lead.test(q)) return suggest(base, q.replace(lead, ''), n);
    if (!he && !out.length && q.length > 3) return all.filter(w => Math.abs(w.en.length - q.length) < 3).map(w => [near(norm(w.en), q), w]).filter(x => x[0] <= (q.length > 6 ? 2 : 1)).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => ({ ...x[1], close: true }));
    return out.slice(0, n);
  }
  // רשימה שהודבקה: שורה לכל מילה, או מילים שמופרדות בפסיקים, עם תרגום לידן או בלי. miss: מילים שחסר להן תרגום
  function parse(base, text) {
    const add = [], miss = [], all = words(base), rows = String(text).split(/[\n\r;]+/).flatMap(r => /[A-Za-z][^,]*,[^,]*[A-Za-z]/.test(r) ? r.split(',') : [r]);
    for (const r of rows) {
      const en = (/[A-Za-z][A-Za-z'’ -]*/.exec(r)?.[0] || '').replace(/’/g, "'").replace(/[\s-]+$/, '').replace(/\s+/g, ' '), he = (/[\u05d0-\u05ea][\u0591-\u05ea"'׳״ ,()-]*/.exec(r)?.[0] || '').replace(/[\s,(-]+$/, ''); if (!en) continue;
      const find = t => all.filter(w => norm(w.en) === norm(t)), whole = find(en), same = whole.length ? whole : find(en.replace(lead, '')), w = he ? same.find(x => senses(x.he).some(s => senses(he).includes(s))) : same[0];
      if (w) add.push(w); else if (he) add.push({ en, he, type: 'own' }); else miss.push(en);
    }
    return { add: uniq(add, wordId), miss: uniq(miss, norm) };
  }

  // שורת הקלדה עם כמה מילים. last: המילה שכותבים עכשיו, ועליה ההצעות. pre: מה שלפניה. all: הכול ביחד. lost: עברית שלא נמצאה לה מילה
  // פסיק מפריד בין מילים או ביטויים. בלי פסיק מפרידים לפי רווחים, רק כשהשורה כולה אינה מילה או ביטוי מוכר
  const exacts = new WeakMap();
  function wordOf(base, t) {
    if (!exacts.has(base)) { const m = new Map(), put = (k, w) => { if (k && !m.has(k)) m.set(k, w); }, all = words(base); all.forEach(w => put(norm(w.en), w)); all.forEach(w => senses(w.he).forEach(x => put(x, w))); all.forEach(w => senses(w.he).forEach(x => x[0] === 'ל' && w.type === 'verb' && put(x.slice(1), w))); exacts.set(base, m); }
    const m = exacts.get(base), q = isHe(t) ? bare(t) : norm(t); return m.get(q) || (isHe(t) ? undefined : m.get(q.replace(lead, '')));
  }
  function typed(base, text) {
    const pre = { add: [], miss: [], lost: [] }, both = t => isHe(t) && /[A-Za-z]/.test(t), one = (t, r) => {
      if (!t) return r; if (both(t)) { const x = parse(base, t); r.add.push(...x.add); r.miss.push(...x.miss); return r; }
      const w = wordOf(base, t); if (w) r.add.push(w); else if (isHe(t)) r.lost.push(t); else if (/[A-Za-z]/.test(t)) r.miss.push(parse(base, t).miss[0] || t); return r;
    }, tidy = r => ({ add: uniq(r.add, wordId), miss: uniq(r.miss, norm), lost: uniq(r.lost) }), more = l => tidy(one(l, { add: [...pre.add], miss: [...pre.miss], lost: [...pre.lost] }));
    const parts = String(text).split(/[,;]/).map(x => x.trim()); let last = parts.pop(), sug = both(last) ? [] : suggest(base, last);
    if (parts.length) parts.forEach(t => one(t, pre));
    else if (!both(last) && last.includes(' ') && !(sug.length && (!sug[0].close || sug[0].en.includes(' ')))) {
      const w = last.split(/\s+/); let k = 1; for (let n = Math.min(3, w.length - 1); n > 1; n--) { const s = suggest(base, w.slice(-n).join(' ')); if (s.length && !s[0].close) { k = n; break; } }
      const head = w.slice(0, -k), got = { add: [], miss: [], lost: [] }; let hit = 0;
      for (let i = 0; i < head.length;) { let n = Math.min(3, head.length - i); while (n > 1 && !wordOf(base, head.slice(i, i + n).join(' '))) n--; const t = head.slice(i, i + n).join(' '); hit += !!wordOf(base, t); one(t, got); i += n; }
      if (hit) { Object.assign(pre, got); last = w.slice(-k).join(' '); sug = suggest(base, last); }
    }
    const many = parts.length || pre.add.length || pre.miss.length || pre.lost.length || both(last); return { last, sug, pre: tidy(pre), all: many ? more(last) : null, split: !parts.length && !!pre.add.length };
  }

  /* ---- טקסט שההורה מדביק ---- */
  const TITLES = /(?:^|[\s(“"'‘])(?:Mr|Mrs|Ms|Dr|St|Prof|vs|etc|e\.g|i\.e|[A-Z])\.$/;
  // חיתוך לפסקאות ולמשפטים, במבנה של חבילה. שורות בעברית בלבד, כמו הוראות מהדף, לא נכנסות
  function cut(text) {
    const lines = String(text || '').replace(/\r\n?/g, '\n').replace(/([A-Za-z])’(?=[A-Za-z])/g, "$1'").replace(/\[/g, '(').replace(/\]/g, ')').split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(l => !l || !isHe(l) || /[A-Za-z]{2}/.test(l)).map(l => l.replace(/[\u0590-\u05ff]+/g, '').replace(/\s+/g, ' ').trim());
    const spaced = lines.join('\n').trim().includes('\n\n'), paras = []; let open = false;
    for (const l of lines) { if (!l) { open = false; continue; } if (open) paras[paras.length - 1] += ' ' + l; else paras.push(l); open = spaced || !/[.!?:]["”’')]*$/.test(l) && l.length > 45; } // שורה ארוכה בלי סוף משפט נשברה באמצע
    const out = []; paras.forEach((p, k) => {
      let from = 0; const push = to => { const en = p.slice(from, to).trim(); if (/[A-Za-z]/.test(en)) out.push({ n: out.length + 1, p: k + 1, en }); from = to; };
      for (const m of p.matchAll(/[.!?]+["”’')]*\s+(?=[A-Z0-9“"'‘(])/g)) if (!TITLES.test(p.slice(from, m.index + 1))) push(m.index + m[0].length); push(p.length);
    }); return out;
  }
  const tokens = t => String(t).replace(/’/g, "'").match(/[A-Za-z]+(?:[-'][A-Za-z]+)*/g) || [], forms = list => uniq(list.flatMap(t => String(t.en).match(/[A-Za-z]+(?:[-'’][A-Za-z]+)*/g) || []));
  const SMALL = new Set("a an the and or but so if of to in on at by for from with as is am are was were be been being do does did have has had will would can could shall should may might must not no yes i you he she it we they me him her us them my your his its our their mine yours this that these those there here then than too very just also up down out off over into about who whom whose what which when where why how all any some each every both more most other such only own same again once ok oh mr mrs ms dr".split(' '));
  const small = w => SMALL.has(w) || /'(s|t|re|ve|ll|d|m)$/.test(w) && SMALL.has(w.replace(/n?'[a-z]+$/, '')) || /n't$/.test(w);
  const roots = w => { // צורת הבסיס האפשרית של מילה כפי שהיא בטקסט
    const o = [w], e = (x, ...y) => w.endsWith(x) && w.length > x.length + 1 && y.forEach(z => o.push(w.slice(0, -x.length) + z)); e("'s", ''); e('ies', 'y'); e('es', '', 'e'); e('s', ''); e('ied', 'y'); e('ed', '', 'e'); e('ing', '', 'e'); e('ves', 'f', 'fe'); e('er', '', 'e'); e('est', '', 'e'); e('ier', 'y'); e('iest', 'y'); e('ly', '');
    const d = /^(.*?([b-df-hj-np-tv-z]))\2(ed|ing|er|est)$/.exec(w); if (d) o.push(d[1]); return o;
  };
  // פירוש לכל מילה בתוך טקסט, גם כשהיא לא בצורת הבסיס. own: פירושים שקודמים למאגר
  function glossary(base, own = {}) {
    const bank = new Map(); for (const w of words(base)) if (!bank.has(norm(w.en))) bank.set(norm(w.en), w);
    return t => { const w = norm(t).replace(/’/g, "'"), b = roots(w).map(r => bank.get(r)).find(Boolean); return Object.hasOwn(own, w) ? { en: w, he: own[w], id: b && wordId(b) } : b ? { en: b.en, he: b.he, id: wordId(b) } : null; };
  }
  // המילים שבטקסט: words מהמאגר עם הפירוש, ו-miss מילים שחסר להן פירוש
  function textWords(base, list) {
    const bank = new Map(), got = new Map(), miss = new Map(); for (const w of words(base)) if (!w.en.includes(' ') && !bank.has(norm(w.en))) bank.set(norm(w.en), w);
    for (const t of list) tokens(t.en).forEach((f, i) => {
      const w = norm(f), src = f; if (w.length < 2 || small(w)) return; const b = roots(w).map(r => bank.get(r)).find(Boolean); if (b && SMALL.has(norm(b.en))) return;
      if (!b && /^[A-Z]/.test(f) && (i || miss.get(w)?.name !== false)) { if (i || !miss.has(w)) miss.set(w, { ...(miss.get(w) || { en: w, forms: [] }), name: i > 0 || !!miss.get(w)?.name || 0 }); miss.get(w).forms.push(src); return; } // שם פרטי, או מילה בתחילת משפט
      const m = b ? got : miss, k = b ? b.id : w, x = m.get(k) || { ...(b ? { en: b.en, he: b.he, type: b.type, stage: b.stage } : { en: w }), forms: [] }; if (!b) x.name = false; else if (!/^[A-Z]/.test(f) || /^[A-Z]/.test(b.en) || !/[.!?]/.test(t.en)) x.name = false; else if (i && x.name !== false) x.name = true; x.forms.push(src); m.set(k, x);
    });
    const fin = m => [...m.values()].map(({ name, ...x }) => ({ ...x, forms: uniq(x.forms) })); return { words: fin(new Map([...got].filter(x => !x[1].name))), miss: fin(new Map([...miss].filter(x => !x[1].name && !(x[1].forms.length > 1 && x[1].forms.every(f => /^[A-Z]/.test(f)))))) };
  }
  // השלמת מילה במשפט מהטקסט. נבנה תמיד באותה צורה, ולכן ההתקדמות נשמרת גם אחרי עריכה של משפט אחר
  const hash = s => { let h = 5381; for (const c of norm(s)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  function blanks(list, most = 12) {
    const all = []; for (const t of list) {
      const k = tokens(t.en), good = k.filter((w, i) => w.length > 3 && !small(norm(w)) && /^[a-z]+$/.test(w)); if (k.length < 4 || k.length > 28 || !good.length) continue;
      const w = [...good].sort((a, b) => b.length - a.length)[0], at = new RegExp(`(^|[^A-Za-z])${w}(?![A-Za-z])`).exec(t.en); if (!at) continue; const p = at.index + at[1].length;
      all.push({ n: t.n, ans: w, en: t.en.slice(0, p) + '[' + w + ']' + t.en.slice(p + w.length), id: hash(t.en) });
    }
    const pick = uniq(all, x => x.id), step = Math.max(1, pick.length / most), out = pick.length <= most ? pick : Array.from({ length: most }, (_, i) => pick[Math.floor(i * step)]);
    const pool = uniq(list.flatMap(t => tokens(t.en)).filter(w => w.length > 3 && !small(norm(w)) && /^[a-z]+$/.test(w)));
    return out.map(x => ({ ...x, wrong: pool.filter(w => !norm(x.en).split(/[^a-z']+/).includes(w) && !roots(w).some(r => roots(x.ans).includes(r))) })).filter(x => x.wrong.length > 1);
  }

  /* ---- אינדקס של כל מה שאפשר ללמוד ---- */
  function index(base, packs) {
    const items = new Map(), stages = [], sources = { base: { id: 'base', title: 'המסלול הבסיסי', items: [], tales: [] } };
    const add = (src, it) => {
      const old = items.get(it.id);
      if (old) { it.ex?.forEach(e => old.ex?.some(o => o.en === e.en) || (old.ex = old.ex || []).push(e)); old.img = old.img || it.img; it = old; } else items.set(it.id, it);
      if (!sources[src].items.includes(it.id)) sources[src].items.push(it.id);
      return it.id;
    };
    const word = (w, src, more) => ({ id: wordId(w), kind: 'word', en: w.en, he: w.he, pic: w.pic, img: w.image && { pack: src, file: w.image }, aud: w.audio && { pack: src, file: w.audio }, ex: (w.ex || w.examples || []).slice(), ...more });
    const sent = (x, src, more) => ({ id: 's:' + norm(x.en), kind: 'sent', en: plain(x.en), he: x.he, aud: x.audio && { pack: src, file: x.audio }, ...more });
    const okSent = en => { const n = plain(en).split(' ').length; return n >= 3 && n <= 10; };
    const tale = (src, id, t, stage, home = src) => { // home: המקור של עותק, כדי שההתקדמות בשאלות תישמר
      const list = [], add = (src, it) => { items.set(it.id, { ...it, ...(t.exam || src === 'base' ? { stage } : {}), ...(t.at ? { at: t.at } : {}) }); if (!t.exam && !sources[src].items.includes(it.id)) sources[src].items.push(it.id); return it.id; }; // טקסט הסיום לא נכנס לתרגול הרגיל
      (t.questions || []).forEach((q, i) => list.push(add(src, { id: `q:${home}/${id}/${t.own ? 'q' + hash(q.ask.en) : i}`, kind: 'quest', en: q.ask.en, he: q.ask.he, q, from: q.from || [] })));
      (t.true_false || []).forEach((q, i) => list.push(add(src, { id: `q:${home}/${id}/t${t.own ? hash(q.en) : i}`, kind: 'quest', en: q.en, he: q.he, tf: q, from: q.from || [] })));
      if ((t.events || []).length > 2) list.push(add(src, { id: `q:${home}/${id}/order`, kind: 'quest', en: 'Put the events in order', he: 'מסדרים את האירועים לפי הסדר', events: t.events, from: [] }));
      if (t.own) blanks(t.text).forEach(b => list.push(add(src, { id: `q:${home}/${id}/c${b.id}`, kind: 'quest', en: b.en.replace(/\[.*\]/, '____'), blank: b, from: [b.n] })));
      if (!t.text?.length || !list.length) return;
      const it = { key: src + '/' + id, src, stage, at: t.at, title: t.title_en || t.title_he, title_he: t.title_he, pics: t.pics || [], text: t.text, quests: list, words: t.words || [] };
      if (t.exam) stages.at(-1).exam[t.exam] = it; else sources[src].tales.push(it);
    };
    for (const s of base.stages) {
      const G2 = x => ({ stage: s.n, ...(x.at ? { at: x.at } : {}) }), st = { n: s.n, name: s.name, ranks: s.ranks, can: s.can, level: s.level, pass: s.pass, core: [], rules: [], sents: [], exam: {}, fresh: s.fresh.map(w => word(w, 'base', { fresh: 1, ...G2(w) })), freshSents: s.freshSents.map(x => sent(x, 'base', { fresh: 1, ...G2(x) })) };
      s.sounds.forEach(g => st.core.push(add('base', { id: 'g:' + g.c, kind: 'sound', en: g.c, he: g.snd, kw: g.kw, ...G2(g) })));
      // מילה נלמדת מיד אחרי האות או הצירוף האחרון שהיא צריכה, ולא בסוף השלב
      const G = s.sounds.map(g => g.c), after = G.map(() => []);
      s.words.forEach((w, i) => { const id = add('base', word(w, 'base', G2(w))); if (!G.length) return st.core.push(id); const at = Math.max(...G.map((c, k) => w.en.includes(c) ? k : -1)); after[at < 0 ? Math.floor(i / s.words.length * G.length) : at].push(id); });
      if (G.length) st.core = st.core.flatMap((g, i) => [g, ...after[i]]);
      s.sents.forEach(x => st.sents.push(add('base', sent(x, 'base', G2(x)))));
      s.words.forEach(w => (w.ex || []).filter(x => x.he && okSent(x.en)).forEach(x => st.sents.push(add('base', sent(x, 'base', G2(x.at ? x : w)))))); // בלי תרגום אי אפשר לדעת איזה סדר מתכוונים אליו
      s.grammar.forEach(g => st.rules.push(add('base', { id: 'r:base/' + g.id, kind: 'rule', en: g.title_en, he: g.title_he, explain: g.explain_he, list: g.exercises, fam: g.fam, needs: (g.needs || []).map(i => 'r:base/' + i), ...G2(g) })));
      stages.push(st); s.stories.forEach(t => tale('base', t.id, t, s.n));
    }
    for (const t of base.topics || []) { const w = new Set(t.words.split(' ')); items.forEach(i => { if (i.kind === 'word' && w.has(i.en) && i.id.endsWith('|' + (t.type || 'noun'))) i.topic = t.id; }); }
    const kwPic = new Map(); items.forEach(i => { if (i.kind === 'word' && !kwPic.has(norm(i.en))) kwPic.set(norm(i.en), i); });
    for (const p of packs || []) {
      const src = p.pack_id; sources[src] = { id: src, title: p.title_he, items: [], tales: [] };
      if (p.list) { // רשימה שההורה כתב: הציור והמשפטים מגיעים מהמאגר, כשהמילה נמצאת בו
        const bank = p.words.length ? new Map(words(base).map(w => [w.id, w])) : 0;
        for (const w of p.words) { const b = bank.get(wordId(w)), it = items.get(add(src, word(b || w, src))); (b?.ex || []).filter(x => x.he && okSent(x.en)).forEach(x => add(src, sent(x, src, { stage: it.stage }))); }
        continue;
      }
      if (p.own) { // טקסט שההורה הדביק: הציור והמשפטים מהמאגר, ועוד המשפט שבו המילה מופיעה
        const bank = new Map(words(base).map(w => [w.id, w]));
        for (const w of p.words || []) {
          const b = bank.get(wordId(w)), f = [...(w.in_text || [])].sort((a, b) => b.length - a.length), ex = []; for (const x of f) { const t = p.text.find(t => new RegExp(`(^|[^A-Za-z])${x}(?![A-Za-z])`).test(t.en)), k = t && new RegExp(`(^|[^A-Za-z])${x}(?![A-Za-z])`).exec(t.en); if (k && t.en.split(' ').length < 25) { const at = k.index + k[1].length; ex.push({ en: t.en.slice(0, at) + '[' + x + ']' + t.en.slice(at + x.length) }); break; } }
          const it = word(b ? { ...b, he: w.he } : w, src); it.ex = [...it.ex, ...ex]; add(src, it);
        }
        tale(src, 'text', p, undefined, p.origin); continue;
      }
      (p.words || []).forEach(w => add(src, word(w, src)));
      (p.phrases || []).forEach(f => add(src, { ...word({ ...f, type: 'phrase' }, src), when: f.when_he }));
      [...(p.phrases || []), ...(p.text || []), ...(p.words || []).flatMap(w => w.examples || [])].filter(x => okSent(x.en)).forEach(x => add(src, sent(x, src)));
      (p.grammar || []).forEach((g, i) => (g.exercises || []).length && add(src, { id: `r:${p.origin || src}/${i}`, kind: 'rule', en: g.title_en || '', he: g.title_he, explain: g.explain_he, list: g.exercises }));
      tale(src, 'text', p, undefined, p.origin);
    }
    return { items, stages, sources, topics: base.topics || [], word: en => kwPic.get(norm(en)) };
  }

  /* ---- הרמה: סולם אחד מ-1 עד 100 ---- */
  // כל שלב בתוכן תופס רוחב קבוע בסולם, ושלב שמתווסף בסוף מאריך את מה שאפשר להגיע אליו. אין תקרה אחרת: reach נגזר מהתוכן ומהמשחקים
  // הגבולות של כל שלב באים מהתוכן (ranks), ובלי השדה הזה כל שלב תופס רוחב קבוע
  const MAX = 100, WIDE = 37 / 6;
  const edge = (ix, n) => ix.stages[n - 1]?.ranks?.[0] ?? (ix.stages[n - 2]?.ranks ? ix.stages[n - 2].ranks[1] + 1 : 1 + (n - 1) * WIDE), lo = (ix, n) => (ix.edges ??= [])[n] ??= Math.min(MAX, edge(ix, n));
  const stageAt = (ix, v) => { let n = ix.stages.length; while (n > 1 && v < lo(ix, n)) n--; return n; };
  const levelOf = (ix, it) => it.at ?? lo(ix, it.stage); // הקושי של פריט, בדרגות
  // לכל משחק: סיכוי להצליח בניחוש, וכמה הוא קשה יותר מזיהוי של אותה מילה. HARD: כמה נקודות מוסיפה כל דרגת קושי
  const GUESS = { kingdom: .65, gap: .35, pop: .2, pairs: .45, sort: .33, fix: .15, spell: .1, sent: .1, echo: .05, type: .02, cross: .05, story: .3, tale: .3, city: .3, gate: .35, moked: .1, code: .2, subs: .1, board: .1, fall: .05, ladder: .15 }, HARDER = { miss: -2, type: 3, cross: 2, gap: 1, echo: 2, dict: 1, fix: 2, story: 1, tale: 2, code: 2, board: 1, fall: 2, ladder: 1 }, HARD = 1.5, FLAT = 4;
  const SIG = Float64Array.from({ length: 401 }, (_, i) => 1 / (1 + Math.exp(-(i / 2 - 100) / FLAT))), sig = d => SIG[Math.max(0, Math.min(400, Math.round(d * 2) + 200))];
  // ההערכה היא התפלגות על פני הסולם, אחת לכל מיומנות. תשובה על פריט קשה מהרמה מזיזה הרבה, ועל פריט קל כמעט לא
  const LOW = -14, SPAN = MAX - LOW + 1; // ההערכה עצמה יורדת גם מתחת לאחת, למי שעוד לא מכיר את האותיות. המספר שמוצג לא
  const spread = (m, sd) => { const p = new Float64Array(SPAN); let t = 0; for (let i = 0; i < SPAN; i++) t += p[i] = Math.exp(-((i + LOW - m) ** 2) / (2 * sd * sd)) + .12; for (let i = 0; i < SPAN; i++) p[i] /= t; return p; };
  const gauge = z => { let m = 0, q = 0; for (let i = 0; i < SPAN; i++) { const v = i + LOW; m += v * z.p[i]; q += v * v * z.p[i]; } z.mean = m; z.sd = Math.sqrt(Math.max(0, q - m * m)); return z; };
  const LUCK = ['board', 'fall']; // מילת בונוס שנמצאה בדרך, בלי רמז ובלי דרגת קושי, יכולה להיות מקרית, ולכן לא משנה את הדרגה
  const newLevel = (m = 15, sd = 18) => gauge({ p: spread(m, sd), w: 0, shown: 0, place: 0 });
  // tries: כמה ניסיונות נכשלו לפני ההצלחה. מי שהגיע לתשובה אחרי כמה ניסיונות יכול היה להגיע אליה גם במקרה, ולכן היא מלמדת פחות
  const QUANT = .2, chance = (g, ok, tries) => ok && tries ? Math.min(.9, g + .2 * tries) : g;
  function weigh(ix, z, b, guess, ok, w) {
    const p = z.p, a = .12 * w, q = new Float64Array(SPAN); let t = 0; // הרמה עצמה משתנה עם הזמן, ולכן כל תשובה גם מרחיבה מעט את ההתפלגות
    for (let i = 0; i < SPAN; i++) { const x = guess + (1 - guess) * sig(i + LOW - b), y = ok ? x * .97 : 1 - x * .97, was = p[i] * (1 - 2 * a) + a * (p[i ? i - 1 : 0] + p[i < SPAN - 1 ? i + 1 : i]); t += q[i] = was * (w === 1 ? y : y ** w); }
    for (let i = 0; i < SPAN; i++) q[i] /= t; z.p = q; z.w += w; gauge(z);
    if (z.w >= 6 && z.sd < 7) z.firm = 1; // ידוע איפה הילד
    // השלב שממנו באות השאלות: קופץ גם כמה שלבים יחד כשברור שהילד מעליהם, ויורד כשברור שהוא מתחתיהם. מעט מתחת לגבול, כי שם מצליחים בערך בשמונה מכל עשר
    if (z.w >= 4) { const up = stageAt(ix, z.mean - 2.5 - .5 * z.sd), down = stageAt(ix, z.mean - 1); if (up > z.place) z.place = up; else if (down < z.place) z.place = down; }
  }
  // הדרגה שמוצגת. ההערכה שמעל קובעת אילו שאלות באות, והדרגה עצמה עולה רק על שליטה: סדרה כמעט מושלמת של פריטים שונים, קשים מהדרגה, שהצליחו בהם לראשונה ובניסיון הראשון.
  // לכן חזרה על מה שכבר ידוע לא מעלה, גם לא במשחק אחר, וגם הצלחה בדברים קלים לא. ילד חזק עולה כמה דרגות יחד, עד הקושי שהוכיח
  const WINDOW = 11, SERIES = 10, RECORD = 44, ENOUGH = 20, SHARE = .9; // עשר מתוך אחת עשרה
  // סדרה טובה אחת בתוך הרבה טעויות היא מזל. לכן עולים רק עד קושי שעד אליו גם הרשומה הארוכה כמעט נקייה. טעויות בדברים קשים הרבה יותר לא מעכבות ילד חזק
  const proven = (long, top) => { const l = long.filter(q => q.b <= top + 3); return l.length >= ENOUGH && l.filter(q => q.ok).length >= l.length * SHARE; };
  function climb(z, b, ok, fresh, luck, clean) { // fresh: ראו analyze. clean: בלי ניסיונות כושלים
    const low = () => { let t = 0; for (let i = 0; i < SPAN; i++) if ((t += z.p[i]) >= QUANT) return i + LOW; }, sure = z.sd < 7 ? z.mean : Math.min(z.mean - (z.sd - 7), low());
    if (z.shown) { if (!z.firm) z.shown = Math.max(1, Math.min(z.shown, Math.floor(sure))); else if (!ok && z.mean < Math.floor(z.shown) - 3) z.shown = Math.max(1, z.shown - .25); }
    if (fresh && (!ok || clean) && b >= Math.floor(z.shown) + 1) z.set = [...(z.set || []), { b, v: ok ? Math.max(SERIES / WINDOW, Math.min(1, (1 - luck) / .75)) : 0 }].slice(-WINDOW), z.long = [...(z.long || []), { b, ok }].slice(-RECORD); else if (z.shown) return;
    const l = z.set || [], yes = l.filter(q => q.v).map(q => q.b).sort((a, q) => a - q), no = l.filter(q => !q.v).map(q => q.b).sort((a, q) => a - q), half = yes[yes.length >> 1] || 1;
    if (!z.shown) { if (z.w >= 6) { z.shown = yes.length > 3 && yes.length / l.length >= .6 ? Math.max(1, Math.floor(Math.min(sure, half))) : 1; z.set = []; } return; } // המספר הראשון: לא יותר מהקושי של מה שהצליח
    if (!ok || l.reduce((a, q) => a + q.v, 0) < SERIES - .01) return;
    let top = Math.min(sure, yes[yes.length - 4], no.length > 1 ? no[1] - 2 : MAX); while (top > z.shown && !proven(z.long, top)) top--; const gap = Math.floor(top) - Math.floor(z.shown); if (gap < 1) return; // עד טעות אחת בקושי שאליו עולים
    z.shown = Math.floor(z.shown) + (gap < 5 ? 1 : gap); z.set = [];
  }
  const startHeat = z => z?.w >= 4 ? Math.max(0, Math.min(2, (z.mean - 15) / 15)) : 0; // דרגת הקושי הראשונה במשחק שעוד לא שוחק
  const heatOf = (cx, g) => Math.floor(cx.an?.heat?.[g] ?? startHeat(cx.an?.lv?.[(GAMES[g] || CLASSIC[g])?.s]));
  // הדרגה: ממוצע המיומנויות הפעילות. מיומנות שעוד לא נמדדה נחשבת מעט מתחת לאחרות, כדי שמדידה ראשונה שלה לא תפיל את המספר
  function level(an, kid) {
    const by = Object.fromEntries([...'rlw'].filter(s => kid.skills[s]).map(s => [s, an.score[s] || 0])), l = Object.values(by), got = l.filter(Boolean), open = Object.keys(by).filter(s => by[s] && an.lv && !an.lv[s]?.firm); if (!got.length) return { all: 0, by, open };
    const m = got.reduce((a, b) => a + b, 0) / got.length; return { all: Math.max(1, Math.round((m * got.length + Math.max(1, m - 5) * (l.length - got.length)) / l.length)), by, open }; // open: מיומנויות שהמספר שלהן הוא עוד "לפחות"
  }
  // עד איזו דרגה אפשר להגיע עם מה שיש עכשיו: השלב האחרון, המשחק הקשה ביותר, וארבע דרגות קושי. עולה מעצמו כשנוסף תוכן
  const reach = (ix, s) => { const m = ix.reach ??= {}; return m[s] ??= Math.max(...Object.keys(GAMES).filter(g => GAMES[g].s === s).map(g => range(ix, g).to)); };
  // הטווח של כל משחק, בדרגות. נגזר מהשלבים שיש בהם פריטים שמתאימים לו
  function range(ix, g) {
    const all = ix.range ??= {}; if (all[g]) return all[g]; const x = gameOf(g), n = new Array(ix.stages.length + 1).fill(0);
    if (g === 'story' || g === 'tale') ix.sources.base.tales.forEach(t => n[t.stage] += 9); else for (const i of ix.sources.base.items) { const it = ix.items.get(i); if (GAMES[g] ? can(it, g) : !CLASSIC[g] || it.kind === partOf(g)) n[it.stage]++; }
    const on = n.map((v, i) => v > 3 ? i : 0).filter(Boolean), a = x.from || on[0] || 1, b = x.to || on.at(-1) || 1;
    return all[g] = { a, b, from: Math.max(1, Math.round(lo(ix, a))), to: Math.min(MAX, Math.round(lo(ix, b + 1) + (x.to ? 0 : (HARDER[g] || 0) + (GAMES[g] || CLASSIC[g] ? 4 * HARD : 0)))) };
  }
  // משחק שמעל הילד נפתח בשלב הראשון שלו. בלי זה לא היה לו מה להציע
  function reachUp(cx, g) { const s = gameOf(g).s, a = GAMES[g] || CLASSIC[g] ? range(cx.ix, g).a : 1, st = cx.an.stage[s]; return st.n >= a ? cx : { ...cx, up: 1, an: { ...cx.an, stage: { ...cx.an.stage, [s]: { ...st, n: a, probing: false, all: false } } } }; }
  // האם המשחק מקדם את הילד: now מתאים עכשיו, easy כבר לא יקדם אותו, hard עוד לא מתאים לו
  function fit(cx, g) {
    const { ix, an, kid } = cx, s = gameOf(g).s || 'r', z = an.lv[s], v = range(ix, g);
    if (GAMES[g] && focusOf(kid).some(p => g === 'story' || g === 'tale' ? ix.sources[p]?.tales.length : ix.sources[p]?.items.some(i => can(ix.items.get(i), g)))) return 'now'; // מה שההורה ביקש להתמקד בו מתאים תמיד
    // משחק גדול משלב כמה מיומנויות, ולכן נמדד מול הדרגה הכללית, המספר שהילד וההורה רואים, ובדיוק לפי הטווח הכתוב לו
    if (!GAMES[g] && !CLASSIC[g]) { const all = level(an, kid).all; return v.from > 1 && all < v.from ? 'hard' : v.b < ix.stages.length && all > v.to ? 'easy' : 'now'; }
    // משחק שמגיע עד סוף התוכן אף פעם לא קל מדי, גם אצל מי שכבר עבר אותו: אין משהו קשה ממנו.
    // לפי הדרגה המוצגת, שיורדת לאט ורק אחרי פער ברור. לכן יום חלש אחד לא מעביר משחק מקבוצה לקבוצה
    return an.stage[s].n < v.a && !((z?.firm ? z.shown : z?.w >= 5 ? z.mean : 0) >= v.from - 3) ? 'hard' : z?.shown > v.to + 2 && v.b < cx.ix.stages.length ? 'easy' : 'now';
  }
  // מה ההורה בחר להציג: show הוא הכלל, אילו קבוצות להציג. pins הן בחירות למשחק אחד, on תמיד ו-off אף פעם, והן גוברות על הכלל
  const ALL = ['easy', 'now', 'hard'], shows = (kid, g, f) => { const p = kid.pins?.[g]; return p ? p === 'on' : (kid.show || ALL).includes(f); };
  function visible(cx, games) { // כשהבחירה לא משאירה כלום, מוצג מה שמקדם את הילד, ולא מסך ריק
    const l = games.map(g => [g, fit(cx, g)]), on = l.filter(([g, f]) => shows(cx.kid, g, f)); const now = l.filter(x => x[1] === 'now');
    return { games: (on.length ? on : now.length ? now : l).map(x => x[0]), empty: !on.length };
  }
  const levelNow = (z, ix, s) => !z.shown ? 0 : Math.min(reach(ix, s), Math.floor(z.shown));

  /* ---- פרמטרים ונקודות תורפה ---- */
  // בתוך כל מיומנות נמדדים בנפרד: אותיות, מילים, משפטים, דקדוק וטקסטים. ובדקדוק גם כל משפחה של כללים
  const PARTS = { sound: 'אותיות וצלילים', word: 'מילים', sent: 'משפטים', rule: 'דקדוק', quest: 'טקסטים' }, partsOf = (s, it) => [s + ':' + it.kind, ...(it.fam ? [s + ':rule:' + it.fam] : [])];
  // הרמה בפרמטר אחד, כשיש מספיק תשובות. בלי זה הולכים לפי המיומנות כולה
  const partStage = (cx, s, kind) => { const z = cx.an.par?.[s + ':' + kind], n = cx.an.stage[s].n; return cx.an.fix || !(z?.w >= 6) || !z.place ? n : Math.max(1, Math.min(cx.ix.stages.length, z.place)); };
  // מה חלש אצל הילד ביחס לרמה הכללית שלו, מהפער הגדול לקטן
  function weak(cx) {
    const { an, kid } = cx, on = [...'rlw'].filter(s => kid.skills[s] && (s !== 'l' || cx.sound)), l = on.map(s => an.lv[s]).filter(z => z?.w >= 6); if (!l.length || an.fix) return []; const mid = l.reduce((a, z) => a + z.mean, 0) / l.length;
    return Object.entries(an.par).filter(([k, z]) => on.includes(k[0]) && z.w >= 5 && mid - z.mean >= 4).map(([k, z]) => { const [s, kind, fam] = k.split(':'); return { s, kind, fam, gap: mid - z.mean, at: Math.max(1, Math.round(z.mean)) }; }).sort((a, b) => b.gap - a.gap);
  }
  const partOf = g => gameOf(g).p || { story: 'quest', tale: 'quest', gap: 'rule', fix: 'rule', mean: 'sent', echo: 'sent', sent: 'sent' }[g] || 'word';
  // כללים שנכשלים בהם עכשיו, ולפניהם היסודות שהם נשענים עליהם ועוד לא יציבים
  function repair(cx) {
    const m = cx.an.rec.r, poor = x => x.id[0] === 'r' && x.last20.slice(-5).filter(o => !o).length > 1, out = []; for (const x of [...m.values()].filter(poor).sort((a, b) => b.at - a.at)) for (const i of [...(cx.ix.items.get(x.id)?.needs || []).filter(i => cx.ix.items.has(i) && !m.get(i)?.done && !(m.get(i)?.last20.slice(-4).every(Boolean))), x.id]) if (!out.includes(i) && cx.ix.items.has(i)) out.push(i);
    return out;
  }

  // הקושי של טקסט שלם, בדרגות. במשחק גדול קוראים הודעה או שומעים לקוח, ולכן המילה הבודדת לא אומרת כמה זה היה קשה.
  // המקדמים הותאמו למשפטים שבתוכן: אורך המשפט הארוך, המילה הממוצעת והמילים הקשות. בטקסט קצר די להכיר מילה אחת, ולכן הוא שווה מעט יותר ממנה
  const LONG = 8, EASIER = 5;
  function textLevel(ix, t, word) {
    const all = ix.texts ??= new Map(); let x = all.get(t);
    if (!x) {
      if (!ix.easy) { ix.easy = new Map(); for (const it of ix.items.values()) if (it.kind === 'word') { const k = norm(it.en), v = levelOf(ix, it); if (!(ix.easy.get(k) <= v)) ix.easy.set(k, v); } }
      const get = w => { const l = roots(w).map(q => ix.easy.get(q)).filter(v => v !== undefined); return l.length ? Math.min(...l) : undefined; }, cutUp = l => l.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || [], l = cutUp(t).filter(w => !small(w)).map(get).filter(v => v !== undefined).sort((a, b) => b - a), long = Math.max(0, ...t.split(/[.!?]+/).map(q => cutUp(q).length));
      all.set(t, x = { n: cutUp(t).length, long, at: l.length ? .9 + 1.02 * long + .07 * l.reduce((a, b) => a + b, 0) / l.length + .81 * l[Math.floor(l.length * .15)] - EASIER : 0 });
    }
    return x.n < 3 ? word : Math.max(word, x.long < LONG ? Math.min(x.at, word + 4) : x.at);
  }

  /* ---- ניתוח היומן ---- */
  const saved = new WeakMap(); // מצב הרמה בסוף היומן הקודם. היומן רק גדל, ולכן אחרי כל תשובה מחשבים רק אותה
  const kindOf = id => ({ w: 'word', g: 'sound', s: 'sent', r: 'rule', q: 'quest' })[id[0]];
  function analyze(log, ix, { fix, hist } = {}) { // fix: שלב קבוע, לניסיון של ההורה. hist: גם הציון בסוף כל יום
    const rec = { r: new Map(), w: new Map(), l: new Map() }, met = new Map(), recent = new Map(), probes = {}, finals = {}, tales = {}, n = { r: 0, w: 0, l: 0 };
    let k = 0, at = -1, now; const lv = {}, par = {}, heat = {}, days = [], old = hist ? null : saved.get(log), from = old && old.ix === ix && old.n <= log.length ? old.n : 0, copy = o => Object.fromEntries(Object.entries(o).map(([i, z]) => [i, { ...z }]));
    if (from) { Object.assign(lv, copy(old.lv)); Object.assign(par, copy(old.par)); Object.assign(heat, old.heat); }
    const rank = (e, x, big, fresh) => { // תשובה אחת בהערכת הרמה ובדרגת הקושי של המשחק
      const it = ix.items.get(e.i), st = it?.stage ?? (it ? undefined : e.st), z = lv[e.s] ??= (o => o ? newLevel(Math.max(2, o.mean - 5), 12) : newLevel())(['r', 'l', 'w'].map(s => lv[s]).find(z => z?.w >= 4));
      if (Number.isInteger(e.hd) && (GAMES[e.k] || CLASSIC[e.k])) z.win = (z.win ?? .8) + (e.ok - (z.win ?? .8)) * .07, heat[e.k] = Math.max(0, Math.min(4.9, (heat[e.k] ?? startHeat(z)) + (e.ok ? .25 : -1))); // מתייצב סביב שמונה הצלחות מכל עשר
      if (!st && !big || e.h && e.ok || e.r === 'trial' || big && !big.w || LUCK.includes(e.k) && e.ok && !Number.isInteger(e.hd)) return;
      const tries = CLASSIC[e.k] ? e.x?.length || 0 : 0, guess = e.k === 'kingdom' && e.p ? .3 : GUESS[e.k] ?? .25, luck = chance(guess, e.ok, tries), word = it ? levelOf(ix, it.stage ? it : { ...it, stage: st }) : st ? lo(ix, st) : 1, b = (big && !e.p ? Math.min(textLevel(ix, big.t, word), Math.max(word, range(ix, e.k).to)) : word) + (HARDER[e.k] || 0) + (e.hd || 0) * HARD, w = big ? big.w : x ? x.last === e.d ? .15 : .4 : met.has(e.i) ? .3 : 1; // פריט שכבר תורגל, או שהוצג רגע קודם, מלמד פחות על הרמה
      for (const p of big ? [...(it ? partsOf(e.s, it) : []), ...(it?.kind === 'sent' ? [] : [e.s + ':' + (e.p || 'sent')])] : it ? partsOf(e.s, it) : CLASSIC[e.k]?.p || e.p ? [e.s + ':' + (CLASSIC[e.k]?.p || e.p)] : []) weigh(ix, par[p] ??= newLevel(z.mean, 9), b, luck, e.ok, w);
      weigh(ix, z, b, luck, e.ok, it?.kind === 'rule' ? w * .5 : w); // קושי בדקדוק לבדו לא מפיל את כל המיומנות
      climb(z, b, e.ok, fresh, guess, tries < (e.k === 'code' ? 3 : 1));
    };
    // תשובה במשחק גדול על טקסט באנגלית. היא נרשמת בשורה לכל מילה, ונספרת פעם אחת. טקסט שכבר נקרא היום כמעט לא מלמד
    const read = new Map(); let lastBig = '';
    const whole = e => {
      if (GAMES[e.k] || CLASSIC[e.k]) return; const t = [e.q, e.i?.[0] === 'q' ? e.a : ''].find(v => typeof v === 'string' && !/[֐-׿]/.test(v) && /[a-z]+[^a-z]+[a-z]+[^a-z]+[a-z]+/i.test(v)); if (!t) return;
      const key = [e.r, e.s, e.at, t, e.ms].join('|'), same = e.p ? e.s + t : e.s + t.toLowerCase().replace(/\d+|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, '#'), was = read.get(same); if (key === lastBig) return { t, w: 0 }; lastBig = key; read.set(same, e.d); return { t, fresh: !was, w: was ? was === e.d ? .15 : .4 : .7 };
    };
    const probe = (s, st) => { const p = probes[s + st]; return !p ? 'open' : p.ok >= T.probeOk * probeOf(st) ? 'known' : p.bad > (T.probe - T.probeOk) * probeOf(st) ? 'learn' : 'open'; };
    for (const e of log) {
      at++; if (hist && e.d && e.d !== now) { if (now) days.push({ d: now, ...scores() }); now = e.d; }
      if (e.k === 'meet') { met.set(e.i, e.d); continue; }
      if (e.k === 'read') { tales[e.i] = e.t; continue; }
      if (typeof e.ok !== 'boolean' || !rec[e.s]) continue;
      k++; n[e.s]++; const big = whole(e), y = rec[e.s].get(e.i), fresh = big ? big.fresh : !y?.sure && y?.last !== e.d && met.get(e.i) !== e.d; if (at >= from) rank(e, y, big, fresh); // fresh: עוד לא הוכח, ולא תורגל או הוצג היום. מילה חדשה שזוכרים ביום אחר נחשבת, פעם אחת
      if (e.f) { const f = (finals[e.s + e.st] ??= {}); const g = (f[e.r] ??= { ok: 0, n: 0, of: e.f }); g.n++; if (e.ok) g.ok++; continue; }
      const m = rec[e.s]; let x = m.get(e.i); const z = recent.get(e.i) || []; z.push(e.ok); recent.set(e.i, z.slice(-5));
      if (!x) m.set(e.i, x = { id: e.i, n: 0, ok: 0, bad: 0, days: new Set(), games: new Set(), last20: [], conf: {}, level: 0 });
      if (e.st && e.src === 'base' && e.i[0] !== 'q' && !(e.i[0] === 's' && e.s !== 'w')) { const p = (probes[e.s + e.st] ??= { seen: new Set(), ok: 0, bad: 0 }); if (!p.seen.has(e.i) && p.seen.size < T.probe * probeOf(e.st)) { p.seen.add(e.i); e.ok ? p.ok++ : p.bad++; } }
      if (fresh && e.ok && !big) x.sure = true; x.n++; x.last = e.d; x.lastOk = e.ok; x.at = k; x.last20.push(e.ok); if (x.last20.length > T.ruleLast) x.last20.shift();
      (e.x || []).forEach(w => x.conf[w] = (x.conf[w] || 0) + 1);
      const kind = kindOf(e.i);
      if (e.ok) {
        x.ok++; x.days.add(e.d); x.games.add(gameOf(e.k)?.as || e.k);
        if (x.done) { if (x.doneDay !== e.d) { x.level = Math.min(x.level + 1, T.gaps.length - 1); x.doneDay = e.d; } }
        else if (kind === 'rule' ? x.last20.length >= T.ruleMin && x.days.size > 1 && x.last20.filter(Boolean).length / x.last20.length >= T.ruleOk
          : x.lapsed ? x.days.size >= T.backDays : kind === 'word' || kind === 'sound' ? x.days.size >= T.days && x.games.size >= T.games : x.days.size >= T.softDays) { x.done = x.ever = true; x.doneDay = e.d; x.level = 0; x.lapsed = false; }
      } else {
        x.bad++;
        if (kind === 'rule') { if (x.done && x.last20.filter(Boolean).length / x.last20.length < T.ruleOk) x.done = false; }
        else if (x.done && gameOf(e.k)?.hard) { x.level = 0; x.doneDay = e.d; }
        else if (x.done) { x.done = false; x.lapsed = true; x.days = new Set(); x.games = new Set(); }
      }
    }
    if (!hist) saved.set(log, { ix, n: log.length, lv: copy(lv), par: copy(par), heat: { ...heat } });
    // השלב הגבוה ביותר שכבר תורגל בו הרבה. כללים שנוספו לתוכן מאוחר יותר לא מחזירים לאחור ילד שכבר עבר
    function beyond(s) { const c = {}; for (const i of rec[s].keys()) { const t = ix.items.get(i)?.stage; if (t) c[t] = (c[t] || 0) + 1; } return Math.max(0, ...Object.keys(c).filter(t => c[t] >= 20).map(Number)); }
    function where(s) {
      const place = fix ? 0 : Math.min(ix.stages.length, Math.max(lv[s]?.place || 0, par[s + ':word']?.w >= 6 ? par[s + ':word'].place : 0)); // השלב הולך לפי המילים, גם כשתחום אחר חלש יותר
      let out = { n: ix.stages.length, all: true, part: 1 };
      for (const st of ix.stages) {
        if (st.n < place) continue; // הרמה כבר מעל השלב הזה
        const m = rec[s], can = st.core.filter(i => fits(ix.items.get(i), s)), got = can.filter(i => m.get(i)?.done).length;
        const rules = s === 'r' ? st.rules : [], rulesOk = rules.every(i => m.get(i)?.ever);
        const need = Math.ceil(Math.min(can.length * st.pass, T.most)), full = got >= need && rulesOk;
        const passed = Object.values(finals[s + st.n] || {}).some(f => f.n >= f.of && f.ok / f.n >= st.pass);
        const known = probe(s, st.n) === 'known';
        if ((known && (rulesOk || beyond(s) > st.n)) || passed) continue; // שלב שעברו נשאר מאחור גם כשמילים ממנו נשכחו, והן חוזרות לתרגול.
        // כללי הדקדוק נמדדים גם כשהמילים ידועות
        const steps = need + rules.length;
        out = { n: st.n, name: st.name, got: known ? Math.max(got, need) : got, need, of: can.length, part: Math.min(1, ((known ? need : Math.min(got, need)) + rules.filter(i => m.get(i)?.ever).length) / steps), ready: full, probing: probe(s, st.n) === 'open' };
        break;
      } return out;
    }
    function scores() { return Object.fromEntries([...'rlw'].map(s => [s, lv[s] ? levelNow(lv[s], ix, s) : 0])); }
    const stage = Object.fromEntries([...'rwl'].map(s => [s, where(s)])), score = Object.fromEntries([...'rlw'].map(s => [s, lv[s] ? levelNow(lv[s], ix, s) : 0]));
    if (fix) for (const s of 'rwl') lv[s] = { ...newLevel((lo(ix, fix) + lo(ix, fix + 1)) / 2, 3), w: 9 };
    if (hist && now) days.push({ d: now, ...score });
    return { rec, met, recent, stage, count: k, n, tales, probe, lv, par, heat, score, days, fix };
  }
  const fits = (it, s) => it.kind !== 'word' || s !== 'w' || canSpell(it);
  const canSpell = it => /^[a-z]{2,12}$/i.test(it.en) && it.en !== 'I';
  const canMiss = it => /^[a-z]{2,14}$/i.test(it.en) && it.en !== 'I';

  function can(it, g) {
    switch (g) {
      case 'pic': case 'race': return it.kind === 'word' || it.kind === 'sound';
      case 'pairs': case 'mem': return it.kind === 'word' || it.kind === 'sound';
      case 'hear': case 'dict': return it.kind === 'word' || it.kind === 'sound';
      case 'spell': return it.kind === 'sound' || it.kind === 'word' && canSpell(it);
      case 'miss': return it.kind === 'sound' || it.kind === 'word' && canMiss(it);
      case 'gap': return it.kind === 'rule' || it.kind === 'word' && it.ex?.length > 0;
      case 'sent': return it.kind === 'sent';
      case 'mean': case 'echo': return it.kind === 'sent' && !!it.he;
      case 'pop': return it.kind === 'word';
      case 'sort': return !!it.topic;
      case 'fix': return it.kind === 'rule' && it.id !== 'r:base/formal-informal'; // שם המשפטים תקינים, ורק הסגנון לא מתאים
      case 'type': case 'cross': return it.kind === 'word' && canSpell(it);
    }
    return false;
  }
  const lack = (x, today, k) => { // האם הגיע זמן החזרה
    const g = T.gaps[x.level]; return dayNo(today) - dayNo(x.doneDay) >= g || k - x.at >= g * T.perDay;
  };

  // מצב של פריט במיומנות אחת: new עוד לא נפגש, work בתרגול, due נרכש והגיע זמן לחזור עליו, done נרכש
  const stateOf = (cx, s, id) => { const x = cx.an.rec[s].get(id); return !x ? 'new' : !x.done ? 'work' : lack(x, cx.today, cx.an.count) ? 'due' : 'done'; };

  /* ---- מה זמין ללומד ---- */
  const live = kid => Object.keys(kid.packs || {}).filter(p => !kid.packs[p].paused); // פריט מושהה לא מתורגל
  const focusOf = kid => live(kid).filter(p => kid.packs[p].focus);
  const examOf = kid => focusOf(kid).filter(p => kid.packs[p].exam);
  // בהכנה למבחן: כמה דחוף לחזור על הפריט. עולה עם הזמן שעבר, ומהר יותר אחרי טעויות. מה שנרכש ממשיך לחזור
  const urge = (x, count) => !x ? 1e9 : (count - x.at + 1) * (1 + 2 * x.last20.slice(-5).filter(o => !o).length + (x.lastOk ? 0 : 3));
  function drill(cx, packs, s, g, n) {
    const m = cx.an.rec[s], u = i => urge(m.get(i), cx.an.count), ids = uniq(packs.flatMap(p => pool(cx, p, s, g))), old = mix(ids.filter(i => m.has(i))).sort((a, b) => u(b) - u(a)), fresh = ids.filter(i => !m.has(i));
    const out = old.slice(0, n - Math.min(4, fresh.length)); out.push(...fresh.slice(0, n - out.length)); out.push(...old.filter(i => !out.includes(i)).slice(0, n - out.length));
    if (g === 'gap') for (let k = 1; k < 4; k++) for (const i of ids) if (out.length < n && i[0] === 'r' && cx.ix.items.get(i).list.length > k) out.push(i); // לכלל דקדוק יש הרבה תרגילים
    return out;
  }
  function talesFor(cx, g) { // בלי משחק: כל מה שפתוח בקריאה או בשמיעה
    const { ix, kid, an } = cx, ex = examOf(kid).filter(p => ix.sources[p]?.tales.length), f = ex.length ? ex : focusOf(kid).filter(p => ix.sources[p]?.tales.length);
    let list = f.flatMap(p => ix.sources[p].tales);
    if (!list.length) list = live(kid).filter(p => ix.sources[p]).flatMap(p => ix.sources[p].tales);
    const now = g ? partStage(cx, GAMES[g].s, 'quest') : Math.max(an.stage.r.n, an.stage.l.n);
    if (!f.length) list = [...list, ...ix.sources.base.tales.filter(t => t.stage <= now)];
    return [...list].sort((a, b) => (an.tales[a.key] || '').localeCompare(an.tales[b.key] || '') || (b.at ?? b.stage ?? 999) - (a.at ?? a.stage ?? 999)); // קודם מה שעוד לא נקרא, ומהשלב הנוכחי
  }
  function pool(cx, src, s, g) {
    const { ix, an } = cx, m = an.rec[s];
    let ids = ix.sources[src]?.items || [];
    if (src === 'base') { const now = g === 'mean' || g === 'echo' || g === 'sent' ? partStage(cx, s, 'sent') : an.stage[s].n; ids = ids.filter(i => ix.items.get(i).stage <= now || m.has(i)); }
    ids = ids.filter(i => can(ix.items.get(i), g));
    if (s === 'w' && (cx.kid.skills.r || cx.kid.skills.l) && g !== 'sent') { // כותבים רק מה שכבר נפגש בקריאה או בשמיעה
      const past = i => src === 'base' && 'rl'.split('').some(z => cx.kid.skills[z] && (an.stage[z].all || ix.items.get(i).stage < an.stage[z].n));
      const met = ids.filter(i => m.has(i) || past(i) || ['r', 'l'].some(z => an.rec[z].get(i)?.ok));
      if (met.length >= 4 && met.some(i => !m.get(i)?.done)) return met;
    }
    return ids;
  }
  function split(cx, src, s, g) {
    const { an, ix, today } = cx, m = an.rec[s], ids = pool(cx, src, s, g), P = ['mean', 'echo', 'sent'].includes(g) ? partStage(cx, s, 'sent') : 0, st = P && P !== an.stage[s].n ? { ...an.stage[s], n: P, probing: false } : an.stage[s];
    const out = { due: [], learn: [], sure: [], fresh: [], did: [], rest: [] }, low = src === 'base' ? st.n - 2 : 0;
    for (const i of ids) {
      const x = m.get(i), it = ix.items.get(i);
      if (!x) (src !== 'base' || it.stage === st.n ? out.fresh : out.rest).push(i);
      else if (x.done) (lack(x, today, an.count) && (it.stage >= low || x.bad || !low) ? out.due : out.rest).push(i); // מילה קלה שאף פעם לא טעו בה לא חוזרת אצל מי שכבר הרבה מעליה
      else if (x.lastOk && !x.ever && src === 'base' && it.stage < st.n) out.rest.push(i); // שלב שכבר עברו: חוזרים רק למה שנכשל או נשכח
      else if (x.lastOk && x.last === today) out.did.push(i); else if (!x.bad && src === 'base' && !an.met.has(i) && it.kind !== 'rule') out.sure.push(i); else out.learn.push(i); // sure: ידע את זה עוד לפני שלמד כאן, ולכן קודם באים דברים חדשים
    }
    const age = i => m.get(i)?.at || 0;
    out.learn.sort((a, b) => (m.get(a).lastOk - m.get(b).lastOk) || age(a) - age(b)); out.did.sort((a, b) => age(a) - age(b)); out.due.sort((a, b) => age(a) - age(b));
    if (src === 'base') { if (st.probing) out.fresh = mix(out.fresh); else { const o = new Map(ix.stages[st.n - 1].core.map((i, k) => [i, k])); out.fresh.sort((a, b) => (ix.items.get(a).at ?? 0) - (ix.items.get(b).at ?? 0) || (o.get(a) ?? 0) - (o.get(b) ?? 0)); } }
    out.rest = mix(out.rest).filter(i => i[0] !== 'r' || m.has(i) || !ix.items.get(i).stage || ix.items.get(i).stage >= st.n); if (src === 'base') out.rest.sort((a, b) => Math.max(ix.items.get(b).stage, low) - Math.max(ix.items.get(a).stage, low)); return out;
  }
  function weave(lists) { const o = []; for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => i < l.length && o.push(l[i])); return o; }
  function pick(cx, g, n = T.round) {
    const s = GAMES[g].s, { kid, ix } = cx, got = [];
    const take = (a, k) => { for (const i of a) { if (k <= 0 || got.length >= n) break; if (!got.includes(i)) { got.push(i); k--; } } };
    const f = focusOf(kid).filter(p => ix.sources[p]), ex = examOf(kid).filter(p => ix.sources[p]); if (ex.length) got.push(...drill(cx, ex, s, g, n));
    if (f.length) {
      const q = f.map(p => split(cx, p, s, g)), all = k => weave(q.map(x => x[k]));
      take(all('learn'), n - 2); take(all('fresh'), n); take(all('sure'), n); take(all('due'), 2); take(all('did'), n);
    }
    if (got.length < n) {
      const srcs = f.length ? ['base'] : ['base', ...live(kid).filter(p => ix.sources[p])];
      const q = srcs.map(p => split(cx, p, s, g)), all = k => weave(q.map(x => x[k]));
      const learn = all('learn'), busy = learn.length + all('did').length;
      if (!f.length && g === 'gap') { take(repair(cx), 3); const due = i => i[0] === 'r' && !cx.an.rec.r.get(i)?.ever; take([...q[0].learn, ...q[0].did, ...q[0].fresh, ...q[0].rest].filter(due), 5); } // כללי הדקדוק נלמדים רק כאן, ובלעדיהם אין מעבר שלב
      if (!f.length && cx.an.stage[s].probing) take(q[0].fresh, 5); // תחילת שלב: בודקים מהר אם הוא כבר ידוע
      // מי שמתקשה עכשיו מקבל בכל סבב גם דברים שכבר הצליח בהם, ופחות חדשים, כדי שרוב התשובות יהיו הצלחות. מה שנכשל חוזר, אבל לא הכול יחד
      const tired = !f.length && !cx.up && cx.an.lv[s]?.w >= 6 && cx.an.lv[s].win < .82, ok = i => cx.an.rec[s].get(i)?.lastOk; if (tired) { take([...all('did').filter(ok), ...learn.filter(ok), ...all('due').filter(ok), ...all('sure'), ...all('rest').filter(ok)], Math.ceil((n - got.length) / 2)); take(learn.filter(i => !ok(i)), 3); }
      take(all('due'), 3); take(learn, busy >= T.active ? n : 5); take(all('fresh'), busy >= T.active * 2 ? 0 : n); take(all('sure'), n); take(learn, n); take(all('did'), n); take(all('rest'), n); take(all('fresh'), n);
    }
    return mix(got).map(i => ix.items.get(i));
  }
  // משחקים שמתרגלים רק מה שכבר נפגש: קודם מה שעוד לא יציב, ומה שלא חזר הכי הרבה זמן. חומר של מיקוד בא לפני השאר
  const KNOWN = { mem: 4, sort: 6, fix: 2, type: 4, cross: 8 };
  function known(cx, g, n) { // כשעוד אין מספיק פריטים שנפגשו, משלימים מהשלב של הילד, כדי שכל משחק תמיד ייפתח
    const l = met(cx, g, n); if (l.length >= Math.min(n, KNOWN[g] + 2) || g === 'mem' && l.length >= n) return l; const { ix, an } = cx, s = GAMES[g].s, top = an.stage[s].n, have = new Set(l.map(i => i.id));
    return [...l, ...mix(ix.sources.base.items.map(i => ix.items.get(i)).filter(i => !have.has(i.id) && i.stage <= top && can(i, g))).sort((a, b) => b.stage - a.stage)].slice(0, Math.max(l.length, Math.min(n, KNOWN[g] * (g === 'sort' ? 20 : 2))));
  }
  function met(cx, g, n) {
    const { ix, an, kid } = cx, s = GAMES[g].s, m = an.rec[s], f = focusOf(kid).filter(p => ix.sources[p]), ex = examOf(kid).filter(p => ix.sources[p]);
    const past = i => { const t = ix.items.get(i).stage, now = an.stage[s].n; return t && t < now && t >= now - 2 && (an.lv?.[s]?.place || 0) > 1; }; // שלבים שהרמה כבר עברה
    const seen = i => past(i) || (g === 'fix' ? m.has(i) : s === 'w' ? m.get(i)?.ok : 'rwl'.split('').some(z => an.rec[z].get(i)?.ok));
    const rank = i => { const x = m.get(i); return !x ? 1 : !x.done ? (x.lastOk && x.last === cx.today ? 2 : 0) : lack(x, cx.today, an.count) ? 1 : 3; }, age = i => m.get(i)?.at || 0;
    const from = (srcs, exam) => { const ids = uniq(srcs.flatMap(p => ix.sources[p].items)).filter(i => can(ix.items.get(i), g) && seen(i)); return mix(ids).sort(exam ? (a, b) => urge(m.get(b), an.count) - urge(m.get(a), an.count) : (a, b) => rank(a) - rank(b) || age(a) - age(b)); };
    return uniq([...from(ex, 1), ...from(f), ...from(['base', ...live(kid).filter(p => ix.sources[p])])]).slice(0, n).map(i => ix.items.get(i));
  }
  function sorts(cx) { // שלושה סלים שלא קרובים מדי זה לזה, ומילים מעורבבות מכולם
    const { topics } = cx.ix, most = heatOf(cx, 'sort') > 1 ? 4 : 3, all = known(cx, 'sort', 400), by = topics.map(t => ({ t, l: all.filter(i => i.topic === t.id) })).filter(x => x.l.length > 1), top = all.slice(0, 40), got = [];
    for (const x of mix(by).sort((a, b) => top.filter(i => i.topic === b.t.id).length - top.filter(i => i.topic === a.t.id).length + (Math.random() - .5) * 6)) if (got.length < most && !got.some(y => (y.t.not || []).includes(x.t.id) || (x.t.not || []).includes(y.t.id))) got.push(x);
    if (got.length < 2) return null; const items = mix(got.flatMap(x => x.l.slice(0, 3))); return items.length < 5 ? null : { bins: got.map(x => x.t), items };
  }
  function fixes(cx, n = 6) { // כמה כללים לסירוגין, כי ההבדל ביניהם הוא מה שלומדים. קודם מה שנכשלים בו
    const l = uniq([...(focusOf(cx.kid).length ? [] : repair(cx).slice(0, 2).map(i => cx.ix.items.get(i)).filter(i => can(i, 'fix'))), ...known(cx, 'fix', 4)], i => i.id).slice(0, 4), out = []; for (let i = 0; l.length && out.length < n; i++) out.push(l[i % l.length]); return out;
  }
  function round(cx, g) { // הפריטים של סבב אחד
    if (g === 'fix') return fixes(cx); if (g === 'type') return mix(known(cx, g, T.round)); if (g === 'mean' || g === 'echo' || g === 'sent') return pick(cx, g).slice(0, 6); return pick(cx, g);
  }
  function open(cx) { // המשחקים שיש להם עכשיו מה להציע
    const { kid, sound } = cx;
    return Object.keys(GAMES).filter(g => {
      const s = GAMES[g].s; if (!kid.skills[s] || s === 'l' && !sound || !cx.up && GAMES[g].from && fit(cx, g) === 'hard') return false;
      if (g === 'story' || g === 'tale') return talesFor(cx, g).length > 0;
      if (g === 'sort') return !!sorts(cx); if (g === 'mem') return !!cards(cx); if (KNOWN[g]) return known(cx, g, KNOWN[g]).length >= KNOWN[g];
      const need = g === 'pairs' ? 4 : g === 'pop' ? 5 : ['sent', 'gap', 'mean', 'echo'].includes(g) ? 3 : 2;
      return [...focusOf(kid), 'base', ...live(kid)].some(p => pool(cx, p, s, g).length >= need) && (!['gap', 'sent', 'mean', 'echo'].includes(g) || pick(cx, g).length >= need);
    });
  }
  function best(cx, games, log) { // ההצעה הראשית: מיומנות שלא תורגלה לאחרונה, ובה המשחק שחיכה הכי הרבה, וסיפור כשיש מיקוד בסיפור
    const last = {}, use = {}; log.forEach((e, i) => { if (e.k) { const g = e.g || e.k; last[g] = i + 1; if (GAMES[g]) use[GAMES[g].s] = i + 1; } });
    const f = focusOf(cx.kid).some(p => cx.ix.sources[p]?.tales.length);
    const st = cx.an.stage, on = [...'rwl'].filter(s => cx.kid.skills[s] && (s !== 'l' || cx.sound)), top = Math.max(...on.map(s => st[s].n));
    const lag = g => { const x = st[GAMES[g].s]; return Math.min(60, (top - x.n) * 20) + (g === 'gap' && x.got >= x.need && !x.ready && !x.all ? 30 : 0); }; // מיומנות שנשארה מאחור, או כללים שחוסמים את המעבר, מוצעים קודם
    const thin = weak(cx).slice(0, 3), need = g => { const i = thin.findIndex(x => x.s === GAMES[g].s && x.kind === partOf(g)); return i < 0 ? 0 : 90 - i * 25; }, open1 = met1 => KNOWN[met1] && met(cx, met1, KNOWN[met1]).length < KNOWN[met1]; // נקודות התורפה קודם. משחק מהזיכרון לא מוצע לפני שיש מה לזכור
    const w = g => (open1(g) ? 5000 : 0) - (f ? 0 : need(g)) + (last[g] || 0) + 2 * (use[GAMES[g].s] || 0) + (KNOWN[g] ? 250 : GAMES[g].plus && g !== 'pop' ? 120 : 0) - (f && (g === 'story' || g === 'tale') ? 40 : 0) - (f ? 0 : lag(g));
    const g = games.filter(x => x !== 'mem' && fit(cx, x) === 'now'); // קלפי זיכרון הם הפוגה, ולכן הם לא ההצעה הראשית
    return (g.length ? g : [...games]).sort((a, b) => w(a) - w(b))[0];
  }

  /* ---- המשחקים הקלאסיים ---- */
  // מאגר המילים למשחקי אותיות, מהמתאימה ביותר: קודם מיקוד של ההורה, אחר כך השלב של הילד ומעט מתחתיו. מה שכבר הצליח היום נדחה לסוף
  function bank(cx, { min = 3, max = 7, ok } = {}) {
    const { ix, an, kid, today } = cx, s = kid.skills.w ? 'w' : 'r', z = an.lv[s], sure = an.fix || cx.up || !(z?.w >= 8 && z.sd > 6), now = sure ? partStage(cx, s, 'word') : stageAt(ix, z.mean - 1), m = an.rec[s], f = focusOf(kid).filter(p => ix.sources[p]), hot = new Set(f.flatMap(p => ix.sources[p].items)), on = new Set(['base', ...live(kid).filter(p => ix.sources[p])].flatMap(p => ix.sources[p].items));
    const sore = (id, m) => { const x = m.get(id); return x && !x.done && !x.lastOk || ['r', 'l'].some(o => o !== s && (y => y && !y.done && !y.lastOk)(an.rec[o].get(id))); }; // מה שלא הצליח בפעם האחרונה, בכל מיומנות, חוזר קודם
    const rank = i => { const x = m.get(i.id), gap = i.stage ? now - i.stage : 0; return (hot.has(i.id) ? -9 : 0) + (gap < 0 ? 12 - gap * 4 : Math.min(gap, 4) * 1.2) + (x?.lastOk && x.last === today ? 6 : sore(i.id, m) ? -5 : x?.done && lack(x, today, an.count) ? -2 : 0) + Math.random() * 3; };
    const l = uniq([...on].map(i => ix.items.get(i)).filter(i => i.kind === 'word' && /^[a-z]+$/.test(i.en) && i.en.length >= min && i.en.length <= max && (!ok || ok(i))).map(i => [rank(i), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), i => i.en);
    if (hot.size || cx.up || !(z?.w >= 6 && z.win < .74)) return l; const won = l.filter(i => m.get(i.id)?.lastOk), other = l.filter(i => !m.get(i.id)?.lastOk), o = Math.random() < .5 ? 1 : 0; // מי שמתקשה מקבל בערך חצי מהמילים ממה שכבר הצליח בו
    return Array.from({ length: Math.max(won.length, other.length) }, (_, i) => o ? [won[i], other[i]] : [other[i], won[i]]).flat().filter(Boolean);
  }
  const classics = cx => Object.keys(CLASSIC).filter(g => cx.kid.skills[CLASSIC[g].s]);
  // שאלות קצרות מכל המשחקים הפתוחים, בשביל קלף השאלה. used: מה שכבר נשאל במשחק הזה
  const ASKS = ['pic', 'race', 'gap', 'mean', 'fix', 'hear', 'dict', 'spell', 'miss', 'sent', 'type', 'echo'], asks = cx => open(cx).filter(g => ASKS.includes(g));
  function quiz(cx, used) {
    const low = weak(cx).slice(0, 2), first = g => low.some(x => x.s === GAMES[g].s && x.kind === partOf(g)) && Math.random() < .5 ? 0 : 1; // נקודות התורפה נשאלות יותר
    for (const g of [...mix(asks(cx).filter(g => !used.last?.includes(g))).map(g => [first(g), g]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ...asks(cx)]) {
      const it = seek(cx, g, used) || round(cx, g).find(i => !used.has(i.id)); if (!it) continue; used.add(it.id); used.last = [g, ...(used.last || [])].slice(0, 3); return ask(cx, it, g);
    } used.clear(); return asks(cx).length ? quiz(cx, used) : null;
  }

  /* ---- בניית שאלה ---- */
  const heSame = (a, b) => { const p = s => s.split(/,| או /).map(x => x.trim()); return p(a).some(x => p(b).includes(x)); };
  const kin = (a, b) => { const p = s => s.split(/,| או /).map(x => x.trim()).filter(Boolean), y = p(b); return p(a).some(x => y.some(z => x.startsWith(z + ' ') || z.startsWith(x + ' '))); }; // ללכת, וללכת ברגל: קרוב מדי בשביל תשובה שגויה
  const CLASH = [['c', 'k', 'q'], ['a', 'u'], ['v', 'w'], ['ee', 'ea'], ['ai', 'ay'], ['oa', 'ow'], ['ou', 'ow'], ['oi', 'oy'], ['ir', 'ur', 'er'], ['ck', 'c', 'k']];
  const clash = (a, b) => a === b || CLASH.some(c => c.includes(a) && c.includes(b));
  const near = (a, b) => { // דמיון בין מילים, להסחות באוזן חדה
    if (a === b) return 99; const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n];
  };
  function others(cx, it, n, how) {
    const { ix, an } = cx, s = how.s, conf = an.rec[s].get(it.id)?.conf || {}, top = Math.max(1, ...Object.values(an.stage).map(x => x.n));
    const all = [...ix.items.values()].filter(o => o.kind === it.kind && o.id !== it.id && norm(o.en) !== norm(it.en) && !(it.kind === 'word' && kin(o.he, it.he)) && (it.kind === 'sound' ? !clash(o.en, it.en) && o.stage <= (it.stage || top) && (o.en.length > 1) === (it.en.length > 1) : !heSame(o.he, it.he)));
    const mine = all.filter(o => !o.stage || o.stage <= Math.max(top, it.stage || 1));
    const src = mine.length >= n ? mine : all;
    const like = o => (conf[o.en] ? -5 : 0) + (how.near ? near(o.en, it.en) + Math.random() * .9 : (o.stage === it.stage ? 0 : .6) + (it.ex && how.type ? (o.id.split('|')[1] === it.id.split('|')[1] ? 0 : 1) : 0) + (how.pic && !(o.pic || o.img) ? 2 : 0) + Math.random() * 2);
    const out = [], ranked = src.map(o => [like(o), o]).sort((a, b) => a[0] - b[0]);
    for (const [, o] of ranked) { if (out.length === n) break; if (!out.some(p => norm(p.en) === norm(o.en) || (it.kind === 'sound' ? clash(p.en, o.en) || p.he === o.he : heSame(p.he, o.he)))) out.push(o); }
    return out;
  }
  const face = it => ({ v: it.en, pic: it.pic, img: it.img, he: it.he });
  const shortKw = (it, ix) => [...it.kw].sort((a, b) => a.length - b.length)[0];
  // h: דרגת הקושי, מאפס עד ארבע. ככל שהיא עולה יש פחות רמזים, יותר אפשרויות ואפשרויות דומות יותר, ובכתיבה פחות אותיות מוכנות
  function ask(cx, it, g, h = heatOf(cx, g)) {
    const { ix } = cx, s = GAMES[g].s, q = { g, s, it, id: it.id, ans: it.en, en: it.en, he: it.he, hd: h }, more = h > 3 ? 5 : h > 1 ? 4 : 3, bare1 = o => h ? { v: o.en, he: o.he } : face(o), close = h > 1 ? { near: 1 } : {};
    const sound = it.kind === 'sound', letter = sound && it.en.length === 1;
    const opt = (list, f) => mix([it, ...list]).map(f);
    if (it.kind === 'rule') {
      const used = cx.usedEx ??= new Set(); if (it.list.every(e => used.has(it.id + e.en))) it.list.forEach(e => used.delete(it.id + e.en));
      const left = it.list.filter(e => !used.has(it.id + e.en)), e = mix(left.length ? left : it.list)[0]; used.add(it.id + e.en);
      const a = /\[([^\]]+)\]/.exec(e.en)[1];
      if (g === 'fix') { // המשפט מוצג עם טעות אחת. קודם מוצאים אותה, ואז בוחרים מה מתאים במקומה
        const bad = mix(e.wrong)[0], [l, r] = e.en.split(/\[[^\]]+\]/), cut = (x, b) => x.trim().split(/\s+/).filter(Boolean).map(v => ({ v, b })), tail = /^[^\s]+/.exec(r)?.[0] || '';
        const toks = [...cut(l), ...cut(bad + tail, 1), ...cut(r.slice(tail.length))];
        return { ...q, type: 'spot', title: 'איפה הטעות במשפט?', ...veil(h, e.he), say: plain(e.en), ans: a, en: l + bad + r, right: plain(e.en), bad, he: e.he, rule: it, toks, opts: mix([a, ...e.wrong.filter(v => v !== bad)]).map(v => ({ v, en: v })) };
      }
      return { ...q, type: 'choice', title: 'מה חסר במשפט?', gap: e.en, ...veil(h, e.he), say: plain(e.en), ans: a, en: plain(e.en), he: e.he, rule: it, opts: mix([a, ...e.wrong]).map(v => ({ v, en: v })) };
    }
    if (it.kind === 'quest') {
      if (it.events) return { ...q, type: 'order', title: 'מה קרה קודם?', tokens: it.events.map(e => e.en), hes: it.events.map(e => e.he), ans: it.events.map(e => e.en).join(' / ') };
      if (it.blank) return { ...q, type: 'choice', title: 'איזו מילה הייתה במשפט?', gap: it.blank.en, he: undefined, say: plain(it.blank.en), ans: it.blank.ans, en: plain(it.blank.en), opts: mix([it.blank.ans, ...mix(it.blank.wrong).slice(0, 3)]).map(v => ({ v, en: v })), from: it.from };
      if (it.tf) return { ...q, type: 'choice', title: 'נכון או לא נכון?', ask: it.tf.en, askHe: it.tf.he, why: it.tf.why_he, ans: it.tf.true ? 'True' : 'False', opts: [{ v: 'True', he: 'נכון' }, { v: 'False', he: 'לא נכון' }], from: it.from };
      return { ...q, type: 'choice', ask: it.q.ask.en, askHe: it.q.ask.he, why: it.q.why_he, ans: it.q.answer.en, wide: 1, opts: mix([it.q.answer, ...it.q.wrong]).map(o => ({ v: o.en, en: o.en, tip: o.he })), from: it.from };
    }
    if (it.kind === 'sent') {
      if (g === 'mean') return { ...q, type: 'choice', title: 'מה כתוב כאן?', line: it.en, flash: h > 1 ? Math.round((1500 + it.en.split(' ').length * 550) * (h > 3 ? .5 : h > 2 ? .7 : 1)) : 0, say: it.en, aud: it.aud, ans: it.he, wide: 1, opts: mix([it, ...unlike(cx, it, h > 2 ? 4 : 3, h)]).map(o => ({ v: o.he, he: o.he })) };
      const tok = it.en.split(' '); if (g === 'echo') return { ...q, type: 'build', title: 'מקשיבים למשפט, ובונים אותו', audio: it.en, aud: it.aud, after: it.he, tokens: tok, chips: mix([...tok, ...(h ? decoys : extra)(cx, tok, 2 + h)]), sep: ' ', say: it.en, quick: h > 2 };
      let m = mix(tok); for (let i = 0; i < 9 && m.join() === tok.join(); i++) m = mix(tok); if (h) m = mix([...m, ...decoys(cx, tok, h)]);
      return { ...q, type: 'build', title: h ? 'בונים את המשפט. יש כאן גם מילים מיותרות' : 'מסדרים את המילים למשפט', he2: it.he, tokens: tok, chips: m, sep: ' ', say: it.en, aud: it.aud };
    }
    if (sound) {
      const kw = g === 'hear' || g === 'dict' ? mix(it.kw)[0] : shortKw(it, ix), w = ix.word(kw), wr = others(cx, it, 3, { s });
      if (g === 'pic') return { ...q, type: 'choice', title: letter ? 'איזה צליל עושה האות?' : 'איזה צליל עושות האותיות יחד?', big: it.en, opts: opt(wr, o => ({ v: o.en, he: o.he })) };
      if (g === 'race') return { ...q, type: 'choice', title: 'איזו אות עושה את הצליל הזה?', bigHe: it.he, opts: opt(wr, o => ({ v: o.en, en: o.en })) };
      if (g === 'hear') return { ...q, type: 'choice', title: letter ? (it.en === 'x' ? 'מקשיבים למילה. איזו אות נשמעת בסוף?' : 'מקשיבים למילה. באיזו אות היא מתחילה?') : 'מקשיבים למילה. אילו אותיות יש בה?', audio: kw, opts: opt(wr, o => ({ v: o.en, en: o.en })) };
      if (g === 'dict') {
        if (letter) return { ...q, type: 'choice', title: 'איזו אות נשמעה?', audio: it.en.toUpperCase(), opts: opt(others(cx, it, 3, { s, near: 0 }), o => ({ v: o.en, en: o.en.toUpperCase() + ' ' + o.en })) };
        return { ...q, type: 'choice', title: 'איזו מילה נשמעה?', audio: kw, ans: kw, opts: mix([kw, ...wr.map(o => mix(o.kw)[0])]).map(v => ({ v, en: v })) };
      }
      const gap = kw.replace(it.en, '\u0000');
      if (g === 'miss') return { ...q, type: 'choice', title: letter ? 'איזו אות ברחה מהמילה?' : 'אילו אותיות ברחו מהמילה?', gapWord: gap, pic: w?.pic, he2: w?.he, audioHint: kw, say: kw, opts: opt(wr, o => ({ v: o.en, en: o.en })) };
      return build(q, kw, w, it, 0);
    }
    // מילה
    const show = { pic: it.pic, img: it.img, he2: it.he }, drawn = it.pic || it.img;
    if (g === 'sort') { const bins = cx.bins?.some(t => t.id === it.topic) ? cx.bins : [ix.topics.find(t => t.id === it.topic), ...ix.topics.filter(t => t.id !== it.topic).slice(0, 2)]; return { ...q, type: 'choice', title: 'לאיזה סל שייכת המילה?', big: it.en, say: it.en, aud: it.aud, after: it.he, ans: it.topic, bins: 1, opts: bins.map(t => ({ v: t.id, he: t.he, pic: t.pic })) }; }
    if (g === 'pop') return { ...q, type: 'choice', title: 'איזה בלון מתאים למה ששמעת?', audio: it.en, aud: it.aud, sky: 1, quick: h > 2, opts: opt(others(cx, it, h > 1 ? 5 : 4, { s, pic: !h }), bare1) };
    if (g === 'type') return { ...q, he2: it.he, ...(h ? {} : show), type: 'type', title: 'כותבים את המילה באנגלית', tokens: [...it.en], say: it.en, aud: it.aud, audioHint: h > 2 ? undefined : it.en };
    if (g === 'pic') return { ...q, ...show, ...(h && drawn ? { he2: undefined } : {}), type: 'choice', title: it.pic || it.img ? 'מה רואים בתמונה?' : 'איך כותבים באנגלית?', say: it.en, aud: it.aud, opts: opt(others(cx, it, more, { s, type: 1, ...close }), o => ({ v: o.en, en: o.en })) };
    if (g === 'race') return { ...q, type: 'choice', title: 'מה פירוש המילה?', big: it.en, opts: opt(others(cx, it, more, { s, type: 1, ...(h > 2 ? close : {}) }), bare1) };
    if (g === 'hear') return { ...q, type: 'choice', title: h ? 'מקשיבים, ובוחרים את הפירוש' : 'מקשיבים, ובוחרים את הציור', audio: it.en, aud: it.aud, quick: h > 2, opts: opt(others(cx, it, more, { s, pic: !h, ...close }), bare1) };
    if (g === 'dict') return { ...q, type: 'choice', title: 'איזו מילה נשמעה?', audio: it.en, aud: it.aud, quick: h > 2, opts: opt(others(cx, it, more, { s, near: 1 }), o => ({ v: o.en, en: o.en })) };
    if (g === 'gap') { const e = mix(it.ex)[0], a = /\[([^\]]+)\]/.exec(e.en)?.[1] || it.en, cap = /^[A-Z]/.test(a) && e.en.startsWith('['); return { ...q, type: 'choice', title: 'איזו מילה חסרה?', gap: e.en, ...veil(h, e.he || it.he), ans: a, say: plain(e.en), opts: mix([a, ...others(cx, it, more, { s, type: 1 }).map(o => cap ? o.en[0].toUpperCase() + o.en.slice(1) : o.en)]).map(v => ({ v, en: v })) }; }
    if (g === 'miss') {
      if (h > 1) return fill(q, it, show, h); const L = it.en, ps = [...L].map((_, i) => i).filter(i => /[a-z]/i.test(L[i])), v = ps.filter(i => 'aeiou'.includes(L[i].toLowerCase())), p = mix(v.length && Math.random() < .6 ? v : ps)[0], a = L[p].toLowerCase();
      const grp = 'aeiou'.includes(a) ? 'aeiou' : 'bdpgtkmnlrsfh'; const wrong = mix([...grp].filter(c => c !== a && !spells(cx, L.slice(0, p) + c + L.slice(p + 1), it))).slice(0, h ? 4 : 3);
      return { ...q, ...show, type: 'choice', title: 'איזו אות ברחה מהמילה?', gapWord: L.slice(0, p) + '\u0000' + L.slice(p + 1), ans: a, audioHint: it.en, aud: it.aud, say: it.en, opts: mix([a, ...wrong]).map(x => ({ v: x, en: x })) };
    }
    return h > 2 ? { ...q, ...show, type: 'type', title: 'כותבים את המילה באנגלית', tokens: [...it.en], say: it.en, aud: it.aud, audioHint: it.en } : build(q, it.en, it, it, h * 2);
  }
  const veil = (h, he) => h ? { lift: he } : { he2: he }; // התרגום מוצג רק למי שמבקש אותו
  function fill(q, it, show, h) { // האות שברחה, בדרגות הגבוהות: כמה אותיות חסרות, וכותבים אותן
    const L = [...it.en], n = h > 3 ? L.length - 1 : h > 2 ? Math.ceil(L.length / 2) : Math.min(2, L.length - 1), gone = mix(L.map((_, i) => i).slice(h > 3 ? 1 : 0)).slice(0, n);
    return { ...q, ...show, type: 'type', title: n > 1 ? 'אילו אותיות ברחו מהמילה?' : 'איזו אות ברחה מהמילה?', tokens: L, given: L.map((_, i) => i).filter(i => !gone.includes(i)), say: it.en, aud: it.aud, audioHint: it.en };
  }
  function unlike(cx, it, n, hard) { // תרגומים של משפטים אחרים, קודם כאלה שיש להם מילים משותפות. hard: ובאותו אורך ובאותו גובה, כדי שלא ינחשו לפי המראה
    const w = new Set(norm(it.en).replace(/[^a-z' ]/g, '').split(' ')), top = Math.max(it.stage || 1, ...'rwl'.split('').map(s => cx.an.stage[s].n)), out = [];
    const all = [...cx.ix.items.values()].filter(o => o.kind === 'sent' && o.id !== it.id && o.he && (!o.stage || o.stage <= top)).map(o => { const l = norm(o.en).replace(/[^a-z' ]/g, '').split(' '); return [l.filter(x => w.has(x)).length / Math.max(l.length, w.size) + Math.random() * .25 - (hard ? Math.abs(l.length - w.size) * .06 + Math.abs((o.stage || 1) - (it.stage || o.stage || 1)) * .12 : 0), o]; }).sort((a, b) => b[0] - a[0]);
    for (const [, o] of all) { if (out.length === n) break; if (![it, ...out].some(p => bare(p.he) === bare(o.he) || heSame(p.he, o.he))) out.push(o); } return out;
  }
  function twists(cx, tok, n) { // צורות אחרות של הפעלים שבמשפט, כמו decide מול decided
    const have = new Set(tok.map(t => norm(t).replace(/[^a-z']/g, ''))), out = [];
    for (const t of have) for (const r of t.length > 3 && !small(t) ? roots(t) : []) { const w = cx.ix.items.get('w:' + r + '|verb'); if (!w) continue; const end = /[^aeiou][aeiou][^aeiouwxy]$/.test(r) ? [] : [r.replace(/e$/, '') + 'ing', /[^aeiou]y$/.test(r) ? r.slice(0, -1) + 'ies' : /(s|x|z|ch|sh|o)$/.test(r) ? r + 'es' : r + 's']; out.push(mix([r, ...end]).find(x => !have.has(x))); break; }
    return mix(out.filter(Boolean)).slice(0, n);
  }
  function decoys(cx, tok, n) { const a = twists(cx, tok, n); return [...a, ...extra(cx, tok, n - a.length)]; }
  function extra(cx, tok, n) { // מילים מיותרות ל"משפט באוזן", שלא נשמעות כמו מילה מהמשפט
    const t = tok.map(x => norm(x).replace(/[^a-z']/g, '')), out = [], top = Math.max(...'rwl'.split('').map(s => cx.an.stage[s].n));
    for (const o of mix([...cx.ix.items.values()].filter(o => o.kind === 'word' && /^[a-z]{2,8}$/.test(o.en) && (o.stage || 1) <= top))) { if (out.length === n) break; if (![...t, ...out].some(x => near(x, o.en) < 3)) out.push(o.en); } return out;
  }
  // אות אחרת שנותנת מילה אמיתית אחרת מהמאגר לא תוצע כטעות
  const spells = (cx, w, it) => { const o = cx.ix.word(w); return o && heSame(o.he, it.he); };
  function build(q, en, w, it, junk) { // junk: כמה אותיות מיותרות
    const tok = [...en]; let m = mix(tok); for (let i = 0; i < 9 && m.join() === tok.join(); i++) m = mix(tok); if (junk) m = mix([...m, ...mix([...'aeioutrsnldmpc'].filter(c => !tok.includes(c))).slice(0, junk)]);
    return { ...q, type: 'build', title: junk ? 'בונים את המילה. יש כאן גם אותיות מיותרות' : 'בונים את המילה', pic: w?.pic, img: w?.img, he2: w?.he, tokens: tok, chips: m, sep: '', say: en, aud: it.aud, audioHint: en, ans: en };
  }
  function pairs(cx, n = 5 + Math.min(3, heatOf(cx, 'pairs')), from = pick(cx, 'pairs', n * 2 + 2)) {
    const h = heatOf(cx, 'pairs'), l = []; for (const it of from) { if (l.length === n) break; if (l.some(o => o.kind !== it.kind || heSame(o.he, it.he) || norm(o.en) === norm(it.en) || o.kind === 'sound' && (clash(o.en, it.en) || (o.en.length > 1) !== (it.en.length > 1)))) continue; l.push(it); }
    return l.map(it => ({ it, id: it.id, en: it.en, other: it.kind === 'sound' ? (it.en.length === 1 ? { en: it.en.toUpperCase() } : (w => ({ pic: w?.pic, he: w?.he || it.he }))(it.kw.map(cx.ix.word).find(w => w?.pic) || cx.ix.word(it.kw[0]))) : h ? { he: it.he } : face(it), hd: h }));
  }
  // זוגות של משמעות לקלפי הזיכרון: הפכים, או מילים קרובות. tw: Twins. רק מילים שכבר מוכרות, ובלי שתי מילים מזוגות שונים שמתאימות זו לזו
  function twins(cx, tw, n = 6 + 2 * Math.round(startHeat(cx.an.lv?.r))) {
    const have = new Map(known(cx, 'mem', 9999).filter(i => i.kind === 'word').map((i, k) => [i.en.toLowerCase(), [i, k]])), by = {}; for (const k in tw) for (const [a, b] of tw[k]) { (by[a] ??= new Set([a])).add(b); (by[b] ??= new Set([b])).add(a); }
    const best = k => { const got = [], busy = new Set(); for (const [a, b] of mix(tw[k]).filter(p => p.every(w => have.has(w))).sort((x, y) => Math.max(...[y].flat().map(w => have.get(w)[0].stage || 0)) - Math.max(...[x].flat().map(w => have.get(w)[0].stage || 0)))) { const near = [...by[a], ...by[b]]; if (got.length === n || near.some(w => busy.has(w))) continue; near.forEach(w => busy.add(w)); const [x, y] = mix([a, b]).map(w => have.get(w)[0]); got.push({ it: x, id: x.id, en: x.en, other: { en: y.en }, mate: y, hd: 0 }); } return got; };
    for (const k of mix(Object.keys(tw))) { const l = best(k); if (l.length >= 6) return { k, l }; } return null;
  }
  function cards(cx) { // קלפי זיכרון, כולם מאותו סוג. הסוג שעומד ראשון בתור קודם, ואם אין בו מספיק זוגות עוברים לסוג אחר
    const l = known(cx, 'mem', 40), n = 6 + 2 * Math.round(startHeat(cx.an.lv?.r)); for (const k of uniq(l.map(i => i.kind))) { const p = pairs(cx, n, l.filter(i => i.kind === k).slice(0, 26)); if (p.length > 2) return p; } return null;
  }
  // תשבץ: מניחים מילה ראשונה, וכל מילה אחרת חייבת לחצות מילה שכבר נמצאת. בוחרים את הלוח המוצלח מכמה ניסיונות
  function cross(cx, want = 6 + Math.min(3, heatOf(cx, 'cross')), size = 11) {
    const src = known(cx, 'cross', 18).filter(i => i.en.length > 2 && i.en.length < 10), words = []; let best = null;
    for (const i of src) if (!words.some(o => norm(o.en) === norm(i.en) || heSame(o.he, i.he))) words.push(i);
    for (let t = 0; t < 40; t++) {
      const l = [...mix(words.slice(0, 9)).sort((a, b) => b.en.length - a.en.length + (Math.random() - .5) * 3), ...mix(words.slice(9))], g = new Map(), way = new Set(), at = (x, y) => g.get(x + ',' + y), put = []; let x0 = 0, x1 = -1, y0 = 0, y1 = -1;
      const fit = (w, x, y, d) => { // d אפס לרוחב, אחת לאורך. מחזיר כמה חציות, או מינוס אחת כשאי אפשר
        const dx = d ? 0 : 1, dy = d ? 1 : 0, n = w.length; if (at(x - dx, y - dy) || at(x + dx * n, y + dy * n)) return -1; let k = 0;
        for (let i = 0; i < n; i++) { const X = x + dx * i, Y = y + dy * i, c = at(X, Y); if (c) { if (c !== w[i] || way.has(X + ',' + Y + d)) return -1; k++; } else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return -1; }
        const W = Math.max(x1, x + dx * (n - 1)) - Math.min(x0, x) + 1, H = Math.max(y1, y + dy * (n - 1)) - Math.min(y0, y) + 1; return W > size || H > size || k === n ? -1 : k;
      };
      for (const it of l) {
        if (put.length === want) break; const w = it.en.toLowerCase(); let to = null;
        if (!put.length) to = [0, 0, 0];
        else { const o = []; for (const [k, c] of g) { const [X, Y] = k.split(',').map(Number); [...w].forEach((z, i) => { if (z === c) for (const d of [0, 1]) { const x = d ? X : X - i, y = d ? Y - i : Y, s = fit(w, x, y, d); if (s > 0) o.push([x, y, d, s + Math.random()]); } }); } to = o.sort((a, b) => b[3] - a[3])[0]; }
        if (!to) continue; const [x, y, d] = to; [...w].forEach((c, i) => { const k = (d ? x : x + i) + ',' + (d ? y + i : y); g.set(k, c); way.add(k + d); });
        put.push({ it, id: it.id, en: it.en, w, x, y, d }); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, d ? x : x + w.length - 1); y1 = Math.max(y1, d ? y + w.length - 1 : y);
      }
      const score = put.length * 100 - (x1 - x0 + 1) * (y1 - y0 + 1); if (!best || score > best.score) best = { score, put, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    }
    if (!best || best.put.length < 4) return null; const list = best.put.map(p => ({ ...p, x: p.x - best.x0, y: p.y - best.y0 })).sort((a, b) => a.y - b.y || a.x - b.x), num = new Map();
    list.forEach(p => { const k = p.x + ',' + p.y; if (!num.has(k)) num.set(k, num.size + 1); p.n = num.get(k); }); return { list, w: best.w, h: best.h };
  }
  // כל עוד לא ברור מה הרמה, השאלה הבאה במשחק נבחרת קרוב לגבול המשוער במקום מהסבב, וכך מי שכבר יודע מגיע לדרגה שלו תוך כדי משחק.
  // מחזיר null כשהרמה ברורה, ואז הסבב ממשיך כרגיל. seen: מה שכבר נשאל במשחק הזה
  const SEEK = ['pic', 'race', 'gap', 'mean', 'hear', 'pop', 'dict', 'echo', 'spell', 'miss', 'sent', 'type'];
  function seek(cx, g, seen) {
    const { ix, an, kid } = cx, s = GAMES[g]?.s, z = an.lv[s]; if (an.fix || cx.up || !SEEK.includes(g) || focusOf(kid).some(p => ix.sources[p])) return null;
    const prove = z?.shown && z.w >= 8 && z.mean - z.shown >= 6 && Math.random() < .7; // ההערכה גבוהה מהדרגה: רוב השאלות באות מעט מתחת להערכה, במקום שבו הוא יכול להוכיח שליטה ולעלות
    const top = prove ? Math.max(z.shown + 2, z.mean - 8) : z ? z.mean : (o => o ? Math.max(2, o.mean - 5) : 10)(['r', 'l', 'w'].map(x => an.lv[x]).find(x => x?.w >= 4)), at = stageAt(ix, top - 1);
    if (!prove && (z && z.w >= 4 && top < 5 || z && z.w >= 8 && !(z.sd > 6 && (!z.firm || at > an.stage[s].n)))) return null; // כל עוד לא ידוע איפה הילד ממשיכים לחפש, גם אחרי היסטוריה ארוכה של הצלחות קלות
    for (const st of [at, at - 1, at + 1, at - 2, at + 2]) {
      const S = ix.stages[st - 1]; if (!S) continue; const l = (['mean', 'echo', 'sent'].includes(g) ? S.sents : S.core).filter(i => !seen.has(i) && i[0] !== 'r' && can(ix.items.get(i), g)); if (!l.length) continue;
      const fresh = l.filter(i => !an.rec[s].has(i)), far = i => Math.abs(levelOf(ix, ix.items.get(i)) - top + 1), id = mix(mix(fresh.length ? fresh : l).sort((a, b) => far(a) - far(b)).slice(0, 12))[0]; seen.add(id); return ix.items.get(id);
    } return null;
  }
  function final(cx, s) { // אתגר הסיום של השלב: חומר שלא הופיע קודם
    const st = cx.ix.stages[cx.an.stage[s].n - 1], exam = st.exam[s], g = { r: exam ? 'gap' : 'pic', l: 'dict', w: 'spell' }[s];
    if (exam) { // משלב חמישי: טקסט חדש ושאלות עליו, ועוד מילים מהשלב עד עשר שאלות
      const list = mix(exam.quests).slice(0, 10).map(i => cx.ix.items.get(i)).sort((a, b) => !!a.events - !!b.events || (a.from[0] || 0) - (b.from[0] || 0)).map(i => ({ ...ask(cx, i, s === 'r' ? 'story' : 'tale'), tale: exam, src: 'base' }));
      const ws = st.core.map(i => cx.ix.items.get(i)).filter(i => i.kind === 'word' && can(i, g)), done = ws.filter(i => cx.an.rec[s].get(i.id)?.done);
      list.push(...mix(done.length >= 10 ? done : ws).slice(0, 10 - list.length).map(i => ask(cx, i, g))); return list.map(q => ({ ...q, fin: list.length }));
    }
    const w = mix(st.fresh.filter(i => can(i, g))).slice(0, 10), x = s === 'w' ? st.freshSents : [];
    const list = [...w.map(i => ask(cx, i, g)), ...mix(x).slice(0, 10 - Math.min(5, w.length)).map(i => ask(cx, i, 'sent'))].slice(0, 10);
    if (list.length < 10) list.push(...mix(st.core.map(i => cx.ix.items.get(i)).filter(i => i.kind === 'word' && can(i, g) && cx.an.rec[s].get(i.id)?.done)).slice(0, 10 - list.length).map(i => ask(cx, i, g)));
    return list.map(q => ({ ...q, fin: list.length, audio: q.type === 'choice' && s === 'r' && cx.sound ? q.en : q.audio }));
  }
  /* ---- סיכומים להורה ולדוח ---- */
  // מה יודע לעשות מי שנמצא בכל אחד משנים עשר השלבים. נכתב לפי התוכן של השלבים
  const CAN = {
    r: ['היכרות ראשונה עם אותיות וצלילים', 'קריאה של מילים קצרות, כמו cat או sun, לבד', 'קריאה של מילים עם צירופי אותיות, כמו ship או rain, לבד', 'הבנה של משפטים קצרים ופשוטים', 'הבנה של משפטים על הבית, האוכל והיום יום', 'הבנה מתי דבר קורה: עכשיו, אתמול או מחר', 'קריאה של סיפור קצר והבנה מה קרה בו', 'הבנה של תוכניות, השוואות ועצות בטקסט קצר', 'הבנה של טקסט על חוויות ועל הקשר בין דברים', 'קריאה של טקסט מלא בנושא מוכר, והבנת הרעיון המרכזי', 'הבנה של טקסט מורכב, כולל דעות ונימוקים', 'קריאה של טקסטים ארוכים, מורכבים ומגוונים'],
    l: ['זיהוי ראשון של צלילים ומילים בודדות', 'זיהוי של מילים קצרות ונפוצות', 'הבחנה בין מילים שנשמעות דומה', 'הבנה של משפטים קצרים', 'הבנה של משפטים על היום יום', 'הבנה בשמיעה של מה שקרה ומה שיקרה', 'מעקב אחרי סיפור קצר', 'הבנה בשמיעה של תוכניות ועצות', 'הבנה של סיפור על חוויות', 'הבנה של סיפור או הסבר מלא בנושא מוכר', 'מעקב אחרי טקסט מורכב, כולל דעות ונימוקים', 'הבנה בשמיעה של טקסטים ארוכים, מורכבים ומגוונים'],
    w: ['התאמה ראשונה בין אותיות לצלילים', 'כתיבה של מילים קצרות, כמו dog או bed, לבד', 'כתיבה של מילים עם צירופי אותיות, כמו fish או tree, לבד', 'בנייה של משפט קצר ופשוט', 'כתיבה של מילים מחיי היום יום', 'בנייה של משפטים על עכשיו, אתמול ומחר', 'כתיבה של המילים מתוך סיפורים קצרים', 'בנייה של משפטי השוואה ועצה', 'כתיבה של מילים ומשפטים על חוויות', 'כתיבה של רוב המילים מתוך טקסט מלא', 'כתיבה של מילים פחות נפוצות, ובניית משפטים מורכבים', 'כתיבה של אוצר מילים רחב, ובניית משפטים מורכבים']
  };
  const canDo = (ix, s, score) => { const n = stageAt(ix, score); return ix.stages[n - 1].can?.[s] || CAN[s][Math.min(n, CAN[s].length) - 1]; }, bandOf = v => ([[14, 'התחלה'], [32, 'בסיס'], [50, 'בסיס טוב'], [57, 'עצמאות'], [71, 'שליטה טובה'], [87, 'שליטה גבוהה']].find(x => v < x[0]) || [0, 'שליטה גבוהה מאוד'])[1];
  function hard(an, ix, s) {
    return [...an.rec[s].values()].filter(x => x.bad >= 2 && !x.done && x.last20.slice(-5).filter(Boolean).length / Math.min(5, x.last20.length) < .8 && ix.items.has(x.id)).sort((a, b) => b.bad / b.n - a.bad / a.n || b.bad - a.bad).map(x => ({ ...x, it: ix.items.get(x.id) }));
  }
  // באילו מיומנויות מתרגלים את הפריט, ומה מצבו: done נרכש, work בתרגול, new עוד לא תורגל
  const skillsOf = it => [...'rwl'].filter(s => Object.keys(GAMES).some(g => GAMES[g].s === s && !GAMES[g].plus && (it.kind === 'quest' ? g === 'story' || g === 'tale' : can(it, g))));
  function status(an, kid, it) {
    const need = skillsOf(it).filter(s => kid.skills[s]), x = need.map(s => an.rec[s].get(it.id)), last = an.recent.get(it.id) || [];
    return { state: need.length && x.every(z => z?.done) ? 'done' : last.length ? 'work' : 'new', ok: last.filter(Boolean).length, of: last.length };
  }
  function packProgress(an, ix, kid, p) {
    const out = {}; for (const s of 'rwl') {
      if (!kid.skills[s]) continue; const ids = (ix.sources[p]?.items || []).filter(i => Object.keys(GAMES).some(g => GAMES[g].s === s && !GAMES[g].plus && (can(ix.items.get(i), g) || (g === 'story' || g === 'tale') && ix.items.get(i).kind === 'quest' && ix.sources[p].tales.length)));
      if (ids.length) out[s] = { of: ids.length, done: ids.filter(i => an.rec[s].get(i)?.done).length, seen: ids.filter(i => an.rec[s].has(i)).length };
    } return out;
  }
  return { bigs: () => Object.keys(BIG), CLASSIC, classics, bank, quiz, level, reach, range, textLevel, fit, visible, reachUp, weak, partOf, partStage, PARTS, repair, levelOf, heatOf, seek, stageAt, canDo, bandOf, GAMES, gameOf, nameGame, stateOf, roots, SKILLS, T, wordId, words, suggest, typed, parse, index, analyze, pick, pool, open, best, ask, pairs, cards, twins, known, sorts, round, cross, final, talesFor, hard, packProgress, others, mix, uniq, plain, norm, focusOf, examOf, live, cut, forms, blanks, textWords, glossary, urge, status, can, near };
});
