// שרשרת: דומינו של מילים מול יריב. לכל אבן שני חצאים, חלק שסוגר ביטוי (m) ומילה שפותחת ביטוי (hub), ומחברים רק מה שהולך יחד
// הלוחות ב-chain-sets.js, שנוצר מ-content/chain.txt. החלק הראשון כאן הוא החוקים והיריב, בלי מסך, והוא רץ גם בבדיקות
'use strict';
const ChainRules = (() => {
  const mix = l => { l = [...l]; for (let i = l.length; i--;) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const board = s => ({ st: s.st, k: s.k, n: s.n, hubs: s.f.map(x => x[0]), parts: s.f.flatMap(([hub, l]) => l.map(([t, he, also]) => ({ hub, t, he, also: also || [] }))) });
  // לוח מהמילים של הילד: המילה, ומולה ציור, תרגום, ובשלבים הראשונים גם אותיות גדולות
  function own(words, caps) {
    const parts = words.flatMap(it => { const l = [{ he: it.he, show: 'he' }, ...(it.pic || it.img ? [{ he: it.he, show: 'pic' }] : []), ...(caps ? [{ he: it.he, show: 'caps', t: it.en.toUpperCase() }] : [])]; return [0, 1, 2, 3].map(i => ({ hub: it.en, t: it.he, also: [], it, ...l[i % l.length] })); });
    return { st: 0, k: 'own', n: 'המילים שלך', hubs: words.map(w => w.en), parts };
  }
  function tiles(b) { // לכל חלק מצמידים מילה פותחת אחרת, כך שכל מילה פותחת מופיעה בדיוק ארבע פעמים
    for (;;) { const h = mix(b.hubs.flatMap(x => [x, x, x, x])), p = mix(b.parts); for (let i = 0; i < 24; i++) if (h[i] === p[i].hub || p[i].also.includes(h[i])) { const j = h.findIndex((x, j) => x !== p[i].hub && !p[i].also.includes(x) && h[i] !== p[j].hub && !p[j].also.includes(h[i])); if (j < 0) break; [h[i], h[j]] = [h[j], h[i]]; }
      if (p.every((x, i) => x.hub !== h[i])) return p.map((m, i) => ({ id: i, m, hub: h[i] })); }
  }
  const goes = (hub, m) => m.hub === hub || m.also.includes(hub);
  // השרשרת היא רשימה. האבן הבאה בסוף מתחברת למילה הפותחת שנשארה, ובהתחלה מביאים מילה פותחת לחלק שנשאר. gold מתחברת להכול
  const fits = (chain, t, end) => { const o = end ? chain.at(-1) : chain[0]; return !!(t.gold || o.gold || (end ? goes(o.hub, t.m) : goes(t.hub, o.m))); };
  const moves = (chain, hand) => hand.flatMap(t => [0, 1].filter(e => fits(chain, t, e)).map(end => ({ t, end })));
  // ממשיכים באותו תור מהאבן שהונחה כל עוד יש המשך, ולכן כדאי לתכנן רצף. run מוצא את הארוך ביותר
  function run(chain, hand, end, deep = 6) { let best = []; if (!deep) return best; for (const t of hand) if (!t.gold && fits(chain, t, end)) { const l = [{ t, end }, ...run([t], hand.filter(x => x !== t), end, deep - 1)]; if (l.length > best.length) best = l; } return best; }
  function choose(chain, hand, wit) { // wit: כמה טוב היריב. הוא רואה לפעמים את הרצף כולו ולפעמים רק אבן אחת, ושומר את אבן הזהב לשעת הצורך
    const l = mix(moves(chain, hand)), plain = l.filter(x => !x.t.gold); if (!l.length) return []; if (!plain.length) return [l[0]]; if (Math.random() > wit) return [plain[0]];
    return [1, 0].map(e => run(chain, hand, e)).sort((a, b) => b.length - a.length)[0];
  }
  const bluff = (chain, hand) => mix(hand.filter(t => !t.gold).flatMap(t => [0, 1].filter(e => !fits(chain, t, e)).map(end => ({ t, end }))))[0];
  // הלוח הבא: לפי השלב, קודם מה שנכשלו בו, ואחר כך מה ששיחקו בו פחות
  function pick(sets, n, h, seen) { // seen: מפה של ביטוי אל {ok, bad, last}
    const near = sets.filter(s => s.st <= n + (h > 2 ? 1 : 0)), top = Math.max(...near.map(s => s.st)), l = near.filter(s => s.st >= top - (h > 2 ? 2 : 1)); if (!near.length) return null;
    const w = s => { const x = s.f.flatMap(([hub, m]) => m.map(p => seen.get(idOf(hub, p[0])))).filter(Boolean); return x.reduce((a, r) => a + (r.last ? 1 : -2.5), 0) + (top - s.st) * 3 + Math.random() * 4; }; return l.map(s => [w(s), s]).sort((a, b) => a[0] - b[0])[0][1];
  }
  const idOf = (hub, t) => 'c:' + hub + ' + ' + t;
  return { mix, board, own, tiles, goes, fits, moves, run, choose, bluff, pick, idOf };
})();
if (typeof module !== 'undefined') module.exports = ChainRules;

/* ---- המסך ---- */
const Chain = (() => {
  const C = ChainRules, H = () => Learn.heatOf(me.cx, 'chain'), later = (f, ms) => { const g = G; setTimeout(() => { if (G === g) f(); }, ms); };
  // היריבים. wit: תוספת לכוח, trick: כמה הוא מנסה לעבוד עלינו עם אבן לא מתאימה
  const RIVALS = {
    noa: { n: 'נועה', f: 1, d: 'משחקת מהר, ולפעמים מהר מדי', wit: -.15, trick: .25, hi: 'סוף סוף מישהו לשחק איתו! מתחילים?', go: ['זריזה, נכון?', 'קלי קלות', 'הופה!'], more: 'ועוד אחת!', none: 'אוי, אין לי. אני לוקחת אבן', hey: 'אה... שמת לב. טעות שלי', sly: 'האבן הקודמת שלי בכלל לא התאימה, וזה עבר!', no: 'דווקא זה הולך יחד', win: 'ניצחתי! עוד סיבוב?', lose: 'איזה משחק! הניצחון שלך', slow: 'רגע, זה לא מתחבר' },
    ruth: { n: 'רות', f: 1, d: 'סבלנית, הוגנת, ולא מוותרת', wit: 0, trick: 0, hi: 'שלום! שמרתי לך את הכיסא הנוח', go: ['בנחת, אין מה למהר', 'יופי של שולחן', 'הנה, מצאתי מקום'], more: 'ויש לי גם המשך', none: 'אין לי מה להניח, אז אני לוקחת', hey: '', sly: '', no: 'תסתכלו שוב, זה הולך יחד', win: 'היה צמוד. נשחק שוב?', lose: 'כל הכבוד! ניצחת ביושר', slow: 'זה לא ממש מתחבר' },
    max: { n: 'מקס', d: 'סוחר עתיקות עם חיוך. כדאי לבדוק אחריו', wit: .05, trick: .6, hi: 'אצלי הכול הוגן. כמעט הכול', go: ['עסקה טובה', 'תאמינו לי, זה מתחבר', 'סחורה מעולה'], more: 'קונים אחת, מקבלים שתיים', none: 'המחסן ריק. אני לוקח אבן', hey: 'תפסת אותי! עין חדה', sly: 'האבן הקודמת שלי לא התאימה. מותר לבדוק אחריי!', no: 'הפעם דווקא הייתי ישר', win: 'תענוג לעשות איתך עסקים', lose: 'נגד עין כזאת אין לי סיכוי', slow: 'גם אני לא הייתי קונה את זה' },
    oscar: { n: 'אוסקר', d: 'חושב לפני כל אבן, ובונה רצפים', wit: .15, trick: .1, hi: 'ערב טוב. מעניין מה נלמד זה על זה', go: ['כפי שתכננתי', 'צעד מחושב', 'בדיוק במקום'], more: 'וזה מוביל אל זה', none: 'חישבתי לא נכון. אני לוקח אבן', hey: 'הבחנה מצוינת', sly: 'בדקתי אם בודקים אחריי. האבן הקודמת לא התאימה', no: 'הצירוף הזה תקין לגמרי', win: 'משחק נאה. אשמח להמשיך', lose: 'מהלך מבריק. ניצחת אותי', slow: 'הצירוף הזה אינו קיים' }
  };
  const KIND = { go: 'מחברים מילים שהולכות יחד', back: 'מחברים מילים שהולכות יחד', kind: 'מחברים כל מילה לקבוצה שלה', sense: 'מחברים מילה לכל אחת מהמשמעויות שלה', word: 'מחברים שני חלקים למילה אחת', own: 'מחברים כל מילה לפירוש שלה' };
  const phrase = (hub, m0) => { const m = m0.hub === hub || G.b.k === 'kind' || G.b.k === 'sense' || G.b.k === 'own' ? m0 : { ...m0, he: '' }; return G.b.k === 'own' ? [hub, m.he] : G.b.k === 'word' ? [hub + m.t, m.he] : G.b.k === 'back' ? [`${m.t} ${hub}`, m.he] : G.b.k === 'go' ? [`${hub} ${m.t}`, m.he] : [`${hub}: ${m.t}`, m.he]; };

  function start() { G.h = G.hd = H(); G.items = []; G.bar = () => '<div class="floor"></div>'; lobby(); }
  function lobby() {
    G.tap = v => { G.rv = v; G.R = RIVALS[v]; deal(); };
    shell(`<div class="chn lobby"><h1>מול מי משחקים?</h1><div class="foes">${Object.entries(RIVALS).map(([k, r]) => `<button data-a="cl" data-v="${k}"><img alt="" src="chain/${k}-calm.webp" draggable="false"><b>${r.n}</b><span>${r.d}</span></button>`).join('')}</div></div>`, G.bar());
  }
  function history() { const m = new Map(); for (const e of me.log) if (e.k === 'chain' && typeof e.ok === 'boolean') m.set(e.i, { last: e.ok }); return m; }
  function choose() {
    const n = Learn.partStage(me.cx, 'r', 'sent'), set = C.pick(CHAINS, n, G.h, history()), focus = Learn.focusOf(me.kid).length > 0, played = me.log.filter(e => e.k === 'chain' && e.i === 'board').length;
    const l = []; for (const it of Learn.bank(me.cx, { min: 1, max: 12 })) { if (l.length === 6) break; const w = s => s.split(/,| או /).map(x => x.trim()); if (n < 4 && !it.pic && !it.img || it.he.length > 22 || l.some(o => w(o.he).some(x => w(it.he).includes(x)) || o.pic && o.pic === it.pic)) continue; l.push(it); }
    return l.length === 6 && (!set || focus || played % 3 === 2) ? C.own(l, n < 4) : C.board(set || CHAINS[0]);
  }
  function deal() {
    const n = Learn.partStage(me.cx, 'r', 'sent'), b = choose(), all = C.mix(C.tiles(b)), k = G.h < 2 ? 5 : 6; note('chain', 'board');
    Object.assign(G, { b, pile: all, chain: [{ ...all.pop(), o: 0 }], my: all.splice(0, k), pc: all.splice(0, k), sel: null, turn: 1, run: null, last: null, made: [], miss: 0, idle: 0, wit: Math.max(.05, Math.min(.95, [.15, .3, .5, .7, .85][G.h] + G.R.wit)), t0: Date.now(), n });
    G.my.push({ id: 90, gold: 1 }); G.pc.push({ id: 91, gold: 1 }); G.tap = tap; G.enter = null; G.key = null;
    shell(`<div class="chn ${b.k === 'back' ? 'back' : ''}"><div class="cfoe"><img alt="" src="chain/${G.rv}-calm.webp" draggable="false"><b>${G.R.n}</b><p class="cbub" role="status"></p><div class="crack"></div></div><div class="ctab"><div class="cway"></div><p class="cphr" role="status"></p></div><div class="cme"><div class="cacts"></div><div class="chand"></div></div></div>`, G.bar());
    for (const m of ['happy', 'wow']) new Image().src = `chain/${G.rv}-${m}.webp`; talk(G.R.hi); mood('happy'); tell(`<b>${b.n}</b><span>${KIND[b.k]}</span>`); draw(); void $('.cway').offsetWidth; $('.cway').classList.add('live');
  }
  // ההבעה מתחלפת לרגע וחוזרת. שלושת הציורים נטענים מראש, כדי שלא יהיה הבהוב
  const mood = (m, ms = 2600) => { const e = $('.cfoe>img'); if (!e) return; e.src = `chain/${G.rv}-${m}.webp`; clearTimeout(G.mt); if (ms) G.mt = setTimeout(() => { if (e.isConnected) e.src = `chain/${G.rv}-calm.webp`; }, ms); };
  const talk = t => { const e = $('.cbub'); if (e) { e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }, tell = t => { const e = $('.cphr'); if (e) { e.innerHTML = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } };
  const off = m => m.show ? m : { ...m, he: '' }, show = (hub, m, ok = 1) => { const [a, he] = phrase(hub, m); tell(`${ok ? '' : '<i>לא מתחבר</i>'}${en(a)}<span>${esc(he)}</span>`); };

  /* הציור. כל אבן יודעת את המרחק שלה מהאבן הראשונה, ולכן שום אבן לא זזה כשמוסיפים אחרת */
  const COLS = 5, W = 226, HT = 96, GX = 6, GY = 26, spot = o => { const d = (G.b.k === 'back' ? -o : o) + 2; return { r: Math.floor(d / COLS), c: ((d % COLS) + COLS) % COLS }; };
  const size = t => { const w = Math.max(...t.split(/[\s-]/).map(x => x.length)), n = t.length; return w > 13 ? 's5' : n > 26 || w > 11 ? 's4' : n > 17 || w > 9 ? 's3' : n > 11 || w > 7 || n > 7 ? 's2' : 's1'; }, face = m => m.show === 'pic' ? itemPic(m.it) : m.show === 'he' ? `<span class="${size(m.he)}" dir="rtl">${esc(m.he)}</span>` : `<span class="en ${size(m.t)}">${esc(m.t)}</span>`;
  const inner = t => t.gold ? '' : (G.b.k === 'back' ? [`<span class="en hub ${size(t.hub)}">${esc(t.hub)}</span>`, face(t.m)] : [face(t.m), `<span class="en hub ${size(t.hub)}">${esc(t.hub)}</span>`]).map(x => `<div>${x}</div>`).join('');
  function draw() {
    const w = $('.cway'), ch = G.chain, lo = ch[0].o, hi = ch.at(-1).o, slots = G.sel != null && G.turn ? (G.run ? [G.run.end ? hi + 1 : lo - 1] : [lo - 1, hi + 1]) : [], rows = [lo - 1, hi + 1, lo, hi].map(o => spot(o).r), r0 = Math.min(...rows), r1 = Math.max(...rows);
    const at = o => { const p = spot(o); return `left:${p.c * (W + GX)}px;top:${(p.r - r0) * (HT + GY)}px`; };
    for (const e of [...w.children]) if (e.classList.contains('slot') || e.classList.contains('cbend') || !ch.some(t => t.id === +e.dataset.t)) e.remove();
    ch.forEach((t, i) => { let e = w.querySelector(`[data-t="${t.id}"]`); if (!e) { e = document.createElement('div'); e.dataset.t = t.id; e.className = 'ctile fresh' + (t.gold ? ' gold' : ''); e.innerHTML = inner(t); w.append(e); } e.style.cssText = at(t.o); e.classList.toggle('mark', G.last?.ids.includes(t.id) || false); e.classList.toggle('wrong', !!t.wrong);
      if (i && spot(ch[i - 1].o).r !== spot(t.o).r) w.insertAdjacentHTML('beforeend', `<i class="cbend" style="top:${(Math.max(spot(ch[i - 1].o).r, spot(t.o).r) - r0) * (HT + GY) - GY}px"></i>`); });
    for (const o of slots) w.insertAdjacentHTML('beforeend', `<button class="slot" data-a="cl" data-v="${o < lo ? 'e0' : 'e1'}" style="${at(o)}" aria-label="להניח כאן"></button>`);
    const box = $('.ctab').getBoundingClientRect(), n = r1 - r0 + 1, tw = COLS * (W + GX) - GX, th = n * (HT + GY) - GY, k = Math.min(1.12, (box.width - 70) / tw, (box.height - 84) / th); w.style.cssText = `width:${tw}px;height:${th}px;transform:translate(-50%,-50%) scale(${k})`;
    $('.crack').innerHTML = G.pc.map(() => '<i></i>').join('') + `<b>${G.pc.length}</b>`;
    const hw = $('.chand').clientWidth - 8, n1 = G.my.length, z = Math.min(innerHeight < 760 ? .7 : .86, hw / (Math.ceil(n1 / (n1 > 9 ? 2 : 1)) * 242)); $('.chand').style.setProperty('--z', z);
    $('.chand').innerHTML = G.my.map(t => `<button class="ctile ${t.gold ? 'gold' : ''} ${G.sel === t.id ? 'on' : ''} ${G.hint === t.id ? 'glow' : ''}" data-a="cl" data-v="t${t.id}">${inner(t)}</button>`).join('');
    const b = (v, t, c = 'sub') => `<button class="${c}" data-a="cl" data-v="${v}">${t}</button>`;
    $('.cacts').innerHTML = !G.turn ? '' : (G.run ? b('stop', 'סיימתי את התור', 'main') : b('pile', G.pile.length ? `אבן מהקופה <small>${G.pile.length}</small>` : 'לוותר על התור')) + (G.last && !G.run ? b('no', 'זה לא מתחבר!') : '') + b('hint', 'רמז'); $('.chn').classList.toggle('wait', !G.turn);
  }
  // כל חיבור נרשם. המילים של הילד נרשמות כמילים, וביטוי מהלוחות נרשם לעצמו עם השלב של הלוח
  function record(hub, m, ok, x = []) {
    if (!G.t0) G.t0 = Date.now(); if (m.it) Classic.note1({ g: 'chain', it: m.it, hd: G.hd }, ok, x, G.help); else Classic.note1({ g: 'chain', s: 'r', src: 'chain', st: G.b.st, hd: G.hd, it: {}, id: C.idOf(hub, m.t), en: phrase(hub, m)[0], ans: phrase(hub, m)[0] }, ok, x, G.help); G.help = 0;
  }
  function put(t, end, wrong) { const ch = G.chain, x = { ...t, o: end ? ch.at(-1).o + 1 : ch[0].o - 1, ...(wrong ? { wrong: 0, sly: 1 } : {}) }; const o = end ? ch.at(-1) : ch[0]; if (end) ch.push(x); else ch.unshift(x); return t.gold || o.gold ? null : end ? [o.hub, t.m] : [t.hub, o.m]; }
  const over = () => { if (!G.my.length) return finish(1), 1; if (!G.pc.length) return finish(0), 1; return 0; };
  function finish(w) { G.turn = 0; G.sel = null; G.last = null; draw(); talk(w ? G.R.lose : G.R.win); mood(w ? 'wow' : 'happy', 0); const l = G.made.filter(x => x[1]).slice(-6); later(() => { Object.assign(G, { head: w ? 'ניצחת!' : `הפעם ${G.R.n} ${G.R.f ? 'ניצחה' : 'ניצח'}`, win: w, sum: `${w ? `ל${G.R.n} נשארו ${G.pc.length} אבנים` : G.my.length === 1 ? 'נשארה לך אבן אחת בלבד' : `נשארו לך ${G.my.length} אבנים`}${l.length ? `<span class="cmade">${l.map(([a, h]) => `<span>${en(a)}<small>${esc(h)}</small></span>`).join('')}</span>` : ''}` }); G.tap = G.key = G.enter = null; end(); }, 2600); }
  function pass() { G.turn = 0; G.sel = null; G.run = null; G.hint = null; G.last = null; draw(); later(rival, 1100); }
  const take = (hand, n) => { let k = 0; for (; k < n && G.pile.length; k++) hand.push(G.pile.pop()); return k; };
  // אבן לא מתאימה שהיריב הניח ולא שמו לב אליה: הוא מגלה את זה לפני שממשיכים, כדי שלא יישאר חיבור שגוי שנראה נכון
  function reveal() { const x = G.chain.find(t => t.sly); if (!x) return 0; x.sly = 0; x.wrong = 1; talk(G.R.sly); mood('happy'); return 1; }

  function tap(v) {
    if (!G.turn) return; if (v[0] === 't') { const id = +v.slice(1); G.sel = G.sel === id ? null : id; G.hint = null; return draw(); }
    if (v[0] === 'e') return lay(+v[1]); if (v === 'stop') return stop(); if (v === 'hint') return hint(); if (v === 'no') return doubt();
    if (v === 'pile') {
      const can = C.moves(G.chain, G.my).filter(x => !x.t.gold); if (can.length && G.h < 2 && !G.told) { G.told = 1; return talk('לפני שלוקחים: יש לך אבן שמתאימה'); }
      reveal(); if (!G.pile.length) { if (++G.idle > 1) return blocked(); tell('<span>ויתרת על התור</span>'); return pass(); } take(G.my, 1); G.idle = 0; tell('<span>לקחת אבן מהקופה</span>'); pass();
    }
  }
  function stop() { const more = C.run([G.run.t], G.my, G.run.end); if (more.length && G.h < 2 && !G.told) { G.told = 1; return talk('עוד אבן שלך מתאימה כאן'); } pass(); }
  function lay(e) {
    const t = G.my.find(x => x.id === G.sel); if (!t || G.run && G.run.end !== e) return; const ch = G.chain, o = e ? ch.at(-1) : ch[0], ok = C.fits(ch, t, e);
    if (!ok) { // הצירוף הלא נכון מוצג, והאבן חוזרת. מה שנרשם הוא הביטוי הנכון של החלק שניסו לחבר
      const [hub, m] = e ? [o.hub, t.m] : [t.hub, o.m]; record(m.hub, m, false, [phrase(hub, m)[0]]); show(hub, off(m), 0); talk(G.R.slow); G.sel = null; G.miss++; const free = G.h < 1 && G.miss === 1; if (!free) take(G.my, 1); draw(); $('.ctab').classList.remove('shake'); void $('.ctab').offsetWidth; $('.ctab').classList.add('shake');
      if (free) return later(() => talk('הפעם מנסים שוב, בלי קנס'), 1300); G.turn = 0; draw(); return later(() => { const [a, he] = phrase(m.hub, m); tell(`<i class="yes">כן מתחבר</i>${en(a)}<span>${esc(he)}</span>`); later(() => { reveal(); pass(); }, 1900); }, 1700);
    }
    if (!G.run) reveal(); G.my.splice(G.my.indexOf(t), 1); const x = put(t, e); G.sel = null; G.hint = null; G.told = 0; G.idle = 0; G.last = null; if (x) { record(x[0], x[1], true); G.made.push(phrase(...x)); show(...x); if (me.sound) G.b.k === 'own' ? play(x[1].it.en, x[1].it.aud) : G.b.k !== 'kind' && G.b.k !== 'sense' && play(phrase(...x)[0]); } else tell('<b>אבן זהב</b><span>מתחברת לכל דבר</span>');
    if (over()) return; G.run = { t, end: e, n: (G.run?.n || 0) + 1 }; if (G.run.n > 2) mood('wow'); if (G.run.n > 1) talk(['', '', 'שתיים ברצף!', 'שלוש ברצף!', 'ארבע! מאיפה זה בא?'][Math.min(4, G.run.n)]); draw();
  }
  function hint() { // הרמז מסמן אבן, והחיבור הבא נרשם כחיבור בעזרה
    const l = G.run ? C.run([G.run.t], G.my, G.run.end) : [1, 0].map(e => C.run(G.chain, G.my, e)).sort((a, b) => b.length - a.length)[0]; if (!l.length) return talk(G.run ? 'אין כאן המשך. אפשר לסיים את התור' : G.my.some(t => t.gold) ? 'רק אבן הזהב מתאימה עכשיו, או אבן מהקופה' : 'שום אבן שלך לא מתאימה עכשיו'); const { t, end } = l[0], o = end ? G.chain.at(-1) : G.chain[0], [hub, m] = end ? [o.hub, t.m] : [t.hub, o.m]; G.help = 1; G.hint = t.id; draw(); if (o.gold) return; tell(`${m.show ? en(hub) : `<b class="en">${esc(hub)} …</b>`}<span>${esc(m.he)}</span>`);
  }
  function doubt() { // בודקים אחרי היריב
    const x = G.chain.find(t => t.sly); G.sel = null; if (x) { G.chain.splice(G.chain.indexOf(x), 1); const [hub, m] = x.pair; delete x.sly; G.pc.push(x); take(G.pc, 1); record(m.hub, m, true); show(hub, off(m), 0); talk(G.R.hey); mood('wow'); G.last = null; draw(); return; }
    const [hub, m] = G.last.pair || []; talk(G.R.no); if (hub) show(hub, m); take(G.my, 1); G.last = null; draw();
  }
  function rival() {
    const l = C.choose(G.chain, G.pc, G.wit), ids = [], done = () => { if (over()) return; G.turn = 1; G.miss = 0; G.told = 0; G.t0 = Date.now(); draw(); };
    if (!l.length) {
      const b = G.h > 0 && G.pc.length > 1 && Math.random() < G.R.trick && !G.chain[0].gold && !G.chain.at(-1).gold && C.bluff(G.chain, G.pc); if (b) { G.pc.splice(G.pc.indexOf(b.t), 1); const pair = put(b.t, b.end, 1), x = b.end ? G.chain.at(-1) : G.chain[0]; x.pair = pair; G.last = { ids: [x.id], pair }; const [a] = phrase(...pair); tell(en(a)); talk(C.mix(G.R.go)[0]); G.idle = 0; return done(); }
      if (!take(G.pc, 1)) { if (++G.idle > 1) return blocked(); talk('אני מוותר על התור'.replace('מוותר', G.R.f ? 'מוותרת' : 'מוותר')); } else { G.idle = 0; talk(G.R.none); } G.last = null; return done();
    }
    G.idle = 0; const step = i => { const { t, end } = l[i]; G.pc.splice(G.pc.indexOf(t), 1); const pair = put(t, end); ids.push(t.id); G.last = { ids, pair: pair || null }; if (pair) { const [a, he] = phrase(...pair); G.made.push([a, he]); G.h > 2 ? tell(en(a)) : show(...pair); } else tell('<b>אבן זהב</b><span>מתחברת לכל דבר</span>'); talk(i ? G.R.more : C.mix(G.R.go)[0]); if (i) mood('happy'); draw(); if (!G.pc.length || i + 1 >= l.length) return pair ? done() : (G.last = null, done()); later(() => step(i + 1), 1500); }; step(0);
  }
  function blocked() { const d = G.my.length - G.pc.length; tell('<b>השולחן סגור</b><span>לאף אחד אין מה להניח, ומי שנשאר עם פחות אבנים מנצח</span>'); G.turn = 0; draw(); later(() => finish(d < 0 ? 1 : 0), 1800); }
  return { start, RIVALS };
})();
