// שומר השער: המסכים. החוקים ב-gate-core.js, הסיפור ב-gate-story.js. מדבר עם התוכנה רק דרך fe (ראה fe-game.js)
'use strict';
(async () => {
  const G = Gate, T = GateTale, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], wait = ms => new Promise(y => setTimeout(y, ms));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), one = l => l[Math.random() * l.length | 0], img = (n, c = '') => `<img class="${c}" src="art/${n}.webp" alt="" draggable="false">`;
  const ui = $('#ui'), top = $('#top'), who = $('#who'), desk = $('#desk'); let fe, st, D, v, cur = 0, mode = '', helped = new Set(), asked = 0, hinted = 0, t0 = 0, pics = {}, busy = 0;
  // כל מילה באנגלית אפשר ללחוץ, ומקבלים פירוש
  const words = s => esc(s).replace(/&#39;/g, "'").split(/([A-Za-z][A-Za-z'’]*)/).map((x, i) => i % 2 ? `<w>${x}</w>` : x).join(''), en = s => `<span class="en" dir="ltr" lang="en">${words(s)}</span>`;
  const save = () => { st.at++; return fe.store(st, { v: 1, rank: [st.run, st.day, st.at], line: `יום ${st.day} בשער, ${lampsOf(st.lamps)}`, hook: hook() }); };
  const lampsOf = n => n === 1 ? 'פנס אחד' : `${n} פנסים`, hook = () => st.part >= 12 ? (st.calm ? 'השעון מצלצל, ומישהו מחכה ליד השער.' : 'מישהו עומד ליד השער עם מכתב ישן.') : st.part ? 'מי משאיר קופסאות קטנות ליד השער?' : 'המפתח אצלך, והתור כבר מתארך.';

  /* ---- המקום: הציור ממלא את המסך, וקו הדלפק מחושב ממנו ---- */
  const DW = 1536, DH = 1024, LINE = .683; function place() {
    const W = innerWidth, H = innerHeight, tall = W < H * .95, box = tall ? H * .5 : H, k = Math.max(W / DW, box / DH), h = DH * k, y = Math.min(0, (box - h) * .72), s = document.documentElement.style;
    s.setProperty('--bw', DW * k + 'px'); s.setProperty('--bh', h + 'px'); s.setProperty('--bx', (W - DW * k) / 2 + 'px'); s.setProperty('--by', y + 'px'); s.setProperty('--line', y + h * LINE + 'px'); s.setProperty('--fs', Math.max(tall ? 15 : 13, Math.min(W * (tall ? .024 : .0125), H * .022)) + 'px'); document.body.classList.toggle('tall', tall); document.body.classList.toggle('low', H < 520); $$('.doc').forEach(fit);
  }
  const fit = e => { const b = e.querySelector('.txt'); if (!b) return; let f = e.matches('.d-list') && D?.b === 2 ? 3 : 1.75; for (; f > .72; f -= .05) { b.style.fontSize = f + 'em'; if (b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1) break; } };

  /* ---- פירוש, הודעות ודיבור ---- */
  let gt; async function gloss(e) {
    const t = e.textContent.replace(/[’]/g, "'"), r = await fe.look(t).catch(() => null); $('.gl')?.remove(); if (!e.isConnected) return; const b = e.getBoundingClientRect(), d = document.createElement('div'); d.className = 'gl'; d.innerHTML = `<b>${esc(r?.he || (/^[A-Z]/.test(t) ? 'זה שם' : 'אין לי פירוש למילה הזאת'))}</b>`; document.body.append(d); d.style.left = Math.max(8, Math.min(innerWidth - d.offsetWidth - 8, b.left + b.width / 2 - d.offsetWidth / 2)) + 'px'; d.style.top = (b.top > 70 ? b.top - d.offsetHeight - 6 : b.bottom + 6) + 'px'; clearTimeout(gt); gt = setTimeout(() => d.remove(), 2600); if (r) helped.add(t.toLowerCase());
  }
  const speak = (t, k = '') => fe.sound ? `<button class="spk" data-say="${esc(t)}" aria-label="להשמיע"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M15 8.5q3 3.5 0 7M18 6q5 6 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>` : '';
  // הקפטן: מראה פנים ואומר משהו. מחכה ללחיצה כשיש מה לקרוא
  function captain(t, face = 'keeper', { btn, small, side, tale, extra = '' } = {}) { return new Promise(y => { top.innerHTML = `<div class="cap ${small || side ? 'small' : ''} ${side ? 'side' : ''}">${img(face)}<div class="capb">${tale ? '' : '<b>הקפטן</b>'}<p>${t}</p>${extra}${btn ? `<button class="go">${btn}</button>` : ''}</div></div>`; if (!btn) return y(); const g = top.querySelector('.go'); g.focus(); g.onclick = () => { Snd.fx.tap(); top.innerHTML = ''; y(); }; }); }

  /* ---- ציור המבקר והדלפק ---- */
  const enter = w => { who.innerHTML = img(w, 'vis in'); Snd.fx.step(); }, leave = async yes => { const e = who.querySelector('.vis'); if (!e) return; e.classList.remove('in'); e.classList.add(yes ? 'pass' : 'back'); Snd.fx.step(); await wait(850); who.innerHTML = ''; };
  const goodsArt = g => g.own ? `<img src="${pics[g.own.en] || ''}" alt="" draggable="false">` : img(`g-${g.id}${g.c ? '.' + g.c : ''}`);
  const line = (l, k, c = '') => `<div class="ln ${c} ${l.gone ? 'gone' : ''}" data-k="${k}">${l.gone ? '<i></i>' : words(l.t)}</div>`;
  function doc(d, i, n) {
    const L = d.l.map((l, j) => line(l, `d${i}.${j}`)).join(''), big = `<button class="zoom" data-zoom aria-label="להגדיל"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l6 6M7.5 10h5M10 7.5v5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>`;
    if (d.k === 'token') return `<div class="doc token"><div class="txt">${line(d.l[0], 'd0.0')}</div></div>`; if (d.k === 'tag') return `<div class="doc tag ${d.on ? 'onbag' : ''}"><small>${d.on ? 'על התיק' : 'השם'}</small><div class="txt">${L}</div></div>`;
    const art = { pass: 'pass', letter: 'letter', list: 'list', contract: 'contract', ticket: 'ticket', order: 'list', notice: 'contract' }[d.k]; return `<div class="doc d-${art} n${n}" style="--i:${i}">${img('doc-' + art, 'bgd')}${d.face ? `<div class="face">${img(d.face)}</div>` : ''}${d.seal ? `<button class="seal ln" data-k="d${i}.seal">${img('seal-' + d.seal)}</button>` : ''}<div class="txt">${d.t && d.k !== 'pass' ? `<h4>${words(d.t)}</h4>` : ''}${L}</div>${big}</div>`;
  }
  function rules() {
    if (D.b === 1) return v?.type === 'abc' ? `<h3>האותיות של היום</h3><div class="abc">${D.abc.map(l => `<b>${l.toUpperCase()}</b>`).join('')}</div>` : '<h3>היום</h3><p class="heb">לכל תיק תלוי שם. השם על התיק צריך להיות אותו שם בדיוק</p>';
    if (v?.rule) return `<h3>הוראה מיוחדת</h3><div class="txt">${line({ t: v.rule }, 'c')}</div>`;
    return `<h3>ההוראות של היום</h3><div class="day en" dir="ltr">${words(D.week)}</div><div class="txt">${D.rules.map((r, i) => line(r, 'r' + i)).join('') || '<p class="heb">מה שכתוב ברשימה צריך להיות על הדלפק</p>'}</div>`;
  }
  function hud() { const r = G.rank(st.lamps), next = G.RANKS[r + 1]?.[0]; $('.hud')?.remove(); ui.insertAdjacentHTML('beforeend', `<div class="hud"><button class="hb" data-a="exit">יציאה</button><button class="hb ${fe.sound ? '' : 'off'}" data-a="sound" aria-label="קול">${fe.sound ? 'קול' : 'שקט'}</button><div class="rk"><b>${G.NAMES[r]}</b><span class="lamps">${lampsOf(st.lamps)}${next ? `<i style="--p:${Math.round((st.lamps - G.RANKS[r][0]) / (next - G.RANKS[r][0]) * 100)}%"></i>` : ''}</span></div><div class="q">${D ? D.list.map((x, i) => `<i class="${i < cur ? 'was' + st.done[i]?.r : i === cur ? 'now' : ''}"></i>`).join('') : ''}</div></div>`); }
  function table() {
    const n = v.docs.length; ui.innerHTML = `<div class="board">${rules()}</div>${v.say.length ? `<div class="bub">${v.say.map((s, i) => line(s, 's' + i)).join('')}${speak(v.say.map(s => s.t).join(' '))}<div class="ans"></div></div>` : ''}<div class="bag">${v.bag.map((g, i) => `<div class="it ln c${g.own ? 1 : g.n}" data-k="b${i}">${Array.from({ length: g.own ? 1 : g.n }, () => goodsArt(g)).join('')}</div>`).join('')}</div><div class="docs k${n}">${v.docs.map((d, i) => doc(d, i, n)).join('')}</div>
      <div class="acts"><button class="stp no" data-a="no">${img('stamp-no')}<b>לא נכנסים</b></button><button class="stp yes" data-a="yes">${img('stamp-yes')}<b>נכנסים</b></button></div><div class="side">${v.asks ? '<button class="pillb" data-a="ask">לשאול שאלה</button>' : ''}<button class="pillb" data-a="hint">עזרה מהקפטן</button></div><div class="tellp" role="status"></div>`; hud(); $$('.doc,.board').forEach(fit); mode = 'look'; t0 = Date.now();
  }
  const tellp = t => { const e = $('.tellp'); if (e) { e.innerHTML = t; e.classList.toggle('on', !!t); } };

  /* ---- מהלך המבקר ---- */
  async function meet() { v = D.list[cur]; helped = new Set(); asked = 0; hinted = 0; busy = 1; top.innerHTML = ''; ui.innerHTML = ''; hud(); enter(v.who); await wait(650); table(); Snd.fx.paper(); busy = 0; if (st.day === 1 && cur === 0) tellp(first()); }
  const first = () => D.b === 1 ? 'מסתכלים, משווים, ומחליטים: חותמת ירוקה למי שנכנס, אדומה למי שלא' : 'קוראים, משווים בין מה שכתוב למה שרואים, ובוחרים חותמת';
  async function ask() {
    if ($('.qs')) return $('.qs').remove(); ui.insertAdjacentHTML('beforeend', `<div class="qs">${v.asks.map(f => `<button data-q="${f}">${en(G.ASK[f])}</button>`).join('')}</div>`);
  }
  function answer(f) { const t = G.reply(v, f, D.b); $('.qs')?.remove(); asked++; const a = $('.ans'); a.innerHTML = `<div class="ln new" data-k="${f === v.miss ? 'a' : 'x' + f}">${words(t)}</div>${speak(t)}`; Snd.fx.tap(); $('.bub').classList.add('more'); }
  function hint() { // הקפטן מראה איפה כדאי להסתכל, גם אצל מי שהכול תקין אצלו, ולכן הרמז לא מגלה את התשובה
    hinted = 1; const all = $$('.board .ln,.docs .ln,.bag .ln,.bub .ln').map(e => e.dataset.k); let k = v.bad.length ? v.bad : v.key?.length ? v.key : v.v ? (x => all.filter(q => x.some(p => q.startsWith(p))).slice(0, 4))(one([['r'], ['b', 'd0.' + (D.b < 4 ? 2 : 3)]])) : all.slice(0, 2); for (const e of $$('.ln')) e.classList.toggle('look', k.includes(e.dataset.k)); if (v.miss) { captain('חסרה כאן שורה. הייתי שואל אותו על זה', 'keeper', { small: 1 }); } else captain(one(['הייתי קורא את זה פעמיים', 'כאן הייתי מסתכל טוב', 'תשוו בין אלה']), 'keeper', { small: 1 }); setTimeout(() => { if (top.querySelector('.small')) top.innerHTML = ''; }, 3200);
  }
  function no() { if (mode === 'point') { mode = 'look'; document.body.classList.remove('point'); tellp(''); return; } if (v.noWhy) return decide(false); mode = 'point'; document.body.classList.add('point'); Snd.fx.tap(); tellp('מה לא בסדר? הצביעו על המקום'); }
  async function decide(yes, key) {
    if (busy) return; busy = 1; mode = ''; document.body.classList.remove('point'); $('.qs')?.remove(); tellp(''); const r = G.judge(v, yes, key), ok = r === 2, e = $('.docs .doc'); if (e) e.insertAdjacentHTML('beforeend', `<div class="mark ${yes ? 'y' : 'n'}">${yes ? 'WELCOME' : 'NOT TODAY'}</div>`); Snd.fx.stamp(); $(`.stp.${yes ? 'yes' : 'no'}`)?.classList.add('hit');
    report(yes, r, key); st.done[cur] = { r, y: yes ? 1 : 0 }; if (st.done.length === cur + 1) { st.lamps += r === 2 ? (hinted ? 1 : 2) : r; if (!v.last) G.mark(st, hinted && ok ? 1 : r); } await wait(620);
    if (ok) { Snd.fx.good(); Snd.fx.lamp(); hud(); if (!yes && v.why) tellp(`<b>עין חדה!</b> ${esc(v.why)}`); else tellp(`<b>${one(['נכון!', 'יפה!', 'בדיוק!', 'קריאה טובה!'])}</b>`); await wait(yes ? 900 : 2100); }
    else { Snd.fx.bad(); hud(); for (const x of $$('.ln')) x.classList.toggle('look', (v.bad.length ? v.bad : v.key || []).includes(x.dataset.k)); if (v.miss && !v.ok) $('.ans')?.querySelector('.ln') || answer(v.miss); await captain(r === 1 ? `נכון לעצור, אבל הסיבה אחרת. ${esc(v.why)}` : yes ? `רגע, זה לא היה בסדר. ${esc(v.why)}` : `דווקא היה אפשר לתת להיכנס. ${esc(v.why)}`, 'keeper-worried', { btn: 'הבנתי', side: 1 }); }
    const go = yes ? v.ok : false; await next(yes);
  }
  // רישום: בשלבים הראשונים המילים עצמן, ומשלב ארבע ההחלטה כולה, עם השלב של הטקסט
  function report(yes, r, key) {
    const ok = r === 2, h = hinted || helped.size > 2, id = `d${st.day}-${cur}`, shown = v.docs.map(d => d.l.map(l => l.t).join(' ')).join(' | ').slice(0, 580), base = { skill: 'r', ok, at: v.type === 'case' ? 'c' + v.id : id, shown, right: v.ok ? 'נכנסים' : v.why, chose: [yes ? 'נכנסים' : 'לא נכנסים'], ms: Date.now() - t0 };
    if (D.b < 4) { const ids = v.words.map(w => fe.words.find(x => x.kind === 'word' && x.en.toLowerCase() === w)?.id).filter(Boolean); if (ids.length || D.b === 1) return void fe.answer({ ...base, items: D.b === 1 ? [] : ids, help: hinted ? true : ids.filter(i => helped.has(fe.words.find(x => x.id === i).en.toLowerCase())), ...(D.b === 1 ? {} : { st: D.n, part: 'sent' }) }).catch(console.error); }
    fe.answer({ ...base, items: [], help: h ? true : [], st: v.type === 'case' ? GateCases[v.id].n : D.n, part: v.type === 'case' ? 'quest' : 'sent' }).catch(console.error);
  }
  async function next(yes) { ui.querySelectorAll('.docs,.bag,.bub').forEach(e => e.classList.add('off')); await leave(yes); cur++; top.innerHTML = ''; await save(); busy = 0; if (v.last) return finale(yes); cur < D.list.length ? meet() : evening(); }

  /* ---- ערב: מה קרה בעיר, והקופסה ---- */
  async function evening() {
    document.body.classList.add('dusk'); Snd.fx.evening(); who.innerHTML = ''; const res = D.list.map((x, i) => ({ x, d: st.done[i] || { r: 0, y: 0 } })), good = res.filter(o => o.d.r === 2).length, was = G.rank(st.lamps - res.reduce((a, o) => a + o.d.r, 0)), now = G.rank(st.lamps);
    ui.innerHTML = `<div class="paper"><h2 dir="ltr" class="en">${words('The Harbour News')}</h2><small class="en" dir="ltr">${words(D.week + ' evening')}</small><div class="news">${res.map(({ x, d }, i) => `<div class="nw ${d.r === 2 ? 'g' : 'b'}"><span class="nf">${img(x.who)}</span><p class="en" dir="ltr">${words(G.news(x, d.y, D.b, st.day * 5 + i))}</p>${speak(G.news(x, d.y, D.b, st.day * 5 + i))}</div>`).join('')}</div><div class="sumr"><b>${good === res.length ? 'יום מושלם!' : `${good} מתוך ${res.length}`}</b><span>${lampsOf(st.lamps)} על החומה</span></div><button class="go">${st.part < 12 ? 'מה זה ליד השער?' : 'למחר'}</button></div>`; hud();
    await new Promise(y => { ui.querySelector('.paper>.go').onclick = y; }); if (now > was) { Snd.fx.good(); await captain(`מהיום קוראים לכם "${G.NAMES[now]}". הרווחתם את זה.`, 'keeper-happy', { btn: 'תודה!' }); }
    if (st.part < 12) { const P = T.PARTS[st.part]; st.part++; await box(P, st.part); } else { if (T.AFTER.length) await captain(T.AFTER[st.day % T.AFTER.length], 'keeper-happy', { btn: 'לילה טוב', tale: 1 }); }
    close(); await save(); await day();
  }
  function close() { for (const x of D.list) if (x.type === 'case' && !st.seen.includes(x.id)) st.seen.push(x.id); st.day++; st.n = 0; st.done = []; st.own = undefined; }
  async function box(P, k) {
    const n = P.n[T.high(D.b)], he = Array.isArray(n) ? n[0] : '', txt = Array.isArray(n) ? n[1] : n; Snd.fx.paper(); ui.innerHTML = `<div class="gift"><div class="clk">${ClockArt(k, k - 1)}</div><div class="note"><h3>${esc(P.he)}</h3>${he ? `<p>${esc(he)}</p>` : ''}<p class="en nt" dir="ltr">${words(txt)}</p>${speak(txt)}<div class="cnt">${k} מתוך 12</div><button class="go">לשמור על המדף</button></div></div>`; hud(); setTimeout(() => Snd.fx.tick(), 500); await new Promise(y => { ui.querySelector('.go').onclick = y; }); if (P.cap) await captain(P.cap, 'keeper-worried', { btn: 'להמשיך', tale: 1 }); ui.innerHTML = '';
  }
  // סוף הסיפור: האיש עם המכתב, ושתי המילים הקטנות
  function lastOne() { const h = T.high(D.b), d = T.LAST.docs[h]; return { type: 'last', last: 1, who: 'clock', name: T.LAST.name, ok: true, docs: d.map(x => ({ k: x.k, t: x.t === 'Letter' ? '' : x.t, l: x.l.map(t => ({ t })) })), say: [{ t: T.LAST.say[h] }], bag: [], bad: [], key: d[0].l.flatMap((t, i) => /not/i.test(t) ? ['d0.' + i] : []), why: T.LAST.why, words: [], rule: h < 1 ? 'Read.' : h < 2 ? 'Read the letter.' : 'Read every letter to the end.' }; }
  async function finale(yes) {
    if (!yes) { cur--; st.done.length = cur; await captain('חכו. גם אני טעיתי פעם במכתב הזה בדיוק. קראו אותו שוב, לאט.', 'keeper-worried', { btn: 'לקרוא שוב' }); return meet(); }
    st.calm = 1; await save(); document.body.classList.add('dusk'); ui.innerHTML = ''; hud(); who.innerHTML = img('clock', 'vis in'); for (const [i, t] of T.LAST.end.entries()) { if (i === 2) { who.innerHTML = ''; ui.innerHTML = `<div class="gift fin"><div class="clk">${ClockArt(12)}</div></div>`; hud(); Snd.fx.clock(); } await captain(t, i ? 'keeper-happy' : 'keeper-worried', { btn: i === 2 ? 'להקשיב' : 'להמשיך', tale: 1 }); }
    ui.innerHTML = `<div class="paper"><h2 dir="ltr" class="en">${words('The Harbour News')}</h2><div class="gift fin"><div class="clk">${ClockArt(12)}</div></div><p class="en big" dir="ltr">${words(T.LAST.news[T.high(D.b)])}</p><button class="go">לפתוח את השער מחר</button></div>`; hud(); await new Promise(y => { ui.querySelector('.go').onclick = y; }); close(); st.n = 0; await save(); await day();
  }

  /* ---- בוקר ---- */
  async function own() { // המילים של הילד, עם ציור. מה שחסר מושלם מדברים שהמשחק מכיר
    const keep = st.own?.length ? st.own : null, list = []; if (keep) for (const w of keep) { const g = G.GOODS[w] && !pics[w] ? w : 0, r = g ? null : await fe.look(w, { pic: 1 }).catch(() => null); if (r?.pic) pics[w] = r.pic; else if (g) pics[w] = `art/g-${w}.webp`; if (pics[w]) list.push({ en: w }); }
    else { for (const x of await fe.next({ skill: 'r', kind: 'word', n: 24 }).catch(() => [])) if (x.pic && /^[a-z]+$/.test(x.en) && list.length < 14) { pics[x.en] = x.pic; list.push({ en: x.en }); } for (const w of ['egg', 'fish', 'map', 'lamp', 'apple', 'book', 'milk', 'clock', 'bread', 'plant', 'honey', 'tea']) if (list.length < 9 && !list.some(x => x.en === w)) { pics[w] = `art/g-${w}.webp`; list.push({ en: w }); } st.own = list.map(x => x.en); } return list;
  }
  async function day() {
    document.body.classList.remove('dusk'); top.innerHTML = ''; ui.innerHTML = ''; who.innerHTML = ''; v = null; if (!st.n) { st.n = START || G.level(st, fe.learner.stage.r); st.done = []; } const b = G.band(st.n), mine = b === 2 ? await own() : [];
    D = G.day({ n: st.n, d: st.day, seed: st.seed, own: mine, seen: st.seen }); cur = Math.min(st.done.length, D.list.length); await save(); if (st.part >= 12 && !st.calm) D.list = [...D.list.slice(0, 2), lastOne()]; cur = Math.min(cur, D.list.length - 1);
    if (!cur) { Snd.fx.morning(); ui.innerHTML = `<div class="morn"><small>יום ${st.day} בשער</small><div class="board big">${rules()}</div>${D.need.length ? `<div class="need"><span>היום השוק מחכה ל</span>${D.need.map(g => img('g-' + g)).join('')}</div>` : ''}<button class="go">לפתוח את השער</button></div>`; hud(); $$('.board').forEach(fit); await new Promise(y => { ui.querySelector('.go').onclick = y; }); }
    meet();
  }

  /* ---- לחיצות ---- */
  addEventListener('click', e => {
    const s = e.target.closest('[data-say]'); if (s) return fe.say(s.dataset.say); const z = e.target.closest('[data-zoom]'); if (z) { z.closest('.doc').classList.toggle('zoomed'); return fit(z.closest('.doc')); } const q = e.target.closest('[data-q]'); if (q) return answer(q.dataset.q);
    const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'exit') return fe.exit(); if (a === 'sound') { fe.quiet(fe.sound); return; } if (busy || !mode) { const w = e.target.closest('w'); if (w) gloss(w); return; }
    if (a === 'yes') { if (mode === 'point') no(); return decide(true); } if (a === 'no') return no(); if (a === 'ask') return ask(); if (a === 'hint') return hint();
    const l = e.target.closest('.ln'); if (mode === 'point' && l) return decide(false, l.dataset.k); const w = e.target.closest('w'); if (w) gloss(w);
  });
  addEventListener('resize', place); addEventListener('keydown', e => { if (e.key === 'Escape') { if (mode === 'point') no(); $$('.zoomed').forEach(x => { x.classList.remove('zoomed'); fit(x); }); $('.qs')?.remove(); } });

  /* ---- פתיחה ---- */
  fe = await FE.start(); st = G.load(fe.save); let START = 0; if (fe.start) { const m = /^n(\d+)$/.exec(fe.start); st = G.fresh(); if (m) START = +m[1]; else { st.part = 12; st.day = 13; } }
  fe.on('sound', on => { Snd.on = on; if (D) hud(); }); fe.on('pause', () => Snd.hush(1)); fe.on('resume', () => Snd.hush(0)); fe.on('close', () => save()); Snd.on = fe.sound; place(); await document.fonts.ready;
  await Promise.all(['gate-day', 'gate-evening', 'keeper', 'keeper-happy', 'keeper-worried', 'stamp-yes', 'stamp-no', 'doc-pass', 'doc-letter', 'doc-list', 'doc-contract'].map(n => new Promise(y => { const i = new Image(); i.onload = i.onerror = y; i.src = `art/${n}.webp`; }))); window.GateGame = { get st() { return st; }, get v() { return v; }, get D() { return D; }, get cur() { return cur; }, get mode() { return mode; }, get busy() { return busy; } };
  $('#load').classList.add('off'); fe.playing(); top.innerHTML = `<div class="open"><h1>שומר השער</h1><button class="go">${st.at ? 'חוזרים לשער' : 'לקבל את המפתח'}</button></div>`; await new Promise(y => { top.querySelector('.go').onclick = y; }); Snd.start(); Snd.on = fe.sound; Snd.fx.tap(); top.innerHTML = '';
  if (!st.at && !fe.start) for (const o of T.OPEN) await captain(o.he, 'keeper', { btn: 'להמשיך' }); await day();
})().catch(e => { console.error(e); (window.GERR ||= []).push(String(e.stack || e)); const l = document.querySelector('#load'); if (l) { l.className = ''; l.innerHTML = '<p>המשחק לא נפתח. אפשר לסגור ולנסות שוב</p>'; } });
