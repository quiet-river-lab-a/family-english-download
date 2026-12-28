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
  // משחק העיר לא בנוי מסבבים, ולכן הוא לא ברשימה שממנה בוחרים מה לתרגל. התשובות שלו נספרות כמו בשאר המשחקים
  // כך גם כל משחק גדול אחר. nameGame: השם שלו, לדוח
  const BIG = { city: { n: 'הרחוב הראשון', hard: 1 } }, gameOf = g => GAMES[g] || BIG[g] || { n: g, hard: 1 }, nameGame = (id, n) => { if (!GAMES[id]) BIG[id] = { n, hard: 1 }; };
  // plus: משחק שמוסיף תרגול, בלי להוסיף דרישה למה שנחשב נרכש. hard: טעות מקרבת את החזרה הבאה, ולא מבטלת מה שנרכש. as: אותו סוג משימה כמו משחק אחר
  const SKILLS = { r: 'קריאה', w: 'כתיבה', l: 'שמיעה' };
  // ספים של תוכנית הלימוד הבסיסית. נקודת פתיחה, לכיוון לפי נתונים אמיתיים
  const T = { days: 3, games: 2, backDays: 2, softDays: 2, ruleLast: 20, ruleMin: 12, ruleOk: .8, probe: 10, probeOk: 9, gaps: [1, 3, 7, 16, 35, 60], perDay: 20, round: 8, active: 14 };

  const probeOf = st => st > 4 ? 2 : 1; // בשלבים הגדולים בודקים פי שניים פריטים לפני שמוותרים על שלב
  const norm = s => String(s).toLowerCase().replace(/[\[\]“”"]/g, '').replace(/\s+/g, ' ').trim();
  const plain = s => String(s).replace(/[\[\]]/g, '');
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = (a, f = x => x) => { const s = new Set(); return a.filter(x => !s.has(f(x)) && s.add(f(x))); };
  const dayNo = d => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5);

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
      const list = [], add = (src, it) => { items.set(it.id, t.exam ? { ...it, stage } : it); if (!t.exam && !sources[src].items.includes(it.id)) sources[src].items.push(it.id); return it.id; }; // טקסט הסיום לא נכנס לתרגול הרגיל
      (t.questions || []).forEach((q, i) => list.push(add(src, { id: `q:${home}/${id}/${t.own ? 'q' + hash(q.ask.en) : i}`, kind: 'quest', en: q.ask.en, he: q.ask.he, q, from: q.from || [] })));
      (t.true_false || []).forEach((q, i) => list.push(add(src, { id: `q:${home}/${id}/t${t.own ? hash(q.en) : i}`, kind: 'quest', en: q.en, he: q.he, tf: q, from: q.from || [] })));
      if ((t.events || []).length > 2) list.push(add(src, { id: `q:${home}/${id}/order`, kind: 'quest', en: 'Put the events in order', he: 'מסדרים את האירועים לפי הסדר', events: t.events, from: [] }));
      if (t.own) blanks(t.text).forEach(b => list.push(add(src, { id: `q:${home}/${id}/c${b.id}`, kind: 'quest', en: b.en.replace(/\[.*\]/, '____'), blank: b, from: [b.n] })));
      if (!t.text?.length || !list.length) return;
      const it = { key: src + '/' + id, src, stage, title: t.title_en || t.title_he, title_he: t.title_he, pics: t.pics || [], text: t.text, quests: list, words: t.words || [] };
      if (t.exam) stages.at(-1).exam[t.exam] = it; else sources[src].tales.push(it);
    };
    for (const s of base.stages) {
      const st = { n: s.n, name: s.name, level: s.level, pass: s.pass, core: [], rules: [], sents: [], exam: {}, fresh: s.fresh.map(w => word(w, 'base', { fresh: 1, stage: s.n })), freshSents: s.freshSents.map(x => sent(x, 'base', { fresh: 1, stage: s.n })) };
      s.sounds.forEach(g => st.core.push(add('base', { id: 'g:' + g.c, kind: 'sound', en: g.c, he: g.snd, kw: g.kw, stage: s.n })));
      // מילה נלמדת מיד אחרי האות או הצירוף האחרון שהיא צריכה, ולא בסוף השלב
      const G = s.sounds.map(g => g.c), after = G.map(() => []);
      s.words.forEach((w, i) => { const id = add('base', word(w, 'base', { stage: s.n })); if (!G.length) return st.core.push(id); const at = Math.max(...G.map((c, k) => w.en.includes(c) ? k : -1)); after[at < 0 ? Math.floor(i / s.words.length * G.length) : at].push(id); });
      if (G.length) st.core = st.core.flatMap((g, i) => [g, ...after[i]]);
      s.sents.forEach(x => st.sents.push(add('base', sent(x, 'base', { stage: s.n }))));
      s.words.forEach(w => (w.ex || []).filter(x => x.he && okSent(x.en)).forEach(x => st.sents.push(add('base', sent(x, 'base', { stage: s.n }))))); // בלי תרגום אי אפשר לדעת איזה סדר מתכוונים אליו
      s.grammar.forEach(g => st.rules.push(add('base', { id: 'r:base/' + g.id, kind: 'rule', en: g.title_en, he: g.title_he, explain: g.explain_he, list: g.exercises, stage: s.n })));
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

  /* ---- ניתוח היומן ---- */
  const kindOf = id => ({ w: 'word', g: 'sound', s: 'sent', r: 'rule', q: 'quest' })[id[0]];
  function analyze(log, ix) {
    const rec = { r: new Map(), w: new Map(), l: new Map() }, met = new Set(), recent = new Map(), probes = {}, finals = {}, tales = {}, n = { r: 0, w: 0, l: 0 };
    let k = 0;
    for (const e of log) {
      if (e.k === 'meet') { met.add(e.i); continue; }
      if (e.k === 'read') { tales[e.i] = e.t; continue; }
      if (typeof e.ok !== 'boolean' || !rec[e.s]) continue;
      k++; n[e.s]++;
      if (e.f) { const f = (finals[e.s + e.st] ??= {}); const g = (f[e.r] ??= { ok: 0, n: 0, of: e.f }); g.n++; if (e.ok) g.ok++; continue; }
      const m = rec[e.s]; let x = m.get(e.i); const z = recent.get(e.i) || []; z.push(e.ok); recent.set(e.i, z.slice(-5));
      if (!x) m.set(e.i, x = { id: e.i, n: 0, ok: 0, bad: 0, days: new Set(), games: new Set(), last20: [], conf: {}, level: 0 });
      if (e.st && e.src === 'base' && !(e.i[0] === 's' && e.s !== 'w')) { const p = (probes[e.s + e.st] ??= { seen: new Set(), ok: 0, bad: 0 }); if (!p.seen.has(e.i) && p.seen.size < T.probe * probeOf(e.st)) { p.seen.add(e.i); e.ok ? p.ok++ : p.bad++; } }
      x.n++; x.last = e.d; x.lastOk = e.ok; x.at = k; x.last20.push(e.ok); if (x.last20.length > T.ruleLast) x.last20.shift();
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
    const probe = (s, st) => { const p = probes[s + st]; return !p ? 'open' : p.ok >= T.probeOk * probeOf(st) ? 'known' : p.bad > (T.probe - T.probeOk) * probeOf(st) ? 'learn' : 'open'; };
    const stage = {};
    for (const s of 'rwl') {
      stage[s] = { n: ix.stages.length, all: true, part: 1 };
      for (const st of ix.stages) {
        const m = rec[s], can = st.core.filter(i => fits(ix.items.get(i), s)), got = can.filter(i => m.get(i)?.done).length;
        const rules = s === 'r' ? st.rules : [], rulesOk = rules.every(i => m.get(i)?.ever);
        const need = Math.ceil(can.length * st.pass), full = got >= need && rulesOk;
        const passed = Object.values(finals[s + st.n] || {}).some(f => f.n >= f.of && f.ok / f.n >= st.pass);
        const known = probe(s, st.n) === 'known';
        if ((known && rulesOk) || passed) continue; // שלב שעברו נשאר מאחור גם כשמילים ממנו נשכחו, והן חוזרות לתרגול.
        // כללי הדקדוק נמדדים גם כשהמילים ידועות
        const steps = need + rules.length;
        stage[s] = { n: st.n, name: st.name, got: known ? Math.max(got, need) : got, need, of: can.length, part: Math.min(1, ((known ? need : Math.min(got, need)) + rules.filter(i => m.get(i)?.ever).length) / steps), ready: full, probing: probe(s, st.n) === 'open' };
        break;
      }
    }
    return { rec, met, recent, stage, count: k, n, tales, probe };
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
    const now = g ? an.stage[GAMES[g].s].n : Math.max(an.stage.r.n, an.stage.l.n);
    if (!f.length) list = [...list, ...ix.sources.base.tales.filter(t => t.stage <= now)];
    return [...list].sort((a, b) => (an.tales[a.key] || '').localeCompare(an.tales[b.key] || '') || (b.stage || 99) - (a.stage || 99)); // קודם מה שעוד לא נקרא, ומהשלב הנוכחי
  }
  function pool(cx, src, s, g) {
    const { ix, an } = cx, m = an.rec[s];
    let ids = ix.sources[src]?.items || [];
    if (src === 'base') { const now = an.stage[s].n; ids = ids.filter(i => ix.items.get(i).stage <= now || m.has(i)); }
    ids = ids.filter(i => can(ix.items.get(i), g));
    if (s === 'w' && (cx.kid.skills.r || cx.kid.skills.l) && g !== 'sent') { // כותבים רק מה שכבר נפגש בקריאה או בשמיעה
      const past = i => src === 'base' && 'rl'.split('').some(z => cx.kid.skills[z] && (an.stage[z].all || ix.items.get(i).stage < an.stage[z].n));
      const met = ids.filter(i => m.has(i) || past(i) || ['r', 'l'].some(z => an.rec[z].get(i)?.ok));
      if (met.length >= 4 && met.some(i => !m.get(i)?.done)) return met;
    }
    return ids;
  }
  function split(cx, src, s, g) {
    const { an, ix, today } = cx, m = an.rec[s], ids = pool(cx, src, s, g), st = an.stage[s];
    const out = { due: [], learn: [], fresh: [], did: [], rest: [] };
    for (const i of ids) {
      const x = m.get(i), it = ix.items.get(i);
      if (!x) (src !== 'base' || it.stage === st.n ? out.fresh : out.rest).push(i);
      else if (x.done) (lack(x, today, an.count) ? out.due : out.rest).push(i);
      else if (x.lastOk && !x.ever && src === 'base' && it.stage < st.n) out.rest.push(i); // שלב שכבר עברו: חוזרים רק למה שנכשל או נשכח
      else if (x.lastOk && x.last === today) out.did.push(i); else out.learn.push(i);
    }
    const age = i => m.get(i)?.at || 0;
    out.learn.sort((a, b) => (m.get(a).lastOk - m.get(b).lastOk) || age(a) - age(b)); out.did.sort((a, b) => age(a) - age(b)); out.due.sort((a, b) => age(a) - age(b));
    if (src === 'base') { if (st.probing) out.fresh = mix(out.fresh); else { const o = new Map(ix.stages[st.n - 1].core.map((i, k) => [i, k])); out.fresh.sort((a, b) => (o.get(a) ?? 0) - (o.get(b) ?? 0)); } }
    out.rest = mix(out.rest); return out;
  }
  function weave(lists) { const o = []; for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => i < l.length && o.push(l[i])); return o; }
  function pick(cx, g, n = T.round) {
    const s = GAMES[g].s, { kid, ix } = cx, got = [];
    const take = (a, k) => { for (const i of a) { if (k <= 0 || got.length >= n) break; if (!got.includes(i)) { got.push(i); k--; } } };
    const f = focusOf(kid).filter(p => ix.sources[p]), ex = examOf(kid).filter(p => ix.sources[p]); if (ex.length) got.push(...drill(cx, ex, s, g, n));
    if (f.length) {
      const q = f.map(p => split(cx, p, s, g)), all = k => weave(q.map(x => x[k]));
      take(all('learn'), n - 2); take(all('fresh'), n); take(all('due'), 2); take(all('did'), n);
    }
    if (got.length < n) {
      const srcs = f.length ? ['base'] : ['base', ...live(kid).filter(p => ix.sources[p])];
      const q = srcs.map(p => split(cx, p, s, g)), all = k => weave(q.map(x => x[k]));
      const learn = all('learn'), busy = learn.length + all('did').length;
      if (!f.length && g === 'gap') { const due = i => i[0] === 'r' && !cx.an.rec.r.get(i)?.ever; take([...q[0].learn, ...q[0].did, ...q[0].fresh, ...q[0].rest].filter(due), 5); } // כללי הדקדוק נלמדים רק כאן, ובלעדיהם אין מעבר שלב
      if (!f.length && cx.an.stage[s].probing) take(q[0].fresh, 5); // תחילת שלב: בודקים מהר אם הוא כבר ידוע
      take(all('due'), 3); take(learn, busy >= T.active ? n : 5); take(all('fresh'), busy >= T.active * 2 ? 0 : n); take(learn, n); take(all('did'), n); take(all('rest'), n); take(all('fresh'), n);
    }
    return mix(got).map(i => ix.items.get(i));
  }
  // משחקים שמתרגלים רק מה שכבר נפגש: קודם מה שעוד לא יציב, ומה שלא חזר הכי הרבה זמן. חומר של מיקוד בא לפני השאר
  const KNOWN = { mem: 4, sort: 6, fix: 2, type: 4, cross: 8 };
  function known(cx, g, n) {
    const { ix, an, kid } = cx, s = GAMES[g].s, m = an.rec[s], f = focusOf(kid).filter(p => ix.sources[p]), ex = examOf(kid).filter(p => ix.sources[p]);
    const met = i => g === 'fix' ? m.has(i) : s === 'w' ? m.get(i)?.ok : 'rwl'.split('').some(z => an.rec[z].get(i)?.ok);
    const rank = i => { const x = m.get(i); return !x ? 1 : !x.done ? (x.lastOk && x.last === cx.today ? 2 : 0) : lack(x, cx.today, an.count) ? 1 : 3; }, age = i => m.get(i)?.at || 0;
    const from = (srcs, exam) => { const ids = uniq(srcs.flatMap(p => ix.sources[p].items)).filter(i => can(ix.items.get(i), g) && met(i)); return mix(ids).sort(exam ? (a, b) => urge(m.get(b), an.count) - urge(m.get(a), an.count) : (a, b) => rank(a) - rank(b) || age(a) - age(b)); };
    return uniq([...from(ex, 1), ...from(f), ...from(['base', ...live(kid).filter(p => ix.sources[p])])]).slice(0, n).map(i => ix.items.get(i));
  }
  function sorts(cx) { // שלושה סלים שלא קרובים מדי זה לזה, ומילים מעורבבות מכולם
    const { topics } = cx.ix, all = known(cx, 'sort', 400), by = topics.map(t => ({ t, l: all.filter(i => i.topic === t.id) })).filter(x => x.l.length > 1), top = all.slice(0, 40), got = [];
    for (const x of mix(by).sort((a, b) => top.filter(i => i.topic === b.t.id).length - top.filter(i => i.topic === a.t.id).length + (Math.random() - .5) * 6)) if (got.length < 3 && !got.some(y => (y.t.not || []).includes(x.t.id) || (x.t.not || []).includes(y.t.id))) got.push(x);
    if (got.length < 2) return null; const items = mix(got.flatMap(x => x.l.slice(0, 3))); return items.length < 5 ? null : { bins: got.map(x => x.t), items };
  }
  function fixes(cx, n = 6) { // כמה כללים לסירוגין, כי ההבדל ביניהם הוא מה שלומדים
    const l = known(cx, 'fix', 4), out = []; for (let i = 0; l.length && out.length < n; i++) out.push(l[i % l.length]); return out;
  }
  function round(cx, g) { // הפריטים של סבב אחד
    if (g === 'fix') return fixes(cx); if (g === 'type') return mix(known(cx, g, T.round)); if (g === 'mean' || g === 'echo' || g === 'sent') return pick(cx, g).slice(0, 6); return pick(cx, g);
  }
  function open(cx) { // המשחקים שיש להם עכשיו מה להציע
    const { kid, sound } = cx;
    return Object.keys(GAMES).filter(g => {
      const s = GAMES[g].s; if (!kid.skills[s] || s === 'l' && !sound) return false;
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
    const w = g => (last[g] || 0) + 2 * (use[GAMES[g].s] || 0) + (KNOWN[g] ? 250 : GAMES[g].plus && g !== 'pop' ? 120 : 0) - (f && (g === 'story' || g === 'tale') ? 40 : 0) - (f ? 0 : lag(g));
    const g = games.filter(x => x !== 'mem'); // קלפי זיכרון הם הפוגה, ולכן הם לא ההצעה הראשית
    return (g.length ? g : [...games]).sort((a, b) => w(a) - w(b))[0];
  }

  /* ---- בניית שאלה ---- */
  const heSame = (a, b) => { const p = s => s.split(/,| או /).map(x => x.trim()); return p(a).some(x => p(b).includes(x)); };
  const CLASH = [['c', 'k', 'q'], ['a', 'u'], ['v', 'w'], ['ee', 'ea'], ['ai', 'ay'], ['oa', 'ow'], ['ou', 'ow'], ['oi', 'oy'], ['ir', 'ur', 'er'], ['ck', 'c', 'k']];
  const clash = (a, b) => a === b || CLASH.some(c => c.includes(a) && c.includes(b));
  const near = (a, b) => { // דמיון בין מילים, להסחות באוזן חדה
    if (a === b) return 99; const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n];
  };
  function others(cx, it, n, how) {
    const { ix, an } = cx, s = how.s, conf = an.rec[s].get(it.id)?.conf || {}, top = Math.max(1, ...Object.values(an.stage).map(x => x.n));
    const all = [...ix.items.values()].filter(o => o.kind === it.kind && o.id !== it.id && norm(o.en) !== norm(it.en) && (it.kind === 'sound' ? !clash(o.en, it.en) && o.stage <= (it.stage || top) && (o.en.length > 1) === (it.en.length > 1) : !heSame(o.he, it.he)));
    const mine = all.filter(o => !o.stage || o.stage <= Math.max(top, it.stage || 1));
    const src = mine.length >= n ? mine : all;
    const like = o => (conf[o.en] ? -5 : 0) + (how.near ? near(o.en, it.en) + Math.random() * .9 : (o.stage === it.stage ? 0 : .6) + (it.ex && how.type ? (o.id.split('|')[1] === it.id.split('|')[1] ? 0 : 1) : 0) + (how.pic && !(o.pic || o.img) ? 2 : 0) + Math.random() * 2);
    const out = [], ranked = src.map(o => [like(o), o]).sort((a, b) => a[0] - b[0]);
    for (const [, o] of ranked) { if (out.length === n) break; if (!out.some(p => norm(p.en) === norm(o.en) || (it.kind === 'sound' ? clash(p.en, o.en) || p.he === o.he : heSame(p.he, o.he)))) out.push(o); }
    return out;
  }
  const face = it => ({ v: it.en, pic: it.pic, img: it.img, he: it.he });
  const shortKw = (it, ix) => [...it.kw].sort((a, b) => a.length - b.length)[0];
  function ask(cx, it, g) {
    const { ix } = cx, s = GAMES[g].s, q = { g, s, it, id: it.id, ans: it.en, en: it.en, he: it.he };
    const sound = it.kind === 'sound', letter = sound && it.en.length === 1;
    const opt = (list, f) => mix([it, ...list]).map(f);
    if (it.kind === 'rule') {
      const used = cx.usedEx ??= new Set(); if (it.list.every(e => used.has(it.id + e.en))) it.list.forEach(e => used.delete(it.id + e.en));
      const left = it.list.filter(e => !used.has(it.id + e.en)), e = mix(left.length ? left : it.list)[0]; used.add(it.id + e.en);
      const a = /\[([^\]]+)\]/.exec(e.en)[1];
      if (g === 'fix') { // המשפט מוצג עם טעות אחת. קודם מוצאים אותה, ואז בוחרים מה מתאים במקומה
        const bad = mix(e.wrong)[0], [l, r] = e.en.split(/\[[^\]]+\]/), cut = (x, b) => x.trim().split(/\s+/).filter(Boolean).map(v => ({ v, b })), tail = /^[^\s]+/.exec(r)?.[0] || '';
        const toks = [...cut(l), ...cut(bad + tail, 1), ...cut(r.slice(tail.length))];
        return { ...q, type: 'spot', title: 'איפה הטעות במשפט?', he2: e.he, say: plain(e.en), ans: a, en: l + bad + r, right: plain(e.en), bad, he: e.he, rule: it, toks, opts: mix([a, ...e.wrong.filter(v => v !== bad)]).map(v => ({ v, en: v })) };
      }
      return { ...q, type: 'choice', title: 'מה חסר במשפט?', gap: e.en, he2: e.he, say: plain(e.en), ans: a, en: plain(e.en), he: e.he, rule: it, opts: mix([a, ...e.wrong]).map(v => ({ v, en: v })) };
    }
    if (it.kind === 'quest') {
      if (it.events) return { ...q, type: 'order', title: 'מה קרה קודם?', tokens: it.events.map(e => e.en), hes: it.events.map(e => e.he), ans: it.events.map(e => e.en).join(' / ') };
      if (it.blank) return { ...q, type: 'choice', title: 'איזו מילה הייתה במשפט?', gap: it.blank.en, he: undefined, say: plain(it.blank.en), ans: it.blank.ans, en: plain(it.blank.en), opts: mix([it.blank.ans, ...mix(it.blank.wrong).slice(0, 3)]).map(v => ({ v, en: v })), from: it.from };
      if (it.tf) return { ...q, type: 'choice', title: 'נכון או לא נכון?', ask: it.tf.en, askHe: it.tf.he, why: it.tf.why_he, ans: it.tf.true ? 'True' : 'False', opts: [{ v: 'True', he: 'נכון' }, { v: 'False', he: 'לא נכון' }], from: it.from };
      return { ...q, type: 'choice', ask: it.q.ask.en, askHe: it.q.ask.he, why: it.q.why_he, ans: it.q.answer.en, wide: 1, opts: mix([it.q.answer, ...it.q.wrong]).map(o => ({ v: o.en, en: o.en, tip: o.he })), from: it.from };
    }
    if (it.kind === 'sent') {
      if (g === 'mean') return { ...q, type: 'choice', title: 'מה כתוב כאן?', line: it.en, say: it.en, aud: it.aud, ans: it.he, wide: 1, opts: mix([it, ...unlike(cx, it, 3)]).map(o => ({ v: o.he, he: o.he })) };
      const tok = it.en.split(' '); if (g === 'echo') return { ...q, type: 'build', title: 'מקשיבים למשפט, ובונים אותו', audio: it.en, aud: it.aud, after: it.he, tokens: tok, chips: mix([...tok, ...extra(cx, tok, 2)]), sep: ' ', say: it.en };
      let m = mix(tok); for (let i = 0; i < 9 && m.join() === tok.join(); i++) m = mix(tok);
      return { ...q, type: 'build', title: 'מסדרים את המילים למשפט', he2: it.he, tokens: tok, chips: m, sep: ' ', say: it.en, aud: it.aud };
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
      return build(q, kw, w, it);
    }
    // מילה
    const show = { pic: it.pic, img: it.img, he2: it.he };
    if (g === 'sort') { const bins = cx.bins?.some(t => t.id === it.topic) ? cx.bins : [ix.topics.find(t => t.id === it.topic), ...ix.topics.filter(t => t.id !== it.topic).slice(0, 2)]; return { ...q, type: 'choice', title: 'לאיזה סל שייכת המילה?', big: it.en, say: it.en, aud: it.aud, after: it.he, ans: it.topic, bins: 1, opts: bins.map(t => ({ v: t.id, he: t.he, pic: t.pic })) }; }
    if (g === 'pop') return { ...q, type: 'choice', title: 'איזה בלון מתאים למה ששמעת?', audio: it.en, aud: it.aud, sky: 1, opts: opt(others(cx, it, 4, { s, pic: 1 }), face) };
    if (g === 'type') return { ...q, ...show, type: 'type', title: 'כותבים את המילה באנגלית', tokens: [...it.en], say: it.en, aud: it.aud, audioHint: it.en };
    if (g === 'pic') return { ...q, ...show, type: 'choice', title: it.pic || it.img ? 'מה רואים בתמונה?' : 'איך כותבים באנגלית?', say: it.en, aud: it.aud, opts: opt(others(cx, it, 3, { s, type: 1 }), o => ({ v: o.en, en: o.en })) };
    if (g === 'race') return { ...q, type: 'choice', title: 'מה פירוש המילה?', big: it.en, opts: opt(others(cx, it, 3, { s, type: 1 }), face) };
    if (g === 'hear') return { ...q, type: 'choice', title: 'מקשיבים, ובוחרים את הציור', audio: it.en, aud: it.aud, opts: opt(others(cx, it, 3, { s, pic: 1 }), face) };
    if (g === 'dict') return { ...q, type: 'choice', title: 'איזו מילה נשמעה?', audio: it.en, aud: it.aud, opts: opt(others(cx, it, 3, { s, near: 1 }), o => ({ v: o.en, en: o.en })) };
    if (g === 'gap') { const e = mix(it.ex)[0], a = /\[([^\]]+)\]/.exec(e.en)?.[1] || it.en, cap = /^[A-Z]/.test(a) && e.en.startsWith('['); return { ...q, type: 'choice', title: 'איזו מילה חסרה?', gap: e.en, he2: e.he || it.he, ans: a, say: plain(e.en), opts: mix([a, ...others(cx, it, 3, { s, type: 1 }).map(o => cap ? o.en[0].toUpperCase() + o.en.slice(1) : o.en)]).map(v => ({ v, en: v })) }; }
    if (g === 'miss') {
      const L = it.en, ps = [...L].map((_, i) => i).filter(i => /[a-z]/i.test(L[i])), v = ps.filter(i => 'aeiou'.includes(L[i].toLowerCase())), p = mix(v.length && Math.random() < .6 ? v : ps)[0], a = L[p].toLowerCase();
      const grp = 'aeiou'.includes(a) ? 'aeiou' : 'bdpgtkmnlrsfh'; const wrong = mix([...grp].filter(c => c !== a && !spells(cx, L.slice(0, p) + c + L.slice(p + 1), it))).slice(0, 3);
      return { ...q, ...show, type: 'choice', title: 'איזו אות ברחה מהמילה?', gapWord: L.slice(0, p) + '\u0000' + L.slice(p + 1), ans: a, audioHint: it.en, aud: it.aud, say: it.en, opts: mix([a, ...wrong]).map(x => ({ v: x, en: x })) };
    }
    return build(q, it.en, it, it);
  }
  function unlike(cx, it, n) { // תרגומים של משפטים אחרים, קודם כאלה שיש להם מילים משותפות
    const w = new Set(norm(it.en).replace(/[^a-z' ]/g, '').split(' ')), top = Math.max(it.stage || 1, ...'rwl'.split('').map(s => cx.an.stage[s].n)), out = [];
    const all = [...cx.ix.items.values()].filter(o => o.kind === 'sent' && o.id !== it.id && o.he && (!o.stage || o.stage <= top)).map(o => { const l = norm(o.en).replace(/[^a-z' ]/g, '').split(' '); return [l.filter(x => w.has(x)).length / Math.max(l.length, w.size) + Math.random() * .25, o]; }).sort((a, b) => b[0] - a[0]);
    for (const [, o] of all) { if (out.length === n) break; if (![it, ...out].some(p => bare(p.he) === bare(o.he) || heSame(p.he, o.he))) out.push(o); } return out;
  }
  function extra(cx, tok, n) { // מילים מיותרות ל"משפט באוזן", שלא נשמעות כמו מילה מהמשפט
    const t = tok.map(x => norm(x).replace(/[^a-z']/g, '')), out = [], top = Math.max(...'rwl'.split('').map(s => cx.an.stage[s].n));
    for (const o of mix([...cx.ix.items.values()].filter(o => o.kind === 'word' && /^[a-z]{2,8}$/.test(o.en) && (o.stage || 1) <= top))) { if (out.length === n) break; if (![...t, ...out].some(x => near(x, o.en) < 3)) out.push(o.en); } return out;
  }
  // אות אחרת שנותנת מילה אמיתית אחרת מהמאגר לא תוצע כטעות
  const spells = (cx, w, it) => { const o = cx.ix.word(w); return o && heSame(o.he, it.he); };
  function build(q, en, w, it) {
    const tok = [...en]; let m = mix(tok); for (let i = 0; i < 9 && m.join() === tok.join(); i++) m = mix(tok);
    return { ...q, type: 'build', title: 'בונים את המילה', pic: w?.pic, img: w?.img, he2: w?.he, tokens: tok, chips: m, sep: '', say: en, aud: it.aud, audioHint: en, ans: en };
  }
  function pairs(cx, from = pick(cx, 'pairs', 12), n = 5) {
    const l = []; for (const it of from) { if (l.length === n) break; if (l.some(o => o.kind !== it.kind || heSame(o.he, it.he) || norm(o.en) === norm(it.en) || o.kind === 'sound' && (clash(o.en, it.en) || (o.en.length > 1) !== (it.en.length > 1)))) continue; l.push(it); }
    return l.map(it => ({ it, id: it.id, en: it.en, other: it.kind === 'sound' ? (it.en.length === 1 ? { en: it.en.toUpperCase() } : (w => ({ pic: w?.pic, he: w?.he || it.he }))(it.kw.map(cx.ix.word).find(w => w?.pic) || cx.ix.word(it.kw[0]))) : face(it) }));
  }
  function cards(cx) { // קלפי זיכרון, כולם מאותו סוג. הסוג שעומד ראשון בתור קודם, ואם אין בו מספיק זוגות עוברים לסוג אחר
    const l = known(cx, 'mem', 40); for (const k of uniq(l.map(i => i.kind))) { const p = pairs(cx, l.filter(i => i.kind === k).slice(0, 16), 6); if (p.length > 2) return p; } return null;
  }
  // תשבץ: מניחים מילה ראשונה, וכל מילה אחרת חייבת לחצות מילה שכבר נמצאת. בוחרים את הלוח המוצלח מכמה ניסיונות
  function cross(cx, want = 6, size = 11) {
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
  return { GAMES, gameOf, nameGame, stateOf, roots, SKILLS, T, wordId, words, suggest, typed, parse, index, analyze, pick, pool, open, best, ask, pairs, cards, known, sorts, round, cross, final, talesFor, hard, packProgress, others, mix, uniq, plain, norm, focusOf, examOf, live, cut, forms, blanks, textWords, glossary, urge, status, can, near };
});
