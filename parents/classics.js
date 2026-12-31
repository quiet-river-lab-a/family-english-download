// המסכים של המשחקים הקלאסיים. החוקים והלוחות ב-puzzles.js, בחירת המילים ב-learn.js, והכלים המשותפים ב-app.js
// כל משחק שם ב-G את מה שהמקלדת והלחיצות מפעילות: key(אות), enter(), tap(ערך, כפתור). back: לאן חוזרים אחרי שאלה
'use strict';
const Classic = (() => {
  const Z = Puzzles, H = g => Learn.heatOf(me.cx, g), sayIt = t => { const e = $('.say'); if (e) e.innerHTML = t; }, later = (f, ms) => { const g = G; setTimeout(() => { if (G === g) f(); }, ms); }, bump = e => { if (!e) return; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); };
  const btn = (v, t, c = 'sub') => `<button class="${c}" data-a="cl" data-v="${v}">${t}</button>`, speak = it => { if (me.sound) play(it.en, it.aud); }, name = it => `${en(it.en)} ${esc(it.he)}`;
  function note1(q, ok, x = [], help) { write({ s: 'w', it: q.it, id: q.it?.id, en: q.it?.en, ans: q.it?.en, ...q }, ok, x, help); G.t0 = Date.now(); if (G.rise) { toast(`דרגה ${G.rise}!`); G.rise = 0; } }
  // מילת בונוס מהמאגר היא ידיעה לכל דבר, ולכן גם היא נספרת. מילים של שלוש אותיות יוצאות גם במקרה
  const extra = (g, it, w) => { if (w.length > 3 && inBank(it) && it.en === w) note1({ g, it }, true); };
  const inBank = it => it?.id && me.ix.items.has(it.id);
  // רמז למילה לפי דרגת הקושי: ציור ותרגום, תרגום, ובדרגות הגבוהות משפט שהמילה חסרה בו
  const gapOf = it => (it.ex || []).find(e => /\[([^\]]+)\]/.exec(e.en)?.[1].toLowerCase() === it.en && e.he);
  function clue(it, h) { const e = h > 2 && gapOf(it); return e ? { t: `<p class="gapline">${gapFill(e.en).replace(' id="hole"', '')}</p>`, he: 0 } : { t: `${h < 2 ? `<div class="cpic">${itemPic(it)}</div>` : ''}<b>${esc(it.he)}</b>`, he: 1 }; }
  function done(head, sum, win = 1) { G.key = G.enter = G.tap = G.back = null; Object.assign(G, { head, sum, win }); end(); }

  // המילה הבאה נבחרת אחרי התשובה הקודמת, ולכן היא כבר לפי הדרגה ונקודות התורפה המעודכנות
  function fresh(min, max) { if (!G.i) return; const had = new Set(G.items.slice(0, G.i).map(i => i.id)), it = Learn.bank(me.cx, { min, max, ok: i => Z.okWord(i.en) }).find(i => !had.has(i.id)); if (it) G.items[G.i] = it; }

  /* ---- הקוד הסודי ---- */
  function code() {
    const h = G.h, [min, max] = [[3, 4], [3, 4], [4, 5], [4, 6], [5, 8]][h], l = Learn.bank(me.cx, { min, max, ok: i => Z.okWord(i.en) }); G.len = [min, max]; G.items = l.slice(0, 3); if (!G.items.length) return home(); G.open = 0; codeNext();
  }
  function codeNext() {
    if (G.i >= G.items.length) return done(G.open === G.items.length ? 'הכספת פתוחה!' : 'סיימנו!', G.open ? `פיצחת ${G.open} מתוך ${G.items.length} קודים` : 'הפעם הכספת ניצחה');
    fresh(...G.len); const it = G.items[G.i], n = it.en.length, h = G.h; Object.assign(G, { it, rows: [], cur: '', help: 0, over: 0, seen: h < 2, t0: Date.now(), key: codeKey, enter: codeTry, tap: v => v === 'go' ? codeTry() : codeHint() });
    shell(`<h2>מה הקוד?</h2><div class="duo"><div class="safe" style="--n:${n}">${Array.from({ length: 6 }, () => `<div>${'<i></i>'.repeat(n)}</div>`).join('')}</div><div class="side"><div class="hintbox" id="ch"></div><p class="legend"><i class="m2">a</i> במקום הנכון</p><p class="legend"><i class="m1">a</i> נמצאת, אבל במקום אחר</p><p class="legend"><i class="m0">a</i> לא בקוד</p><div class="acts">${btn('go', 'לבדוק', 'main')}${btn('hint', 'רמז')}</div></div></div>${say}${keys}`); codeClue();
  }
  function codeClue(full) { const h = G.h, c = full || G.seen ? clue(G.it, full ? Math.min(h, 2) : h) : null; $('#ch').innerHTML = c ? c.t : `<b>קוד של ${G.it.en.length} אותיות</b>`; $('[data-v="hint"]').hidden = !!(c && c.he); }
  function codeHint() { if (G.over) return; G.help = 1; codeClue(1); }
  function codeKey(c) {
    if (G.over) return; if (c === 'back') G.cur = G.cur.slice(0, -1); else if (G.cur.length < G.it.en.length) G.cur += c; const r = $$('.safe>div')[G.rows.length]; [...r.children].forEach((e, i) => { e.textContent = G.cur[i] || ''; e.classList.toggle('in', !!G.cur[i]); });
  }
  function codeTry() {
    if (G.over) return; const w = G.it.en, r = $$('.safe>div')[G.rows.length], g = G.cur; if (g.length < w.length) { bump(r); return sayIt('חסרות אותיות'); }
    if (G.rows.includes(g)) { bump(r); return sayIt('את זה כבר ניסית'); } if (G.h > 1 && g !== w && !Z.isWord(g)) { bump(r); return sayIt('הכספת מקבלת רק מילים אמיתיות'); }
    const m = Z.marks(g, w); [...r.children].forEach((e, i) => { e.style.setProperty('--d', i * .12 + 's'); e.className = 'flip m' + m[i]; const k = $(`.keys [data-v="${g[i]}"]`), was = +(k.dataset.m ?? -1); if (m[i] > was) { k.dataset.m = m[i]; k.className = 'm' + m[i]; } });
    G.rows.push(g); G.cur = ''; const n = G.rows.length, ok = g === w; sayIt(''); if (!ok && n < 6) { if (G.h === 2 && n === 2 || G.h === 3 && n === 3) { G.seen = 1; codeClue(); } return; }
    G.over = 1; if (ok) G.open++; note1({ g: 'code', it: G.it, hd: G.hd }, ok && !G.help && (G.h > 1 || n < 5), G.rows.filter(x => x !== w), G.help); G.hd = undefined; G.hd = H('code');
    later(() => { sayIt(`${ok ? ['בום! על הראשון', 'גאוני', 'מעולה', 'יפה מאוד', 'הצלחת', 'ברגע האחרון!'][n - 1] : 'הקוד היה'} ${name(G.it)}`); speak(G.it); }, 700); later(() => { G.i++; codeNext(); }, 3400);
  }

  /* ---- לוח האותיות ---- */
  function board() {
    const h = G.h, [size, n, min, max] = [[4, 4, 3, 4], [4, 5, 3, 5], [4, 6, 3, 6], [5, 7, 4, 7], [5, 8, 4, 9]][h], src = Learn.bank(me.cx, { min, max, ok: i => Z.okWord(i.en) }), b = Z.board(src, n, size); if (!b || b.words.length < 3) return home();
    Object.assign(G, { b, path: [], miss: [], more: new Set(), t0: Date.now(), key: c => boardKey(c), enter: boardTry, tap: (v, x) => v === 'go' ? boardTry() : v === 'end' ? boardEnd() : v === 'he' ? 0 : boardHint(+v, x) }); G.items = b.words;
    G.bar = () => `<div class="floor" id="bfound"></div>`;
    shell(`<h2>אילו מילים מסתתרות כאן?</h2><div class="duo"><div><div class="lets" style="--n:${size}">${b.cells.map((c, i) => `<button data-i="${i}">${c}</button>`).join('')}<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><polyline/></svg></div><p class="built en" id="built"></p></div><div class="side"><div class="finds">${b.words.map((w, i) => { const c = clue(w.it, h); return `<button data-a="cl" data-v="${i}"><span>${c.t}</span><em class="en">${h < 1 ? w.w[0] + ' _'.repeat(w.w.length - 1) : '_ '.repeat(w.w.length).trim()}</em></button>`; }).join('')}</div><div class="acts">${btn('go', 'זאת מילה!', 'main')}${btn('end', 'סיימתי')}</div></div></div>${say}`, G.bar()); boardBar(); drag();
  }
  const boardBar = () => { const n = G.b.words.filter(w => w.ok).length; $('#bfound').innerHTML = `נמצאו ${n} מתוך ${G.b.words.length}${G.more.size ? `<b> +${G.more.size} בונוס</b>` : ''}`; };
  const word = () => G.path.map(i => G.b.cells[i]).join('');
  function draw() { const s = G.b.size; $$('.lets button').forEach((e, i) => e.classList.toggle('on', G.path.includes(i))); $('.lets polyline').setAttribute('points', G.path.map(i => `${i % s + .5},${(i / s | 0) + .5}`).join(' ')); $('#built').textContent = G.free || word(); }
  function drag() { // גרירה על פני האותיות, או לחיצה על אחת אחרי השנייה
    const box = $('.lets'), at = e => { for (const b of box.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) < r.width * .42) return +b.dataset.i; } return -1; }; let on = 0, moved = 0;
    const add = i => { const p = G.path, last = p.at(-1); if (p.length > 1 && p.at(-2) === i) p.pop(); else if (!p.includes(i) && (last === undefined || Z.near(last, G.b.size).includes(i))) p.push(i); else return; draw(); };
    box.onpointerdown = e => { const i = at(e); if (i < 0) return; e.preventDefault(); box.setPointerCapture(e.pointerId); on = 1; moved = 0; G.free = ''; if (G.path.length > 1 && G.path.at(-1) === i) { on = 0; return boardTry(); } if (G.path.length && !G.path.includes(i) && Z.near(G.path.at(-1), G.b.size).includes(i)) return add(i); G.path = [i]; draw(); };
    box.onpointermove = e => { if (!on) return; const i = at(e); if (i < 0 || i === G.path.at(-1)) return; moved = 1; add(i); }; box.onpointerup = box.onpointercancel = () => { if (on && moved) boardTry(); on = 0; };
  }
  function boardKey(c) { const w = (G.free || word()), t = c === 'back' ? w.slice(0, -1) : (w + c).slice(0, 12); G.path = Z.trace(G.b.cells, G.b.size, t) || []; G.free = t && !G.path.length ? t : ''; if (!t) G.path = []; draw(); }
  function boardTry() {
    const w = G.free || word(), f = G.free; G.free = ''; if (!w) return; const p = G.path; G.path = []; draw(); if (f) { if (f.length > 2) G.miss.push(f); return sayIt('האותיות האלה לא מחוברות בלוח'); } const k = G.b.words.findIndex(x => x.w === w && !x.ok);
    if (k >= 0) { const x = G.b.words[k]; x.ok = 1; const e = $$('.finds button')[k]; e.classList.add('done'); e.querySelector('em').textContent = w; if (!clue(x.it, G.h).he) e.querySelector('span').innerHTML = `<b>${esc(x.it.he)}</b>`; flashCells(p); note1({ g: 'board', it: x.it, hd: G.hd }, !x.help, x.help ? ['?'] : G.miss, x.help); G.miss = []; sayIt(name(x.it)); speak(x.it); boardBar(); if (G.b.words.every(z => z.ok)) later(() => done('מצאת הכול!', `כל ${G.b.words.length} המילים נמצאו${G.more.size ? `, ועוד ${G.more.size} מילות בונוס` : ''}`), 1900); return; }
    if (w.length < 3) return sayIt('צריך לפחות שלוש אותיות'); if (G.more.has(w) || G.b.words.some(x => x.w === w)) return sayIt('את זאת כבר מצאת'); if (!Z.isWord(w)) { G.miss.push(w); return sayIt('לא מכיר מילה כזאת'); }
    G.more.add(w); flashCells(p); const it = me.ix.word(w); sayIt(`${en(w)} ${it ? esc(it.he) : ''}, מילת בונוס!`); extra('board', it, w); boardBar();
  }
  function flashCells(p) { p.forEach(i => { const e = $$('.lets button')[i]; e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 700); }); }
  function boardHint(k) { const x = G.b.words[k]; if (x.ok) return; x.help = Math.min((x.help || 0) + 1, x.w.length); x.path.slice(0, x.help).forEach(i => { const e = $$('.lets button')[i]; e.classList.add('hinted'); setTimeout(() => e.classList.remove('hinted'), 1800); }); $$('.finds em')[k].textContent = [...x.w].map((c, i) => i < x.help ? c : '_').join(' '); if (!clue(x.it, G.h).he) $$('.finds span')[k].innerHTML = `<b>${esc(x.it.he)}</b>`; }
  function boardEnd() { // המילים שלא נמצאו נחשפות. רק הראשונה מורידה את הקושי, כי מפסיקים גם סתם מעייפות
    const l = G.b.words.filter(x => !x.ok); if (G.over) return; G.over = 1; G.key = G.enter = null; $('.lets').style.pointerEvents = 'none'; l.forEach((x, i) => { note1({ g: 'board', it: x.it, hd: i ? undefined : G.hd }, false, x.help ? ['?'] : []); const k = G.b.words.indexOf(x); $$('.finds em')[k].textContent = x.w; $$('.finds span')[k].innerHTML = `<b>${esc(x.it.he)}</b>`; $$('.finds button')[k].classList.add('shown'); });
    l.forEach((x, i) => later(() => { G.path = x.path; draw(); }, i * 900)); later(() => done('סיימנו!', `מצאת ${G.b.words.length - l.length} מתוך ${G.b.words.length}${G.more.size ? `, ועוד ${G.more.size} מילות בונוס` : ''}`), l.length * 900 + 1500);
  }

  /* ---- גשם של אותיות ---- */
  const COLS = 7, ROWS = 8, GOAL = 8;
  function fall() {
    const h = G.h, [min, max] = [[3, 3], [3, 4], [3, 5], [4, 6], [4, 8]][h]; G.items = Learn.bank(me.cx, { min, max, ok: i => Z.okWord(i.en) }).slice(0, GOAL + 6); if (G.items.length < 4) return home(); G.len = [min, max]; const goal = G.goal = Math.min(GOAL, G.items.length);
    Object.assign(G, { cols: Array.from({ length: COLS }, () => []), sel: [], nid: 0, won1: 0, more: 0, pace: [3200, 2700, 2300, 1900, 1600][h], key: fallKey, enter: fallTry, tap: (v, b) => v === 'go' ? fallTry() : v === 'hint' ? fallHint() : v === 'skip' ? fallSkip() : fallPick(+v, b) }); G.bar = () => `<div class="dots" id="fd">${'<i></i>'.repeat(goal)}</div>`;
    shell(`<div class="duo rain"><div class="well"></div><div class="side"><p>המילה הבאה</p><div class="hintbox" id="ch"></div><div class="built en" id="built"></div><div class="acts">${btn('go', 'זאת מילה!', 'main')}${btn('hint', 'אות במתנה')}${btn('skip', 'מילה אחרת')}</div>${say}</div></div>`, G.bar());
    fallAim(); for (let r = 0; r < 2; r++) for (let c = 0; c < COLS; c++) if (r < 1 || c % 2) letter(c, 1); let last = Date.now(); G.tick = setInterval(() => { const n = Date.now(); if (document.hidden || dlg.open || G.pause) { last = n; return; } if (calm()) { last = n; return G.key && slow(); } if (n - last < G.pace) return; last = n; rain(); }, 100);
  }
  // בלי שעון יורדת רק אות שחסרה למילה, ואות מיותרת כשהלוח מתרוקן. הלוח לא מתמלא
  function slow() { const have = all().map(x => x.c), need = [...G.it.en].filter(c => { const i = have.indexOf(c); if (i >= 0) have.splice(i, 1); return i < 0; }), c = G.cols.map((k, i) => [k.length + Math.random(), i]).sort((a, b) => a[0] - b[0])[0][1]; if (need.length || all().length < 14) { letter(c); if (need.length) { const l = G.cols[c].at(-1); l.c = need[0]; l.e.textContent = need[0]; } } }
  const all = () => G.cols.flat();
  function fallAim() { fresh(...G.len); G.it = G.items[G.i % G.items.length]; G.help = 0; G.t0 = Date.now(); const c = clue(G.it, G.h); $('#ch').innerHTML = c.t; fallDraw(); }
  function letter(c, now) { const l = { id: ++G.nid, c: Z.drop(all().map(x => x.c), G.it.en), col: c }, e = document.createElement('button'); l.e = e; e.className = 'lt'; e.dataset.a = 'cl'; e.dataset.v = l.id; e.textContent = l.c; e.style.insetInlineStart = c * 100 / COLS + '%'; e.style.setProperty('--t', now ? '0s' : G.pace * .0009 + 's'); e.style.bottom = '100%'; $('.well').append(e); G.cols[c].push(l); void e.offsetWidth; settle(); }
  const settle = () => { G.cols.forEach(k => k.forEach((l, r) => { l.e.style.bottom = r * 100 / ROWS + '%'; })); $('.well').classList.toggle('danger', G.cols.some(k => k.length >= ROWS - 1)); };
  function rain() {
    const a = Math.random() * COLS | 0, b = Math.random() * COLS | 0, c = G.cols[a].length <= G.cols[b].length ? a : b; letter(c); if (G.cols[c].length <= ROWS) return;
    clearInterval(G.tick); G.key = G.enter = G.tap = null; $('.well').classList.add('full'); note1({ g: 'fall', it: G.it, hd: G.hd }, false, []); sayIt(`הלוח התמלא. חיפשנו את ${name(G.it)}`); later(() => done('איזה מבול!', `הספקת ${G.won1} מתוך ${G.goal} מילים`, 0), 2600);
  }
  function fallDraw() { const w = G.sel.map(l => l.c).join(''); all().forEach(l => l.e.classList.toggle('on', G.sel.includes(l))); $('#built').innerHTML = G.h < 3 ? [...G.it.en].map((_, i) => `<i>${w[i] || ''}</i>`).join('') + esc(w.slice(G.it.en.length)) : `<i>${esc(w) || '&nbsp;'}</i>`; }
  function fallPick(id) { const l = all().find(x => x.id === id), k = G.sel.indexOf(l); if (!l) return; if (k >= 0) G.sel.splice(k, 1); else G.sel.push(l); fallDraw(); auto(); }
  function fallKey(c) { if (c === 'back') { G.sel.pop(); return fallDraw(); } const l = G.cols.flatMap(k => k.map((l, r) => [r, l])).filter(([, l]) => l.c === c && !G.sel.includes(l)).sort((a, b) => a[0] - b[0])[0]?.[1]; if (!l) return sayIt(`אין עכשיו ${en(c)} בלוח`); G.sel.push(l); fallDraw(); auto(); }
  const auto = () => { if (G.sel.map(l => l.c).join('') === G.it.en) fallTry(); };
  function clear(l) { l.forEach(x => { x.e.classList.add('gone'); x.e.removeAttribute('data-a'); const e = x.e; setTimeout(() => e.remove(), 350); G.cols[x.col].splice(G.cols[x.col].indexOf(x), 1); }); G.sel = []; all().forEach(x => x.e.style.setProperty('--t', '.35s')); settle(); }
  function fallTry() {
    const w = G.sel.map(l => l.c).join(''); if (!w) return;
    if (w === G.it.en) { const it = G.it; note1({ g: 'fall', it, hd: G.hd }, !G.help, G.help ? ['?'] : G.miss || [], G.help); G.miss = []; clear([...G.sel, ...G.cols.map(k => k[0]).filter(l => l && !G.sel.includes(l))]); $$('#fd i')[G.won1++].classList.add('on'); sayIt(name(it)); speak(it); G.pace *= .96; if (G.won1 >= G.goal) { clearInterval(G.tick); G.key = G.tap = G.enter = null; return later(() => done('השמש יצאה!', `כל ${G.goal} המילים נתפסו${G.more ? `, ועוד ${G.more} בונוס` : ''}`), 1800); } G.i++; return fallAim(); }
    if (w.length > 2 && Z.isWord(w)) { G.more++; const it = me.ix.word(w); clear(G.sel); sayIt(`${en(w)} ${it ? esc(it.he) : ''}, בונוס!`); extra('fall', it, w); return fallDraw(); }
    if (w.length > 2) (G.miss ||= []).push(w); bump($('#built')); G.sel = []; fallDraw(); sayIt(w.length < 3 ? 'צריך לפחות שלוש אותיות' : 'לא מכיר מילה כזאת');
  }
  function fallHint() { // האות הבאה של המילה. אם היא עוד לא בלוח, היא יורדת מיד
    G.help = 1; if (!clue(G.it, G.h).he) $('#ch').innerHTML = `<b>${esc(G.it.he)}</b>`; const w = G.it.en; let n = 0; while (n < G.sel.length && G.sel[n].c === w[n]) n++; G.sel = G.sel.slice(0, n); let l = all().find(x => x.c === w[n] && !G.sel.includes(x)); if (!l) { const c = G.cols.map((k, i) => [k.length, i]).sort((a, b) => a[0] - b[0])[0][1]; letter(c); l = G.cols[c].at(-1); l.c = w[n]; l.e.textContent = w[n]; } G.sel.push(l); fallDraw(); auto();
  }
  function fallSkip() { note1({ g: 'fall', it: G.it, hd: G.hd }, false, G.miss || []); G.miss = []; sayIt(name(G.it)); G.sel = []; G.i++; if (G.items.length <= G.i) G.items.push(...Learn.mix(G.items)); fallAim(); }

  /* ---- סולם המילים ---- */
  function ladder() {
    const h = G.h, [len, steps] = [[3, 4], [3, 5], [4, 5], [4, 5], [4, 6]][h], src = Learn.bank(me.cx, { min: len, max: len }), have = new Set(src.map(i => i.en)), rest = Learn.words(BASE).filter(w => /^[a-z]+$/.test(w.en) && w.en.length === len && !have.has(w.en)), list = [...src, ...rest], path = Z.ladder(list, steps); if (!path) return home();
    Object.assign(G, { path, items: path.slice(1), list: list.map(i => i.en), open: h > 2, went: [path[0].en], at: h ? -1 : Z.swap(path[0].en, path[1].en), x: [], help: 0, key: rungKey, enter: null, tap: (v, b) => v === 'undo' ? rungBack() : v === 'hint' ? rungHint() : v[0] === 'p' ? (G.at = +v.slice(1), rungs()) : 0 });
    shell(`<h2>${G.open ? `מגיעים מ־${en(path[0].en)} אל ${en(path.at(-1).en)}` : 'מחליפים אות אחת בכל פעם, ומטפסים עד למעלה'}</h2><div class="duo"><div class="rungs" style="--n:${len}"></div><div class="side"><div class="hintbox" id="ch"></div><div class="acts">${G.open ? btn('undo', 'צעד אחורה') : ''}${btn('hint', 'רמז')}</div></div></div>${say}${keys}`); rungs(); rungClue();
  }
  const cells = (w, c = '', tap) => `<div class="${c}">${[...w].map((l, i) => tap ? `<button data-a="cl" data-v="p${i}" class="${i === G.at ? 'on' : ''}">${l}</button>` : `<i>${l}</i>`).join('')}</div>`;
  function rungs() {
    const top = G.path.at(-1).en, n = G.went.length, last = G.went.at(-1), end = last === top, left = G.open ? 0 : G.path.length - n - 1, shown = G.open ? G.went.slice(-6) : G.went; $('.rungs').innerHTML = (end ? '' : cells(G.open ? top : '?'.repeat(top.length), 'goal') + (G.open ? '<p class="far">⋮</p>' : Array.from({ length: Math.max(0, left - 0) }, () => cells(' '.repeat(top.length), 'wait')).join(''))) + shown.map((w, i) => cells(w, i === shown.length - 1 && !end ? 'now' : 'ok', i === shown.length - 1 && !end)).reverse().join('');
  }
  function rungClue() {
    if (G.open) { const z = G.path.at(-1), a = G.path[0]; $('#ch').innerHTML = `<b>${esc(a.he)}</b><span>⟵</span><b>${esc(z.he)}</b><p>הדרך הקצרה: ${G.path.length - 1} צעדים</p>`; return; }
    const it = G.path[G.went.length]; $('#ch').innerHTML = `<p>המילה הבאה</p>${clue(it, G.h).t}`;
  }
  function rungKey(c) {
    if (G.over) return; if (c === 'back') return G.open ? rungBack() : 0; const w = G.went.at(-1); if (G.at < 0) { sayIt('קודם לוחצים על האות שרוצים להחליף'); return bump($('.rungs .now')); } if (w[G.at] === c) return; const v = w.slice(0, G.at) + c + w.slice(G.at + 1);
    if (G.open) { if (!Z.isWord(v)) { G.x.push(v); bump($('.rungs .now')); return sayIt(`${en(v)} היא לא מילה`); } if (G.went.includes(v)) return sayIt('במילה הזאת כבר היינו'); return rungUp(v); }
    const it = G.path[G.went.length]; if (v === it.en) return rungUp(v, it); G.x.push(v); bump($('.rungs .now')); sayIt(Z.isWord(v) ? `${en(v)} היא מילה, אבל לא זאת שברמז` : 'עוד לא, אפשר לנסות שוב');
  }
  function rungUp(v, it = me.ix.word(v)) {
    G.went.push(v); G.i = G.went.length - 1; const known = inBank(it) && it.en === v, he = it?.he || Learn.words(BASE).find(w => w.en === v)?.he || ''; if (known) note1({ g: 'ladder', it, hd: G.hd }, !G.help && !G.x.length, G.x, G.help); G.x = []; G.help = 0; sayIt(`${en(v)} ${esc(he)}`); if (known) speak(it);
    const top = G.path.at(-1).en; G.at = G.h || v === top ? -1 : Z.swap(v, G.path[G.went.length].en); rungs(); $$('.play .dots i').forEach((e, i) => e.classList.toggle('on', i < G.i));
    if (v === top) { G.over = 1; const n = G.went.length - 1, b = G.path.length - 1; return later(() => done('הגעת לראש הסולם!', G.open ? (n <= b ? `זאת הדרך הקצרה ביותר: ${n} צעדים` : `הגעת ב־${n} צעדים. יש גם דרך של ${b}`) : `טיפסת ${b} צעדים, מ־${en(G.path[0].en)} עד ${en(top)}`), 2000); } rungClue();
  }
  function rungBack() { if (G.over || G.went.length < 2) return; G.went.pop(); G.at = -1; rungs(); }
  function rungHint() {
    if (G.over) return; G.help = 1; const w = G.went.at(-1), v = G.open ? Z.step([...G.list, ...G.went], w, G.path.at(-1).en) : G.path[G.went.length].en; if (!v || Z.swap(w, v) < 0) return sayIt('מכאן כדאי לחזור צעד אחורה'); const k = Z.swap(w, v); if (G.at === k) return sayIt(`האות החדשה היא ${en(v[k])}`); G.at = k; rungs(); const it = me.ix.word(v) || Learn.words(BASE).find(x => x.en === v); sayIt(`מחליפים את האות המסומנת${G.open && it ? `. המילה הבאה: ${esc(it.he)}` : ''}`);
  }

  /* ---- שאלה בתוך משחק ---- */
  function question(then) { const q = Learn.quiz(me.cx, G.used ??= new Set()); if (!q) return then(true); G.key = G.enter = null; G.back = () => { const ok = !G.x.length; G.q = null; G.back = null; hush(); then(ok); }; show(q); }

  /* ---- צוללות ----
     בכל תור מגיע מהתצפית רמז כתוב באנגלית על צוללת של היריב, והקריאה היא הנשק: מי שמבין פוגע. יריות לסירוגין, והטבעה נותנת עוד תור */
  const S = Z.SEA, ABC = 'ABCDEF', spot1 = i => ABC[i % S] + (1 + (i / S | 0)), CLUEST = [1, 4, 6, 8, 11, 13, 15];
  const alive = s => s.hit.length < s.at.length, subAt = (l, i) => l.find(s => s.at.includes(i)), missed = p => [...me.an.rec.r.values()].filter(x => x.id.startsWith(p) && !x.lastOk).map(x => x.id.slice(2)); // מה שלא הובן בפעם האחרונה חוזר קודם
  function subs() {
    const foe = Z.fleet([3, 2, 2, 1]); G.items = []; Object.assign(G, { mine: Z.fleet([3, 2, 2, 1]), foe, marks: Z.seaMarks(foe), shots: new Set(), got: new Set(), seen: [], x: [], turn: 1, mood: 'calm', msg: 'קוראים את ההודעה מהתצפית, ויורים' }); G.bar = () => `<div class="floor">נשארו ליריב ${G.foe.filter(alive).length}, ולך ${G.mine.filter(alive).length}</div>`; radio(); sea();
  }
  function radio() { // רמז חדש, רק כשהקודם נוצל או כבר לא תקף
    const c = G.clue; if (c && subAt(G.foe, c.i) && !G.got.has(c.i)) return; G.clue = Z.clue(aim(), G.foe, G.marks, G.got, G.seen, missed('m:')); G.x = []; G.he = G.help = 0; G.t0 = Date.now(); if (G.clue) { G.seen.unshift(G.clue.id); G.seen.length = Math.min(G.seen.length, 6); G.nw = 1; }
  }
  const told = ok => { const c = G.clue; if (c && !c.done) { c.done = 1; note1({ g: 'subs', s: 'r', src: 'subs', st: CLUEST[c.t], hd: G.hd, it: {}, id: 'm:' + c.id, en: c.en, ans: c.set.map(spot1).join(' / ') }, ok && !G.x.length && !G.help, G.x, G.help); } };
  const hull = (s, sunk) => { const n = s.at.length * 100, b = n - 14; return `<svg class="hull ${sunk ? 'sunk' : ''}" viewBox="0 0 ${s.d ? 100 : n} ${s.d ? n : 100}" style="grid-area:${2 + (s.at[0] / S | 0)}/${2 + s.at[0] % S}/span ${s.d ? s.at.length : 1}/span ${s.d ? 1 : s.at.length}"><g ${s.d ? 'transform="translate(100) rotate(90)"' : ''}><path d="M8 34l12 10v12L8 66z" fill="#d9a441"/><rect x="14" y="26" width="${b - 14}" height="48" rx="24" fill="url(#hg)" stroke="#173a46" stroke-width="3"/><path d="M34 33H${b - 22}" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/><ellipse cx="${n / 2}" cy="50" rx="${s.at.length > 1 ? 26 : 17}" ry="13" fill="#245563" stroke="#173a46" stroke-width="3"/><circle cx="${n / 2 + 5}" cy="50" r="5" fill="#ffd76a"/>${s.at.length > 1 ? [28, n - 40].map(x => `<circle cx="${x + 6}" cy="50" r="6" fill="#bfe9f2" stroke="#173a46" stroke-width="2.5"/>`).join('') : ''}</g></svg>`; };
  function grid(list, shots, own) {
    const area = i => `grid-area:${2 + (i / S | 0)}/${2 + i % S}`, cell = i => {
      const s = subAt(list, i), hit = s?.hit.includes(i), mk = !own && G.marks.find(m => m[1] === i), c = `${hit ? 'hit' : shots.has(i) ? 'miss' : ''} ${G.last === i && G.lastOwn === own ? 'last' : ''} ${!own && G.glow?.includes(i) ? 'glow' : ''}`;
      return mk ? `<i class="mk" style="${area(i)}">${pic(Z.MARKS[mk[0]][0])}</i>` : `<${own ? 'i' : 'button'} class="${c}" style="${area(i)}" ${own ? '' : `data-a="cl" data-v="${i}" aria-label="${spot1(i)}"`}>${hit ? pic('collision') : ''}</${own ? 'i' : 'button'}>`;
    };
    return `<div class="sea ${own ? 'own' : ''}">${[...ABC].map((c, i) => `<em style="grid-area:1/${i + 2}">${c}</em>`).join('')}${Array.from({ length: S }, (_, y) => `<em style="grid-area:${y + 2}/1">${y + 1}</em>`).join('')}${list.filter(s => own || G.over || !alive(s)).map(s => hull(s, !alive(s))).join('')}${Array.from({ length: S * S }, (_, i) => cell(i)).join('')}</div>`;
  }
  function sea() {
    G.tap = v => v === 'he' ? (G.he = G.help = 1, sea()) : v === 'say' ? play(G.clue.en) : fire(+v); const c = G.over ? null : G.clue, long = c && c.en.length > 70;
    shell(`<svg width="0" height="0" style="position:absolute;inset:0"><linearGradient id="hg" x2="0" y2="1"><stop stop-color="#8fc3cf"/><stop offset=".55" stop-color="#4b8795"/><stop offset="1" stop-color="#2c5f6d"/></linearGradient></svg><div class="navy"><div class="nside"><div class="scout"><img alt="" src="chain/max-${G.mood}.webp" draggable="false"><div class="rbub ${G.nw ? 'nw' : ''}">${c ? `<small>${pic('radio')}הודעה מהתצפית</small><p class="en ${long ? 'long' : ''}" dir="ltr">${esc(c.en)}</p>${G.he ? `<p class="rhe">${esc(c.he)}</p>` : ''}<div class="acts">${me.sound ? `<button class="sub ico" data-a="cl" data-v="say" aria-label="להשמיע">${pic('speaker-high-volume')}</button>` : ''}${G.he ? '' : btn('he', 'עזרה בעברית')}</div>` : `<p>${G.win0 ? 'הים שלנו!' : 'נתראה בקרב הבא'}</p>`}</div></div>${say}<div class="mine"><h2>הצוללות שלך</h2>${grid(G.mine, G.shots, 1)}</div></div><div class="foes1"><h2>הים של היריב</h2>${grid(G.foe, G.got, 0)}</div></div>`, G.bar()); $('.board').classList.add('sub1'); $('.board').classList.toggle('wait', !G.turn); sayIt(G.msg); G.nw = 0; G.glow = null;
  }
  function fire(i) {
    if (!G.turn || G.over || G.got.has(i) || G.marks.some(m => m[1] === i)) return; const c = G.clue, s = subAt(G.foe, i), right = c?.set.includes(i); G.last = i; G.lastOwn = 0; G.got.add(i); s?.hit.push(i); let sunk = s && !alive(s);
    if (right) told(true); else if (!s) { G.x.push(spot1(i)); if (G.x.length > 1) G.he = G.help = 1; if (G.x.length === 2) told(false); }
    G.mood = s ? 'happy' : 'calm'; const at1 = en(spot1(i)); G.msg = s ? sunk ? `פגיעה ב־${at1}, והצוללת טבעה! עוד ירייה שלך` : `פגיעה ב־${at1}!` : right ? `המקום מתאים לרמז, אבל ב־${at1} המים ריקים. הרמז עדיין נכון` : `רק מים ב־${at1}. ההודעה מובילה למקום אחר`;
    if (!G.foe.some(alive)) { G.over = G.win0 = 1; G.mood = 'wow'; G.msg = 'כל הצי של היריב טבע'; sea(); return later(() => done('ניצחת!', `נשארו לך ${G.mine.filter(alive).length} צוללות`), 2200); }
    if (sunk) { G.mood = 'wow'; radio(); return sea(); } G.turn = 0; sea(); later(reply, s ? 1300 : 1900);
  }
  function reply() { // המחשב יורה. בדרגות הנמוכות הוא חכם פחות
    const i = Z.shoot(G.shots, G.mine, [.4, .55, .7, .8, .9][G.h]), s = subAt(G.mine, i); G.shots.add(i); s?.hit.push(i); G.last = i; G.lastOwn = 1; if (s && !G.mine.some(alive)) { G.over = 1; if (G.x.length) told(false); G.msg = 'הצוללת האחרונה שלך טבעה'; sea(); return later(() => done('הים סוער היום', `הטבעת ${G.foe.filter(x => !alive(x)).length} מתוך ${G.foe.length} צוללות`, 0), 2400); }
    G.turn = 1; G.mood = 'calm'; radio(); G.msg = `היריב ירה ב־${en(spot1(i))} ${s ? alive(s) ? 'ופגע.' : 'והטביע צוללת.' : 'ופספס.'} התור שלך`; sea();
  }

  /* ---- הקלף האחרון ---- */
  const poor = () => missed('o:');
  const aim = () => { const n = me.cx.an.stage.r.n; return G.h < 4 ? G.h : 4 + (n > 12) + (n > 14); }; // בקצה הסולם באות גם הפקודות משלבים 13 ומעלה
  const HE = { red: 'אדום', blue: 'כחול', green: 'ירוק', yellow: 'צהוב' }, NHE = ['', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע'];
  function cards() {
    G.items = []; const pile = Z.deck(), my = pile.splice(0, 6), pc = pile.splice(0, 6), k = pile.findIndex(c => c.n), top = pile.splice(k, 1)[0]; Object.assign(G, { pile, my, pc, top, hue: top.h, heap: [], turn: 1, seen: [], rv: ['noa', 'oscar', 'ruth', 'max'][Math.random() * 4 | 0], msg: 'מניחים קלף באותו צבע או באותו מספר' }); G.bar = () => '<div class="floor"></div>'; table();
  }
  const kind = c => c.k === 'star' ? 'star' : c.k === 'order' ? 'order' : '';
  function card(c, own) { // הקלף שבערימה כתוב תמיד במילים בלבד, גם למתחילים. בקלפים שביד יש להם צבע ומספר, וכך כל תור מתחיל בקריאה
    const h = own ? G.h : Math.max(2, G.h), w = c.n ? Z.face(c, h) : 0, plain = h > 1 && c.n, t = c.k === 'star' ? `${pic('star')}<small>שאלה</small>` : c.k === 'order' ? `<b>!</b><small>${h > 1 ? c.h : 'פקודה'}</small>` : h > 1 ? `<span>${esc(w[0])}</span><span>${esc(w[1])}</span>` : h ? `<span class="w1">${w[1]}</span>` : `<b>${c.n}</b><small>${w[0]} ${w[1]}</small>`;
    return `<${own ? 'button' : 'div'} class="card1 ${kind(c)} ${plain ? 'plain' : c.k === 'order' && h > 1 ? 'plain' : 'h-' + c.h} ${h > 2 ? 'long' : ''}" ${own ? `data-a="cl" data-v="c${c.id}"` : ''}>${t}</${own ? 'button' : 'div'}>`;
  }
  function table() {
    const d = G.duty, m = G.menu; G.key = G.enter = null; G.tap = tapCard;
    const mid = m === 'hue' ? `<div class="ask1"><p>איזה צבע עכשיו?</p><div class="hues">${Z.HUES.map(h => `<button class="plain" data-a="cl" data-v="h${h}">${h}</button>`).join('')}</div></div>` : m ? `<div class="ask1"><p>מה היריב יצטרך לעשות?</p>${m.map((o, i) => `<button class="opt" data-a="cl" data-v="o${i}">${esc(o.en)}</button>`).join('')}</div>`
      : `<button class="back1" data-a="cl" data-v="pile" aria-label="קופה"><small>קופה</small></button>${card(G.top)}<div class="now1"><small>הצבע עכשיו</small><b class="plain">${G.hue}</b></div>`;
    shell(`<div class="tbl"><div class="foe1"><img class="rv1" alt="" src="chain/${G.rv}-${G.over || !G.my.length ? 'wow' : d || G.pc.length === 1 ? 'happy' : 'calm'}.webp" draggable="false"><div class="fan">${G.pc.map(() => '<i></i>').join('')}</div><b>${G.pc.length}</b>${d ? `<p class="bubble en">${esc(d.o.en)}</p>` : ''}</div><div class="mid1">${mid}</div>${say}<div class="acts">${d ? `${btn('pass', 'לוותר על התור')}${d.he ? '' : btn('lift', 'עזרה בעברית')}` : ''}</div><div class="hand">${G.my.map(c => card(c, 1)).join('')}</div></div>`, G.bar()); $('.board').classList.add('tb1'); if (G.topOf !== G.top.id) $('.mid1 .card1')?.classList.add('drop1'); G.topOf = G.top.id; $('.board').classList.toggle('wait', !G.turn); sayIt(G.msg);
  }
  function draw1(hand, n) { for (; n--;) { if (!G.pile.length) { G.pile = Learn.mix(G.heap); G.heap = []; } if (G.pile.length) hand.push(G.pile.pop()); } }
  function put(hand, c) { hand.splice(hand.indexOf(c), 1); G.heap.push(G.top); G.top = c; if (c.h) G.hue = c.h; }
  const out = () => { if (!G.my.length) { G.turn = 0; table(); later(() => done('ניצחת!', `ליריב נשארו ${G.pc.length} קלפים`), 1300); return 1; } if (!G.pc.length) { G.turn = 0; table(); later(() => done('הפעם היריב ניצח', G.my.length === 1 ? 'נשאר לך קלף אחד בלבד' : `נשארו לך ${G.my.length} קלפים`, 0), 1300); return 1; } return 0; };
  const pass = msg => { G.turn = 0; G.menu = null; G.msg = msg; table(); later(pcTurn, 1500); };
  function tapCard(v) {
    if (!G.turn) return; const d = G.duty; if (v === 'lift') { d.he = d.help = 1; G.msg = esc(d.o.he); return table(); }
    if (G.menu === 'hue' && v[0] === 'h') { G.hue = v.slice(1); G.menu = null; return pass(`הצבע עכשיו הוא ${HE[G.hue]}`); } if (Array.isArray(G.menu) && v[0] === 'o') return command(G.menu[+v.slice(1)]); if (G.menu) return;
    const c = v[0] === 'c' ? G.my.find(x => x.id === +v.slice(1)) : null; if (d) return obey(v, c);
    if (v === 'pile') { draw1(G.my, 1); return pass('לקחת קלף'); } if (!c) return;
    if (!Z.fits(c, G.top, G.hue)) { bump($(`[data-v="${v}"]`)); return sayIt(`צריך קלף ${HE[G.hue]}${G.top.n ? ` או את המספר ${NHE[G.top.n]}` : ''}. אפשר גם לקחת מהקופה`); }
    if (c.k === 'star') return question(ok => { G.i = 0; if (ok) { put(G.my, c); if (out()) return; G.menu = 'hue'; G.msg = 'נכון! הצבע הבא בבחירה שלך'; return table(); } G.my.splice(G.my.indexOf(c), 1); G.pile.unshift(c); draw1(G.my, 1); pass('השאלה ניצחה הפעם. הכוכב חוזר לקופה, ומגיע קלף אחר'); });
    put(G.my, c); if (out()) return; if (c.k === 'order') { G.menu = Z.orders(aim(), G.pc, 3, G.seen); G.msg = 'קלף פקודה! בוחרים אחת'; return table(); } pass('');
  }
  function command(o) { // הילד בחר פקודה, והמחשב מבצע
    const u = Z.must(o, G.pc); G.menu = null; let t; if (u.take) { draw1(G.pc, u.take); t = `היריב לקח ${u.take === 1 ? 'קלף אחד' : u.take + ' קלפים'}`; } else if (u.ok) { const c = G.pc.find(u.ok); G.pc.splice(G.pc.indexOf(c), 1); if (u.to === 'me') G.my.push(c); else G.heap.push(c); t = u.to === 'me' ? 'היריב נתן לך קלף' : 'היריב הניח קלף'; if (out()) return; } else { G.msg = 'היריב מוותר על התור, ושוב תורך'; return table(); } pass(t);
  }
  function obey(v, c) { // המחשב נתן פקודה, והילד מבצע אותה בקלפים עצמם
    const d = G.duty, u = d.u; let ok = 0, t = ''; if (v === 'pile' && u.take) { draw1(G.my, 1); if (++d.n < u.take) { G.msg = d.n === 1 ? 'לקחת קלף אחד עד עכשיו' : `לקחת ${d.n} קלפים עד עכשיו`; return table(); } ok = 1; } else if (v === 'pass' && u.skip) { ok = 1; t = 'skip'; } else if (c && u.ok?.(c)) { G.my.splice(G.my.indexOf(c), 1); if (u.to === 'me') G.pc.push(c); else G.heap.push(c); ok = 1; }
    if (!ok) { d.x.push(v === 'pile' ? 'take a card' : v === 'pass' ? 'skip' : c ? (Z.face(c, 0) || ['', c.k]).join(' ').trim() : v); if (d.x.length > 1) { d.he = 1; G.msg = esc(d.o.he); return table(); } bump($('.bubble')); return sayIt('זה לא מה שהוא ביקש. כדאי לקרוא שוב'); }
    G.duty = null; const o = d.o; note1({ g: 'cards', s: 'r', src: 'cards', st: [1, 4, 6, 8, 11, 13, 15][o.t], hd: G.hd, it: {}, id: 'o:' + o.id, en: o.en, ans: o.en }, !d.x.length && !d.help, d.x, d.help); if (out()) return; if (t) return pass('ויתרת על התור'); G.msg = 'בוצע. עכשיו התור שלך'; table();
  }
  function pcTurn() {
    const c = Z.move(G.pc, G.top, G.hue), mine1 = m => { G.turn = 1; G.msg = m; table(); }; if (!c) { draw1(G.pc, 1); return mine1('היריב לקח קלף. התור שלך'); } put(G.pc, c); if (c.k === 'star') G.hue = Z.liked(G.pc); if (out()) return; if (c.k === 'star') return mine1(`היריב החליף צבע ל${HE[G.hue]}. התור שלך`);
    if (c.k === 'order') { const l = Z.orders(aim(), G.my, 3, G.seen, poor()), o = l[Math.random() * l.length | 0]; G.seen.unshift(o.id); G.seen.length = Math.min(G.seen.length, 8); G.t0 = Date.now(); G.duty = { o, u: Z.must(o, G.my), n: 0, x: [] }; mine1('היריב שלף פקודה. מבצעים אותה'); if (me.sound && G.h < 2 && !api.voice) play(o.en); return; }
    mine1(G.pc.length === 1 ? 'ליריב נשאר קלף אחד! התור שלך' : 'התור שלך');
  }

  const ALL = { code, board, fall, ladder, subs, cards, chain: () => Chain.start() };
  function start(g) { G.h = G.hd = H(g); ALL[g](); }
  return { start, note1 };
})();
