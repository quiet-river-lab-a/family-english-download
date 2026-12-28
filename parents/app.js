'use strict';
const { GAMES, SKILLS } = Learn;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $('#app'), dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const en = s => `<bdi class="en" lang="en">${esc(s)}</bdi>`;
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3600); };
const call = async (n, ...a) => { const r = await api[n](...a); if (r.error) throw new Error(r.error); return r.value; };
const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const pic = n => `<img class="a" alt="" src="${pics(n)}" draggable="false">`;
const faceOf = k => k.photo ? `<img class="ph" alt="" src="${api.photo ? api.photo(k) : `photo/${k.id}?${k.photo}`}">` : pic(k.fig);
const itemPic = o => o.img ? `<img class="a" alt="" src="pack/${esc(o.img.pack)}/${esc(o.img.file)}">` : o.pic ? pic(o.pic) : '';
let BASE, me, G, P, stale;

/* ---------- קול ---------- */
const player = new Audio();
const urlOf = (t, aud) => aud ? `pack/${encodeURIComponent(aud.pack)}/${encodeURIComponent(aud.file)}` : 'voice?t=' + encodeURIComponent(t);
let playing = 0;
function play(t, aud) { // מחזיר true כשההשמעה הסתיימה, false כשאין קול
  const n = ++playing; player.pause();
  return new Promise(yes => {
    const end = ok => { if (n === playing) { player.onended = player.onerror = null; } yes(ok); };
    player.onended = () => end(true); player.onerror = () => end(false); player.src = urlOf(t, aud); player.play().catch(e => end(e.name === 'AbortError'));
  });
}
const hush = () => { playing++; player.pause(); };
const warm = q => { const l = L => L.filter(Boolean).forEach(u => fetch(u).catch(() => {})); if (!me?.sound) return; l([q.audio && urlOf(q.audio, q.aud), q.say && !q.audio && urlOf(q.say, q.aud)]); };

/* ---------- כניסה ---------- */
async function boot() {
  BASE = api.base || await (await fetch('base.json')).json(); const b = await call('boot'); if (api.web) return gate();
  if (b.fail) return app.innerHTML = `<main class="scene login">${land}<section class="board"><h2>אי אפשר להתחיל</h2><p style="margin:14px 0">${esc(b.fail)}</p><button class="main" data-a="quit">סגירה</button></section></main>`;
  if (b.first) return setup(); login(b.kids); if (b.recovered) toast('הקובץ האחרון נפגם, ולכן נטען העותק הקודם של ההגדרות');
}
function setup() {
  scrollTo(0, 0); app.innerHTML = `<main class="scene login">${land}<h1>ברוכים הבאים</h1><p>הגדרה קצרה, פעם אחת בלבד</p><section class="board" style="margin-top:26px"><h2>קוד להורים</h2><p>ארבע ספרות. הקוד פותח את האזור שבו מוסיפים ילדים, קובעים תוכן ורואים התקדמות.</p>
<label style="display:block;margin:16px auto;max-width:220px">קוד חדש<input class="txt code" style="width:100%" id="c1" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><label style="display:block;margin:0 auto;max-width:220px">שוב אותו קוד<input class="txt code" style="width:100%" id="c2" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><p class="err" id="err"></p><button class="main" data-a="dosetup">המשך</button><p style="margin-top:20px">התוכנה כבר מותקנת אצלכם במחשב אחר?</p><button class="sub" style="margin-top:8px" data-a="link">המשך מהגיבוי בגוגל</button></section></main>`; $('#c1').focus();
}
function showRecovery(r, then) {
  dlg.innerHTML = `<h2>קוד לשעת הצורך</h2><p style="margin-top:8px">אם קוד ההורים יישכח, המספר הזה יאפשר לקבוע קוד חדש. כדאי לרשום אותו עכשיו במקום שמור, כי הוא לא יוצג שוב.</p><div class="code2 sel">${esc(r)}</div><div class="acts"><button class="main" data-a="gotrec">רשמתי</button></div>`; dlg.oncancel = e => e.preventDefault(); act.gotrec = () => { dlg.oncancel = null; dlg.close(); then(); }; dlg.showModal();
}
async function login(kids) {
  hush(); me = G = P = null; kids ??= await call('out'); if (api.web) return gate(); const B = await call('backup');
  scrollTo(0, 0); app.innerHTML = `<main class="scene login">${land}<h1>אנגלית למשפחה</h1><p>${kids.length ? 'מי נכנס עכשיו?' : 'עוד אין כאן ילדים. מוסיפים אותם דרך דלת ההורים'}</p>
<div class="house ${kids.length > 5 ? 'many' : ''}"><svg class="roof" viewBox="0 0 600 120" aria-hidden="true"><path d="M430 14h46v70h-46z" fill="#b93c29"/><path d="M424 6h58v14h-58z" fill="#fff"/><path d="M90 24h420l90 96H0z" fill="#0f5561"/><path d="M372 24h138l90 96H372z" fill="#0a3f49"/><path d="M66 50h468M40 78h520M16 103h568" stroke="#ffffff1f" stroke-width="4"/></svg>
<div class="wall"><div class="wins">${kids.map(k => `<button class="win" data-a="enter" data-v="${k.id}" data-n="${esc(k.name)}" data-l="${k.locked ? 1 : ''}"><span class="glass">${faceOf(k)}</span><span class="nm">${esc(k.name)}${k.locked ? lock : ''}</span></button>`).join('')}</div>
<div class="ground"><div class="bush">${bush}</div><button class="door" data-a="door"><i></i>הורים<small id="doornote">כניסה עם קוד</small></button><div class="bush">${bush}</div></div></div></div><div class="path" style="height:34px"></div>${B.old ? '<p class="late">הגיבוי לא התעדכן יותר משבועיים. כדאי שהורה ייכנס להגדרות</p>' : ''}</main>`;
  seeUpd();
}
let pin = '', pinDo;
function askPin(title, note, fn, more = '') {
  pin = ''; pinDo = fn;
  dlg.innerHTML = `<h2 style="text-align:center">${esc(title)}</h2><div class="pins"></div><p id="pinmsg" role="status" style="text-align:center">${note}</p><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="pin" data-v="${n}">${n}</button>`).join('')}<button data-a="pin" data-v="x" style="font-size:17px">מחיקה</button><button data-a="pin" data-v="0">0</button><button data-a="close" style="font-size:17px">חזרה</button></div>${more}`; pins(); dlg.showModal();
}
const pins = () => { $('.pins').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'f' : ''}"></i>`).join(''); };
async function press(v) {
  if (!$('.pins') || pin.length === 4) return; if (v === 'x') pin = pin.slice(0, -1); else pin += v; pins(); if (pin.length < 4) return;
  let m = 'הקוד לא מתאים, אפשר לנסות שוב'; try { if (await pinDo(pin)) return; } catch (e) { m = e.message; }
  if ($('.pins')) { $('#pinmsg').textContent = m; $('.pins').classList.add('shake'); setTimeout(() => { pin = ''; if ($('.pins')) { pins(); $('.pins').classList.remove('shake'); } }, 350); }
}
async function enter(id, code) {
  const r = await call('kidIn', id, code); if (!r) return false; if (dlg.open) dlg.close();
  let sound = true; try { sound = localStorage['sound-' + id] !== '0'; } catch { /* ברירת מחדל */ } stale = 0;
  me = { ...r, sound, ix: Learn.index(BASE, r.packs) }; think(); home(); return true;
}
// ההורה שינה משהו ממכשיר אחר בזמן שהילד בפנים. נטען במסך הבית, לא באמצע משחק
function renew() { stale = 0; const m = me; call('mine').then(r => { if (me !== m || G) return stale = 1; Object.assign(me, r, { ix: Learn.index(BASE, r.packs) }); home(); }).catch(() => {}); }
function think() { me.an = Learn.analyze(me.log, me.ix); me.cx = { ix: me.ix, an: me.an, kid: me.kid, today: today(), sound: me.sound, usedEx: me.cx?.usedEx, bins: me.cx?.bins }; }

/* ---------- בית הילד ---------- */
function home() {
  flush(); hush(); clearInterval(G?.tick); G = null; if (stale) renew(); think(); const k = me.kid, open = Learn.open(me.cx), hero = Learn.best(me.cx, open, me.log);
  const tile = (g, big) => { const x = GAMES[g]; return `<button class="tile ${big ? 'hero' : ''} ${DARK[g] ? 'dark' : ''}" style="--c:${COLORS[g]}" data-a="game" data-v="${g}">${big ? `<div><span>בשבילך עכשיו</span><b>${x.n}</b><span>${x.d}</span><br><i class="go" style="font-style:normal">מתחילים</i></div>` : `<b>${x.n}</b><span>${x.d}</span>`}<span class="art" style="padding-inline:0">${sceneSvg(g)}</span></button>`; };
  const boss = [...'rlw'].filter(s => k.skills[s] && me.an.stage[s].ready && (s !== 'l' || me.sound)).map(s => `<button class="tile boss" data-a="boss" data-v="${s}">${pic('trophy')}<div><b>האתגר הגדול ב${SKILLS[s]}</b><span>${me.ix.stages[me.an.stage[s].n - 1].exam[s] ? 'טקסט חדש ועשר שאלות' : 'עשר שאלות'}, ומי שמצליח עובר לשלב הבא</span></div></button>`).join('');
  const later = Object.keys(GAMES).filter(g => !open.includes(g) && k.skills[GAMES[g].s] && (GAMES[g].s !== 'l' || me.sound)).map(g => GAMES[g].n.replace('?', ''));
  const ws = Learn.uniq([...'rlw'].flatMap(s => [...me.an.rec[s].values()]).filter(x => x.ok && x.id[0] === 'w' && me.ix.items.has(x.id)).sort((a, b) => b.at - a.at), x => x.id);
  scrollTo(0, 0); app.innerHTML = `<main class="scene kid">${land}<div class="wrap"><div class="top"><span class="av">${faceOf(k)}</span><h1>שלום, ${esc(k.name)}</h1><button class="pill ${me.sound ? '' : 'off'}" data-a="sound" aria-pressed="${me.sound}">${me.sound ? 'הקול פועל' : 'משחקים בשקט'}</button><button class="pill" data-a="out">החלפת משתמש</button></div>
${open.length < 9 ? `<div class="tiles n${Math.min(open.length - 1, 4)}">${boss}${hero ? tile(hero, 1) : ''}${open.filter(g => g !== hero).map(g => tile(g)).join('')}</div>`
    : `<div class="tiles n1">${boss}${tile(hero, 1)}</div>${Object.entries({ r: 'קוראים', l: 'מקשיבים', w: 'כותבים' }).map(([s, n]) => [n, open.filter(g => g !== hero && GAMES[g].s === s)]).filter(x => x[1].length).map(([n, l]) => `<h2 class="kind">${n}</h2><div class="tiles small">${l.map(g => tile(g)).join('')}</div>`).join('')}`}${later.length ? `<p class="soon">עוד ייפתחו בהמשך הדרך: ${later.join(', ')}</p>` : ''}
<section class="shelf"><h2>המילים שלי${ws.length ? `, ${ws.length} עד עכשיו` : ''}</h2>${ws.length ? `<ul>${ws.slice(0, 24).map(x => { const i = me.ix.items.get(x.id); return `<li><button data-a="word" data-v="${esc(i.id)}">${itemPic(i) || `<span class="txtw">${esc(i.he)}</span>`}<b class="en">${esc(i.en)}</b></button></li>`; }).join('')}</ul>` : '<p>כל מילה שמצליחים בה תופיע כאן</p>'}</section></div></main>`; 
}

/* ---------- סבב ---------- */
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const srcOf = id => { const p = Object.keys(me.kid.packs).filter(s => me.ix.sources[s]?.items.includes(id)); return p.find(s => me.kid.packs[s].focus) || p[0] || 'base'; };
function write(q, ok, x, help) {
  const src = q.src || srcOf(q.id), e = { r: G.r, k: q.g, g: G.g, s: q.s, i: q.id, src, st: src === 'base' || q.fin ? q.it?.stage : undefined, f: q.fin, ok, q: q.gap ? Learn.plain(q.gap.replace(/\[[^\]]+\]/, '____')) : q.askHe ? q.ask : q.en, a: q.ans, x, h: help, ms: Date.now() - G.t0 };
  me.log.push({ ...e, d: today(), t: new Date().toISOString() });
  call('answer', e).catch(z => toast(z.message)); if (ok) G.good++; G.total++; const was = me.an; think(); if (!was.rec[q.s].get(q.id)?.done && me.an.rec[q.s].get(q.id)?.done) G.won.push(q.it);
}
const note = (k, i) => { const e = { r: G.r, k, g: G.g, i }; me.log.push({ ...e, d: today(), t: new Date().toISOString() }); call('answer', e).catch(z => toast(z.message)); think(); };
// יציאה באמצע שאלה שכבר טעו בה: הטעות נרשמת ולא נעלמת
function flush() { if (G?.q && !G.done && G.x?.length && G.g !== 'pairs') { G.done = 1; write(G.q, false, G.x, G.help); } }
function start(g) {
  hush(); clearInterval(G?.tick); think(); G = { g, r: rid(), i: 0, good: 0, total: 0, won: [], met: new Set() };
  if (g === 'pairs') return pairs(); if (g === 'race') return race(); if (g === 'mem') return mem(); if (g === 'cross') return crossword();
  if (g === 'sort') { const z = Learn.sorts(me.cx); if (!z) return home(); me.cx.bins = z.bins; G.bins = Object.fromEntries(z.bins.map(b => [b.id, []])); G.items = z.items; return next(); }
  if (g === 'story' || g === 'tale') return story(Learn.talesFor(me.cx, g)[0]);
  G.items = Learn.round(me.cx, g); if (!G.items.length) return home(); next();
}
function boss(s) { hush(); think(); G = { g: 'boss', s, r: rid(), i: 0, good: 0, total: 0, won: [], met: new Set(), fixed: Learn.final(me.cx, s) }; const t = G.fixed[0]?.tale; if (!t) return next(); G.tale = t; G.src = t.src; read(t, s === 'r'); }
const count = () => (G.items || G.fixed).length;
function shell(b, bar) {
  scrollTo(0, 0); app.innerHTML = `<main class="scene play">${land}<div class="top wrap"><button class="pill" data-a="home">יציאה</button>${bar || `<div class="dots" role="img" aria-label="התקדמות במשחק">${Array.from({ length: Math.min(30, G.items || G.fixed ? count() : 0) }, (_, i) => `<i class="${i < G.i ? 'on' : ''}"></i>`).join('')}</div>`}<span class="av" style="width:48px;height:48px">${faceOf(me.kid)}</span></div><section class="board">${b}</section></main>`;
}
const say = '<p class="say" role="status"></p>';
function next() {
  if (G.g === 'race') return raceNext();
  if (G.i >= count()) return end(); let q;
  if (G.fixed) q = G.fixed[G.i];
  else {
    const it = G.items[G.i], s = GAMES[G.g].s, st = me.an.stage, x = me.an.rec[s].get(it.id), seen = 'rwl'.split('').some(z => me.an.rec[z].has(it.id));
    const probing = srcOf(it.id) === 'base' && me.an.probe(s, it.stage) === 'open';
    if (it.kind !== 'sent' && it.kind !== 'quest' && !G.met.has(it.id) && !['sort', 'type', 'fix'].includes(G.g) && (!seen && !me.an.met.has(it.id) && !probing || x && !x.done && x.bad >= 3 && !x.lastOk || it.kind === 'rule' && !me.an.met.has(it.id))) return meet(it);
    q = it.tale ? it : Learn.ask(me.cx, it, G.g);
  }
  show(q); const n = (G.fixed || G.items)[G.i + 1]; if (n && G.fixed) { if (!n.tale) warm(n); } else if (n && me.sound && (n.kind === 'word')) fetch(urlOf(n.en, n.aud)).catch(() => {});
}
function meet(it) { // היכרות עם פריט חדש, או מבט נוסף על פריט שלא מצליח
  G.met.add(it.id); note('meet', it.id); G.q = null;
  if (it.kind === 'rule') return shell(`<h2>${esc(it.he)}</h2><div class="explain">${esc(it.explain)}</div><div class="exs">${it.list.slice(0, 3).map(e => `<p>${gapFill(e.en, 1)}<small>${esc(e.he)}</small></p>`).join('')}</div><button class="next" data-a="go">הבנתי, מתרגלים</button>`);
  const w = it.kind === 'sound' ? it.kw.slice(0, 3).map(k => [k, me.ix.word(k)]) : null;
  shell(w ? `<div class="meet"><h2>${it.en.length === 1 ? 'מכירים אות' : 'מכירים צירוף אותיות'}</h2><div class="bigen">${it.en.length === 1 ? esc(it.en.toUpperCase()) + ' ' : ''}${esc(it.en)}</div><p class="cap">הצליל: ${esc(it.he)}</p><div class="kws">${w.map(([k, o]) => `<div>${o?.pic ? pic(o.pic) : ''}${en(k)}${o ? `<br>${esc(o.he)}` : ''}</div>`).join('')}</div></div>`
    : `<div class="meet"><h2>מילה חדשה</h2><div class="pic" ${itemPic(it) ? '' : 'hidden'}>${itemPic(it)}</div><div class="bigen">${esc(it.en)}</div><p class="cap">${esc(it.he)}</p>${it.when ? `<p>${esc(it.when)}</p>` : ''}${it.ex?.[0] ? `<p class="gapline" style="font-size:22px">${gapFill(it.ex[0].en, 1)}</p>${it.ex[0].he ? `<p>${esc(it.ex[0].he)}</p>` : ''}` : ''}</div>`);
  $('.board').insertAdjacentHTML('beforeend', `<div class="acts" style="justify-content:center;margin:14px 0 0">${me.sound ? `<button class="sub" data-a="hearit">להשמיע</button>` : ''}<button class="next" data-a="go">הבנתי</button></div>`);
  G.hear = async () => { if (w) { for (const [k] of w) { const n = playing; if (!await play(k) || playing !== n + 1) break; } } else play(it.en, it.aud); }; if (me.sound) G.hear();
}
const examEar = q => G.fixed && G.s === 'l' && q.tale; // באתגר השמיעה שומעים שוב, אבל לא רואים את הטקסט
const gapFill = (t, on) => { const m = /^([^\[]*)\[([^\]]+)\](.*)$/s.exec(t); return m ? `${esc(m[1])}${on ? `<b>${esc(m[2])}</b>` : '<i id="hole">&nbsp;</i>'}${esc(m[3])}` : esc(t); };
function show(q) {
  Object.assign(G, { q, x: [], done: 0, help: 0, pos: 0, found: 0, miss: 0, wait: 0, t0: Date.now() }); let h = q.title ? `<h2>${esc(q.title)}</h2>` : '';
  const cap = q.he2 && !(q.type === 'choice' && q.opts[0].he) ? `<p class="cap">${esc(q.he2)}</p>` : '', P1 = itemPic(q); if (P1) h += `<div class="pic">${P1}</div>`;
  if (q.audio) h += `<button class="ear" data-a="ear" aria-label="להשמיע שוב">${spk}</button><p id="txt"></p>`;
  if (q.big) h += `<div class="bigen">${esc(q.big)}</div>`; if (q.bigHe) h += `<div class="bigen" style="direction:rtl;font-size:52px">${esc(q.bigHe)}</div>`;
  if (q.line) h += `<p class="gapline">${esc(q.line)}</p>`;
  if (q.type === 'spot') h += `<div class="spot">${q.toks.map((k, i) => `<button data-a="spot" data-v="${i}">${esc(k.v)}</button>`).join('')}</div>${cap}<div id="fixes"></div>`;
  if (q.type === 'type') h += `${cap}<div class="slots abc">${q.tokens.map(() => '<i></i>').join('')}</div>${keys}`;
  if (q.gap) h += `<p class="gapline">${gapFill(q.gap)}</p>`; if (q.gapWord !== undefined) h += `<p class="gapline w">${esc(q.gapWord).replace('\u0000', '<i id="hole">&nbsp;</i>')}</p>`;
  if (q.ask) h += `<p class="q">${esc(q.ask)}</p><p id="help"><button class="sub" data-a="help" style="margin-top:8px">עזרה בעברית</button></p>`;
  if (!['spot', 'type'].includes(q.type)) h += cap;
  if (q.type === 'choice') h += `<div class="opts ${q.wide ? 'wide' : ''} ${q.bins ? 'bins' : ''} ${q.sky ? 'sky' : ''}">${q.opts.map((o, i) => `<button class="opt ${o.he && !o.en ? 'he' : ''}" data-a="pick" data-v="${i}">${itemPic(o)}${o.en ? `<span>${esc(o.en)}</span>` : ''}${o.he ? `<small>${esc(o.he)}</small>` : ''}${q.bins ? `<span class="in">${G.bins[o.v].map(w => `<b>${esc(w)}</b>`).join('')}</span>` : ''}</button>`).join('')}</div>`;
  if (q.type === 'build') h += `<div class="slots">${q.tokens.map(() => '<i></i>').join('')}</div><div class="chips">${q.chips.map(t => `<button class="${q.sep ? 't' : ''}" data-a="tok" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
  if (q.type === 'order') h += `<div class="list">${Learn.mix(q.tokens.map((t, i) => [t, i])).map(([t, i]) => `<button class="opt" data-a="ord" data-v="${i}">${esc(t)}</button>`).join('')}</div>`;
  h += say; if (q.rule) h += '<button class="sub" data-a="rule">תזכורת לכלל</button>'; if (examEar(q)) h += '<p id="txt"></p><button class="sub" data-a="tell">לשמוע שוב</button>'; else if (G.tale && (!G.fixed || q.tale)) h += `<p class="tale" id="back" hidden></p><button class="sub" data-a="back">${G.fixed ? 'לחזור לטקסט' : 'להציץ בסיפור'}</button>`;
  if (!q.audio && q.audioHint && me.sound && me.kid.skills.l) h += '<button class="sub" data-a="hint">לשמוע את המילה</button>';
  shell(h, G.bar?.()); if (q.audio) ear();
}
async function ear() { const q = G.q; if (!q?.audio) return; if (!await play(q.audio, q.aud) && G?.q === q && !G.done) { G.mute = 1; const e = $('#txt'); if (e) e.innerHTML = `הקול לא זמין כרגע, אז הנה המילה כתובה: ${en(q.audio)}`; } }
const good = ['נכון מאוד', 'יפה, הצלחת', 'בדיוק ככה', 'מצוין'];
async function won() {
  const g = G, q = G.q; G.done = 1; if (!G.mute) write(q, !G.x.length, G.x, G.help); G.mute = 0;
  if (q.bins) G.bins[q.ans].push(q.en); $('.say').textContent = G.x.length && q.why ? q.why : good[Math.random() * 4 | 0] + (q.after ? '. ' + q.after : ''); const h = $('#hole'); if (h) h.textContent = q.ans;
  const wait = new Promise(y => setTimeout(y, G.g === 'race' ? 400 : G.x.length && q.why ? 2600 : q.after && q.type === 'build' ? 2000 : q.type === 'spot' ? 1700 : 950));
  if (me.sound && q.say) await Promise.race([play(q.say, q.aud), new Promise(y => setTimeout(y, 5000))]); await wait;
  if (G === g && G.q === q) { G.i++; next(); }
}
function pick(i, b) {
  const q = G.q; if (!q || G.done || b.classList.contains('miss')) return; const o = q.opts[i];
  if (o.v === q.ans) { b.classList.add('good'); return won(); }
  b.classList.add('miss', 'shake'); G.x.push(o.v);
  if (G.g === 'race') { G.done = 1; write(q, false, G.x); $$('.opt').forEach((z, k) => q.opts[k].v === q.ans && z.classList.add('good')); const g = G; return setTimeout(() => { if (G === g && G.q === q) { G.i++; raceNext(); } }, 1300); }
  const mark = $('#back') && q.from?.length; $('.say').textContent = mark ? 'התשובה מסומנת בטקסט, כדאי להסתכל שוב' : 'עוד לא, אפשר לנסות שוב'; if (mark) peek(1); if (q.audio) ear();
}
function tok(b) {
  const q = G.q; if (!q || G.done || b.classList.contains('used')) return; const v = b.dataset.v;
  if (v === q.tokens[G.pos]) { const i = $('.slots').children[G.pos++]; i.textContent = v; i.className = 'f'; b.classList.add('used'); $$('.hint').forEach(z => z.classList.remove('hint')); G.miss = 0; if (G.pos === q.tokens.length) won(); return; }
  b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); G.x.push(q.tokens.slice(0, G.pos).join(q.sep) + q.sep + v); G.miss = (G.miss || 0) + 1;
  if (q.audio && G.miss === 2) ear();
  $('.say').textContent = q.sep ? 'זאת לא המילה הבאה, אפשר לנסות אחרת' : 'זאת לא האות הבאה, אפשר לנסות אחרת'; if (G.miss > 2) $$('.chips button:not(.used)').find(z => z.dataset.v === q.tokens[G.pos])?.classList.add('hint');
}
function ord(b) {
  const q = G.q; if (!q || G.done || b.classList.contains('good')) return; if (q.tokens[+b.dataset.v] === q.tokens[G.pos]) { b.classList.add('good'); b.dataset.n = ++G.pos + '. '; if (G.pos === q.tokens.length) won(); return; }
  b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); G.x.push(`${G.pos + 1}: ${q.tokens[+b.dataset.v]}`); $('.say').textContent = 'זה קרה מאוחר יותר, מה קרה לפני כן?';
}

/* ---------- בלש הטעויות ---------- */
function spot(i, b) {
  const q = G.q; if (!q || G.done || G.found) return; if (!q.toks[i].b) { if (!b.classList.contains('no')) { b.classList.add('no'); G.x.push(q.toks[i].v); } G.miss = (G.miss || 0) + 1; $('.say').textContent = 'המילה הזאת בסדר, הטעות במקום אחר'; if (G.miss > 2) $$('.spot button').forEach((z, k) => q.toks[k].b && z.classList.add('hint')); return; }
  G.found = 1; $$('.spot button').forEach((z, k) => { z.classList.remove('hint'); if (q.toks[k].b) z.classList.add('bad'); }); $('.say').textContent = '';
  $('#fixes').innerHTML = `<p class="cap">מצאת. מה צריך להיות שם?</p><div class="opts">${q.opts.map((o, k) => `<button class="opt" data-a="mend" data-v="${k}"><span>${esc(o.en)}</span></button>`).join('')}</div>`;
}
function mend(i, b) {
  const q = G.q; if (!q || G.done || b.classList.contains('miss')) return; if (q.opts[i].v !== q.ans) { b.classList.add('miss', 'shake'); G.x.push(q.opts[i].v); $('.say').textContent = 'עוד לא, אפשר לנסות שוב'; return; }
  b.classList.add('good'); $('.spot').innerHTML = `<p class="gapline">${gapFillIn(q)}</p>`; won();
}
const gapFillIn = q => { const i = q.right.indexOf(q.ans, q.en.indexOf(q.bad) === -1 ? 0 : Math.min(q.en.indexOf(q.bad), q.right.length)); return i < 0 ? esc(q.right) : esc(q.right.slice(0, i)) + '<b>' + esc(q.ans) + '</b>' + esc(q.right.slice(i + q.ans.length)); };

/* ---------- כתיבה: מקלדת, מילה מהזיכרון ותשבץ ---------- */
const keys = `<div class="keys">${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(r => `<div>${[...r].map(c => `<button data-a="abc" data-v="${c}">${c}</button>`).join('')}${r[0] === 'z' ? '<button data-a="abc" data-v="back" aria-label="מחיקה">⌫</button>' : ''}</div>`).join('')}</div>`;
// אות לפי המקש עצמו, כדי שיעבוד גם כשהמקלדת על עברית
const letterOf = e => /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : e.key === 'Backspace' ? 'back' : '';
function abc(c) {
  if (G?.grid) return ink(c); const q = G?.q; if (q?.type !== 'type' || G.done || G.wait) return; const S = $$('.slots i'), empty = S.findIndex(i => !i.textContent);
  if (c === 'back') { const i = S.findLastIndex(z => z.textContent && !z.classList.contains('f')); if (i >= 0) S[i].textContent = ''; return; }
  if (empty < 0) return; S[empty].textContent = c; if (S.some(i => !i.textContent)) return;
  const bad = S.filter((i, k) => i.textContent.toLowerCase() !== q.tokens[k].toLowerCase()); if (!bad.length) { S.forEach((i, k) => { i.textContent = q.tokens[k]; i.className = 'f'; }); return won(); }
  G.x.push(S.map(i => i.textContent).join('')); G.miss = (G.miss || 0) + 1; G.wait = 1; const g = G; $('.slots').classList.add('shake'); $('.say').textContent = 'האותיות הירוקות במקום, ואפשר להשלים את השאר';
  S.forEach(i => { if (bad.includes(i)) i.classList.add('no'); else i.className = 'f'; });
  setTimeout(() => { if (G !== g || G.q !== q) return; G.wait = 0; $('.slots').classList.remove('shake'); bad.forEach(i => { i.textContent = ''; i.classList.remove('no'); }); if (G.miss > 1) { const k = S.indexOf(bad[0]); bad[0].textContent = q.tokens[k].toLowerCase(); bad[0].className = 'f'; if (bad.length === 1) { S.forEach((i, z) => i.textContent = q.tokens[z]); won(); } } }, 900);
}
function crossword() {
  const c = Learn.cross(me.cx); if (!c) { G.g = 'type'; G.items = Learn.round(me.cx, 'type'); return G.items.length ? next() : home(); }
  G.grid = c; G.t0 = Date.now(); const own = {}; c.list.forEach((p, k) => { p.x0 = []; [...p.w].forEach((l, i) => { const id = p.d ? p.x + ',' + (p.y + i) : p.x + i + ',' + p.y; (own[id] ??= { l, in: [] }).in.push(k); (p.cells ??= []).push(id); }); }); G.own = own;
  const nums = {}; c.list.forEach(p => nums[p.x + ',' + p.y] = p.n), cell = [];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const id = x + ',' + y; cell.push(own[id] ? `<button data-a="cell" data-v="${id}" aria-label="משבצת">${nums[id] ? `<small>${nums[id]}</small>` : ''}<b></b></button>` : '<i></i>'); }
  shell(`<h2>ממלאים את התשבץ</h2><div class="cross"><div class="cells" style="--w:${c.w}">${cell.join('')}</div><div class="clues">${c.list.map((p, k) => `<button data-a="clue" data-v="${k}"><em>${p.n}</em>${itemPic(p.it)}<span>${esc(p.it.he)}<small>${p.d ? 'למטה' : 'לרוחב'}, ${p.w.length} אותיות</small></span></button>`).join('')}</div></div>${say}${keys}`); clue(0);
}
const cellOf = id => $(`.cells [data-v="${id}"]`), inkOf = id => cellOf(id).lastChild.textContent;
function clue(k, at) {
  const p = G.grid.list[k]; if (p.ok) return; G.cur = k; G.at = at ?? Math.max(0, p.cells.findIndex(i => !inkOf(i)));
  $$('.clues button').forEach((b, i) => b.classList.toggle('on', i === k)); $$('.cells button').forEach(b => { b.classList.toggle('on', p.cells.includes(b.dataset.v)); b.classList.toggle('at', b.dataset.v === p.cells[G.at]); });
}
function cell(id) { const o = G.own[id].in.filter(k => !G.grid.list[k].ok); if (!o.length) return; const k = o.includes(G.cur) && !(o.length > 1 && G.grid.list[G.cur].cells[G.at] === id) ? G.cur : o.find(z => z !== G.cur) ?? o[0]; clue(k, G.grid.list[k].cells.indexOf(id)); }
function ink(c) {
  const L0 = G.grid.list, p = L0[G.cur]; if (!p || p.ok || G.wait) return; const fixed = i => cellOf(i).classList.contains('good');
  if (c === 'back') { let i = G.at; if (!inkOf(p.cells[i]) || fixed(p.cells[i])) do i--; while (i >= 0 && fixed(p.cells[i])); if (i >= 0) { cellOf(p.cells[i]).lastChild.textContent = ''; clue(G.cur, i); } return; }
  if (fixed(p.cells[G.at])) { const n = p.cells.findIndex((i, k) => k > G.at && !fixed(i)); if (n < 0) return; G.at = n; }
  cellOf(p.cells[G.at]).lastChild.textContent = c; const next = p.cells.findIndex((i, k) => k > G.at && !inkOf(i)), any = p.cells.findIndex(i => !inkOf(i)); if (next >= 0 || any >= 0) { check(p); return clue(G.cur, next >= 0 ? next : any); }
  check(p);
}
function check(now) { // בודקים כל מילה שהתמלאה. גם מילה חוצה יכולה להתמלא מאותה אות
  const all = G.grid.list; for (const p of all) {
    if (p.ok || p.cells.some(i => !inkOf(i))) continue; const w = p.cells.map(inkOf).join('');
    if (w !== p.w) { if (p !== now) continue; p.x0.push(w); G.wait = 1; const g = G, bad = p.cells.filter((i, k) => inkOf(i) !== p.w[k]); bad.forEach(i => cellOf(i).classList.add('no', 'shake')); $('.say').textContent = 'יש כאן אות שלא במקום';
      setTimeout(() => { if (G !== g) return; G.wait = 0; bad.forEach(i => { cellOf(i).classList.remove('no', 'shake'); cellOf(i).lastChild.textContent = ''; }); if (p.x0.length > 1) { const i = bad[0]; cellOf(i).lastChild.textContent = p.w[p.cells.indexOf(i)]; cellOf(i).classList.add('good'); } if (p.cells.every(inkOf)) check(p); else clue(all.indexOf(p)); }, 900); continue; }
    p.ok = 1; p.cells.forEach(i => cellOf(i).classList.add('good')); $$('.clues button')[all.indexOf(p)].classList.add('done'); write({ g: 'cross', s: 'w', id: p.id, it: p.it, en: p.en, ans: p.en }, !p.x0.length, p.x0); G.t0 = Date.now(); $('.say').textContent = good[Math.random() * 4 | 0]; if (me.sound) play(p.en, p.it.aud);
  }
  if (all.every(p => p.ok)) { const g = G; $$('.cells .on, .cells .at').forEach(b => b.classList.remove('on', 'at')); $('.say').textContent = 'התשבץ מלא'; return setTimeout(() => { if (G === g) end(); }, 1500); }
  if (all[G.cur].ok) clue(all.findIndex(p => !p.ok));
}

/* ---------- קלפי זיכרון ---------- */
// מציאת זוג תלויה גם בזיכרון של המקום, ולכן היא לא נרשמת כתשובה נכונה או שגויה
function mem() {
  const l = Learn.cards(me.cx); if (!l) return home(); G.moves = 0; G.up = []; G.left = l.length; G.pairs = l.length;
  G.cards = Learn.mix(l.flatMap(p => [{ p, t: `<span>${esc(p.en)}</span>` }, { p, t: itemPic(p.other) || (p.other.en ? `<span>${esc(p.other.en)}</span>` : `<small>${esc(p.other.he)}</small>`) }]));
  shell(`<h2>הופכים שני קלפים, ומחפשים זוג</h2><div class="mem">${G.cards.map((c, i) => `<button data-a="flip" data-v="${i}" aria-label="קלף סגור"></button>`).join('')}</div>${say}`);
}
function flip(i, b) {
  if (G.up.length === 2 || b.classList.contains('up')) return; const c = G.cards[i], g = G; b.classList.add('up'); b.innerHTML = c.t; b.removeAttribute('aria-label'); G.up.push([c, b]); if (G.up.length < 2) return;
  G.moves++; const [[x, bx], [y, by]] = G.up;
  if (x.p === y.p) { [bx, by].forEach(z => z.classList.add('got')); G.up = []; note('mem', x.p.id); $('.say').innerHTML = en(x.p.en) + (x.p.it.kind === 'word' ? ' ' + esc(x.p.it.he) : ''); if (me.sound && x.p.it.kind === 'word') play(x.p.en, x.p.it.aud); if (!--G.left) setTimeout(() => { if (G === g) end(); }, 1600); return; }
  setTimeout(() => { if (G !== g) return; G.up.forEach(([, z]) => { z.classList.remove('up'); z.innerHTML = ''; z.setAttribute('aria-label', 'קלף סגור'); }); G.up = []; }, 1100);
}

/* ---------- סיפור ---------- */
const para = (t, mark) => { let p = null, h = ''; t.text.forEach((s, i) => { if (p !== null && s.p !== p) h += '<br><br>'; p = s.p; h += `<span data-a="line" data-v="${i}">${mark?.includes(s.n) ? `<mark>${esc(s.en)}</mark>` : esc(s.en)}</span> `; }); return h; };
function story(t) {
  G.tale = t; G.src = t.src; note('read', t.key); const s = GAMES[G.g].s, m = me.an.rec[s];
  const exam = me.kid.packs[t.src]?.exam, q = t.quests.map(i => me.ix.items.get(i)), rank = i => { const x = m.get(i.id); if (exam) return -Learn.urge(x, me.an.count); return !x ? 0 : x.done ? 2 : x.last === today() && x.lastOk ? 1 : 0; };
  const l = [...q].filter(i => !i.events).sort((a, b) => rank(a) - rank(b)).slice(0, 6), o = q.find(i => i.events); if (o && rank(o) < 2) l.push(o);
  G.items = l.sort((a, b) => !!a.events - !!b.events || (a.from[0] || 0) - (b.from[0] || 0)).map(i => ({ ...Learn.ask(me.cx, i, G.g), src: t.src, tale: 1, kind: 'quest' })); read(t, G.g === 'story');
}
function read(t, eyes) { // הטקסט עצמו, לפני השאלות
  const test = G.fixed && '<p>טקסט חדש, ואחריו עשר שאלות</p>' || '', art = t.pics.length ? `<div class="talepic">${t.pics.map(p => `<div style="width:27%;max-width:110px">${pic(p)}</div>`).join('')}</div>` : '';
  if (eyes) { shell(`${art}<h2 class="en" style="margin-top:14px;font-size:28px">${esc(t.title)}</h2>${test}<p class="tale">${para(t)}</p>${test ? '' : '<p class="heb" id="heb">לחיצה על משפט מציגה את התרגום שלו</p>'}<div class="acts" style="justify-content:center;margin:14px 0 0"><button class="main" data-a="next">קראתי, אפשר לשאול</button></div>`); return; }
  shell(`${art}<h2 class="en" style="margin-top:14px;font-size:28px">${esc(t.title)}</h2>${test}<p>מקשיבים עד הסוף, ואז עונים</p><button class="ear" data-a="tell" aria-label="להשמיע את הסיפור">${spk}</button><p id="txt"></p><button class="main" data-a="next">הקשבתי, אפשר לשאול</button>`); tell();
}
async function tell() { const g = G, t = G.tale; for (let i = 0; i < t.text.length; i++) { const n = playing, e = $('#txt'); if (e) e.textContent = `משפט ${i + 1} מתוך ${t.text.length}`; if (t.text[i + 1] && !t.text[i + 1].audio) fetch(urlOf(t.text[i + 1].en)).catch(() => {}); const ok = await play(t.text[i].en, t.text[i].audio && { pack: t.src, file: t.text[i].audio }); if (G !== g || playing !== n + 1) return; if (!ok) { if ($('#txt')) $('#txt').textContent = 'הקול לא זמין כרגע'; return; } } const e = $('#txt'); if (e) e.textContent = 'זה הסוף. אפשר לשמוע שוב'; }
function line(i) { if (G.fixed) return; const s = G.tale.text[i]; $$('.tale span').forEach(e => e.classList.toggle('now', e.dataset.v == i)); const h = $('#heb'); if (h) h.textContent = s.he; else $('.say').textContent = s.he; if (G.q) G.help = 1; if (me.sound && me.kid.skills.l) play(s.en, s.audio && { pack: G.src, file: s.audio }); }
function peek(m) { const e = $('#back'); e.hidden = false; e.innerHTML = para(G.tale, m ? G.q.from : null); G.help = 1; e.querySelector('mark')?.scrollIntoView({ block: 'nearest' }); }

/* ---------- זוגות ומרוץ ---------- */
function pairs() {
  G.list = Learn.pairs(me.cx).map(p => ({ ...p, x: [] })); if (G.list.length < 2) return home(); G.t0 = Date.now(); const L1 = Learn.mix(G.list), L2 = Learn.mix(G.list);
  shell(`<h2>מחברים כל מילה לבן הזוג שלה</h2><div class="two">${L1.map((p, i) => [p, L2[i]].map((z, r) => `<button class="opt" data-a="pair" data-v="${esc(z.id)}" data-r="${r}">${r ? (itemPic(z.other) + (z.other.en ? `<span>${esc(z.other.en)}</span>` : `<small>${esc(z.other.he)}</small>`)) : `<span>${esc(z.en)}</span>`}</button>`).join('')).join('')}</div>${say}`);
}
function pair(id, b) {
  if (b.disabled) return; const r = b.dataset.r, on = $('.two .on'); if (!on || on.dataset.r === r) { on?.classList.remove('on'); if (on !== b) b.classList.add('on'); return; }
  on.classList.remove('on'); const L0 = r === '0' ? b : on, R = r === '0' ? on : b, p = G.list.find(z => z.id === L0.dataset.v);
  if (L0.dataset.v !== R.dataset.v) { p.x.push(G.list.find(z => z.id === R.dataset.v).en); [L0, R].forEach(z => { z.classList.remove('shake'); void z.offsetWidth; z.classList.add('shake'); }); $('.say').textContent = 'אלה לא זוג, אפשר לנסות שוב'; return; }
  [L0, R].forEach(z => { z.classList.add('good'); z.disabled = true; }); write({ g: 'pairs', s: 'r', id: p.id, it: p.it, en: p.en, ans: p.en }, !p.x.length, p.x); G.t0 = Date.now(); p.ok = 1; $('.say').textContent = ''; if (me.sound && me.kid.skills.l && p.it.kind === 'word') play(p.en, p.it.aud);
  if (G.list.every(z => z.ok)) { const g = G; $('.say').textContent = 'כל הזוגות נמצאו'; setTimeout(() => { if (G === g) end(); }, 1300); }
}
function race() {
  G.until = Date.now() + 60000; G.bar = () => `<div class="clock"><i style="width:${Math.max(0, (G.until - Date.now()) / 600)}%"></i></div>`; G.items = [];
  G.tick = setInterval(() => { const c = $('.clock i'); if (c) c.style.width = Math.max(0, (G.until - Date.now()) / 600) + '%'; if (Date.now() > G.until && (!G.q || !G.done)) { clearInterval(G.tick); G.x = []; end(); } }, 250); raceNext();
}
function raceNext() { if (Date.now() > G.until) { clearInterval(G.tick); return end(); } if (!G.items[G.i]) { const last = G.items.at(-1)?.id; G.items.push(...Learn.pick(me.cx, 'race').sort((a, b) => (a.id === last) - (b.id === last))); } if (!G.items.length) return home(); show(Learn.ask(me.cx, G.items[G.i], 'race')); }

/* ---------- סוף סבב ---------- */
function end() {
  clearInterval(G.tick); G.q = null; const b = G.fixed, pass = b && G.good / b.length >= me.ix.stages[(b[0].it.stage || 1) - 1].pass, w = Learn.uniq(G.won.filter(i => i && (i.kind === 'word' || i.kind === 'sound')), i => i.id);
  shell(`<div class="pic">${b ? pic(pass ? 'trophy' : me.kid.fig) : faceOf(me.kid)}</div><h1>${b ? (pass ? (b[0].it.stage === me.ix.stages.length ? 'סיימת את כל המסלול!' : 'עברת לשלב הבא!') : 'כמעט, ועוד קצת תרגול') : 'סיימנו!'}</h1><p style="margin:10px 0 6px;font-size:20px">${G.g === 'mem' ? `מצאת ${G.pairs} זוגות ב־${G.moves} ניסיונות` : G.total ? `בניסיון הראשון הצלחת ב־${G.good} מתוך ${G.total}` : 'אפשר לנסות שוב מתי שרוצים'}</p>${w.length ? `<p>מעכשיו זה שלך: ${w.map(i => en(i.en)).join(' ')}</p>` : ''}<div class="acts" style="justify-content:center;margin:18px 0 0"><button class="main" data-a="home">למסך הבית</button>${b ? '' : `<button class="sub" data-a="game" data-v="${G.g}">עוד סיבוב</button>`}</div>`, ' ');
}

/* ---------- הורים ---------- */
async function parent(keep) {
  const y = app.firstChild?.scrollTop || 0, D = await call('parent'); P = { tab: 'kids', ...P, D, upd: await call('updateState') }; if (!D.kids.some(k => k.id === P.cur)) P.cur = D.kids[0]?.id; me = G = null;
  if (P.tab === 'set') P.B = await call('backupInfo');
  if (P.tab === 'kids' && P.cur) { const r = await call('kidLog', P.cur), ix = Learn.index(BASE, r.packs), an = Learn.analyze(r.log, ix); P.see = { ...r, ix, an }; }
  const t = (v, n) => `<button role="tab" data-a="tab" data-v="${v}" aria-selected="${P.tab === v}">${n}</button>`;
  scrollTo(0, 0); app.innerHTML = `<main class="par" style="height:100%;overflow:auto"><header class="bar"><div class="wrap"><div class="top"><h1>אזור ההורים</h1>${api.web ? '<button class="pill" id="saved" data-a="websync" role="status"></button>' : ''}<button class="pill" data-a="out">יציאה</button></div><div class="tabs" role="tablist">${t('kids', 'הילדים')}${t('lib', 'הספרייה')}${t('set', 'הגדרות')}</div></div></header><div class="body"><div class="wrap"><div id="upnew"></div>${P.tab === 'kids' ? kidsTab() : P.tab === 'lib' ? libTab() : api.web ? webSet() : setTab()}</div></div></main>`; drawUpd(); $$('.wbox').forEach(siftBox); if (api.web) webState(); if (keep) app.firstChild.scrollTop = y;
}
const packRow = (k, p, label, sub = '') => { const a = k.packs[p.id]; return `<div class="row"><span>${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><label class="chk"><input type="checkbox" id="a-${k.id}-${p.id}" data-c="assign" data-k="${k.id}" data-v="${p.id}" ${a ? 'checked' : ''}>שיוך</label><label class="chk ${a ? '' : 'off'}"><input type="checkbox" id="f-${k.id}-${p.id}" data-c="focus" data-k="${k.id}" data-v="${p.id}" ${a?.focus ? 'checked' : ''} ${a && !a.exam ? '' : 'disabled'}>מיקוד</label></div>${a ? tools(k, p.id, p.title) : ''}`; };
const dayHe = d => new Date(d + 'T12:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'long' });
// מתחת לכל רשימה או נושא ששייכים לילד: מה מצב כל מילה, והכנה למבחן
const tools = (k, p, title) => { const a = k.packs[p] || {}, at = `data-k="${k.id}" data-v="${esc(p)}" data-n="${esc(title)}"`; return `<div class="tools">${p === 'my-words' ? '' : `<button class="sub" data-a="status" ${at}>מה כבר נרכש</button>`}<button class="sub ${a.exam ? 'on' : ''}" data-a="exam" ${at}>${a.exam ? a.until ? `הכנה למבחן עד ${esc(dayHe(a.until))}` : 'הכנה למבחן פועלת' : 'הכנה למבחן'}</button></div>`; };
function kidsTab() {
  const { D, see } = P, k = D.kids.find(x => x.id === P.cur), add = '<button class="add" data-a="newkid">הוספת ילד</button>'; if (!k) return `<section class="card"><h2>מתחילים כאן</h2><p>מוסיפים ילד, ואפשר ללמוד מיד. כל ילד מתחיל מהמסלול הבסיסי, והתוכנה מתאימה את עצמה תוך כדי הלמידה.</p><div class="kids" style="margin:16px 0 0">${add}</div></section>`;
  const { an, ix, log } = see, on = [...'rwl'].filter(s => k.skills[s]), real = log.filter(e => typeof e.ok === 'boolean'), foc = Learn.focusOf(k);
  const prog = on.map(s => { const r = real.filter(e => e.s === s).slice(-100), ok = r.filter(e => e.ok).length, st = an.stage[s]; return `<div class="meter"><b>${SKILLS[s]}</b>. ${st.all ? 'כל השלבים בגרסה הזאת הושלמו' : `השלב: ${esc(st.name)}`}<div><i style="width:${Math.round(st.part * 100)}%"></i></div><small style="color:var(--mute)">${r.length ? `נכון בניסיון הראשון: ${ok} מתוך ${r.length} התשובות האחרונות` : 'עוד לא תורגלה'}</small></div>`; }).join('');
  const mastered = new Set([...'rwl'].flatMap(s => [...an.rec[s].values()].filter(x => x.done).map(x => x.id))).size, hard = Learn.uniq(on.flatMap(s => Learn.hard(an, ix, s)), x => x.id).slice(0, 10), days = new Set(real.map(e => e.d)).size;
  const fp = foc.filter(p => ix.sources[p]).map(p => { const g = Object.entries(Learn.packProgress(an, ix, k, p)), of = g.reduce((a, [, v]) => a + v.of, 0), dn = g.reduce((a, [, v]) => a + v.done, 0); return `<div class="meter"><b>מיקוד: ${esc(ix.sources[p].title)}</b><div><i style="width:${of ? dn / of * 100 : 0}%"></i></div><small style="color:var(--mute)">${g.map(([s, v]) => `${SKILLS[s]}: נרכשו ${v.done} מתוך ${v.of}`).join('. ')}${k.packs[p].exam ? '. בהכנה למבחן, וגם מה שנרכש ממשיך לחזור' : of && dn === of ? p === 'my-words' ? '. הכול נרכש, אפשר להוסיף מילים' : '. הכול נרכש, אפשר לסיים את המיקוד' : ''}</small></div>`; }).join('');
  return `<div class="kids">${D.kids.map(x => `<button data-a="cur" data-v="${x.id}" aria-pressed="${x.id === P.cur}">${esc(x.name)}<span class="av">${faceOf(x)}</span></button>`).join('')}${add}</div>
<div class="cols"><div><section class="card"><h2>המילים של ${esc(k.name)}</h2><p>רשימה אישית. אפשר להוסיף ולהסיר מילים בכל רגע, גם כמה יחד עם פסיק ביניהן</p>${wordsBox('kid/' + k.id)}</section>
<section class="card"><h2>ההתקדמות של ${esc(k.name)}</h2><div class="stat"><div><b>${real.length}</b>תשובות</div><div><b>${days}</b>ימי למידה</div><div><b>${mastered}</b>פריטים שנרכשו</div></div>${prog}${fp}<h3 style="margin-top:18px">כדאי לחזור על</h3><div class="words">${hard.length ? hard.map(x => `<span title="${esc(x.it.he)}">${esc(x.it.en)}</span>`).join('') : 'אין כרגע פריטים שחוזרות בהם טעויות'}</div>
<div class="acts" style="margin:18px 0 0"><button class="main" data-a="rep">דוח על ${esc(k.name)}</button></div></section>
<section class="card"><h2>במה מתרגלים</h2><p>משחקים של מיומנות כבויה לא מופיעים אצל הילד</p>${[...'rwl'].map(s => `<div class="row"><span>${SKILLS[s]}<small>${Object.values(GAMES).filter(g => g.s === s).map(g => g.n.replace('?', '')).join(', ')}</small></span><input type="checkbox" class="sw" role="switch" aria-label="${SKILLS[s]}" id="sk-${s}" data-c="skill" data-v="${s}" ${k.skills[s] ? 'checked' : ''}></div>`).join('')}</section></div>
<div><section class="card"><h2>על מה עובדים</h2><p>המיקוד מוצג כאן בלבד, והילד לא רואה אותו</p><div class="row"><span>המסלול הבסיסי<small>${foc.length ? 'ממתין, ומשלים רק את מה שחסר למיקוד' : 'פעיל תמיד, אצל כל ילד'}</small></span></div>${D.library.map(p => packRow(k, p, p.title, p.about)).join('') || '<div class="row"><span>עוד אין חבילות. מוסיפים אותן בספרייה</span></div>'}</section>
<section class="card"><h2>הכניסה של ${esc(k.name)}</h2><div class="row"><span>שם</span><input class="txt" style="width:190px" id="kname" maxlength="20" autocomplete="off" aria-label="שם" value="${esc(k.name)}"></div>
<div class="row"><span>כניסה עם סיסמה<small>${k.locked ? 'פועלת. אפשר לקבוע חדשה בכל רגע' : 'נכנסים בלחיצה על השם'}</small></span>${k.locked ? '<button class="sub" data-a="kcode">שינוי</button>' : ''}<input type="checkbox" class="sw" role="switch" aria-label="כניסה עם סיסמה" id="haspw" data-c="haspw" ${k.locked ? 'checked' : ''}></div>
<div class="row"><span>תמונה<small>${k.photo ? 'התמונה מוצגת במקום הדמות' : 'לא חובה, ובלעדיה מוצגת דמות'}</small></span>${k.photo ? '<button class="sub" data-a="nophoto">הסרה</button>' : '<label class="sub">הוספה<input type="file" id="photo" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label>'}</div>
<div class="row" style="display:block"><span>דמות</span><div class="pick">${D.figs.map((f, i) => `<button data-a="fig" data-v="${f}" aria-label="דמות ${i + 1}" aria-pressed="${f === k.fig}">${pic(f)}</button>`).join('')}</div></div><div class="row"><span></span><button class="sub danger" data-a="rmkid">הסרת ${esc(k.name)}</button></div></section></div></div>`;
}
/* רשימות מילים: שורת הקלדה עם הצעות, ומתחתיה המילים. owner הוא kid/<מזהה> או lib/<מזהה> */
const boxOf = b => b.closest('[data-o]'), stateOf = o => (P.W ??= {})[o] ??= { sug: [], on: -1, miss: [] };
const wordsBox = o => `<div class="wbox" data-o="${o}"><input class="txt wadd" dir="rtl" type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="s-${o}" aria-label="הוספת מילה" placeholder="כותבים מילה, באנגלית או בעברית" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><div class="sug" id="s-${o}" role="listbox" aria-label="הצעות"></div><div class="wl">${wordList(o)}</div></div>`;
function wordList(o) {
  const l = [...(P.D.words[o] || [])].reverse(), W = stateOf(o), k = o.startsWith('kid/') && P.D.kids.find(x => 'kid/' + x.id === o);
  const items = l.map(w => ({ id: Learn.wordId(w), kind: 'word', en: w.en, he: w.he })), st = k ? new Map(items.map(i => [i.id, Learn.status(P.see.an, k, i)])) : null;
  return `${W.undo ? `<div class="row undo"><span>המילה ${en(W.undo.en)} הוסרה</span><button class="sub" data-a="wundo">להחזיר</button></div>` : ''}${W.miss.length ? `<p class="missing">את המילים האלה התוכנה לא מכירה, וחסר להן פירוש:</p>${W.miss.map((m, i) => `<div class="row"><span>${en(m)}</span><input class="txt whe" data-v="${i}" aria-label="הפירוש של ${esc(m)}" placeholder="הפירוש בעברית" maxlength="60" autocomplete="off" enterkeyhint="done"><button class="sub" data-a="whe" data-v="${i}">הוספה</button><button class="sub" data-a="wskip" data-v="${i}" aria-label="ויתור על ${esc(m)}">ויתור</button></div>`).join('')}` : ''}
${l.length > FEW ? `<div class="row sum"><span>${nWords(o)}${st ? `<small>${sumUp([...st.values()])}</small>` : ''}</span><button class="sub" data-a="wall" aria-expanded="${!!W.all}">${W.all ? 'לסגור' : 'להציג'}</button></div>` : ''}${l.length && (W.all || l.length <= FEW) ? wordGrid(items, st, W, i => `<button class="x" data-a="wdel" data-v="${esc(i.id)}" aria-label="הסרת ${esc(i.en)}">${cross}</button>`, l.length > FEW) : ''}
${k && l.length ? `<div class="row"><span>מיקוד<small>${k.packs['my-words']?.exam ? 'פועל כל זמן ההכנה למבחן' : 'המילים האלה קודמות לשאר, עד שהן נרכשות'}</small></span><input type="checkbox" class="sw" role="switch" aria-label="מיקוד ברשימה" data-c="focus" data-k="${k.id}" data-v="my-words" ${k.packs['my-words']?.focus ? 'checked' : ''} ${k.packs['my-words']?.exam ? 'disabled' : ''}></div>${tools(k, 'my-words', 'הרשימה האישית')}` : ''}`;
}
// תצוגה צפופה של מילים ונושאים, עם חיפוש וסינון. st: המצב של כל פריט אצל ילד אחד, או null ברשימה שאין לה ילד מסוים
const FEW = 6, STATES = { done: 'נרכש', work: 'בתרגול', new: 'עוד לא תורגל' }, KINDS = { word: 'מילים', rule: 'כללי דקדוק', quest: 'שאלות על הטקסט', sent: 'משפטים' };
const sumUp = v => Object.entries(STATES).map(([s, n]) => [n, v.filter(x => x.state === s).length]).filter(x => x[1]).map(([n, c]) => `${n}: ${c}`).join(', ');
function wordGrid(items, st, W, tail, tall) {
  const cell = i => { const x = st?.get(i.id); return `<li class="word ${i.kind === 'word' ? '' : 'long'}" data-s="${x?.state || ''}" data-t="${esc(Learn.norm(i.en) + ' ' + i.he)}"><div><bdi class="en" lang="en">${esc(i.en)}</bdi> <span>${esc(i.he)}</span>${x ? `<small class="${x.state}">${STATES[x.state]}${x.of ? `, ${x.ok} מתוך ${x.of}` : ''}</small>` : ''}</div>${tail?.(i) || ''}</li>`; };
  const groups = Object.keys(KINDS).map(g => [g, items.filter(i => i.kind === g)]).filter(g => g[1].length), chip = (v, n) => `<button class="chip" data-a="wstate" data-v="${v}" aria-pressed="${(W.state || '') === v}">${n}</button>`;
  return `<div class="grid">${tall ? `<div class="find"><input class="txt wfind" type="search" aria-label="חיפוש ברשימה" placeholder="חיפוש ברשימה" autocomplete="off" value="${esc(W.find || '')}">${st ? `<div class="chipset">${chip('', 'הכול')}${Object.entries(STATES).map(([s, n]) => chip(s, n)).join('')}</div><p class="hint2">ליד המצב כתוב כמה תשובות היו נכונות מתוך האחרונות</p>` : ''}</div>` : ''}<div class="${tall ? 'tall' : ''}" ${tall ? 'tabindex="0" role="region" aria-label="המילים"' : ''}>${groups.map(([g, l]) => `<section>${groups.length > 1 ? `<h3>${KINDS[g]}</h3>` : ''}<ul>${l.map(cell).join('')}</ul></section>`).join('')}<p class="none" hidden>אין כאן פריטים שמתאימים</p></div></div>`;
}
const viewOf = b => { const x = b.closest('[data-o]'); return x ? stateOf(x.dataset.o) : (P.V ??= {}); };
function sift(root, W) { // רק מסתיר ומציג, בלי לצייר מחדש
  const q = (W.find || '').trim().toLowerCase(); let n = 0; root.querySelectorAll('.word').forEach(e => { const on = (!q || e.dataset.t.includes(q)) && (!W.state || e.dataset.s === W.state); e.hidden = !on; n += on; });
  root.querySelectorAll('section').forEach(e => { e.hidden = !e.querySelector('.word:not([hidden])'); }); root.querySelector('.none').hidden = n > 0; root.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === (W.state || ''))));
}
async function statusBox(kid, p, title) {
  const k = P.D.kids.find(x => x.id === kid), r = await call('kidLog', kid), ix = Learn.index(BASE, r.packs), an = Learn.analyze(r.log, ix), items = (ix.sources[p]?.items || []).map(i => ix.items.get(i)), st = new Map(items.map(i => [i.id, Learn.status(an, k, i)])); P.V = {};
  box(`<h2>${esc(title)}</h2><p>${items.length ? `המצב אצל ${esc(k.name)}. ${sumUp([...st.values()])}` : 'עוד אין כאן מילים'}</p>${items.length ? wordGrid(items, st, P.V, null, true) : ''}<div class="acts"><button class="main" data-a="close">סגירה</button></div>`); $('#dlg .acts .main').focus({ preventScroll: true }); // לא לפתוח מקלדת בטלפון
}
function examBox(kid, p, title) {
  const k = P.D.kids.find(x => x.id === kid), a = k.packs[p] || {}, set = (o, t) => async () => { try { await call('editKid', kid, { pack: p, ...o() }); } catch (e) { return $('#err').textContent = e.message; } dlg.close(); await parent(1); toast(t); };
  act.examon = set(() => ({ exam: true, until: $('#until').value }), 'ההכנה למבחן פועלת'); act.examoff = set(() => ({ exam: false }), 'חזרנו ללמידה הרגילה');
  box(`<h2>הכנה למבחן</h2><p style="margin-top:8px"><b>${esc(title)}</b>, אצל ${esc(k.name)}</p><p style="margin-top:8px">כל החומר ממשיך לחזור במשחקים, גם מה שכבר נרכש. מה שטועים בו חוזר יותר. הילד לא רואה שזו הכנה למבחן.</p><label style="display:block;margin-top:14px">יום המבחן, לא חובה<input class="txt" type="date" id="until" min="${today()}" value="${esc(a.until || '')}"></label><p style="color:var(--mute);font-size:16px;margin-top:6px">ביום שאחרי המבחן ההכנה נגמרת לבד. בלי תאריך היא נמשכת עד שמסיימים אותה כאן.</p><p class="err" id="err"></p><div class="acts" style="margin-top:4px"><button class="main" data-a="examon">${a.exam ? 'שמירה' : 'הפעלה'}</button>${a.exam ? '<button class="sub" data-a="examoff">סיום ההכנה</button>' : ''}${close}</div>`);
}
const cross = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const latin = t => t.replace(/’/g, "'").replace(/\s+/g, ' ').trim();
function drawSug(box, keep) {
  const o = box.dataset.o, W = stateOf(o), t = latin($$('.wadd').find(x => box.contains(x)).value), e = box.querySelector('.sug'), inp = box.querySelector('.wadd'), have = new Set((P.D.words[o] || []).map(Learn.wordId)); let h = ''; inp.dir = t ? 'auto' : 'rtl';
  if (!keep) { W.many = /[,;]/.test(t) ? Learn.parse(BASE, t) : null; W.sug = W.many ? [] : Learn.suggest(BASE, t); W.on = W.sug[0]?.exact && !have.has(W.sug[0].id) ? 0 : -1; W.own = ''; }
  if (W.many) { const n = W.many.add.length + W.many.miss.length; if (n) h = `<button data-a="wmany"><b>${n === 1 ? 'להוסיף מילה אחת' : `להוסיף ${n} מילים`}</b></button>`; }
  else if (t) {
    h = `${W.sug[0]?.close ? '<p>אולי התכוונתם למילה הזאת?</p>' : ''}${W.sug.map((w, i) => `<button role="option" id="s-${o}-${i}" aria-selected="${i === W.on}" data-a="wpick" data-v="${i}" ${have.has(w.id) ? 'disabled' : ''}><b class="en" lang="en">${esc(w.en)}</b><span>${esc(w.he)}${have.has(w.id) ? ', כבר ברשימה' : ''}</span></button>`).join('')}`;
    if (/^[A-Za-z][A-Za-z' -]*$/.test(t)) h += W.own ? `<div class="own"><label>הפירוש של ${en(t)} בעברית<input class="txt wown" maxlength="60" autocomplete="off" enterkeyhint="done"></label><button class="main" data-a="wown">הוספה</button></div>` : `<button data-a="wmine"><span>${W.sug.some(w => w.exact) ? 'לכתוב פירוש אחר למילה' : 'להוסיף עם פירוש שלי את המילה'} ${en(t)}</span></button>`;
    else if (!W.sug.length) h = '<p>לא נמצאה מילה מתאימה. אפשר לכתוב אותה באנגלית, ולהוסיף פירוש</p>';
  }
  e.innerHTML = h; inp.setAttribute('aria-expanded', String(!!h)); W.on >= 0 ? inp.setAttribute('aria-activedescendant', `s-${o}-${W.on}`) : inp.removeAttribute('aria-activedescendant'); if (W.own) e.querySelector('.wown').focus();
}
// רק הרשימה מצוירת מחדש, כדי שההקלדה והמקלדת בטלפון לא ייקטעו
async function saveWords(box, e, undo) {
  try { await call('editWords', box.dataset.o, e); } catch (x) { toast(x.message); return false; } // מה שהוקלד נשאר, לתיקון
  P.D = await call('parent'); showWords(box, undo); return true;
}
function showWords(box, undo) {
  const o = box.dataset.o; stateOf(o).undo = undo; const y = box.querySelector('.tall')?.scrollTop || 0; box.querySelector('.wl').innerHTML = wordList(o); siftBox(box); if (y && box.querySelector('.tall')) box.querySelector('.tall').scrollTop = y; const c = $('#n-' + CSS.escape(o)); if (c) c.textContent = nWords(o);
}
const siftBox = b => { if (b.querySelector('.find')) sift(b.querySelector('.grid'), stateOf(b.dataset.o)); };
const nWords = o => { const n = (P.D.words[o] || []).length; return n === 1 ? 'מילה אחת' : n ? `מילים: ${n}` : 'עוד אין ברשימה מילים'; };
const slim = ({ en, he, type }) => ({ en, he, type });
async function addWords(box, l, miss = []) {
  const inp = box.querySelector('.wadd'), W = stateOf(box.dataset.o), have = new Set((P.D.words[box.dataset.o] || []).map(Learn.wordId)), fresh = l.filter(w => !have.has(Learn.wordId(w)));
  if (!await saveWords(box, { add: l.map(slim) })) return; if (miss.length) { W.miss = Learn.uniq([...W.miss, ...miss], Learn.norm); showWords(box); } inp.value = ''; drawSug(box); inp.focus(); if (l.length) toast(!fresh.length ? 'כבר ברשימה' : fresh.length === 1 ? `נוספה המילה ${fresh[0].en}, ${fresh[0].he}` : `נוספו ${fresh.length} מילים`);
}
const listCard = p => { const o = 'lib/' + p.id; return `<section class="card"><div class="ph"><img style="width:64px" alt="" src="${pics('package')}"><div><h2>${esc(p.title)}</h2><p style="color:var(--mute);font-size:16px" id="n-${o}">${nWords(o)}</p></div></div>${wordsBox(o)}<h3 style="margin-top:14px">למי הרשימה?</h3>${P.D.kids.map(k => packRow(k, p, k.name)).join('')}<div class="row"><span></span><button class="sub" data-a="lname" data-v="${p.id}" data-n="${esc(p.title)}">שינוי השם</button><button class="sub danger" data-a="rmpack" data-v="${p.id}" data-n="${esc(p.title)}">הסרה מהספרייה</button></div></section>`; };
const nameBox = (t, v, go) => { act.donamed = async () => { try { await go($('#lname').value); } catch (e) { return $('#err').textContent = e.message; } dlg.close(); await parent(1); }; box(`<h2>${t}</h2><label style="display:block;margin-top:12px">שם הרשימה<input class="txt" id="lname" maxlength="40" autocomplete="off" value="${esc(v)}"></label><p class="err" id="err"></p><div class="acts" style="margin-top:4px"><button class="main" data-a="donamed">שמירה</button>${close}</div>`); $('#lname').focus(); };
const counts = c => [c.text && `טקסט של ${c.text} משפטים`, c.words && `מילים: ${c.words}`, c.questions && `שאלות: ${c.questions}`, c.events && 'סידור אירועים', c.grammar && `כללי דקדוק: ${c.grammar}`, c.phrases && `ביטויים: ${c.phrases}`].filter(Boolean).join(', ');
function libTab() {
  const { D } = P; return `<div class="acts"><button class="main" data-a="packfile">הוספת חבילה מקובץ</button><button class="sub" style="min-height:52px" data-a="packpaste">הדבקת חבילה כטקסט</button><button class="sub" style="min-height:52px" data-a="newlist">רשימת מילים חדשה</button></div>
<div class="packs"><section class="card"><h2>איך מכינים חבילה חדשה</h2><p>מוסרים את הפרומפט הזה לכל כלי בינה מלאכותית, יחד עם סיפור, רשימת מילים או נושא. הכלי שואל מה צריך, ובסוף מוסר חבילה שמוסיפים כאן.</p><div class="acts" style="margin:14px 0 0"><button class="sub" data-a="prompt">הורדת הפרומפט</button><button class="sub" data-a="copyprompt">העתקת הפרומפט</button></div></section>
<section class="card"><div class="ph"><img style="width:64px" alt="" src="${pics('open-book')}"><div><h2>המסלול הבסיסי</h2><p style="color:var(--mute);font-size:16px">מהאותיות ועד טקסטים מלאים, שנים עשר שלבים. זמין תמיד לכל הילדים</p></div></div></section>
${D.library.map(p => p.list ? listCard(p) : `<section class="card"><div class="ph"><img style="width:64px" alt="" src="${pics('package')}"><div><h2>${esc(p.title)}</h2><p style="color:var(--mute);font-size:16px">${esc(p.about || '')}</p></div></div><p style="font-size:15px">${esc(counts(p.counts))}</p>${D.kids.map(k => packRow(k, p, k.name)).join('')}<div class="row"><span></span><button class="sub danger" data-a="rmpack" data-v="${p.id}" data-n="${esc(p.title)}">הסרה מהספרייה</button></div></section>`).join('')}</div>`;
}
const when = t => { const n = Date.now() - t; return n < 6e4 ? 'ממש עכשיו' : n < 36e5 ? `לפני ${Math.round(n / 6e4)} דקות` : new Date(t).toLocaleString('he-IL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); };
function backCard() {
  const B = P.B; if (!B.on) return `<section class="card" id="backup"><h2>גיבוי לגוגל דרייב</h2><p>הגיבוי שומר עותק של הילדים, ההתקדמות והחבילות בחשבון הגוגל שלכם, ומאפשר להמשיך גם במחשב אחר. אחרי החיבור הוא פועל לבד.</p><div class="acts" style="margin:14px 0 0"><button class="main" data-a="link">חיבור לחשבון גוגל</button></div></section>`;
  return `<section class="card" id="backup"><h2>גיבוי לגוגל דרייב</h2><p>${B.busy ? 'הגיבוי מתעדכן עכשיו' : B.last ? `הגיבוי האחרון: ${esc(when(B.last))}` : 'עוד לא הושלם גיבוי'}</p>${B.error ? `<p class="err" style="text-align:start">${esc(B.error)}</p>` : ''}<p class="sel en" style="display:block;margin:10px 0">${esc(B.email)}</p><div class="acts" style="margin:14px 0 0">${B.again ? '<button class="main" data-a="link">התחברות מחדש</button>' : `<button class="sub" data-a="backnow" ${B.busy ? 'disabled' : ''}>גיבוי עכשיו</button><button class="sub" data-a="link">החלפת חשבון</button>`}<button class="sub" data-a="unlink">ניתוק</button></div></section>`;
}
const mega = n => Math.max(1, Math.round(n / 1e6));
function updCard() { // בלי רשת הכרטיס רק מסביר, ולא מפריע
  const u = P.upd || { step: 'idle' }, i = u.info, by = n => `<p>${n}</p>`, btn = (a, t, c = 'main') => `<div class="acts" style="margin:14px 0 0"><button class="${c}" data-a="${a}">${t}</button></div>`;
  const list = i ? `${i.notes.length ? `<ul style="margin:10px 0;padding-inline-start:22px">${i.notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}` : '';
  return u.step === 'found' ? by(`גרסה ${esc(i.version)} מוכנה להורדה. הילדים, ההתקדמות והחבילות נשארים כמו שהם.`) + list + (u.error ? `<p class="err" style="min-height:0">${esc(u.error)}</p>` : '') + btn('upload', `הורדת העדכון, ${mega(i.size)} מגה`)
    : u.step === 'loading' ? by(`גרסה ${esc(i.version)} יורדת עכשיו. אפשר להמשיך להשתמש בתוכנה.`) + `<div class="meter"><div><i style="width:${Math.floor(u.done / i.size * 100)}%"></i></div><small style="color:var(--mute)">ירדו ${mega(u.done)} מתוך ${mega(i.size)} מגה</small></div>`
    : u.step === 'ready' ? by(`גרסה ${esc(i.version)} ירדה ונבדקה. בלחיצה התוכנה תיסגר, וחלונות יבקש אישור של מנהל המחשב. בסיום פותחים שוב מהסמל בשולחן העבודה.`) + list + (u.error ? `<p class="err" style="min-height:0">${esc(u.error)}</p>` : '') + btn('updinstall', 'סגירה והתקנה')
    : by(u.step === 'latest' ? 'הגרסה שמותקנת כאן היא החדשה ביותר.' : u.step === 'offline' ? 'לא הצלחתי לבדוק אם יש גרסה חדשה. אולי אין כרגע רשת, והלמידה ממשיכה כרגיל.' : u.step === 'checking' ? 'בודק אם יש גרסה חדשה.' : 'התוכנה בודקת לבד אם יש גרסה חדשה, כשיש רשת. מתקינים רק מכאן, באישור הורה.') + btn('updcheck', 'בדיקה עכשיו', 'sub');
}
// הודעה על גרסה חדשה מופיעה לבד, גם כשהמסך כבר פתוח
async function seeUpd() { if (api.web || !($('#doornote') || P)) return; try { if (!await call('hasUpdate')) return; const e = $('#doornote'); if (e) e.textContent = 'יש עדכון לתוכנה'; if (P && !P.upd?.info) { const u = await call('updateState'); if (P) { P.upd = u; drawUpd(); } } } catch { /* ננסה שוב בפעם הבאה */ } }
setInterval(seeUpd, 5000);
let updTimer; function drawUpd() { clearTimeout(updTimer); const n = $('#upnew'), e = $('#upd'); if (n) n.innerHTML = P?.upd?.info && P.tab !== 'set' ? '<section class="card upbar"><p><b>יש גרסה חדשה של התוכנה</b></p><button class="sub" data-a="tab" data-v="set">לפרטים</button></section>' : ''; if (!e) return; e.innerHTML = updCard(); if (['loading', 'checking'].includes(P?.upd?.step)) updTimer = setTimeout(() => run(async () => { if (!P) return; P.upd = await call('updateState'); drawUpd(); }), 700); }
const setTab = () => `<div class="cols">${backCard()}<section class="card"><h2>עדכון התוכנה</h2><div id="upd"></div></section><section class="card"><h2>קוד ההורים</h2><p>החלפת הקוד יוצרת גם קוד חדש לשעת הצורך</p><div class="acts" style="margin:14px 0 0"><button class="sub" data-a="newcode">החלפת הקוד</button></div></section>
<section class="card"><h2>הנתונים במחשב</h2><p>כאן נשמרים הילדים, התשובות והחבילות. העותק הזה מלא ונשאר תמיד במחשב, גם כשיש גיבוי.</p><p class="sel en" style="display:block;margin:10px 0">${esc(P.D.dir)}</p><button class="sub" data-a="folder">פתיחת התיקייה</button></section>
<section class="card"><h2>על התוכנה</h2><p>אנגלית למשפחה, גרסה ${esc(P.D.version)}. הלמידה עובדת בלי רשת. כשיש רשת, התוכנה בודקת אם יצאה גרסה חדשה. מידע על המשפחה יוצא מהמחשב רק לגיבוי, בחשבון הגוגל שבחרתם.</p><p style="font-size:14px">הציורים של המילים הם מאוסף Fluent Emoji של מיקרוסופט, ברישיון פתוח. הקול נוצר במחשב, על בסיס הקלטות של מתנדבים באתר LibriVox, שהן נחלת הכלל. הרישיונות נמצאים בתיקיית התוכנה.</p></section></div>`;
const box = h => { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); }, close = '<button class="sub" data-a="close">ביטול</button>';
const waiting = () => { box(`<h2>ממשיכים בדפדפן</h2><p style="margin-top:8px">נפתח חלון של גוגל. נכנסים בו לחשבון של המשפחה, ומאשרים לתוכנה לשמור קבצים. בסוף חוזרים לכאן.</p><p style="margin-top:8px">התוכנה רואה בדרייב רק את הקבצים שהיא עצמה יצרה.</p><div class="acts"><button class="sub" data-a="nolink">ביטול</button></div>`); dlg.oncancel = e => { e.preventDefault(); run(act.nolink); }; };
const linkErr = e => { dlg.oncancel = null; if (dlg.open) box(`<h2>החיבור לא הושלם</h2><p style="margin-top:8px">${esc(e.message)}</p><div class="acts"><button class="main" data-a="close">סגירה</button></div>`); };
async function linked(r) {
  if (dlg.open) dlg.close(); const b = await call('boot'); if (r.found === 'restored' && !P) { await login(b.kids); return toast('הגיבוי נטען, ואפשר להמשיך מאיפה שעצרתם'); }
  if (b.first) { $('.board [data-a="link"]').remove(); return box(`<h2>החשבון מחובר</h2><p style="margin-top:8px">עוד אין בו גיבוי של התוכנה. קובעים כאן קוד הורים ומוסיפים ילדים, והכול יגובה לחשבון הזה.</p><div class="acts"><button class="main" data-a="close">המשך</button></div>`); }
  await parent(1); toast(r.error || (r.found === 'none' ? 'החשבון מחובר, והגיבוי הראשון הושלם' : r.found === 'restored' ? 'הגיבוי נטען. קוד ההורים הוא מעכשיו זה שבגיבוי' : 'החשבון מחובר, והנתונים מהגיבוי נטענו'));
}
function packSeen(r) {
  if (!r) return; if (!r.ok) return box(`<h2>החבילה לא נטענה</h2><p style="margin-top:8px">שום דבר לא השתנה בספרייה.</p><ul>${r.errors.slice(0, 8).map(e => `<li>${esc(e)}</li>`).join('')}</ul>${r.fix ? `<p>אפשר להעתיק את ההודעה הזאת, ולהדביק אותה בכלי שהכין את החבילה:</p><textarea class="txt fix" id="fix" readonly>${esc(r.fix)}</textarea>` : ''}<div class="acts">${r.fix ? '<button class="main" data-a="copyfix">העתקה</button>' : ''}<button class="sub" data-a="close">סגירה</button></div>`);
  P.token = r.token; const kids = P.D.kids;
  box(`<h2>${esc(r.title)}</h2><p>${esc(r.about || '')}</p><p style="margin-top:8px">${esc(counts({ ...r.counts, questions: r.counts.questions + r.counts.true_false }))}${r.media ? `, קבצים מצורפים: ${r.media}` : ''}</p><div class="prev">${r.sample.text ? esc(r.sample.text) + '…<br>' : ''}${r.sample.words.map(([a, b]) => `${esc(a)} = ${esc(b)}`).join('<br>')}</div>${r.replaces ? '<p style="margin-top:8px"><b>החבילה כבר נמצאת בספרייה, והיא תוחלף בחדשה.</b> ההתקדמות נשמרת.</p>' : ''}
${kids.length ? `<h3 style="margin-top:14px">למי לשייך?</h3>${kids.map(k => `<label class="chk"><input type="checkbox" class="who" value="${k.id}" ${!r.assigned || r.assigned.includes(k.id) ? 'checked' : ''}>${esc(k.name)}</label>`).join('')}<div class="row"><label class="chk"><input type="checkbox" id="isfocus" ${r.focus.length ? 'checked' : ''}>לסמן כמיקוד</label></div><p style="color:var(--mute);font-size:16px">בלי סימון, החבילה מצטרפת כתוכן רגיל לצד האחרות</p>` : ''}<div class="acts"><button class="main" data-a="dopack">הוספה לספרייה</button>${close}</div>`);
}
function reportBox() {
  const k = P.D.kids.find(x => x.id === P.cur); box(`<h2>דוח על ${esc(k.name)}</h2><p>קובץ אחד עם סיכום בעברית לקריאה, ואחריו נתונים מפורטים שכלי בינה מלאכותית יודע לנתח.</p><label style="display:block;margin-top:14px">התקופה<br><select class="txt" id="range"><option value="all">מתחילת הלמידה</option><option value="10">עשרת הסבבים האחרונים</option><option value="30">שלושים הסבבים האחרונים</option><option value="dates">לפי תאריכים</option></select></label><div class="dates" id="dates" hidden><label>מתאריך<input class="txt" type="date" id="d1"></label><label>עד תאריך<input class="txt" type="date" id="d2"></label></div>
<label class="chk" style="margin-top:8px"><input type="checkbox" id="named">לכלול את השם של הילד</label><p style="color:var(--mute);font-size:15px">בלי הסימון הדוח יוצא בלי שם, ולכן מתאים יותר להעלאה לכלי חיצוני. תמונה וסיסמאות לא נכללות אף פעם.</p><p class="err" id="err"></p><div class="acts"><button class="main" data-a="dorep">שמירת הדוח</button><button class="sub" data-a="copyrep">העתקת הנתונים לכלי</button>${close}</div>`);
}
const repOpt = () => { const v = $('#range').value, o = { id: P.cur, named: $('#named').checked }; if (v === 'dates') { o.range = { from: $('#d1').value, to: $('#d2').value }; if (o.range.from && o.range.to && o.range.from > o.range.to) throw new Error('התאריך הראשון מאוחר מהשני'); } else if (v !== 'all') o.range = { rounds: +v }; return o; };
const askCode = (title, note) => new Promise(yes => askPin(title, note, c => { dlg.close(); yes(c); return true; }));
const twice = async t => { const a = await askCode(t, 'ארבע ספרות'), b = await askCode(t, 'שוב אותו קוד, לוודא'); if (a !== b) throw new Error('שני הקודים לא זהים, ולכן לא השתנה דבר'); return a; };
const sure = (t, p, b, fn) => { act.yes = async () => { dlg.close(); await fn(); }; box(`<h2>${esc(t)}</h2><p style="margin-top:8px">${esc(p)}</p><div class="acts"><button class="main" style="background:var(--bad)" data-a="yes">${esc(b)}</button>${close}</div>`); };
const edit = async (id, p) => { await call('editKid', id, p); await parent(1); };
const copyText = e => { e.focus(); e.select(); return document.execCommand('copy'); };

const act = {
  quit: () => call('quit'), async updcheck() { P.upd = { step: 'checking' }; drawUpd(); P.upd = await call('updateCheck'); drawUpd(); }, async upload() { P.upd = await call('updateLoad'); drawUpd(); }, async updinstall() { P.upd = await call('updateInstall'); drawUpd(); }, pin: press, close: () => dlg.close(), out: () => { flush(); return login(); }, home,
  async dosetup() { const a = $('#c1').value, b = $('#c2').value; if (!/^\d{4}$/.test(a)) return $('#err').textContent = 'הקוד צריך להיות של ארבע ספרות'; if (a !== b) return $('#err').textContent = 'שני הקודים לא זהים'; const r = await call('setup', a); showRecovery(r.recovery, () => parent()); },
  enter: (v, b) => b.dataset.l ? askPin('שלום, ' + b.dataset.n, 'מה הסיסמה?', c => enter(v, c)) : enter(v),
  door: () => askPin('כניסת הורים', 'ארבע ספרות', async c => { if (!await call('parentIn', c)) return false; dlg.close(); P = null; await parent(); return true; }, '<button class="sub" style="margin:12px auto 0;display:block" data-a="forgot">שכחתי את הקוד</button>'),
  async forgot() { const B = await call('backup'); box(`<h2>קוד הורים חדש</h2>${B.on ? `<p style="margin-top:8px">נכנסים לחשבון הגוגל שהגיבוי מחובר אליו, וקובעים קוד חדש.</p><label style="display:block;margin-top:10px">קוד הורים חדש, ארבע ספרות<input class="txt" id="gnew" type="password" inputmode="numeric" maxlength="4" autocomplete="off" style="direction:ltr"></label><p class="err" id="gerr"></p><div class="acts"><button class="main" data-a="greset">כניסה לגוגל ושמירה</button></div><h3 style="margin-top:20px">או בעזרת הקוד לשעת הצורך</h3>` : ''}<label style="display:block;margin-top:12px">הקוד לשעת הצורך, שמונה ספרות<input class="txt" id="rec" inputmode="numeric" autocomplete="off" style="direction:ltr"></label><label style="display:block;margin-top:10px">קוד הורים חדש, ארבע ספרות<input class="txt" id="rnew" type="password" inputmode="numeric" maxlength="4" autocomplete="off" style="direction:ltr"></label><p class="err" id="err"></p><div class="acts"><button class="main" data-a="doreset">שמירה</button>${close}</div>`); },
  async doreset() { let r; try { r = await call('parentReset', $('#rec').value, $('#rnew').value); } catch (e) { return $('#err').textContent = e.message; } if (!r) return $('#err').textContent = 'הקוד לשעת הצורך לא מתאים'; dlg.close(); showRecovery(r.recovery, () => { P = null; parent(); }); },
  async greset() {
    const c = $('#gnew').value; if (!/^\d{4}$/.test(c)) return $('#gerr').textContent = 'הקוד צריך להיות של ארבע ספרות'; waiting(); let r; try { r = await call('googleReset', c); } catch (e) { return linkErr(e); }
    dlg.oncancel = null; dlg.close(); showRecovery(r.recovery, () => { P = null; parent(); });
  },
  async link() {
    const B = await call('backupInfo'); if (!B.app) return box(`<h2>קובץ החיבור לגוגל</h2><p style="margin-top:8px">בעותק הזה של התוכנה חסרים פרטי הרישום אצל גוגל. אם יש לכם הקובץ שירד מגוגל ברישום, אפשר לבחור אותו. השם שלו מתחיל כך:</p><p class="en sel" style="display:block;margin:10px 0">client_secret</p><p class="err" id="err"></p><div class="acts"><button class="main" data-a="keys">בחירת הקובץ</button>${close}</div>`);
    waiting(); let r; try { r = await call('backupConnect'); } catch (e) { return linkErr(e); } dlg.oncancel = null;
    if (r.found !== 'other') return linked(r);
    box(`<h2>בחשבון הזה כבר יש גיבוי</h2><p style="margin-top:8px">הילדים שבגיבוי: ${esc(r.kids.join(', ') || 'אין')}. אם זו המשפחה שלכם, אפשר לאחד: כל הילדים מכאן ומהגיבוי יופיעו יחד בכל המחשבים, וקוד ההורים יהיה זה שבגיבוי. ילד שהוגדר בשני המקומות יופיע פעמיים.</p><p class="err" id="err"></p><div class="acts"><button class="main" data-a="join">איחוד</button><button class="sub" data-a="nolink">ביטול</button></div>`);
  },
  async keys() { try { if (!await call('backupKeys')) return; } catch (e) { return $('#err').textContent = e.message; } return act.link(); },
  async join(v, b) { b.disabled = true; $('#err').textContent = ''; let r; try { r = await call('backupJoin'); } catch (e) { return linkErr(e); } return linked(r); },
  async nolink() { dlg.oncancel = null; await call('backupCancel'); dlg.close(); },
  async backnow() { const b = $('[data-a="backnow"]'); b.disabled = true; b.textContent = 'מגבה'; const r = await call('backupNow'); await parent(1); toast(r.error || 'הגיבוי הושלם'); },
  unlink: () => sure('לנתק את הגיבוי?', 'שום דבר לא נמחק, לא במחשב ולא בגוגל. דברים חדשים לא יגובו עד שתתחברו שוב.', 'ניתוק', async () => { await call('backupOff'); await parent(1); }),
  sound() { me.sound = !me.sound; try { localStorage['sound-' + me.kid.id] = me.sound ? '1' : '0'; } catch { /* נשמר רק עד היציאה */ } hush(); home(); },
  game: start, boss, pick: (v, b) => pick(+v, b), tok: (v, b) => tok(b), ord: (v, b) => ord(b), pair, ear, go: () => { hush(); next(); }, hearit: () => G.hear(), tell,
  spot: (v, b) => spot(+v, b), mend: (v, b) => mend(+v, b), abc, clue: v => clue(+v), cell, flip: (v, b) => flip(+v, b),
  next: () => { hush(); G.i = 0; next(); }, line: v => line(+v), hint: () => { G.help = 1; play(G.q.audioHint, G.q.it?.kind === 'word' ? G.q.aud : null); },
  help() { G.help = 1; $('#help').textContent = G.q.askHe; $$('.opt').forEach((b, i) => { const t = G.q.opts?.[i]?.tip || (G.q.hes && G.q.hes[+b.dataset.v]); if (t && !b.querySelector('small')) b.insertAdjacentHTML('beforeend', `<small>${esc(t)}</small>`); }); },
  back() { const e = $('#back'); if (e.hidden) peek(); else e.hidden = true; }, rule() { G.help = 1; const r = G.q.rule; box(`<h2>${esc(r.he)}</h2><div class="explain">${esc(r.explain)}</div><div class="acts"><button class="main" data-a="close">חזרה לשאלה</button></div>`); },
  word(v) { const i = me.ix.items.get(v); if (me.sound) play(i.en, i.aud); toast(`הפירוש הוא: ${i.he}`); },
  tab: v => { P.tab = v; return parent(); }, cur: v => { P.cur = v; return parent(); }, fig: v => edit(P.cur, { fig: v }),
  newkid() { box(`<h2>ילד חדש</h2><label style="display:block;margin-top:12px">שם<input class="txt" id="kidname" maxlength="20" autocomplete="off"></label><p class="err" id="err"></p><div class="acts" style="margin-top:4px"><button class="main" data-a="dokid">הוספה</button>${close}</div>`); $('#kidname').focus(); },
  async dokid() { let k; try { k = await call('addKid', $('#kidname').value); } catch (e) { return $('#err').textContent = e.message; } dlg.close(); P.cur = k.id; await parent(); },
  rmkid() { const k = P.D.kids.find(x => x.id === P.cur); sure(`להסיר את ${k.name}?`, 'ההתקדמות לא תופיע יותר בתוכנה. עותק שלה נשאר בתיקיית הנתונים, בתיקייה removed ליתר ביטחון.', 'הסרה', async () => { await call('removeKid', k.id); await parent(); }); },
  rmpack(v, b) { sure(`להסיר את ${b.dataset.n}?`, 'החבילה תוסר מהספרייה ומכל הילדים. התשובות שכבר נענו נשמרות.', 'הסרה', async () => { await call('removePack', v); await parent(1); }); },
  newlist: () => nameBox('רשימת מילים חדשה', '', t => call('newList', t)), lname: (v, b) => nameBox('שינוי השם', b.dataset.n, t => call('renameList', v, t)),
  wpick: (v, b) => { const x = boxOf(b); return addWords(x, [stateOf(x.dataset.o).sug[+v]]); }, wmany: (v, b) => { const x = boxOf(b), m = stateOf(x.dataset.o).many; return addWords(x, m.add, m.miss); },
  wmine: (v, b) => { const x = boxOf(b); stateOf(x.dataset.o).own = 1; drawSug(x, 1); }, wown: (v, b) => { const x = boxOf(b); return addWords(x, [{ en: latin(x.querySelector('.wadd').value), he: x.querySelector('.wown').value, type: 'own' }]); },
  async whe(v, b) { const x = boxOf(b), W = stateOf(x.dataset.o), m = W.miss[+v], he = x.querySelector(`.whe[data-v="${v}"]`).value; if (!await saveWords(x, { add: [{ en: m, he, type: 'own' }] })) return; W.miss = W.miss.filter(z => z !== m); showWords(x); x.querySelector('.whe')?.focus(); },
  wskip: (v, b) => { const x = boxOf(b), W = stateOf(x.dataset.o); W.miss.splice(+v, 1); showWords(x, W.undo); }, wall: (v, b) => { const x = boxOf(b), W = stateOf(x.dataset.o); W.all = !W.all; showWords(x, W.undo); },
  wdel: (v, b) => { const x = boxOf(b), w = P.D.words[x.dataset.o].find(z => Learn.wordId(z) === v); return saveWords(x, { remove: [w] }, w); }, wundo: (v, b) => { const x = boxOf(b); return saveWords(x, { add: [slim(stateOf(x.dataset.o).undo)] }); },
  wstate: (v, b) => { const W = viewOf(b); W.state = v; sift(b.closest('.grid'), W); }, status: (v, b) => statusBox(b.dataset.k, v, b.dataset.n), exam: (v, b) => examBox(b.dataset.k, v, b.dataset.n),
  async kcode() { const id = P.cur; await edit(id, { code: await twice('סיסמה חדשה לילד') }); toast('הסיסמה נשמרה'); },
  nophoto: async () => { await call('setPhoto', P.cur, null); await parent(1); },
  async newcode() { const r = await call('parentCode', await twice('קוד הורים חדש')); showRecovery(r.recovery, () => toast('הקוד הוחלף')); }, folder: () => call('showFolder'),
  packfile: async () => packSeen(await call('pickPack')),
  packpaste() { box(`<h2>הדבקת חבילה</h2><p style="margin-top:8px">מעתיקים מהכלי את כל הבלוק, ומדביקים כאן. חבילה שחולקה לכמה חלקים מדביקים ברצף, חלק אחרי חלק.</p><textarea class="txt" id="raw" style="height:200px;direction:ltr;margin-top:10px"></textarea><div class="acts"><button class="main" data-a="dopaste">בדיקה</button>${close}</div>`); $('#raw').focus(); },
  dopaste: async () => packSeen(await call('pastePack', $('#raw').value)), copyfix: () => toast(copyText($('#fix')) ? 'ההודעה הועתקה' : 'לא הצלחתי להעתיק, אפשר לסמן ולהעתיק ידנית'),
  async dopack() { await call('addPack', P.token, $$('.who').filter(e => e.checked).map(e => e.value), !!$('#isfocus')?.checked); dlg.close(); await parent(); toast('החבילה נוספה לספרייה'); },
  async prompt() { if (await call('savePrompt')) toast('הפרומפט נשמר'); }, async copyprompt() { await call('copyPrompt'); toast('הפרומפט הועתק, ואפשר להדביק אותו בכלי'); }, rep: reportBox,
  async dorep() { let o; try { o = repOpt(); } catch (e) { return $('#err').textContent = e.message; } if (await call('saveReport', o)) { dlg.close(); toast(api.web ? 'הדוח ירד למכשיר' : 'הדוח נשמר ונפתח'); } },
  async copyrep() { let o; try { o = repOpt(); } catch (e) { return $('#err').textContent = e.message; } await call('copyReport', o); dlg.close(); toast('הנתונים הועתקו, ואפשר להדביק אותם בכלי'); }
};
const change = {
  skill: (v, b) => edit(P.cur, { skill: v, on: b.checked }), assign: (v, b) => edit(b.dataset.k, { pack: v, assigned: b.checked }), focus: (v, b) => edit(b.dataset.k, { pack: v, focus: b.checked }),
  async haspw(v, b) { const id = P.cur; if (!b.checked) return edit(id, { code: null }); b.checked = false; await edit(id, { code: await twice('סיסמה לילד') }); toast('הסיסמה נשמרה'); }
};
const run = async f => { try { await f(); } catch (e) { toast(e.message); if (P && !G && !me) parent(1).catch(() => {}); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) run(() => act[b.dataset.a](b.dataset.v, b)); });
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset.c) return run(() => change[t.dataset.c](t.dataset.v, t));
  if (t.id === 'range') $('#dates').hidden = t.value !== 'dates'; if (t.id === 'kname') run(() => edit(P.cur, { name: t.value }));
  if (t.id === 'photo' && t.files[0]) run(async () => { const m = await createImageBitmap(t.files[0]).catch(() => { throw new Error('אי אפשר לפתוח את התמונה הזאת'); }), s = Math.min(m.width, m.height), c = Object.assign(document.createElement('canvas'), { width: 400, height: 400 }); c.getContext('2d').drawImage(m, (m.width - s) / 2, (m.height - s) / 2, s, s, 0, 0, 400, 400); const b = await new Promise(y => c.toBlob(y, 'image/jpeg', .88)); await call('setPhoto', P.cur, new Uint8Array(await b.arrayBuffer())); await parent(1); });
});
document.addEventListener('input', e => { if (e.target.matches('.wadd')) drawSug(boxOf(e.target)); if (e.target.matches('.wfind')) { const W = viewOf(e.target); W.find = e.target.value; sift(e.target.closest('.grid'), W); } });
document.addEventListener('paste', e => { // רשימה שמועתקת עם שורה לכל מילה
  const t = e.clipboardData?.getData('text') || ''; if (!e.target.matches('.wadd') || !/[\n,;]/.test(t.trim())) return; e.preventDefault(); const m = Learn.parse(BASE, t); run(() => m.add.length || m.miss.length ? addWords(boxOf(e.target), m.add, m.miss) : toast('לא נמצאו כאן מילים באנגלית'));
});
function typeWord(e) { // מקלדת בשורת ההקלדה
  const t = e.target, x = boxOf(t); if (e.key === 'Enter') e.preventDefault(); if (t.matches('.wown')) return e.key === 'Enter' && run(() => act.wown(0, t)); if (t.matches('.whe')) return e.key === 'Enter' && run(() => act.whe(t.dataset.v, t));
  const W = stateOf(x.dataset.o), n = W.sug.length; if (e.key === 'Escape') { t.value = ''; return drawSug(x); }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (n) { e.preventDefault(); W.on = (W.on + (e.key === 'ArrowDown' ? 1 : W.on < 0 ? 0 : -1) + n) % n; drawSug(x, 1); } return; }
  if (e.key === 'Enter' && t.value.trim()) run(() => W.many ? act.wmany(0, t) : W.on >= 0 ? act.wpick(W.on, t) : x.querySelector('[data-a="wmine"]') && !W.sug.some(w => w.exact) ? act.wmine(0, t) : 0);
}
document.addEventListener('keydown', e => {
  if (e.target.closest?.('.wbox') && e.target.tagName === 'INPUT' && e.target.type === 'text' && !e.isComposing) return typeWord(e);
  if (e.ctrlKey || e.metaKey || e.altKey) return; const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if (dlg.open) { if ($('.pins')) { if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('x'); } else if (e.key === 'Enter' && e.target.id === 'kidname') { e.preventDefault(); run(act.dokid); } return; }
  if (e.key === 'Enter' && e.target.id === 'c2') return run(act.dosetup); if (typing || !G) return;
  const z = letterOf(e); if (z && (G.grid || G.q?.type === 'type')) { if (z === 'back') e.preventDefault(); return abc(z); }
  if (G.q?.type === 'build' && !G.q.sep && z) { const c = $$('.chips button:not(.used)').find(b => b.dataset.v.toLowerCase() === z); if (c) tok(c); return; }
  if (G.q?.type === 'choice' && /^[1-4]$/.test(e.key)) $$('.opts .opt')[+e.key - 1]?.click();
  if (e.key === ' ' && G.q?.audio && e.target.tagName !== 'BUTTON') { e.preventDefault(); ear(); }
});
// הגיבוי הביא משהו ממחשב אחר, או הסתיים. מסך שאפשר לרענן בלי להפריע מתעדכן
api.onSync(s => run(async () => { if (me) { if (s.changed) { stale = 1; if (!G) renew(); } return; } if (dlg.open || G || me) return; if (P?.tab === 'set') return parent(1); if (!s.busy && s.changed && !P && $('.house')) await login(); }));
boot().catch(e => { scrollTo(0, 0); app.innerHTML = `<main class="scene login"><section class="board"><h2>התוכנה לא נטענה</h2><p>${esc(e.message)}</p></section></main>`; });
