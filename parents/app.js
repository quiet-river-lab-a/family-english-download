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
const mediaOf = m => api.file ? api.file(m.pack, m.file) : `pack/${encodeURIComponent(m.pack)}/${encodeURIComponent(m.file)}`; // api.file, api.voice ו-api.say קיימים רק בדפדפן
const itemPic = o => o.img ? `<img class="a" alt="" src="${esc(mediaOf(o.img))}">` : o.pic ? pic(o.pic) : '';
let BASE, me, G, P, stale;

/* ---------- קול ---------- */
const player = new Audio();
const mine = () => Voices.of(me?.kid); // הקול והקצב של הילד שמשחק
const urlOf = (t, aud) => aud ? mediaOf(aud) : `voice?v=${mine().v}&t=` + encodeURIComponent(t);
const ready = new Map(); // הקול אחרי חיזוק וחידוד, מוכן להשמעה
function loud(t, aud) {
  const u = urlOf(t, aud), old = ready.get(u); if (old) { ready.delete(u); ready.set(u, old); return old; }
  const p = strong(u, aud ? 44100 : 24000, !aud && Voices.voice(mine().v).crisp, t, aud).catch(() => u); // אם החיזוק נכשל, נשמע הקול הרגיל
  ready.set(u, p); p.then(r => { if (r === u && ready.get(u) === p) ready.delete(u); });
  if (ready.size > 60) { const [k, v] = ready.entries().next().value; ready.delete(k); v.then(r => r !== k && r !== player.src && URL.revokeObjectURL(r)); }
  return p;
}
async function strong(u, rate, crisp, t, aud) { // בדפדפן ההקלטה מגיעה מ-api.voice, ובתוכנה מהכתובת. later: הקול שנבחר עוד יורד, ובינתיים זה הקול הראשון
  const own = api.voice && t && !aud, b = own && await api.voice(t, mine().v), r = own ? b && new Response(b) : await fetch(u); if (!r?.ok) throw new Error('no voice');
  if (r.headers.get('x-voice') === 'later') { crisp = false; ready.delete(u); }
  const a = await new OfflineAudioContext(1, 1, rate).decodeAudioData(await r.arrayBuffer()); if (a.duration > 60) return u;
  const x = new Float32Array(a.length); for (let c = 0; c < a.numberOfChannels; c++) { const d = a.getChannelData(c); for (let i = 0; i < d.length; i++) x[i] += d[i] / a.numberOfChannels; }
  return URL.createObjectURL(new Blob([Voice.wav(Voice.shape(x, rate, crisp), rate)], { type: 'audio/wav' }));
}
let playing = 0;
async function play(t, aud, rate) { // מחזיר true כשההשמעה הסתיימה, false כשאין קול
  const n = ++playing; player.pause(); api.say?.();
  const src = await loud(t, aud); if (n !== playing) return true; player.defaultPlaybackRate = rate || Voices.speed(mine().s).rate; // גובה הקול נשמר גם כשהקצב משתנה
  const heard = await new Promise(yes => {
    const end = ok => { if (n === playing) { player.onended = player.onerror = null; } yes(ok); };
    player.onended = () => end(true); player.onerror = () => end(false); player.src = src; player.play().catch(e => end(e.name === 'AbortError'));
  });
  return heard || n !== playing || !api.say ? heard : api.say(t, player.defaultPlaybackRate); // בדפדפן: למה שאין לו הקלטה יש קול של הדפדפן
}
const hush = () => { playing++; player.pause(); api.say?.(); };
const warm = q => { if (!me?.sound) return; const t = q.audio || q.say; if (t) loud(t, q.aud); };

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
  hush(); me = G = P = null; kids ??= await call('out'); if (api.web && !webHouse()) return gate(); const B = await call('backup');
  scrollTo(0, 0); app.innerHTML = `<main class="scene login">${land}<h1>אנגלית למשפחה</h1><p>${kids.length ? 'מי נכנס עכשיו?' : 'עוד אין כאן ילדים. מוסיפים אותם דרך דלת ההורים'}</p>
<div class="house ${kids.length > 5 ? 'many' : ''}"><svg class="roof" viewBox="0 0 600 120" aria-hidden="true"><path d="M430 14h46v70h-46z" fill="#b93c29"/><path d="M424 6h58v14h-58z" fill="#fff"/><path d="M90 24h420l90 96H0z" fill="#0f5561"/><path d="M372 24h138l90 96H372z" fill="#0a3f49"/><path d="M66 50h468M40 78h520M16 103h568" stroke="#ffffff1f" stroke-width="4"/></svg>
<div class="wall"><div class="wins">${kids.map(k => `<button class="win" data-a="enter" data-v="${k.id}" data-n="${esc(k.name)}" data-l="${k.locked ? 1 : ''}"><span class="glass">${faceOf(k)}</span><span class="nm">${esc(k.name)}${k.locked ? lock : ''}</span></button>`).join('')}</div>
<div class="ground"><div class="bush">${bush}</div><button class="door" data-a="door"><i></i>הורים<small id="doornote">כניסה עם קוד</small></button><div class="bush">${bush}</div></div></div></div><div class="path" style="height:34px"></div>${B.old ? '<p class="late">הגיבוי לא התעדכן יותר משבועיים. כדאי שהורה ייכנס להגדרות</p>' : ''}${api.web ? webBar() : ''}</main>`;
  if (api.web) webState(); seeUpd();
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
const keepSound = () => { try { localStorage['sound-' + me.kid.id] = me.sound ? '1' : '0'; } catch { /* נשמר רק עד היציאה */ } };
// ההורה שינה משהו ממכשיר אחר בזמן שהילד בפנים. נטען במסך הבית, לא באמצע משחק
// מצב רגוע: אותם משחקים בלי שעון. לכל ילד בנפרד, ונשמר במחשב הזה
const TIMED = ['race', 'fall', 'pop'], calm = v => { const k = 'calm-' + me.kid.id; try { if (v !== undefined) localStorage[k] = v ? '1' : '0'; return localStorage[k] === '1'; } catch { return me.calm = v ?? me.calm; } };
function calmTap(b) { const on = !calm(); calm(on); b.setAttribute('aria-pressed', on); if (G?.g === 'race') { clockSet(); b.previousElementSibling.outerHTML = G.bar(); } $('.sky')?.classList.toggle('still', on); toast(on ? 'בלי שעון, בקצב שלך' : 'השעון חזר'); }
function renew() { stale = 0; const m = me; call('mine').then(r => { if (me !== m || G) return stale = 1; Object.assign(me, r, { ix: Learn.index(BASE, r.packs) }); home(); }).catch(() => {}); }
function think() { me.an = Learn.analyze(me.log, me.ix, me.trial ? { fix: me.trial } : {}); me.lv = me.trial ? { all: 0, by: {} } : Learn.level(me.an, me.kid); me.cx = { ix: me.ix, an: me.an, kid: me.kid, today: today(), sound: me.sound, usedEx: me.cx?.usedEx, bins: me.cx?.bins }; if (G?.up) me.cx = Learn.reachUp(me.cx, G.g); }

/* ---------- בחירת קול וקצב ---------- */
const voicePick = c => `<div class="voices">${Voices.LIST.map(v => `<button data-a="vset" data-v="${v.id}" aria-pressed="${v.id === c.v}">${pic(v.fig)}<b>${v.name}</b><small>${v.about}</small></button>`).join('')}</div>
<div class="speeds">${Voices.SPEEDS.map(s => `<button data-a="sset" data-v="${s.id}" aria-pressed="${s.id === c.s}">${pic(s.fig)}<b>${s.name}</b></button>`).join('')}</div><p class="vnote" role="status"></p>`;
let vtick;
function voicesBox() {
  box(`<h2>איזה קול הכי ברור לך?</h2><p>לוחצים כדי לשמוע. אפשר להחליף בכל פעם</p>${voicePick(mine())}<div class="acts"><button class="main" data-a="vdone">זה הקול שלי</button></div>`); dlg.classList.add('wide');
  dlg.onclose = () => { dlg.classList.remove('wide'); dlg.onclose = null; clearInterval(vtick); hush(); if (me && !G) home(); }; voiceNote();
}
// דוגמה מהקובץ הקטן שבא עם התוכנה, ולכן נשמעת גם לפני שהקול ירד
async function taste(c) {
  const n = ++playing, v = Voices.voice(c.v), u = `voices/${v.id}.ogg`; player.pause(); if (!ready.has(u)) ready.set(u, strong(u, 24000, v.crisp).catch(() => u));
  const src = await ready.get(u); if (n !== playing) return; player.defaultPlaybackRate = Voices.speed(c.s).rate; player.onended = player.onerror = null; player.src = src; player.play().catch(() => {});
}
async function setVoice(p) {
  const kid = dlg.open && me.kid, k = kid || P.D.kids.find(x => x.id === P.cur), c = Voices.of({ voice: { ...k.voice, ...p } }); k.voice = c;
  $$('.voices button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === c.v))); $$('.speeds button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === c.s))); taste(c);
  if (kid) { await call('myVoice', p); voiceNote(); } else await call('editKid', k.id, { voice: p });
}
function voiceNote() { // כמה כבר ירד מהקול שנבחר
  clearInterval(vtick); let tried = Date.now(); const stop = () => clearInterval(vtick);
  const look = async () => {
    const e = $('.vnote'); if (!e || !me || !api.voices) return stop(); let again = false; if (Date.now() - tried > 15000) { tried = Date.now(); again = true; }
    const v = Voices.voice(mine().v), s = (await call('voices', again))[v.id], part = s?.total ? `, ${Math.floor(s.done / s.total * 100)} אחוז` : '';
    e.textContent = !s || s.ready ? '' : s.error === 'disk' ? 'אין מספיק מקום במחשב, ולכן בינתיים נשמע הקול הרגיל' : s.error ? 'הקול יירד כשתהיה רשת. בינתיים נשמע הקול הרגיל' : `הקול של ${v.name} יורד עכשיו${part}. בינתיים נשמע הקול הרגיל`;
    if (!s || s.ready) stop();
  };
  vtick = setInterval(look, 1000); look();
}

/* ---------- בית הילד ---------- */
const VIEWS = [['', 'כל המשחקים'], ['fit', 'רק מה שמתאים לי'], ['noeasy', 'בלי הקלים'], ['nohard', 'בלי הקשים']];
function viewNow(v) { const k = 'view-' + me.kid.id; try { if (v !== undefined) localStorage[k] = v; return localStorage[k] || ''; } catch { return me.view = v ?? me.view ?? ''; } }
function home() {
  flush(); hush(); clearInterval(G?.tick); G = null; if (stale) renew(); think(); if (me.trial) return trialHome(); const k = me.kid, mineBig = (me.games || []).filter(Big.fits), seen = new Set(Learn.visible(me.cx, [...Object.keys(GAMES).filter(g => k.skills[GAMES[g].s] && (GAMES[g].s !== 'l' || me.sound)), ...Learn.classics(me.cx), ...mineBig.map(c => c.id)]).games), shown = Object.keys(GAMES).filter(g => seen.has(g)), old = Object.keys(Learn.CLASSIC).filter(g => seen.has(g)), open = Learn.open(me.cx).filter(g => seen.has(g)), hero = open.length ? Learn.best(me.cx, open, me.log) : '';
  // הילד רואה את כל מה שההורה בחר להציג, ובלי בחירה את הכול, ומסומן מה מתאים לדרגה שלו, מה מתחתיה ומה מעליה. fit ב-learn.js קובע
  const fitOf = g => Learn.fit(me.cx, g), bigs = mineBig.filter(c => seen.has(c.id)), by = f => [...shown, ...f === 'now' ? [] : old].filter(g => fitOf(g) === f && (f !== 'now' || g !== hero)), bigBy = f => bigs.filter(c => fitOf(c.id) === f);
  const lift = new Set(Learn.weak(me.cx).slice(0, 2).map(x => by('now').find(g => GAMES[g].s === x.s && Learn.partOf(g) === x.kind)).filter(Boolean)); // משחק שמחזק נקודת תורפה, ולכן מעלה את הדרגה הכי מהר
  const TAG = { easy: 'קליל בשבילך', hard: 'מעל הדרגה שלך' }, kinds = new Set([...seen].map(fitOf)), VW = VIEWS.filter(([v]) => !v || kinds.size > 1 && (v === 'fit' ? kinds.has('now') : kinds.has(v === 'noeasy' ? 'easy' : 'hard'))), was = viewNow(), view = VW.some(x => x[0] === was) ? was : '', hides = { fit: ['easy', 'hard'], noeasy: ['easy'], nohard: ['hard'] }[view] || [];
  const tile = (g, big, f) => { const x = Learn.gameOf(g), tag = TAG[f] || (lift.has(g) ? 'כאן עולים דרגה מהר' : ''); return `<button class="tile ${big ? 'hero' : ''} ${DARK[g] ? 'dark' : ''} ${f || ''}" style="--c:${COLORS[g]}" data-a="game" data-v="${g}">${big ? `<div><span>בשבילך עכשיו</span><b>${x.n}</b><span>${x.d}</span><i class="go" style="font-style:normal">מתחילים</i></div>` : `<b>${x.n}</b><span>${x.d}</span>`}<span class="art" style="padding-inline:0">${sceneSvg(g)}</span>${tag ? `<em class="tag ${f || 'up'}">${tag}</em>` : ''}</button>`; };
  const part = (f, n) => { const l = by(f), b = bigBy(f); return hides.includes(f) || !l.length && !b.length ? '' : `<h2 class="kind">${n}</h2>${l.length ? `<div class="tiles small">${l.map(g => tile(g, 0, f)).join('')}</div>` : ''}${b.map(Big.tile).join('')}`; }, now = by('now');
  const boss = [...'rlw'].filter(s => k.skills[s] && me.an.stage[s].ready && (s !== 'l' || me.sound)).map(s => `<button class="tile boss" data-a="boss" data-v="${s}">${pic('trophy')}<div><b>האתגר הגדול ב${SKILLS[s]}</b><span>${me.ix.stages[me.an.stage[s].n - 1].exam[s] ? 'טקסט חדש ועשר שאלות' : 'עשר שאלות'}, ומי שמצליח עובר לשלב הבא</span></div></button>`).join('');
  const suits = old.filter(g => fitOf(g) === 'now'), classic = suits.length ? `<h2 class="kind">משחקים קלאסיים</h2><div class="tiles small trio">${suits.map(g => tile(g)).join('')}</div>` : '';
  const ws = Learn.uniq([...'rlw'].flatMap(s => [...me.an.rec[s].values()]).filter(x => x.ok && x.id[0] === 'w' && me.ix.items.has(x.id)).sort((a, b) => b.at - a.at), x => x.id);
  scrollTo(0, 0); app.innerHTML = `<main class="scene kid">${land}<div class="wrap"><div class="top"><span class="av">${faceOf(k)}</span><h1>שלום, ${esc(k.name)}</h1>${me.lv.all ? `<button class="pill rank" data-a="ladder">${pic('rocket')}דרגה ${me.lv.all}${me.lv.open.length ? ', עוד מתגלה' : ''}</button>` : ''}${api.web ? '<button class="pill" id="saved" data-a="websync" role="status"></button>' : ''}<button class="pill ${me.sound ? '' : 'off'}" data-a="sound" aria-pressed="${me.sound}">${me.sound ? 'הקול פועל' : 'משחקים בשקט'}</button>${me.sound && api.myVoice ? `<button class="pill mine" data-a="voices">${pic(Voices.voice(mine().v).fig)}הקול שלי</button>` : ''}<button class="pill" data-a="out">החלפת משתמש</button></div>
<div class="tiles n1">${boss}${hero ? tile(hero, 1) : ''}</div>
${VW.length > 1 ? `<div class="show" role="group" aria-label="אילו משחקים להראות">${VW.map(([v, n]) => `<button data-a="view" data-v="${v}" aria-pressed="${v === view}">${n}</button>`).join('')}</div>` : ''}
${classic}${now.length < 6 ? (now.length ? `<div class="tiles small">${now.map(g => tile(g)).join('')}</div>` : '') : Object.entries({ r: 'קוראים', l: 'מקשיבים', w: 'כותבים' }).map(([s, n]) => [n, now.filter(g => GAMES[g].s === s)]).filter(x => x[1].length).map(([n, l]) => `<h2 class="kind">${n}</h2><div class="tiles small">${l.map(g => tile(g)).join('')}</div>`).join('')}${bigBy('now').map(Big.tile).join('')}${part('hard', 'מעל הדרגה שלך')}${part('easy', 'קלילים, בשביל הכיף')}
<section class="shelf"><h2>האוסף שלי${ws.length ? `, ${ws.length} עד עכשיו` : ''}</h2>${ws.length ? `<ul>${ws.slice(0, 24).map(x => { const i = me.ix.items.get(x.id); return `<li><button data-a="word" data-v="${esc(i.id)}">${itemPic(i) || `<span class="txtw">${esc(i.he)}</span>`}<b class="en">${esc(i.en)}</b></button></li>`; }).join('')}</ul>` : '<p>כל מילה שתופסים במשחק נכנסת לכאן</p>'}</section></div></main>`; if (api.web) webState();
}

/* ---------- סבב ---------- */
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const srcOf = id => { const p = Learn.live(me.kid).filter(s => me.ix.sources[s]?.items.includes(id)); return p.find(s => me.kid.packs[s].focus) || p[0] || 'base'; };
function write(q, ok, x, help) {
  const src = q.src || srcOf(q.id), e = { r: G.r, k: q.g, g: G.g, s: q.s, i: q.id, src, st: src === 'base' || q.fin ? q.it?.stage : q.st, f: q.fin, hd: q.fin ? undefined : q.hd, ok, q: q.gap ? Learn.plain(q.gap.replace(/\[[^\]]+\]/, '____')) : q.askHe ? q.ask : q.en, a: q.ans, x, h: help, ms: Date.now() - G.t0 };
  me.log.push({ ...e, d: today(), t: new Date().toISOString() });
  call('answer', e).catch(z => toast(z.message)); if (ok) G.good++; G.total++; const was = me.an; const r0 = me.lv.all; think(); if (r0 && me.lv.all > r0) G.rise = me.lv.all; if (!was.rec[q.s].get(q.id)?.done && me.an.rec[q.s].get(q.id)?.done) G.won.push(q.it);
}
const note = (k, i) => { const e = { r: G.r, k, g: G.g, i }; me.log.push({ ...e, d: today(), t: new Date().toISOString() }); call('answer', e).catch(z => toast(z.message)); think(); };
// יציאה באמצע שאלה שכבר טעו בה: הטעות נרשמת ולא נעלמת
function flush() { if (G?.q && !G.done && G.x?.length && G.g !== 'pairs') { G.done = 1; write(G.q, false, G.x, G.help); } }
function start(g) {
  hush(); clearInterval(G?.tick); think(); G = { g, r: rid(), i: 0, good: 0, total: 0, won: [], met: new Set(), seen: new Set(), r0: me.lv.all, up: !me.trial && (Learn.CLASSIC[g] ? Learn.fit(me.cx, g) === 'hard' : !Learn.open(me.cx).includes(g)) }; if (G.up) me.cx = Learn.reachUp(me.cx, g); // משחק שמעל הדרגה נפתח בשלב הראשון שלו
  if (Learn.CLASSIC[g]) return Classic.start(g);
  if (g === 'pairs') return pairs(); if (g === 'race') return race(); if (g === 'mem') return mem(); if (g === 'cross') return crossword();
  if (g === 'sort') { const z = Learn.sorts(me.cx); if (!z) return home(); me.cx.bins = z.bins; G.bins = Object.fromEntries(z.bins.map(b => [b.id, []])); G.items = z.items; return next(); }
  if (g === 'story' || g === 'tale') return story(Learn.talesFor(me.cx, g)[0]);
  G.items = Learn.round(me.cx, g); if (!G.items.length) return home(); next();
}
function boss(s) { hush(); think(); G = { g: 'boss', s, r: rid(), i: 0, good: 0, total: 0, won: [], met: new Set(), r0: me.lv.all, fixed: Learn.final(me.cx, s) }; const t = G.fixed[0]?.tale; if (!t) return next(); G.tale = t; G.src = t.src; read(t, s === 'r'); }
const count = () => (G.items || G.fixed).length;
function shell(b, bar) {
  scrollTo(0, 0); app.innerHTML = `<main class="scene play">${land}<div class="top wrap"><button class="pill" data-a="home">יציאה</button>${bar || `<div class="dots" role="img" aria-label="התקדמות במשחק">${Array.from({ length: Math.min(30, G.items || G.fixed ? count() : 0) }, (_, i) => `<i class="${i < G.i ? 'on' : ''}"></i>`).join('')}</div>`}${TIMED.includes(G.g) ? `<button class="pill calm" data-a="calm" aria-pressed="${calm()}">בלי שעון</button>` : ''}<span class="av" style="width:48px;height:48px">${faceOf(me.kid)}</span></div>${G.g === 'rank' ? `<div class="climb">${towerStrip()}<section class="board">${b}</section></div>` : `<section class="board">${b}</section>`}</main>`;
}
const say = '<p class="say" role="status"></p>';
function next() {
  if (G.back) return G.back(); if (G.g === 'race') return raceNext();
  if (G.i >= count()) return end(); let q;
  if (G.fixed) q = G.fixed[G.i];
  else {
    hunt(); const it = G.items[G.i], s = GAMES[G.g].s, st = me.an.stage, x = me.an.rec[s].get(it.id), seen = 'rwl'.split('').some(z => me.an.rec[z].has(it.id));
    const probing = srcOf(it.id) === 'base' && me.an.probe(s, it.stage) === 'open', sure = (me.an.lv[s]?.place || 0) > 2; // מי שכבר יודע הרבה נשאל קודם, ורואה את המילה רק אם לא ידע אותה
    if (G.hunt !== it.id && it.kind !== 'sent' && it.kind !== 'quest' && !G.met.has(it.id) && !['sort', 'type', 'fix'].includes(G.g) && (!seen && !me.an.met.has(it.id) && !probing && !sure || x && !x.done && x.bad >= (sure && !me.an.met.has(it.id) ? 1 : 3) && !x.lastOk || it.kind === 'rule' && !me.an.met.has(it.id))) return meet(it);
    q = it.tale ? it : Learn.ask(me.cx, it, G.g);
  }
  show(q); const n = (G.fixed || G.items)[G.i + 1]; if (n && G.fixed) { if (!n.tale) warm(n); } else if (n && me.sound && (n.kind === 'word')) loud(n.en, n.aud);
}
function hunt() { // כשעוד לא ברור מה הילד יודע, השאלה הבאה נבחרת לפי מה שענה עד עכשיו
  if (G.at === G.i) return; G.at = G.i; const z = Learn.seek(me.cx, G.g, G.seen); if (z) { G.items[G.i] = z; G.hunt = z.id; }
}
function meet(it) { // היכרות עם פריט חדש, או מבט נוסף על פריט שלא מצליח
  G.met.add(it.id); note('meet', it.id); G.q = null;
  if (it.kind === 'rule') return shell(`<h2>${esc(it.he)}</h2><div class="explain">${esc(it.explain)}</div><div class="exs">${it.list.slice(0, 3).map(e => `<p>${gapFill(e.en, 1)}<small>${esc(e.he)}</small></p>`).join('')}</div><button class="next" data-a="go">הבנתי, משחקים</button>`);
  const w = it.kind === 'sound' ? it.kw.slice(0, 3).map(k => [k, me.ix.word(k)]) : null;
  shell(w ? `<div class="meet"><h2>${it.en.length === 1 ? 'מכירים אות' : 'מכירים צירוף אותיות'}</h2><div class="bigen">${it.en.length === 1 ? esc(it.en.toUpperCase()) + ' ' : ''}${esc(it.en)}</div><p class="cap">הצליל: ${esc(it.he)}</p><div class="kws">${w.map(([k, o]) => `<div>${o?.pic ? pic(o.pic) : ''}${en(k)}${o ? `<br>${esc(o.he)}` : ''}</div>`).join('')}</div></div>`
    : `<div class="meet"><h2>מילה חדשה</h2><div class="pic" ${itemPic(it) ? '' : 'hidden'}>${itemPic(it)}</div><div class="bigen">${esc(it.en)}</div><p class="cap">${esc(it.he)}</p>${it.when ? `<p>${esc(it.when)}</p>` : ''}${it.ex?.[0] ? `<p class="gapline" style="font-size:22px">${gapFill(it.ex[0].en, 1)}</p>${it.ex[0].he ? `<p>${esc(it.ex[0].he)}</p>` : ''}` : ''}</div>`);
  $('.board').insertAdjacentHTML('beforeend', `<div class="acts" style="justify-content:center;margin:14px 0 0">${me.sound ? `<button class="sub" data-a="hearit">להשמיע</button>` : ''}<button class="next" data-a="go">הבנתי</button></div>`);
  G.hear = async () => { if (w) { for (const [k] of w) { const n = playing; if (!await play(k) || playing !== n + 1) break; } } else play(it.en, it.aud); }; if (me.sound) G.hear();
}
const heb = t => /[\u05d0-\u05ea]/.test(t) ? 'dir="rtl" style="direction:rtl"' : ''; // שאלה שההורה כתב בעברית
const examEar = q => G.fixed && G.s === 'l' && q.tale; // באתגר השמיעה שומעים שוב, אבל לא רואים את הטקסט
const gapFill = (t, on) => { const m = /^([^\[]*)\[([^\]]+)\](.*)$/s.exec(t); return m ? `${esc(m[1])}${on ? `<b>${esc(m[2])}</b>` : '<i id="hole">&nbsp;</i>'}${esc(m[3])}` : esc(t); };
function show(q) {
  Object.assign(G, { q, x: [], done: 0, help: 0, pos: 0, found: 0, miss: 0, wait: 0, t0: Date.now() }); let h = q.title ? `<h2>${esc(q.title)}</h2>` : '';
  const cap = q.he2 && !(q.type === 'choice' && q.opts[0].he) ? `<p class="cap">${esc(q.he2)}</p>` : '', P1 = itemPic(q); if (P1) h += `<div class="pic">${P1}</div>`;
  if (q.audio) h += `<button class="ear" data-a="ear" aria-label="להשמיע שוב">${spk}</button><button class="sub again" data-a="slowly">שוב, לאט</button><p id="txt"></p>`;
  if (q.big) h += `<div class="bigen">${esc(q.big)}</div>`; if (q.bigHe) h += `<div class="bigen" style="direction:rtl;font-size:52px">${esc(q.bigHe)}</div>`;
  if (q.line) h += `<p class="gapline" id="line">${esc(q.line)}</p>${q.flash ? '<button class="sub" id="peek" data-a="flash" hidden>להציץ שוב</button>' : ''}`;
  if (q.type === 'spot') h += `<div class="spot">${q.toks.map((k, i) => `<button data-a="spot" data-v="${i}">${esc(k.v)}</button>`).join('')}</div>${cap}<div id="fixes"></div>`;
  if (q.type === 'type') h += `${cap}<div class="slots abc ${q.tokens.length > 9 ? 'long' : ''}">${q.tokens.map((c, i) => q.given?.includes(i) ? `<i class="f">${esc(c)}</i>` : '<i></i>').join('')}</div>${keys}`;
  if (q.gap) h += `<p class="gapline">${gapFill(q.gap)}</p>`; if (q.gapWord !== undefined) h += `<p class="gapline w">${esc(q.gapWord).replace('\u0000', '<i id="hole">&nbsp;</i>')}</p>`;
  if (q.ask) h += `<p class="q" ${heb(q.ask)}>${esc(q.ask)}</p>${q.askHe ? '<p id="help"><button class="sub" data-a="help" style="margin-top:8px">עזרה בעברית</button></p>' : ''}`;
  if (!['spot', 'type'].includes(q.type)) h += cap; if (q.lift) h += '<p id="help"><button class="sub" data-a="lift">עזרה בעברית</button></p>';
  if (q.type === 'choice') h += `<div class="opts ${q.wide ? 'wide' : ''} ${q.bins ? 'bins' : ''} ${q.sky ? 'sky' : ''} ${q.sky && calm() ? 'still' : ''} ${q.quick ? 'fast' : ''} ${q.opts.length > 4 && !q.wide && !q.sky && !q.bins ? 'many' : ''}">${q.opts.map((o, i) => `<button class="opt ${o.he && !o.en ? 'he' : ''}" data-a="pick" data-v="${i}">${itemPic(o)}${o.en ? `<span ${heb(o.en)}>${esc(o.en)}</span>` : ''}${o.he ? `<small>${esc(o.he)}</small>` : ''}${q.bins ? `<span class="in">${G.bins[o.v].map(w => `<b>${esc(w)}</b>`).join('')}</span>` : ''}</button>`).join('')}</div>`;
  if (q.type === 'build') h += `<div class="slots">${q.tokens.map(() => '<i></i>').join('')}</div><div class="chips">${q.chips.map(t => `<button class="${q.sep ? 't' : ''}" data-a="tok" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
  if (q.type === 'order') h += `<div class="list">${Learn.mix(q.tokens.map((t, i) => [t, i])).map(([t, i]) => `<button class="opt" data-a="ord" data-v="${i}">${esc(t)}</button>`).join('')}</div>`;
  h += say; if (q.rule) h += '<button class="sub" data-a="rule">תזכורת לכלל</button>'; if (examEar(q)) h += '<p id="txt"></p><button class="sub" data-a="tell">לשמוע שוב</button>'; else if (G.tale && (!G.fixed || q.tale)) h += `<p class="tale" id="back" hidden></p><button class="sub" data-a="back">${G.fixed ? 'לחזור לטקסט' : 'להציץ בסיפור'}</button>`;
  if (!q.audio && q.audioHint && me.sound && me.kid.skills.l) h += '<button class="sub" data-a="hint">לשמוע את המילה</button>';
  shell(h, G.bar?.()); if (q.audio) ear(q.quick ? Voices.speed(mine().s).rate * 1.15 : undefined); if (q.flash) flash();
}
function flash() { // המשפט נראה לזמן קצר, ואז נעלם. אפשר להציץ שוב
  const q = G.q, e = $('#line'), b = $('#peek'); if (!e) return; e.classList.remove('gone'); b.hidden = true; clearTimeout(G.blink); G.blink = setTimeout(() => { if (G?.q === q && !G.done) { e.classList.add('gone'); b.hidden = false; } }, q.flash);
}
async function ear(rate) { const q = G.q; if (!q?.audio) return; if (!await play(q.audio, q.aud, rate) && G?.q === q && !G.done) { G.mute = 1; const e = $('#txt'); if (e) e.innerHTML = `הקול לא זמין כרגע, אז הנה המילה כתובה: ${en(q.audio)}`; } }
const good = ['נכון מאוד', 'יפה, הצלחת', 'בדיוק ככה', 'מצוין'];
async function won() {
  const g = G, q = G.q; G.done = 1; if (!G.mute) write(q, !G.x.length, G.x, G.help); G.mute = 0;
  if (q.bins) G.bins[q.ans].push(q.en); $('.say').textContent = G.x.length && q.why ? q.why : good[Math.random() * 4 | 0] + (q.after ? '. ' + q.after : ''); const h = $('#hole'); if (h) h.textContent = q.ans; if (q.lift && $('#help')) $('#help').textContent = q.lift; $('#line')?.classList.remove('gone'); if ($('#peek')) $('#peek').hidden = true;
  if (G.rise) { const n = G.rise; G.rise = 0; $('.say').innerHTML = `<b class="upped">דרגה ${n}!</b>`; }
  const wait = new Promise(y => setTimeout(y, G.g === 'race' ? 400 : G.x.length && q.why ? 2600 : q.after && q.type === 'build' ? 2000 : q.type === 'spot' ? 1700 : 950));
  if (me.sound && q.say) await Promise.race([play(q.say, q.aud), new Promise(y => setTimeout(y, 5000 / Voices.speed(mine().s).rate))]); await wait;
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
  if (G?.key) return G.key(c); if (G?.grid) return ink(c); const q = G?.q; if (q?.type !== 'type' || G.done || G.wait) return; const S = $$('.slots i'), empty = S.findIndex(i => !i.textContent);
  if (c === 'back') { const i = S.findLastIndex(z => z.textContent && !z.classList.contains('f')); if (i >= 0) S[i].textContent = ''; return; }
  if (empty < 0) return; S[empty].textContent = c; if (S.some(i => !i.textContent)) return;
  const bad = S.filter((i, k) => i.textContent.toLowerCase() !== q.tokens[k].toLowerCase()); if (!bad.length) { S.forEach((i, k) => { i.textContent = q.tokens[k]; i.className = 'f'; }); return won(); }
  G.x.push(S.map(i => i.textContent).join('')); G.miss = (G.miss || 0) + 1; G.wait = 1; const g = G; $('.slots').classList.add('shake'); $('.say').textContent = 'האותיות הירוקות במקום, ואפשר להשלים את השאר';
  S.forEach(i => { if (bad.includes(i)) i.classList.add('no'); else i.className = 'f'; });
  setTimeout(() => { if (G !== g || G.q !== q) return; G.wait = 0; $('.slots').classList.remove('shake'); bad.forEach(i => { i.textContent = ''; i.classList.remove('no'); }); if (G.miss > 1) { const k = S.indexOf(bad[0]); bad[0].textContent = q.tokens[k].toLowerCase(); bad[0].className = 'f'; if (bad.length === 1) { S.forEach((i, z) => i.textContent = q.tokens[z]); won(); } } }, 900);
}
function crossword() {
  const c = Learn.cross(me.cx); if (!c) { G.g = 'type'; G.items = Learn.round(me.cx, 'type'); return G.items.length ? next() : home(); }
  G.grid = c; G.hd = Learn.heatOf(me.cx, 'cross'); G.t0 = Date.now(); const own = {}; c.list.forEach((p, k) => { p.x0 = []; [...p.w].forEach((l, i) => { const id = p.d ? p.x + ',' + (p.y + i) : p.x + i + ',' + p.y; (own[id] ??= { l, in: [] }).in.push(k); (p.cells ??= []).push(id); }); }); G.own = own;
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
    p.ok = 1; p.cells.forEach(i => cellOf(i).classList.add('good')); $$('.clues button')[all.indexOf(p)].classList.add('done'); write({ g: 'cross', s: 'w', hd: G.hd, id: p.id, it: p.it, en: p.en, ans: p.en }, !p.x0.length, p.x0); G.t0 = Date.now(); $('.say').textContent = good[Math.random() * 4 | 0]; if (me.sound) play(p.en, p.it.aud);
  }
  if (all.every(p => p.ok)) { const g = G; $$('.cells .on, .cells .at').forEach(b => b.classList.remove('on', 'at')); $('.say').textContent = 'התשבץ מלא'; return setTimeout(() => { if (G === g) end(); }, 1500); }
  if (all[G.cur].ok) clue(all.findIndex(p => !p.ok));
}

/* ---------- קלפי זיכרון ---------- */
// מציאת זוג תלויה גם בזיכרון של המקום, ולכן היא לא נרשמת כתשובה נכונה או שגויה
function mem() {
  const tw = Math.random() < .6 && Learn.twins(me.cx, Twins), l = tw ? tw.l : Learn.cards(me.cx); if (!l) return home(); G.moves = 0; G.face = []; G.left = l.length; G.pairs = l.length;
  const big = t => `<span class="${t.length > 9 ? 'l3' : t.length > 7 ? 'l2' : ''}">${esc(t)}</span>`; G.cards = Learn.mix(l.flatMap(p => [{ p, t: big(p.en) }, { p, t: itemPic(p.other) || (p.other.en ? big(p.other.en) : `<small>${esc(p.other.he)}</small>`) }]));
  shell(`<h2>${tw ? tw.k === 'opp' ? 'זוג הוא שתי מילים הפוכות' : 'זוג הוא שתי מילים שאומרות כמעט אותו דבר' : 'הופכים שני קלפים, ומחפשים זוג'}</h2><div class="mem ${G.cards.length > 12 ? 'much' : ''}">${G.cards.map((c, i) => `<button data-a="flip" data-v="${i}" aria-label="קלף סגור"></button>`).join('')}</div>${say}`);
}
function flip(i, b) {
  if (G.face.length === 2 || b.classList.contains('up')) return; const c = G.cards[i], g = G; b.classList.add('up'); b.innerHTML = c.t; b.removeAttribute('aria-label'); G.face.push([c, b]); if (G.face.length < 2) return;
  G.moves++; const [[x, bx], [y, by]] = G.face;
  if (x.p === y.p) { [bx, by].forEach(z => z.classList.add('got')); G.face = []; note('mem', x.p.id); if (x.p.mate) note('mem', x.p.mate.id); $('.say').innerHTML = (x.p.it.kind === 'word' ? esc(x.p.it.he) + ' ' : '') + en(x.p.en) + (x.p.mate ? `, ${esc(x.p.mate.he)} ${en(x.p.mate.en)}` : ''); if (me.sound && x.p.it.kind === 'word') play(x.p.en, x.p.it.aud); if (!--G.left) setTimeout(() => { if (G === g) end(); }, 1600); return; }
  setTimeout(() => { if (G !== g) return; G.face.forEach(([, z]) => { z.classList.remove('up'); z.innerHTML = ''; z.setAttribute('aria-label', 'קלף סגור'); }); G.face = []; }, 1100);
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
  if (eyes) { shell(`${art}<h2 class="en" style="margin-top:14px;font-size:28px">${esc(t.title)}</h2>${test}<p class="tale">${para(t)}</p>${test ? '' : t.text.some(x => x.he) ? '<p class="heb" id="heb">לחיצה על משפט מציגה את התרגום שלו</p>' : me.sound && me.kid.skills.l ? '<p class="heb">לחיצה על משפט משמיעה אותו</p>' : ''}<div class="acts" style="justify-content:center;margin:14px 0 0"><button class="main" data-a="next">קראתי, אפשר לשאול</button></div>`); return; }
  shell(`${art}<h2 class="en" style="margin-top:14px;font-size:28px">${esc(t.title)}</h2>${test}<p>מקשיבים עד הסוף, ואז עונים</p><button class="ear" data-a="tell" aria-label="להשמיע את הסיפור">${spk}</button><p id="txt"></p><button class="main" data-a="next">הקשבתי, אפשר לשאול</button>`); tell();
}
async function tell() { const g = G, t = G.tale; for (let i = 0; i < t.text.length; i++) { const n = playing, e = $('#txt'); if (e) e.textContent = `משפט ${i + 1} מתוך ${t.text.length}`; if (t.text[i + 1] && !t.text[i + 1].audio) loud(t.text[i + 1].en); const ok = await play(t.text[i].en, t.text[i].audio && { pack: t.src, file: t.text[i].audio }); if (G !== g || playing !== n + 1) return; if (!ok) { if ($('#txt')) $('#txt').textContent = 'הקול לא זמין כרגע'; return; } } const e = $('#txt'); if (e) e.textContent = 'זה הסוף. אפשר לשמוע שוב'; }
function line(i) { if (G.fixed) return; const s = G.tale.text[i]; $$('.tale span').forEach(e => e.classList.toggle('now', e.dataset.v == i)); const h = $('#heb'), t = s.he || (h ? 'למשפט הזה אין תרגום' : ''); if (h) h.textContent = t; else if ($('.say')) $('.say').textContent = t; if (G.q) G.help = 1; if (me.sound && me.kid.skills.l) play(s.en, s.audio && { pack: G.src, file: s.audio }); }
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
  [L0, R].forEach(z => { z.classList.add('good'); z.disabled = true; }); write({ g: 'pairs', s: 'r', hd: p.hd, id: p.id, it: p.it, en: p.en, ans: p.en }, !p.x.length, p.x); G.t0 = Date.now(); p.ok = 1; $('.say').textContent = ''; if (me.sound && me.kid.skills.l && p.it.kind === 'word') play(p.en, p.it.aud);
  if (G.list.every(z => z.ok)) { const g = G; $('.say').textContent = 'כל הזוגות נמצאו'; setTimeout(() => { if (G === g) end(); }, 1300); }
}
const RACE = 12; // כמה מילים במרוץ בלי שעון
function clockSet() { G.until = calm() ? Infinity : Date.now() + 60000; if (calm()) G.stop = G.i + RACE; }
function race() {
  const w = () => Math.max(0, (G.until - Date.now()) / 600); G.bar = () => calm() ? `<div class="dots">${Array.from({ length: RACE }, (_, i) => `<i class="${i < RACE - (G.stop - G.i) ? 'on' : ''}"></i>`).join('')}</div>` : `<div class="clock"><i style="width:${w()}%"></i></div>`; G.items = []; G.seen = new Set(); clockSet();
  G.tick = setInterval(() => { if (calm()) return; const c = $('.clock i'); if (c) c.style.width = w() + '%'; if (Date.now() > G.until && (!G.q || !G.done)) { clearInterval(G.tick); G.x = []; end(); } }, 250); raceNext();
}
function raceNext() { if (calm() ? G.i >= G.stop : Date.now() > G.until) { clearInterval(G.tick); return end(); } if (!G.items[G.i]) { const last = G.items.at(-1)?.id; G.items.push(...Learn.pick(me.cx, 'race').sort((a, b) => (a.id === last) - (b.id === last))); } if (!G.items.length) return home(); hunt(); show(Learn.ask(me.cx, G.items[G.i], 'race')); }

/* ---------- הדרגה ---------- */
const SIGHTS = { 1: 'seedling', 4: 'deciduous-tree', 8: 'butterfly', 12: 'bird', 17: 'kite', 22: 'balloon', 28: 'cloud', 34: 'helicopter', 40: 'eagle', 46: 'rainbow', 52: 'airplane', 58: 'cloud', 64: 'satellite', 70: 'crescent-moon', 76: 'rocket', 82: 'ringed-planet', 88: 'star', 94: 'milky-way', 100: 'glowing-star' }, STEP = 44;
const towerStrip = () => `<div class="tw" aria-hidden="true"><div class="ts" style="height:${103 * STEP}px;--y:0">${Object.entries(SIGHTS).map(([n, p], i) => `<span class="sight ${i % 2 ? 'l' : ''}" style="bottom:${n * STEP}px">${pic(p)}</span>`).join('')}<div class="tb">${Array.from({ length: 100 }, (_, i) => `<i data-n="${100 - i}">${100 - i}</i>`).join('')}</div><span class="av me">${faceOf(me.kid)}</span></div></div>`;
function climbTo(n) { // מזיז את הדמות ואת המצלמה לדרגה
  const s = $('.ts'), v = $('.tw'); if (!s) return; const n1 = Math.max(1, Math.min(100, n)), y = n1 * STEP; s.style.setProperty('--at', y + 'px'); s.style.transform = `translateY(${Math.max(0, Math.min(103 * STEP - v.clientHeight, y - v.clientHeight * .38))}px)`;
  $$('.tb i').forEach(i => i.classList.toggle('lit', +i.dataset.n <= n1));
}
function ladderScreen() { // הדרגה של הילד, בלי השוואה לאף אחד אחר
  if (!me.lv.all) return home(); hush(); G = { g: 'rank', items: [] }; const L0 = me.lv, was = Learn.level({ score: Learn.analyze(me.log, me.ix, { hist: 1 }).days.find(d => [...'rlw'].some(s => me.kid.skills[s] && d[s])) || {} }, me.kid).all;
  G.bar = () => '<div class="floor"></div>'; shell(`<div class="pic" style="width:110px">${pic('glowing-star')}</div><h1>דרגה ${L0.all}</h1>${L0.open.length ? '<p style="font-size:20px;margin-top:8px">עוד לא גילינו עד כמה גבוה אפשר להגיע. ממשיכים לשחק!</p>' : ''}${was && was < L0.all ? `<p style="font-size:20px;margin-top:8px">התחלת בדרגה ${was}</p>` : ''}<div class="myranks">${Object.entries(L0.by).filter(x => x[1]).map(([s, v]) => `<div class="meter"><b>${SKILLS[s]}</b><span>${v}</span><div><i style="width:${v}%"></i></div></div>`).join('')}</div><div class="acts" style="justify-content:center;margin:22px 0 0"><button class="main" data-a="home">למשחקים</button></div>`, G.bar());
  requestAnimationFrame(() => requestAnimationFrame(() => climbTo(L0.all)));
}

/* ---------- סוף סבב ---------- */
function end() {
  clearInterval(G.tick); G.q = null; const now = me.lv.all, r0 = G.r0, up = now && now > (r0 || 0), b = G.fixed, pass = b && G.good / b.length >= me.ix.stages[(b[0].it.stage || 1) - 1].pass, w = Learn.uniq(G.won.filter(i => i && (i.kind === 'word' || i.kind === 'sound')), i => i.id);
  shell(`<div class="pic">${b ? pic(pass ? 'trophy' : me.kid.fig) : G.win ? pic('trophy') : faceOf(me.kid)}</div><h1>${b ? (pass ? (b[0].it.stage === me.ix.stages.length ? 'סיימת את כל המסלול!' : 'עברת לשלב הבא!') : 'כמעט! עוד קצת וזה שלך') : G.head || 'סיימנו!'}</h1><p style="margin:10px 0 6px;font-size:20px">${G.sum ? G.sum : G.g === 'mem' ? `מצאת ${G.pairs} זוגות ב־${G.moves} ניסיונות` : G.total ? `בניסיון הראשון הצלחת ב־${G.good} מתוך ${G.total}` : 'אפשר לנסות שוב מתי שרוצים'}</p>${up ? `<div class="rose">${pic('rocket')}<div><b>דרגה ${now}</b><span>${!r0 ? 'זאת הדרגה שלך' : now - r0 > 5 ? `איזו קפיצה! מדרגה ${r0} לדרגה ${now}` : `עלייה מדרגה ${r0}`}</span></div></div>` : ''}${w.length ? `<p>מעכשיו זה שלך: ${w.map(i => en(i.en)).join(' ')}</p>` : ''}<div class="acts" style="justify-content:center;margin:18px 0 0"><button class="main" data-a="home">למסך הבית</button>${b ? '' : `<button class="sub" data-a="game" data-v="${G.g}">עוד סיבוב</button>`}</div>`, ' ');
}

/* ---------- הורים ---------- */
async function parent(keep) {
  const y = app.firstChild?.scrollTop || 0, D = await call('parent'); P = { tab: 'kids', ...P, D, upd: await call('updateState') }; if (!D.kids.some(k => k.id === P.cur)) P.cur = D.kids[0]?.id; me = G = null;
  for (const k of D.kids) k.has = Object.keys(k.packs).concat(k.old || []); if (P.tab === 'set') P.B = await call('backupInfo'); if (P.tab === 'kids' && api.gamesView) P.games = await call('gamesView').catch(() => null);
  if (P.tab === 'kids' && P.cur) { const r = await call('kidLog', P.cur), ix = Learn.index(BASE, r.packs), an = Learn.analyze(r.log, ix, { hist: 1 }); P.see = { ...r, ix, an }; }
  const t = (v, n) => `<button role="tab" data-a="tab" data-v="${v}" aria-selected="${P.tab === v}">${n}</button>`;
  scrollTo(0, 0); app.innerHTML = `<main class="par" style="height:100%;overflow:auto"><header class="bar"><div class="wrap"><div class="top"><h1>אזור ההורים</h1>${api.web ? '<button class="pill" id="saved" data-a="websync" role="status"></button>' : ''}<button class="pill" data-a="out">יציאה</button></div><div class="tabs" role="tablist">${t('kids', 'הילדים')}${t('lib', 'הספרייה')}${t('set', 'הגדרות')}</div></div></header><div class="body"><div class="wrap"><div id="upnew"></div>${P.tab === 'kids' ? P.fits && P.see ? fitsPage() : kidsTab() : P.tab === 'lib' ? libTab() : api.web ? webSet() : setTab()}</div></div></main>`; drawUpd(); if ($('#games')) drawGames(1); if ($('#gone')) drawGone(); $$('.wbox').forEach(siftBox); if ($('#lfind')) siftLib(); drawWords(); if (api.web) webState(); if (keep) app.firstChild.scrollTop = y;
}
/* כל תוכן הוא פריט בספרייה, ולכל שיוך של פריט לילד יש מצב */
const STATE = { active: 'פעיל', focus: 'מיקוד', exam: 'הכנה למבחן', paused: 'מושהה' }, TYPE = { words: ['רשימת מילים', 'רשימות מילים'], read: ['סיפור או אנסין', 'סיפורים ואנסינים'], more: ['נושא או דקדוק', 'נושאים ודקדוק'] };
const typeOf = p => p.list ? 'words' : p.own || p.counts?.text ? 'read' : p.counts?.words && !p.counts.grammar && !p.counts.phrases ? 'words' : 'more', itemOf = id => P.D.library.find(p => p.id === id);
const aboutOf = p => p.list ? nWords('lib/' + p.id) : counts(p.counts || {}), iconOf = p => `<img class="ic" alt="" src="${pics(typeOf(p) === 'read' ? 'open-book' : 'package')}">`;
const stateHe = a => a.state === 'exam' ? `מבחן${a.until ? ' ב־' + dayHe(a.until) : ''}` : STATE[a.state], holders = id => P.D.kids.filter(k => k.has.includes(id)), names = l => new Intl.ListFormat('he').format(l.map(k => k.name));
const seg = (k, p) => { const a = k.packs[p.id]; return a ? `<div class="seg" role="group" aria-label="המצב של ${esc(p.title)} אצל ${esc(k.name)}">${Object.keys(STATE).map(s => `<button data-a="state" data-v="${s}" data-k="${k.id}" data-p="${esc(p.id)}" aria-pressed="${a.state === s}">${s === 'exam' && a.until ? esc(stateHe(a)) : STATE[s]}</button>`).join('')}</div>` : ''; };
const statusBtn = (k, p) => `<button class="sub" data-a="status" data-k="${k.id}" data-v="${esc(p.id)}" data-n="${esc(p.title)}">מה כבר נרכש</button>`;
const dayHe = d => new Date(d + 'T12:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'long' });
function kidItem(k, p) { // פריט אחד במסך של הילד
  const { an, ix } = P.see, all = (ix.sources[p.id]?.items || []).map(i => ix.items.get(i)), main = all.filter(i => i.kind !== 'sent'), st = (main.length ? main : all).map(i => Learn.status(an, k, i)), // משפטי הדוגמה של מילים לא נספרים
    n = st.filter(x => x.state === 'done').length, a = k.packs[p.id];
  const note = !st.length ? '' : `נרכשו ${n} מתוך ${st.length}${n === st.length ? a.state === 'exam' ? '. ממשיך לחזור עד המבחן' : a.state === 'focus' ? '. אפשר לסיים את המיקוד' : '' : ''}`;
  return `<div class="it ${a.state}"><div class="ih">${iconOf(p)}<div><b>${esc(p.title)}</b><small>${TYPE[typeOf(p)][0]}${st.length ? '' : p.list ? '. עוד אין בה מילים' : '. התוכן עוד לא הגיע מהגיבוי'}</small></div></div>${st.length ? `<div class="got"><span>${note}</span><div class="bar2"><i style="width:${n / st.length * 100}%"></i></div></div>` : ''}${seg(k, p)}<div class="tools"><button class="sub" data-a="open" data-v="${esc(p.id)}">${p.list || p.own ? 'פתיחה ועריכה' : 'פתיחה'}</button>${st.length ? statusBtn(k, p) : ''}<button class="sub" data-a="unlink1" data-k="${k.id}" data-v="${esc(p.id)}" data-n="${esc(p.title)}">הסרת השיוך</button></div></div>`;
}
// הרמה על סולם אחד, 1 עד 100
function levelCard(k, an) {
  const L0 = Learn.level(an, k), n = L0.all, on = Object.keys(L0.by), T = Math.min(...on.map(s => Learn.reach(P.see.ix, s))), by = Object.entries(L0.by), head = `<section class="card" id="level"><h2>הרמה של ${esc(k.name)}</h2>`;
  if (!n) return `${head}<p>הרמה תופיע כאן אחרי סיבוב או שניים של משחק באנגלית. קלפי זיכרון, ותרגול של אותיות בלבד בממלכה האבודה, עוד לא משפיעים עליה.</p></section>`;
  const days = an.days.map(d => ({ d: d.d, n: Learn.level({ score: d }, k).all })).filter(d => d.n); P.days = days;
  return `${head}<div class="big1"><b>${n}</b><span>מתוך 100<small>${L0.open.length ? 'הערכה ראשונה' : Learn.bandOf(n)}${by.some(x => !x[1]) ? `. עוד אין ציון ב${by.filter(x => !x[1]).map(x => SKILLS[x[0]]).join(' וב')}` : ''}</small></span></div>
${L0.open.length ? `<p class="early">עוד לא ברור מה הרמה האמיתית ב${L0.open.map(s => SKILLS[s]).join(' וב')}. מה ש${esc(k.name)} שיחק עד עכשיו היה קל, או מעט מדי, והמספר זהיר בכוונה. הוא יעלה אחרי הצלחות במילים חדשות וקשות יותר, למשל ב"מה בתמונה?", "מה שמעתי?" ו"בונים מילה". עד אז כדאי לא להשוות בין ילדים.</p>` : ''}
<div class="scale" role="img" aria-label="הסולם מ־1 עד 100. הרמה עכשיו: ${n}"><i class="on" style="width:${n}%"></i><b style="inset-inline-start:${n}%"></b></div><div class="marks"><span>1<small>היכרות עם האותיות</small></span><span>25<small>משפטים קצרים</small></span><span>50<small>סיפורים וטקסטים</small></span><span>75<small>טקסט מורכב</small></span><span>100<small>שפת אם</small></span></div>
${by.map(([s, v]) => `<div class="meter lv"><b>${SKILLS[s]}</b><span>${v ? (L0.open.includes(s) ? `${v}, הערכה ראשונה` : v) : 'עוד לא נמדד'}</span><div><i style="width:${v}%"></i></div>${v ? `<small>${esc(Learn.canDo(P.see.ix, s, v))}</small>` : ''}</div>`).join('')}
<h3 style="margin-top:20px">לאורך הזמן</h3>${days.length > 1 ? lineChart(days) : '<p class="note1">הגרף יופיע אחרי יום המשחק השני</p>'}
<details class="how"><summary>נקודות לחיזוק</summary><p>המשחקים שמחזקים אותן מוצעים קודם.</p>${weakRows(k, an, P.see.ix)}</details><details class="how"><summary>איך זה נמדד</summary><p>כדי לעלות בדרגה צריך להראות שליטה: עשר הצלחות מתוך אחת עשרה, בניסיון הראשון, במילים ובמשפטים שונים שקשים מהדרגה הנוכחית, וגם לאורך זמן כמעט בלי טעויות. חזרה על מה שכבר ידוע מחזקת את הזיכרון, אבל לא מעלה את הדרגה, וגם לא ניחוש, רמז, מזל או הצלחה בדברים קלים. ילד שמוכיח הרבה יותר מהדרגה שלו עולה כמה דרגות יחד. הדרגה יורדת לאט, ורק אחרי כמה קשיים.</p><p>הציון הוא הערכה של התוכנה, ולא מבחן רשמי. סטייה של כמה נקודות היא רגילה.</p><p>${T < 99 ? `עם המשימות שיש היום בתוכנה אפשר לטפס עד ${T} בערך, וזה עולה מעצמו כשנוספים תוכן ומשחקים. ` : ''}הדרגות הגבוהות נקבעות לפי המילים, הדקדוק והטקסטים הקשים שבתוכנה. דיבור וכתיבה חופשית עוד לא נבדקים, ולכן גם דרגה גבוהה מאוד לא אומרת דיבור ברמה של שפת אם.</p></details></section>`;
}
// מה חלש ביחס לשאר, ולכן בא קודם במשחקים
function weakRows(k, an, ix) {
  const l = Learn.weak({ an, ix, kid: k, sound: true }).filter(x => !x.fam).slice(0, 4); if (!l.length) return '<p class="note1">אין כרגע פער בולט בין התחומים</p>';
  return `<ul class="weak">${l.map(x => `<li><b>${SKILLS[x.s]}, ${Learn.PARTS[x.kind]}</b><span>דרגה ${x.at}, נמוך ב־${Math.round(x.gap)} מהממוצע</span></li>`).join('')}</ul>`;
}
// כל המשחקים של הילד: מה מקדם אותו עכשיו, מה כבר קל לו ומה עוד מעליו. ההורה בוחר מה להציג. הטווח של כל משחק נגזר מהתוכן
// הסיווג מחושב כאן מחדש בכל פתיחה, ואצל הילד אחרי כל תשובה, ולכן הכלל ממשיך לפעול כשהילד מתקדם
function gamesOf(k, an, ix) {
  const all = P.games?.list || [], here = g => g.state === 'ready' || g.state === 'update', big = [...Learn.bigs().map(id => all.find(g => g.id === id) || { id }), ...all.filter(g => here(g) && !Learn.bigs().includes(g.id))]; /* המשחקים הגדולים תמיד ברשימה, גם כשהם לא מותקנים במחשב הזה, וגם בדפדפן */ big.filter(g => g.name).forEach(g => Learn.nameGame(g.id, g.name)); const cx = { an, ix, kid: k, today: today(), sound: true }, ids = [...Object.keys(GAMES), ...Object.keys(Learn.CLASSIC || {}), ...big.map(g => g.id)].filter(g => k.skills[Learn.gameOf(g).s]), v = Learn.visible(cx, ids);
  return { empty: v.empty, list: ids.map(g => ({ g, x: Learn.gameOf(g), fit: Learn.fit(cx, g), v: Learn.range(ix, g), pin: k.pins[g] || 'auto', on: v.games.includes(g), away: big.some(b => b.id === g && b.state && !here(b)) })) };
}
const FITS = [['now', 'מקדם עכשיו', 'משחקים שמתאימים לדרגה, ומעלים אותה'], ['hard', 'מעל הרמה', 'קשים יותר, למי שאוהב אתגר'], ['easy', 'מתחת לרמה', 'קלים, בשביל הכיף והחזרה']], PINS = [['auto', 'אוטומטי'], ['on', 'להציג תמיד'], ['off', 'להסתיר תמיד']];
function fitCard(k, an, ix) { // בניהול הילד רק שורה ולחצן. הבחירה עצמה במסך נפרד
  const { list, empty } = gamesOf(k, an, ix), n = list.filter(x => x.on).length;
  return `<section class="card" id="fit"><h2>המשחקים של ${esc(k.name)}</h2><p>${empty ? 'הבחירה לא משאירה אף משחק, וכדאי לעדכן אותה' : n === list.length ? `מוצגים כל ${n} המשחקים` : `מוצגים ${n} מתוך ${list.length} משחקים`}</p><div class="acts" style="margin:12px 0 0"><button class="main" data-a="fits">בחירת משחקים</button></div></section>`;
}
function fitsPage() {
  const k = P.D.kids.find(x => x.id === P.cur), { an, ix } = P.see, L0 = Learn.level(an, k), { list, empty } = gamesOf(k, an, ix), n = list.filter(x => x.on).length, rule = k.show || FITS.map(f => f[0]), pinned = Object.keys(k.pins).length, no = Object.keys(SKILLS).filter(s => k.skills[s] && !L0.by[s]);
  const line = ({ g, x, v, pin, on, away }) => { const whole = Learn.bigs().includes(g), at = whole ? L0.all : L0.by[x.s]; return `<div class="gr ${on ? '' : 'off'}"><div class="gn"><b>${esc(x.n)}</b><span>${whole ? '' : SKILLS[x.s] + ', '}דרגות ${v.from} עד ${v.to}. ${on ? 'מוצג' : 'מוסתר'}${away ? '. לא מותקן במחשב הזה' : ''}</span></div><div class="rg" aria-hidden="true"><i style="inset-inline-start:${v.from}%;width:${v.to - v.from}%"></i>${at ? `<b style="inset-inline-start:${at}%"></b>` : ''}</div><div class="seg pk" role="group" aria-label="${esc(x.n)}">${PINS.map(([p, t]) => `<button data-a="pickgame" data-v="${p}" data-g="${g}" aria-pressed="${p === pin}">${t}</button>`).join('')}</div></div>`; };
  return `<button class="sub backb" data-a="fitsout">חזרה אל ${esc(k.name)}</button><h1 style="font-size:32px;margin:12px 0 6px">המשחקים של ${esc(k.name)}</h1><p class="sees ${empty ? 'none3' : ''}" role="status">${empty ? `הבחירה הזאת לא משאירה אף משחק. עד שתשתנה, ${esc(k.name)} רואה את המשחקים שמקדמים עכשיו.` : `כרגע מוצגים אצל ${esc(k.name)} ${n} מתוך ${list.length} משחקים.`}</p>
<section class="card" style="margin-top:14px"><h2>הכלל: אילו משחקים להציג</h2><p>אפשר לסמן כל שילוב. כשהדרגה של ${esc(k.name)} משתנה המשחקים מתעדכנים לבד, וגם משחק חדש בתוכנה מצטרף לפי הכלל.</p>${FITS.map(([f, t, d]) => `<label class="row"><span>${t}: ${(c => c > 1 ? c + ' משחקים' : c ? 'משחק אחד' : 'אין כרגע')(list.filter(x => x.fit === f).length)}<small>${d}</small></span><input type="checkbox" class="sw" role="switch" data-c="fitrule" data-v="${f}" ${rule.includes(f) ? 'checked' : ''}></label>`).join('')}<p class="note1" style="margin-top:10px">כדי להציג רק משחקים מסוימים מכבים את שלושת הסימונים, ובוחרים למטה "להציג תמיד".${no.length && L0.all ? ` ב${no.map(s => SKILLS[s]).join(' וב')} עוד אין דרגה, ולכן הסיווג שם עוד ישתנה.` : ''}</p>${pinned ? `<div class="acts" style="margin:10px 0 0"><button class="sub" data-a="unpin">להחזיר את כל המשחקים לאוטומטי</button></div>` : ''}</section>
<p style="margin:18px 0 0">בחירה למשחק אחד גוברת על הכלל. הפס מראה לאילו דרגות המשחק מתאים, והנקודה היא הדרגה של ${esc(k.name)}.</p><div class="fitcols">${FITS.map(([f, t]) => [f, t, list.filter(x => x.fit === f)]).filter(x => x[2].length).map(([f, t, m]) => `<section class="card fits ${f}"><h2>${t}</h2>${m.map(line).join('')}</section>`).join('')}</div>`;
}
function lineChart(days) { // קו אחד, מהיום הראשון בשמאל עד היום בימין
  const W = 440, H = 170, l = 30, r = 34, t = 14, b = 26, t0 = Date.parse(days[0].d), t1 = Date.parse(days.at(-1).d), most = 100, x = d => l + (W - l - r) * (Date.parse(d.d) - t0) / (t1 - t0 || 1), y = v => t + (H - t - b) * (1 - v / most), pts = days.map(d => [x(d), y(d.n)]), end = pts.at(-1); P.pts = pts;
  return `<div class="chart" id="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="הרמה עלתה או ירדה מ־${days[0].n} ל־${days.at(-1).n}">${[0, 25, 50, 75, 100].filter(v => v <= most).map(v => `<path class="gl" d="M${l} ${y(v)}H${W - r}"/><text x="${l - 7}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<path class="ln" d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}"/><path class="cr" d="M0 ${t}V${H - b}" hidden/><circle class="dot" cx="${end[0]}" cy="${end[1]}" r="5"/><text class="val" x="${end[0] + 9}" y="${end[1] + 5}">${days.at(-1).n}</text><text x="${l}" y="${H - 6}">${esc(dayHe(days[0].d))}</text><text x="${W - r}" y="${H - 6}" text-anchor="end">${esc(dayHe(days.at(-1).d))}</text></svg><div class="tip" hidden></div></div><details class="how"><summary>הנתונים בטבלה</summary><div class="tall"><table class="t1"><tr><th>יום</th><th>רמה</th></tr>${[...days].reverse().map(d => `<tr><td>${esc(dayHe(d.d))}</td><td>${d.n}</td></tr>`).join('')}</table></div></details>`;
}
document.addEventListener('pointermove', e => { // היום והרמה ליד הסמן
  const c = e.target.closest?.('#chart'); if (!c) { const t = $('#chart .tip'); if (t && !t.hidden) { t.hidden = true; $('#chart .cr').setAttribute('hidden', ''); } return; }
  const v = c.querySelector('svg').getBoundingClientRect(), x = (e.clientX - v.left) / v.width * 440, i = P.pts.reduce((a, p, k) => Math.abs(p[0] - x) < Math.abs(P.pts[a][0] - x) ? k : a, 0), [px, py] = P.pts[i], t = c.querySelector('.tip'), m = c.querySelector('.cr'); m.removeAttribute('hidden'); m.setAttribute('transform', `translate(${px} 0)`);
  t.hidden = false; t.innerHTML = `<b>${P.days[i].n}</b> ${esc(dayHe(P.days[i].d))}`; t.style.left = Math.max(14, Math.min(86, px / 440 * 100)) + '%'; t.style.top = py / 170 * v.height - 44 + 'px';
});
function kidsTab() {
  const { D, see } = P, k = D.kids.find(x => x.id === P.cur), add = '<button class="add" data-a="newkid">הוספת ילד</button>'; if (!k) return `<section class="card"><h2>מתחילים כאן</h2><p>מוסיפים ילד, ואפשר ללמוד מיד. כל ילד מתחיל מהמסלול הבסיסי, והתוכנה מתאימה את עצמה תוך כדי הלמידה.</p><div class="kids" style="margin:16px 0 0">${add}</div></section>`;
  const { an, ix, log } = see, on = [...'rwl'].filter(s => k.skills[s]), real = log.filter(e => typeof e.ok === 'boolean'), rank = { exam: 0, focus: 1, active: 2, paused: 3 }, have = D.library.filter(p => k.packs[p.id]).sort((a, b) => rank[k.packs[a.id].state] - rank[k.packs[b.id].state]), first = Learn.focusOf(k).length;
  const prog = on.map(s => { const r = real.filter(e => e.s === s).slice(-100), ok = r.filter(e => e.ok).length, st = an.stage[s]; return `<div class="meter"><b>${SKILLS[s]}</b>. ${st.all ? 'כל השלבים בגרסה הזאת הושלמו' : `השלב: ${esc(st.name)}`}<div><i style="width:${Math.round(st.part * 100)}%"></i></div><small style="color:var(--mute)">${r.length ? `נכון בניסיון הראשון: ${ok} מתוך ${r.length} התשובות האחרונות` : 'עוד לא תורגלה'}</small></div>`; }).join('');
  const mastered = new Set([...'rwl'].flatMap(s => [...an.rec[s].values()].filter(x => x.done).map(x => x.id))).size, hard = Learn.uniq(on.flatMap(s => Learn.hard(an, ix, s)), x => x.id).slice(0, 10), days = new Set(real.map(e => e.d)).size;
  return `<div class="kids">${D.kids.map(x => `<button data-a="cur" data-v="${x.id}" aria-pressed="${x.id === P.cur}">${esc(x.name)}<span class="av">${faceOf(x)}</span></button>`).join('')}${add}</div>
<div class="cols"><div><section class="card" id="mine"><h2>מה משויך אל ${esc(k.name)}</h2><p>התוכן נמצא בספרייה, וכאן קובעים מה מתרגלים ממנו</p><div class="acts" style="margin:12px 0 4px"><button class="main" data-a="newitem" data-k="${k.id}">פריט חדש</button><button class="sub" data-a="fromlib" data-k="${k.id}">שיוך מהספרייה</button></div>
${have.length ? `<div class="its">${have.map(p => kidItem(k, p)).join('')}</div>` : '<p class="none2">עוד לא שויך כלום, ובינתיים לומדים מהמסלול הבסיסי</p>'}${have.length ? '<div class="about"><h3>מה אומר כל מצב</h3><p><b>פעיל:</b> מתורגל לצד המסלול הבסיסי</p><p><b>מיקוד:</b> בא לפני כל השאר</p><p><b>הכנה למבחן:</b> קודמת לכול, וחוזרת גם על מה שנרכש</p><p><b>מושהה:</b> לא מתורגל</p><p>הילד לא רואה את המצבים</p></div>' : ''}
<div class="row"><span>המסלול הבסיסי<small>${first ? 'משלים את מה שחסר לצד המיקוד או ההכנה למבחן' : 'פעיל תמיד, אצל כל ילד'}</small></span></div></section></div><div>
${levelCard(k, an)}${fitCard(k, an, ix)}<section class="card"><h2>ההתקדמות של ${esc(k.name)}</h2><div class="stat"><div><b>${real.length}</b>תשובות</div><div><b>${days}</b>ימי למידה</div><div><b>${mastered}</b>פריטים שנרכשו</div></div>${prog}<h3 style="margin-top:18px">כדאי לחזור על</h3><div class="words">${hard.length ? hard.map(x => `<span title="${esc(x.it.he)}">${esc(x.it.en)}</span>`).join('') : 'אין כרגע פריטים שחוזרות בהם טעויות'}</div>
<div class="acts" style="margin:18px 0 0"><button class="main" data-a="rep">דוח על ${esc(k.name)}</button></div></section>
<section class="card"><h2>במה מתרגלים</h2><p>משחקים של מיומנות כבויה לא מופיעים אצל הילד</p>${[...'rwl'].map(s => `<div class="row"><span>${SKILLS[s]}<small>${Object.values(GAMES).filter(g => g.s === s).map(g => g.n.replace('?', '')).join(', ')}</small></span><input type="checkbox" class="sw" role="switch" aria-label="${SKILLS[s]}" id="sk-${s}" data-c="skill" data-v="${s}" ${k.skills[s] ? 'checked' : ''}></div>`).join('')}</section>
<section class="card"><h2>הקול של ${esc(k.name)}</h2><p>אפשר לבחור גם במסך המשחקים של הילד</p>${voicePick(k.voice)}</section>
<section class="card"><h2>הכניסה של ${esc(k.name)}</h2><div class="row"><span>שם</span><input class="txt" style="width:190px" id="kname" maxlength="20" autocomplete="off" aria-label="שם" value="${esc(k.name)}"></div>
<div class="row"><span>כניסה עם סיסמה<small>${k.locked ? 'פועלת. אפשר לקבוע חדשה בכל רגע' : 'נכנסים בלחיצה על השם'}</small></span>${k.locked ? '<button class="sub" data-a="kcode">שינוי</button>' : ''}<input type="checkbox" class="sw" role="switch" aria-label="כניסה עם סיסמה" id="haspw" data-c="haspw" ${k.locked ? 'checked' : ''}></div>
<div class="row"><span>תמונה<small>${k.photo ? 'התמונה מוצגת במקום הדמות' : 'לא חובה, ובלעדיה מוצגת דמות'}</small></span>${k.photo ? '<button class="sub" data-a="nophoto">הסרה</button>' : '<label class="sub">הוספה<input type="file" id="photo" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label>'}</div>
<div class="row" style="display:block"><span>דמות</span><div class="pick">${D.figs.map((f, i) => `<button data-a="fig" data-v="${f}" aria-label="דמות ${i + 1}" aria-pressed="${f === k.fig}">${pic(f)}</button>`).join('')}</div></div><div class="row"><span></span><button class="sub danger" data-a="rmkid">הסרת ${esc(k.name)}</button></div><div class="row"><span>מחיקה לגמרי<small>גם מהגיבוי ומשאר המחשבים, בלי אפשרות לשחזר</small></span><button class="sub danger" data-a="wipe">מחיקה לגמרי</button></div></section></div></div>`;
}
/* רשימות מילים: שורת הקלדה עם הצעות, ומתחתיה המילים. owner הוא lib/<מזהה> */
const boxOf = b => b.closest('[data-o]'), stateOf = o => (P.W ??= {})[o] ??= { sug: [], on: -1, miss: [] };
const wordsBox = o => `<div class="wbox" data-o="${o}"><input class="txt wadd" dir="rtl" type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="s-${o}" aria-label="הוספת מילה" placeholder="מילה או רשימה, באנגלית או בעברית" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><div class="sug" id="s-${o}" role="listbox" aria-label="הצעות"></div><div class="wl">${wordList(o)}</div></div>`;
function wordList(o) {
  const l = [...(P.D.words[o] || [])].reverse(), W = stateOf(o), items = l.map(w => ({ id: Learn.wordId(w), kind: 'word', en: w.en, he: w.he }));
  return `${W.undo ? `<div class="row undo"><span>המילה ${en(W.undo.en)} הוסרה</span><button class="sub" data-a="wundo">להחזיר</button></div>` : ''}${W.miss.length ? `<p class="missing">את המילים האלה התוכנה לא מכירה, וחסר להן פירוש:</p>${W.miss.map((m, i) => `<div class="row"><span>${en(m)}</span><input class="txt whe" data-v="${i}" aria-label="הפירוש של ${esc(m)}" placeholder="הפירוש בעברית" maxlength="60" autocomplete="off" enterkeyhint="done"><button class="sub" data-a="whe" data-v="${i}">הוספה</button><button class="sub" data-a="wskip" data-v="${i}" aria-label="ויתור על ${esc(m)}">ויתור</button></div>`).join('')}` : ''}
${l.length > FEW ? `<div class="row sum"><span>${nWords(o)}</span><button class="sub" data-a="wall" aria-expanded="${!!W.all}">${W.all ? 'לסגור' : 'להציג'}</button></div>` : ''}${l.length && (W.all || l.length <= FEW) ? wordGrid(items, null, W, i => `<button class="x" data-a="wdel" data-v="${esc(i.id)}" aria-label="הסרת ${esc(i.en)}">${cross}</button>`, l.length > FEW) : ''}`;
}
// תצוגה צפופה של מילים ונושאים, עם חיפוש וסינון. st: המצב של כל פריט אצל ילד אחד, או null ברשימה שאין לה ילד מסוים
const FEW = 6, STATES = { done: 'נרכש', work: 'בתרגול', new: 'עוד לא תורגל' }, KINDS = { word: 'מילים', rule: 'כללי דקדוק', quest: 'שאלות על הטקסט', sent: 'משפטים' };
const sumUp = v => Object.entries(STATES).map(([s, n]) => [n, v.filter(x => x.state === s).length]).filter(x => x[1]).map(([n, c]) => `${n}: ${c}`).join(', ');
function wordGrid(items, st, W, tail, tall) {
  const cell = i => { const x = st?.get(i.id); return `<li class="word ${i.kind === 'word' ? '' : 'long'}" data-s="${x?.state || ''}" data-t="${esc(Learn.norm(i.en) + ' ' + (i.he || ''))}"><div><bdi class="en" lang="en">${esc(i.en)}</bdi> <span>${esc(i.he)}</span>${x ? `<small class="${x.state}">${STATES[x.state]}${x.of ? `, ${x.ok} מתוך ${x.of}` : ''}</small>` : ''}</div>${tail?.(i) || ''}</li>`; };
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
  act.examon = set(() => ({ state: 'exam', until: $('#until').value }), 'ההכנה למבחן פועלת'); act.examoff = set(() => ({ state: a.was }), 'חזרנו ללמידה הרגילה');
  box(`<h2>הכנה למבחן</h2><p style="margin-top:8px"><b>${esc(title)}</b>, אצל ${esc(k.name)}</p><p style="margin-top:8px">כל החומר ממשיך לחזור במשחקים, גם מה שכבר נרכש. מה שטועים בו חוזר יותר. בסיפור או באנסין חוזרים גם על הקריאה ועל השאלות. הילד לא רואה שזו הכנה למבחן.</p><label style="display:block;margin-top:14px">יום המבחן, לא חובה<input class="txt" type="date" id="until" min="${today()}" value="${esc(a.until || '')}"></label><p style="color:var(--mute);font-size:16px;margin-top:6px">ביום שאחרי המבחן ההכנה נגמרת לבד. בלי תאריך היא נמשכת עד שמסיימים אותה כאן.</p><p class="err" id="err"></p><div class="acts" style="margin-top:4px"><button class="main" data-a="examon">${a.state === 'exam' ? 'שמירה' : 'הפעלה'}</button>${a.state === 'exam' ? '<button class="sub" data-a="examoff">סיום ההכנה</button>' : ''}${close}</div>`);
}
const cross = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const latin = t => t.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/’/g, "'").replace(/\s+/g, ' ').trim();
function drawSug(box, keep) {
  const o = box.dataset.o, W = stateOf(o), t = latin($$('.wadd').find(x => box.contains(x)).value), e = box.querySelector('.sug'), inp = box.querySelector('.wadd'), have = new Set((P.D.words[o] || []).map(Learn.wordId)), dir = t ? 'auto' : 'rtl'; let h = ''; if (inp.dir !== dir) inp.dir = dir;
  if (!keep) { const m = Learn.typed(BASE, t); W.pre = m.pre; W.many = m.all; W.sug = m.sug; W.last = m.last; W.split = m.split; W.on = W.sug[0]?.exact && !have.has(W.sug[0].id) ? 0 : -1; W.own = ''; }
  const l = W.last, add = W.many ? [...W.many.add.map(w => w.en), ...W.many.miss] : [];
  if (t) {
    const part = l && W.sug.length && !W.sug[0].exact && !W.sug[0].close, all = add.length && !part ? `<button data-a="wmany"><b>${add.length === 1 ? 'להוסיף מילה אחת' : `להוסיף ${add.length} מילים`}</b><span class="en" lang="en" dir="ltr">${esc(add.join(', '))}</span></button>` : '', lost = W.many?.lost.length && !part ? `<p>לא נמצאה מילה באנגלית בשביל: ${esc(W.many.lost.join(', '))}</p>` : '';
    h = `${W.sug[0]?.close ? '<p>אולי התכוונתם למילה הזאת?</p>' : ''}${W.sug.map((w, i) => `<button role="option" id="s-${o}-${i}" aria-selected="${i === W.on}" data-a="wpick" data-v="${i}" ${have.has(w.id) ? 'disabled' : ''}><b class="en" lang="en">${esc(w.en)}</b><span>${esc(w.he)}${have.has(w.id) ? ', כבר ברשימה' : ''}</span></button>`).join('')}`;
    h = !l || W.sug[0]?.exact || !W.sug.length ? all + lost + h : h + all + lost; // כשהמילה האחרונה כבר שלמה, קודם מציעים להוסיף את כולן
    if (/^[A-Za-z][A-Za-z' -]*$/.test(t)) h += W.own ? `<div class="own"><label>הפירוש של ${en(t)} בעברית<input class="txt wown" maxlength="60" autocomplete="off" enterkeyhint="done"></label><button class="main" data-a="wown">הוספה</button></div>` : `<button data-a="wmine"><span>${W.split ? 'להוסיף כביטוי אחד, עם פירוש שלי, את' : W.sug.some(w => w.exact) ? 'לכתוב פירוש אחר למילה' : 'להוסיף עם פירוש שלי את המילה'} ${en(t)}</span></button>`;
    else if (!W.many && !W.sug.length && t.length > 1) h = '<p>לא נמצאה מילה מתאימה. אפשר לכתוב אותה באנגלית, ולהוסיף פירוש</p>';
  }
  e.innerHTML = h; inp.setAttribute('aria-expanded', String(!!h)); W.on >= 0 ? inp.setAttribute('aria-activedescendant', `s-${o}-${W.on}`) : inp.removeAttribute('aria-activedescendant'); if (W.own) e.querySelector('.wown').focus();
  if (h && innerWidth < 700) { inp.closest('.par')?.classList.add('typing'); if (inp.getBoundingClientRect().top > 90) inp.scrollIntoView({ block: 'start' }); } // בטלפון המקלדת מסתירה את החצי התחתון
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
async function addWords(box, l, miss = [], rest = []) {
  const inp = box.querySelector('.wadd'), W = stateOf(box.dataset.o), have = new Set((P.D.words[box.dataset.o] || []).map(Learn.wordId)), fresh = l.filter(w => !have.has(Learn.wordId(w)));
  if (!await saveWords(box, { add: l.map(slim) })) return; if (miss.length) { W.miss = Learn.uniq([...W.miss, ...miss], Learn.norm); showWords(box); } inp.value = rest.join(', '); drawSug(box); inp.focus(); if (l.length) toast(!fresh.length ? 'כבר ברשימה' : fresh.length === 1 ? `נוספה המילה ${fresh[0].en}, ${fresh[0].he}` : `נוספו ${fresh.length} מילים`);
}
const nameBox = (t, label, v, go) => { act.donamed = async () => { try { await go($('#lname').value); } catch (e) { return $('#err').textContent = e.message; } dlg.close(); await parent(1); }; box(`<h2>${t}</h2><label style="display:block;margin-top:12px">${label}<input class="txt" id="lname" maxlength="40" autocomplete="off" value="${esc(v)}"></label><p class="err" id="err"></p><div class="acts" style="margin-top:4px"><button class="main" data-a="donamed">שמירה</button>${close}</div>`); $('#lname').focus(); };
const counts = c => [c.text && `טקסט של ${c.text} משפטים`, c.words && `מילים: ${c.words}`, c.questions && `שאלות: ${c.questions}`, c.events && 'סידור אירועים', c.grammar && `כללי דקדוק: ${c.grammar}`, c.phrases && `ביטויים: ${c.phrases}`].filter(Boolean).join(', ');
/* ---------- הספרייה ---------- */
const folders = () => Object.entries(P.D.folders).map(([id, f]) => ({ id, name: f.name })).sort((a, b) => a.name.localeCompare(b.name, 'he', { numeric: true })), folderOf = p => P.D.folders[p.folder] ? p.folder : '', shelfOf = f => P.D.library.filter(p => !p.archived && folderOf(p) === f);
function libTab() {
  if (P.open && itemOf(P.open)) return itemView(itemOf(P.open)); P.open = null; if (P.edit) return textForm();
  const { D } = P, L = P.L ??= { q: '', type: '', kid: '', old: false }, F = P.F ??= {}, all = D.library.filter(p => !!p.archived === L.old), by = (a, b) => a.title.localeCompare(b.title, 'he', { numeric: true });
  const row = p => { const h = D.kids.filter(k => k.has.includes(p.id)); return `<button class="li" data-a="open" data-v="${esc(p.id)}" data-t="${esc(p.title.toLowerCase())}" data-type="${typeOf(p)}" data-kids="${h.map(k => k.id).join(' ')}">${iconOf(p)}<span><b>${esc(p.title)}</b><small>${TYPE[typeOf(p)][0]}${aboutOf(p) ? '. ' + esc(aboutOf(p)) : ''}</small><small class="${h.length ? 'to' : ''}">${h.length ? esc(h.map(k => `${k.name}${k.packs[p.id] && k.packs[p.id].state !== 'active' ? ` (${stateHe(k.packs[p.id])})` : ''}`).join(', ')) : 'לא משויך'}</small></span></button>`; };
  const shelf = (f, l) => { const open = F[f.id] ?? l.length <= FEW; return `<section class="card fold ${open ? '' : 'shut'}" data-f="${f.id}"><button class="fh" data-a="fold" data-v="${f.id}" aria-expanded="${open}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.5A1.5 1.5 0 0 1 3.500 4H9l2.500 3h9A1.500 1.500 0 0 1 22 8.500v10a1.500 1.500 0 0 1-1.500 1.500h-17A1.500 1.500 0 0 1 2 18.500z" fill="#ffd23f" stroke="#10363f" stroke-width="1.200"/></svg><h2>${esc(f.name)}</h2><small>${l.length === 1 ? 'פריט אחד' : l.length ? `פריטים: ${l.length}` : 'ריקה'}</small></button><div class="fb">${l.sort(by).map(row).join('')}${L.old ? '' : `<div class="tools">${l.length ? `<button class="sub" data-a="fapply" data-v="${f.id}">שיוך ומצב לכל התיקייה</button>` : ''}<button class="sub" data-a="fadd" data-v="${f.id}">הכנסת פריטים</button><button class="sub" data-a="newitem" data-f="${f.id}">פריט חדש כאן</button><button class="sub" data-a="fname" data-v="${f.id}">שינוי שם</button><button class="sub danger" data-a="fdel" data-v="${f.id}">מחיקת התיקייה</button></div>`}</div></section>`; };
  const loose = all.filter(p => !folderOf(p)).sort(by), fs = folders().map(f => [f, all.filter(p => folderOf(p) === f.id)]).filter(x => x[1].length || !L.old), chip = (a, v, n, on) => `<button class="chip" data-a="${a}" data-v="${v}" aria-pressed="${on}">${n}</button>`;
  return `<div class="acts"><button class="main" data-a="newitem">פריט חדש</button><button class="sub" style="min-height:52px" data-a="fnew">תיקייה חדשה</button></div>
<section class="card" id="lfind"><input class="txt" id="lq" type="search" aria-label="חיפוש בספרייה" placeholder="חיפוש בספרייה" autocomplete="off" value="${esc(L.q)}"><div class="chipset">${chip('ltype', '', 'הכול', !L.type)}${Object.entries(TYPE).map(([t, n]) => chip('ltype', t, n[1], L.type === t)).join('')}</div>${D.kids.length ? `<div class="chipset">${chip('lkid', '', 'כל הילדים', !L.kid)}${D.kids.map(k => chip('lkid', k.id, esc(k.name), L.kid === k.id)).join('')}${chip('lkid', '-', 'לא משויכים', L.kid === '-')}</div>` : ''}<div class="chipset">${chip('lold', '', (n => n ? `ארכיון, ${n} פריטים` : 'ארכיון')(D.library.filter(p => p.archived).length), L.old)}</div></section>
<div id="lib">${fs.map(([f, l]) => shelf(f, l)).join('')}${loose.length ? `<section class="card fold"><h2>${fs.length ? 'בלי תיקייה' : L.old ? 'בארכיון' : 'הפריטים'}</h2><div class="fb">${loose.map(row).join('')}</div></section>` : ''}<p class="card none" id="lnone" ${all.length ? 'hidden' : ''}>${L.old ? 'הארכיון ריק. פריט שנגמר אפשר להעביר אליו מתוך המסך של הפריט' : D.library.length ? 'אין כאן פריטים שמתאימים' : 'הספרייה עוד ריקה. מתחילים בפריט חדש: רשימת מילים, סיפור או אנסין'}</p></div>
<div class="packs" style="margin-top:18px"><section class="card"><div class="ph"><img style="width:64px" alt="" src="${pics('open-book')}"><div><h2>המסלול הבסיסי</h2><p style="color:var(--mute);font-size:16px">מהאותיות ועד טקסטים מלאים, שנים עשר שלבים. זמין תמיד לכל הילדים</p></div></div></section>
<section class="card"><h2>איך מכינים חבילה מוכנה</h2><p>מוסרים את הפרומפט הזה לכל כלי בינה מלאכותית, יחד עם סיפור, רשימת מילים או נושא. הכלי שואל מה צריך, ובסוף מוסר חבילה שמוסיפים כאן.</p><div class="acts" style="margin:14px 0 0"><button class="sub" data-a="prompt">הורדת הפרומפט</button><button class="sub" data-a="copyprompt">העתקת הפרומפט</button></div></section></div>`;
}
function siftLib() { // מסתיר ומציג בלי לצייר מחדש, כדי שהמקלדת בטלפון תישאר
  const L = P.L, q = L.q.trim().toLowerCase(), any = !!(q || L.type || L.kid); let n = 0;
  $$('#lib .li').forEach(e => { const on = (!q || e.dataset.t.includes(q)) && (!L.type || e.dataset.type === L.type) && (!L.kid || (L.kid === '-' ? !e.dataset.kids : e.dataset.kids.includes(L.kid))); e.hidden = !on; n += on; });
  $$('#lib .fold').forEach(e => { e.hidden = any && !e.querySelector('.li:not([hidden])'); e.classList.toggle('found', any); }); $('#lnone').hidden = n > 0 || !any && !!$('#lib .fold');
  $$('#lfind [data-a="ltype"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === L.type))); $$('#lfind [data-a="lkid"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === L.kid)));
}
const backTo = () => `<button class="sub backb" data-a="back1">${P.from === 'kids' && P.D.kids.length ? `חזרה אל ${esc(P.D.kids.find(k => k.id === P.cur)?.name || '')}` : 'חזרה לספרייה'}</button>`;
// לפני שמשנים פריט משותף רואים אצל מי השינוי יחול
const shared = p => { const h = holders(p.id); return h.length > 1 ? `<div class="warn2"><p><b>הפריט משותף</b> אל ${esc(names(h))}. כל שינוי בתוכן חל אצל כולם</p><button class="sub" data-a="copy1" data-v="${esc(p.id)}">עותק לילד אחד</button></div>` : ''; };
function itemView(p) {
  const { D } = P, body = p.list ? wordsBox('lib/' + p.id) : `<p style="margin-top:10px">${esc(p.about || '')}</p><p>${esc(counts(p.counts || {}))}</p>${p.own ? `<div class="acts" style="margin:14px 0 0"><button class="main" data-a="edittext" data-v="${esc(p.id)}">עריכת הטקסט והשאלות</button></div>` : ''}`;
  return `${backTo()}<div class="cols"><div><section class="card"><div class="ph">${iconOf(p)}<div><h2>${esc(p.title)}</h2><p style="color:var(--mute);font-size:16px">${TYPE[typeOf(p)][0]}${p.list ? `. <span id="n-lib/${p.id}">${nWords('lib/' + p.id)}</span>` : ''}</p></div></div>${p.archived ? '<div class="warn2"><p>הפריט בארכיון, ולכן לא מתרגלים אותו</p></div>' : ''}${shared(p)}${body}</section></div>
<div><section class="card"><h2>למי משויך</h2>${p.archived ? '<p>השיוך וההתקדמות שמורים, ויחזרו כשמחזירים את הפריט מהארכיון</p>' : D.kids.map(k => `<div class="who1"><label class="chk"><input type="checkbox" id="a-${k.id}" data-c="assign" data-k="${k.id}" data-v="${esc(p.id)}" ${k.packs[p.id] ? 'checked' : ''}>${esc(k.name)}</label>${seg(k, p)}${k.packs[p.id] ? `<div class="tools">${statusBtn(k, p)}</div>` : ''}</div>`).join('') || '<p>עוד לא הוגדרו ילדים</p>'}</section>
<section class="card"><h2>סידור</h2><div class="row"><span>תיקייה</span><select class="txt" id="infolder" data-c="folder" data-v="${esc(p.id)}" aria-label="תיקייה"><option value="">בלי תיקייה</option>${folders().map(f => `<option value="${f.id}" ${folderOf(p) === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></div>
<div class="tools" style="padding-top:12px"><button class="sub" data-a="iname" data-v="${esc(p.id)}">שינוי השם</button>${D.kids.length && !p.archived ? `<button class="sub" data-a="copy1" data-v="${esc(p.id)}">עותק לילד אחד</button>` : ''}<button class="sub" data-a="old1" data-v="${esc(p.id)}">${p.archived ? 'החזרה מהארכיון' : 'העברה לארכיון'}</button><button class="sub danger" data-a="rmpack" data-v="${esc(p.id)}" data-n="${esc(p.title)}">מחיקה מהספרייה</button></div></section></div></div>`;
}
// בחירה של כמה פריטים מתוך הספרייה, לפי תיקיות
function pickItems(title, note, items, label, fn) {
  act.dopick = async () => { const l = $$('.pk:checked').map(e => e.value); if (!l.length) return $('#err').textContent = 'עוד לא נבחר פריט'; await fn(l); dlg.close(); await parent(1); }; const g = [...folders(), { id: '', name: 'בלי תיקייה' }].map(f => [f, items.filter(p => folderOf(p) === f.id)]).filter(x => x[1].length);
  box(`<h2>${esc(title)}</h2>${items.length ? `<p>${note}</p>${g.map(([f, l]) => `${g.length > 1 || f.id ? `<h3 style="margin-top:12px">${esc(f.name)}</h3>` : ''}${l.map(p => `<label class="chk pl"><input type="checkbox" class="pk" value="${esc(p.id)}"><span>${esc(p.title)}<small>${TYPE[typeOf(p)][0]}</small></span></label>`).join('')}`).join('')}<p class="err" id="err"></p><div class="acts" style="margin-top:4px"><button class="main" data-a="dopick">${label}</button>${close}</div>` : `<p style="margin-top:8px">אין בספרייה פריטים נוספים שאפשר לבחור.</p><div class="acts"><button class="main" data-a="close">סגירה</button></div>`}`);
}
function folderBox(f) { // אותה פעולה על כל מה שנמצא עכשיו בתיקייה
  const l = shelfOf(f), kids = P.D.kids, n = l.length === 1 ? 'הפריט שבתיקייה' : `${l.length} הפריטים שבתיקייה`; if (!kids.length) return toast('קודם מוסיפים ילד');
  act.dofolder = async () => { const w = $$('.who:checked').map(e => e.value), s = $('[name=fs]:checked').value; if (!w.length) return $('#err').textContent = 'צריך לבחור ילד'; try { await call('assign', l.map(p => p.id), w, s === 'off' ? { assigned: false } : s ? { state: s, until: s === 'exam' ? $('#until').value : '' } : {}); } catch (e) { return $('#err').textContent = e.message; } dlg.close(); await parent(1); toast('הפעולה הוחלה על התיקייה'); };
  const o = (v, t, d) => `<label class="chk pl"><input type="radio" name="fs" value="${v}" ${v ? '' : 'checked'}><span>${t}<small>${d}</small></span></label>`;
  box(`<h2>${esc(P.D.folders[f].name)}</h2><p>הפעולה חלה עכשיו על ${n}. אחר כך אפשר לשנות כל פריט בנפרד. פריט שיתווסף לתיקייה בהמשך לא ישויך לבד</p><h3 style="margin-top:14px">למי?</h3><div class="whos">${kids.map(k => `<label class="chk"><input type="checkbox" class="who" value="${k.id}" ${kids.length === 1 ? 'checked' : ''}>${esc(k.name)}</label>`).join('')}</div><h3 style="margin-top:10px">מה להחיל?</h3>${o('', 'שיוך', 'מי שכבר משויך נשאר במצב שלו')}${o('focus', 'מיקוד', 'התיקייה באה לפני כל השאר')}${o('exam', 'הכנה למבחן', 'הכול ממשיך לחזור, גם מה שנרכש')}<label id="fday" hidden style="display:block;margin:4px 0 8px">יום המבחן, לא חובה<input class="txt" type="date" id="until" min="${today()}"></label>${o('paused', 'השהיה', 'לא מתרגלים, וההתקדמות נשמרת')}${o('off', 'הסרת השיוך', 'הפריטים נשארים בספרייה')}<p class="err" id="err"></p><div class="acts" style="margin-top:4px"><button class="main" data-a="dofolder">החלה</button>${close}</div>`);
}
function newItem(at) {
  P.at = at; const who = at.kid && P.D.kids.find(k => k.id === at.kid), b = (a, i, t, d) => `<button class="li" data-a="${a}"><img class="ic" alt="" src="${pics(i)}"><span><b>${t}</b><small>${d}</small></span></button>`;
  box(`<h2>פריט חדש</h2><p>${who ? `נשמר בספרייה, ומשויך מיד אל ${esc(who.name)}` : at.folder ? `נשמר בתיקייה ${esc(P.D.folders[at.folder].name)}` : 'נשמר בספרייה, ואחר כך משייכים אותו'}</p><div class="fb" style="margin-top:10px">${b('newlist', 'package', 'רשימת מילים', 'מקלידים או מדביקים מילים')}${b('newtext', 'open-book', 'סיפור או אנסין', 'מדביקים טקסט, ומוסיפים שאלות אם רוצים')}${b('packpaste', 'package', 'חבילה מכלי בינה, בהדבקה', 'טקסט, שאלות, דקדוק וביטויים')}${b('packfile', 'package', 'חבילה מקובץ', 'קובץ שהכלי מסר')}</div><div class="acts">${close}</div>`);
}

/* ---------- סיפור או אנסין שההורה מדביק ---------- */
const blankQ = () => ({ ask: '', answer: '', wrong: ['', '', ''] });
function textForm() {
  const E = P.edit, p = E.id && itemOf(E.id), w = (q, i) => `<div class="qq" data-i="${i}"><div class="qh"><b>שאלה ${i + 1}</b><button class="x" data-a="qdel" data-v="${i}" aria-label="הסרת שאלה ${i + 1}">${cross}</button></div><label>השאלה<input class="txt" dir="auto" data-q="ask" maxlength="200" autocomplete="off" value="${esc(q.ask)}"></label><label>התשובה הנכונה<input class="txt ok" dir="auto" data-q="answer" maxlength="120" autocomplete="off" value="${esc(q.answer)}"></label>${[0, 1, 2].map(k => `<label>${['תשובה שגויה', 'עוד תשובה שגויה, לא חובה', 'ועוד אחת, לא חובה'][k]}<input class="txt" dir="auto" data-q="${k}" maxlength="120" autocomplete="off" value="${esc(q.wrong[k] || '')}"></label>`).join('')}</div>`;
  return `${backTo()}<div class="cols tform"><div><section class="card"><h2>${p ? 'עריכת הטקסט' : 'סיפור או אנסין חדש'}</h2>${p ? shared(p) : ''}<label style="display:block;margin-top:12px">שם<input class="txt" id="ttitle" maxlength="40" autocomplete="off" value="${esc(E.title)}"></label><label style="display:block;margin-top:12px">הטקסט באנגלית<textarea class="txt" id="ttext" dir="ltr" spellcheck="false" maxlength="20000" placeholder="">${esc(E.text)}</textarea></label><div id="tw"></div></section></div>
<div><section class="card"><h2>שאלות הבנה</h2><p>השלמת מילים מתוך הטקסט נבנית לבד. שאלות מהדף או מהספר מוסיפים כאן, ואפשר לכתוב אותן גם בעברית</p>${E.questions.map(w).join('')}${E.tf.map((q, i) => `<div class="qq tfq" data-i="${i}"><div class="qh"><b>נכון או לא נכון</b><button class="x" data-a="tdel" data-v="${i}" aria-label="הסרת המשפט">${cross}</button></div><label>המשפט<input class="txt" dir="auto" data-t1="en" maxlength="200" autocomplete="off" value="${esc(q.en)}"></label><label class="chk"><input type="checkbox" data-t1="true" ${q.true ? 'checked' : ''}>המשפט נכון לפי הטקסט</label></div>`).join('')}<div class="acts" style="margin:12px 0 0"><button class="sub" data-a="qadd">הוספת שאלה</button><button class="sub" data-a="tadd">נכון או לא נכון</button></div></section>
${p ? '' : `<section class="card"><h2>לקבל שאלות מוכנות</h2><p>כלי בינה מלאכותית יכול להכין מהטקסט שאלות, תרגום ודקדוק. מעתיקים את הבקשה, מדביקים אותה בכלי, ואת מה שהוא מוסר מדביקים כאן</p><div class="acts" style="margin:14px 0 0"><button class="sub" data-a="asktool">העתקת הבקשה עם הטקסט</button><button class="sub" data-a="packpaste">הדבקת מה שהתקבל</button></div></section>`}
<div><p class="err" id="terr" role="status"></p><div class="acts"><button class="main" data-a="savetext">שמירה</button><button class="sub" style="min-height:52px" data-a="back1">ביטול</button></div></div></div></div>`;
}
function drawWords() { // המילים שנמצאו בטקסט. לחיצה מוציאה מהתרגול או מחזירה
  const E = P.edit, e = $('#tw'); if (!E || !e) return; const c = Learn.cut(E.text), f = E.found = Learn.textWords(BASE, c), on = f.words.filter(w => !E.off.has(Learn.wordId(w))).length; if (!c.length) return e.innerHTML = '';
  e.innerHTML = `<p style="margin-top:10px">${c.length === 1 ? 'משפט אחד' : `משפטים: ${c.length}`}. מילים לתרגול: <b id="twn">${on}</b></p>${f.words.length ? `<p class="hint2">לחיצה על מילה מוציאה אותה מהתרגול, ולחיצה נוספת מחזירה</p><div class="tws">${f.words.map(w => { const i = Learn.wordId(w); return `<button data-a="tword" data-v="${esc(i)}" aria-pressed="${!E.off.has(i)}"><bdi class="en" lang="en">${esc(w.en)}</bdi> <span>${esc(w.he)}</span></button>`; }).join('')}</div>` : ''}${f.miss.length ? `<h3 style="margin-top:14px">מילים שהתוכנה לא מכירה</h3><p class="hint2">מי שתקבל פירוש תיכנס לתרגול</p>${f.miss.map(w => `<div class="row"><span>${en(w.en)}</span><input class="txt the" data-w="${esc(w.en)}" aria-label="הפירוש של ${esc(w.en)}" placeholder="הפירוש בעברית" maxlength="60" autocomplete="off" value="${esc(E.he[w.en] || '')}"></div>`).join('')}` : ''}`;
}
let twTimer; function keepText(t) { // כל הקלדה נשמרת בטיוטה, כדי שרענון של המסך לא ימחק אותה
  const E = P.edit; if (t.id === 'ttitle') E.title = t.value; else if (t.id === 'ttext') { E.text = t.value; clearTimeout(twTimer); twTimer = setTimeout(drawWords, 350); } else if (t.dataset.w) E.he[t.dataset.w] = t.value;
  else { const i = +t.closest('.qq')?.dataset.i, k = t.dataset.q; if (k === 'ask' || k === 'answer') E.questions[i][k] = t.value; else if (k) E.questions[i].wrong[+k] = t.value; else if (t.dataset.t1) E.tf[i][t.dataset.t1] = t.dataset.t1 === 'true' ? t.checked : t.value; }
}
const goItem = id => { if (P.tab !== 'lib') P.from = P.tab; P.tab = 'lib'; P.open = id; return parent(); };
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
/* ---------- משחקים במחשב הזה ---------- */
const GERR = { disk: 'אין מספיק מקום פנוי במחשב. אפשר לפנות מקום ולנסות שוב.', damaged: 'הקובץ שירד לא היה תקין. אפשר לנסות שוב.', locked: 'המחשב לא אפשר לשמור את הקבצים. כדאי לסגור תוכנות אחרות ולנסות שוב.', offline: 'ההורדה נעצרה כי אין חיבור לרשת. היא תמשיך לבד מאותה נקודה.' };
function gameRow(g) {
  const b = (a, t, main) => `<button class="${main ? 'main' : 'sub'}" data-a="${a}" data-v="${esc(g.id)}">${t}</button>`, part = g.state === 'none' && g.done > 0 && g.done < g.size, drop = b('gdrop', 'הסרה'), down = g.need ? `הורדה של ${mega(g.need)} מגה` : 'הקבצים כבר במחשב, ואין צורך בהורדה';
  const say = { none: part ? `ההורדה נעצרה אחרי ${mega(g.done)} מתוך ${mega(g.size)} מגה` : `לא מותקן. ${down}`, loading: `${g.need ? 'יורד' : 'מתקין'} עכשיו, ${Math.floor(g.done / g.size * 100)} אחוז`, ready: `מותקן, ותופס ${mega(g.used)} מגה`, update: `מותקן, ותופס ${mega(g.used)} מגה. יש גרסה חדשה, ${down}`, app: 'כדי להתקין את המשחק הזה צריך קודם לעדכן את התוכנה' }[g.state];
  const acts = { none: b('gload', part ? 'להמשיך את ההורדה' : 'התקנה', 1), loading: b('gstop', 'עצירה'), ready: drop, update: b('gload', 'עדכון', 1) + drop, app: '' }[g.state];
  return `<article class="gm"><img alt="" src="gamepic/${esc(g.id)}?${esc(g.version)}"><div><h3>${esc(g.name)}</h3><p>${esc(g.about)}</p><p class="gst">${say}</p>${g.state === 'loading' ? `<div class="meter"><div><i style="width:${Math.floor(g.done / g.size * 100)}%"></i></div></div>` : ''}${g.error ? `<p class="err" style="min-height:0">${GERR[g.error] || GERR.offline}</p>` : ''}<div class="acts">${acts}</div></div></article>`;
}
let gamesTimer; async function drawGames(fresh) {
  clearTimeout(gamesTimer); if (!$('#games')) return; if (fresh || !P.games) { try { P.games = await call('gamesView'); } catch (e) { const x = $('#games'); if (x) x.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; } } const e = $('#games'), v = P?.games; if (!e || !v) return;
  const on = document.activeElement?.closest?.('#games [data-a]'), was = on && [on.dataset.a, on.dataset.v];
  e.innerHTML = `${v.free === null ? '' : `<p>מקום פנוי במחשב: ${v.free >= 1e10 ? `${Math.floor(v.free / 1e9)} ג׳יגה` : `${mega(v.free)} מגה`}</p>`}${v.list.map(gameRow).join('') || '<p>אין כרגע משחקים להתקנה</p>'}${v.offline ? '<p>אין חיבור לרשת, ולכן ייתכן שהרשימה לא מעודכנת.</p>' : ''}<div class="acts" style="margin:14px 0 0"><button class="sub" data-a="glook" ${v.looking ? 'disabled' : ''}>${v.looking ? 'בודק' : 'בדיקה אם יש חדש'}</button></div>`;
  if (was) $$('#games [data-a]').find(b => b.dataset.a === was[0] && b.dataset.v === was[1])?.focus();
  if (v.looking || v.list.some(g => g.state === 'loading')) gamesTimer = setTimeout(() => run(() => drawGames(1)), 700);
}
const setTab = () => `<div class="cols">${api.gamesView ? '<section class="card gcard"><h2>משחקים במחשב הזה</h2><p>משחקים גדולים עם עולם וסיפור. מה שמתקינים כאן מופיע אצל כל הילדים שהמשחק מתאים להם, במחשב הזה בלבד. שאר המשחקים תמיד נמצאים בתוכנה.</p><div id="games"></div></section>' : ''}${backCard()}<section class="card"><h2>עדכון התוכנה</h2><div id="upd"></div></section><section class="card"><h2>קוד ההורים</h2><p>החלפת הקוד יוצרת גם קוד חדש לשעת הצורך</p><div class="acts" style="margin:14px 0 0"><button class="sub" data-a="newcode">החלפת הקוד</button></div></section>
<section class="card"><h2>הנתונים במחשב</h2><p>כאן נשמרים הילדים, התשובות והחבילות. העותק הזה מלא ונשאר תמיד במחשב, גם כשיש גיבוי.</p><p class="sel en" style="display:block;margin:10px 0">${esc(P.D.dir)}</p><button class="sub" data-a="folder">פתיחת התיקייה</button></section>
${goneCard()}<section class="card"><h2>על התוכנה</h2><p>אנגלית למשפחה, גרסה ${esc(P.D.version)}. הלמידה עובדת בלי רשת. כשיש רשת, התוכנה בודקת אם יצאה גרסה חדשה. מידע על המשפחה יוצא מהמחשב רק לגיבוי, בחשבון הגוגל שבחרתם.</p><p style="font-size:14px">הציורים של המילים הם מאוסף Fluent Emoji של מיקרוסופט, ברישיון פתוח. הקול נוצר במחשב, על בסיס הקלטות של מתנדבים באתר LibriVox, שהן נחלת הכלל. הרישיונות נמצאים בתיקיית התוכנה.</p></section></div>`;
/* ---------- מחיקה לגמרי ---------- */
const goneCard = () => '<section class="card" id="gone" hidden></section>';
const factsOf = k => k.known ? `תשובות: ${k.answers}. ימי תרגול: ${k.days}<br>${k.last ? `תרגול אחרון: ${new Date(k.last).toLocaleString('he-IL', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}` : 'עוד לא היה תרגול'}` : 'ההתקדמות לא שמורה במכשיר הזה';
const whoCard = k => `<div class="wipe"><span class="av">${faceOf(k)}</span><div><b>${esc(k.name || 'השם לא שמור במכשיר הזה')}</b><small>${factsOf(k)}${k.created ? `<br>נוסף לתוכנה: ${new Date(k.created).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}</small></div></div>`;
async function drawGone() { // ילדים שהוסרו בעבר, ונשאר מהם משהו. השמות נשמרו רק במחשב שבו הילדים הופיעו
  const l = await call('removedKids'), e = $('#gone'); if (!e || !P) return; P.gone = l; e.hidden = !l.length; const known = l.filter(k => k.name), rest = l.length - known.length;
  e.innerHTML = `<h2>ילדים שהוסרו</h2><p>הם לא מופיעים בתוכנה, אבל עותק שלהם נשאר. כאן אפשר למחוק אותו לגמרי.</p>${known.map(k => `<div class="row"><span>${esc(k.name)}<small>${factsOf(k)}</small></span><button class="sub danger" data-a="wipe" data-v="${k.id}" aria-label="מחיקה לגמרי של ${esc(k.name)}">מחיקה לגמרי</button></div>`).join('')}${rest ? `<div class="row"><span>${known.length ? 'ילדים נוספים שהוסרו' : 'מספר הילדים שהוסרו'}: ${rest}<small>השמות שלהם לא שמורים במכשיר הזה. ייתכן שהם מופיעים כאן במחשב שבו הוסרו</small></span><button class="sub danger" data-a="wiperest">מחיקה לגמרי</button></div>` : ''}`;
}
async function wipeBox(ids) {
  const l = await call('wipeInfo', ids), one = l.length === 1 && l[0], name = one && one.name, items = l.flatMap(k => k.items), kept = l.flatMap(k => k.kept), twins = name ? (await Promise.all(P.D.kids.filter(k => k.id !== one.id && k.name === name).map(k => call('wipeInfo', [k.id])))).flat() : [];
  box(`<h2>${name ? `למחוק את ${esc(name)} לגמרי?` : one ? 'למחוק לגמרי ילד שהוסר?' : 'למחוק לגמרי ילדים שהוסרו?'}</h2>${one ? whoCard(one) : `<p style="margin-top:8px">מספר הילדים: ${l.length}. כולם כבר הוסרו מהתוכנה.</p>`}
${twins.length ? `<p class="twin"><b>שימו לב, יש עוד ${twins.length > 1 ? 'ילדים' : 'ילד'} בשם ${esc(name)}, ${twins.length > 1 ? 'שלא יימחקו' : 'שלא יימחק'}:</b></p>${twins.map(whoCard).join('')}` : ''}
<p style="margin-top:12px">יימחקו השם, התמונה, הסיסמה, כל התשובות, השמירות במשחקים והרשימה האישית: במחשב הזה, בגיבוי בגוגל ובשאר המחשבים של המשפחה. ילדים אחרים לא ישתנו.</p><p style="margin-top:8px"><b>אי אפשר לבטל ואי אפשר לשחזר, גם לא מהגיבוי.</b></p>
${items.length ? `<h3 style="margin-top:14px">פריטים בספרייה שאינם משויכים לילד אחר</h3><p>מה שמסומן יימחק גם הוא</p>${items.map(i => `<label class="chk"><input type="checkbox" class="wipeit" value="${esc(i.id)}" ${i.sure ? 'checked' : ''}>${esc(i.title)}</label>`).join('')}` : ''}
${kept.length ? `<p style="margin-top:12px">השם מופיע גם בפריטים שמשויכים לילד אחר, ולכן הם נשארים: ${kept.map(i => esc(i.title)).join(', ')}. אפשר לשנות את השם שלהם בספרייה.</p>` : ''}<div class="acts"><button class="main" style="background:var(--bad)" data-a="dowipe">המשך, עם קוד ההורים</button>${close}</div>`);
  act.dowipe = async () => {
    const picked = $$('.wipeit').filter(e => e.checked).map(e => e.value), r = await call('wipeKids', await askCode(name ? `מחיקה לגמרי של ${name}` : 'מחיקה לגמרי', 'קוד ההורים, לאישור סופי'), ids, picked); if (!r.ok) return toast('הקוד לא נכון, ולכן לא נמחק דבר');
    for (const k of ids) try { for (const n of ['sound-', 'calm-', 'view-']) localStorage.removeItem(n + k); } catch { /* אין גישה */ } await parent(); const here = api.web ? '' : `<li>${r.all ? 'במחשב הזה: נמחק' : 'במחשב הזה: קובץ אחד לפחות תפוס כרגע, והמחיקה תושלם לבד בפתיחה הבאה של התוכנה'}</li>`;
    const show = t => box(`<h2>${t ? 'המחיקה בוצעה' : 'מוחק'}</h2><ul class="wiped">${here}<li id="wcloud">${t || 'בגיבוי בגוגל: מוחק עכשיו'}</li><li>בשאר המחשבים: יימחק בכל אחד מהם לבד, אחרי שיעודכן לגרסה הזאת ויתחבר לרשת</li></ul><p style="margin-top:8px">קבצים שיצאו מהתוכנה, כמו דוח ששמרתם או שלחתם, לא נמחקים מכאן.</p><div class="acts"><button class="main" data-a="close">סגירה</button></div>`); show();
    const s = await call('wipeSync').catch(e => ({ on: true, error: e.message })); if (!$('#wcloud')) return; show(!s.on ? 'הגיבוי לא מחובר. אם היה מחובר בעבר, מה שנשאר בחשבון הגוגל יימחק אחרי חיבור מחדש לאותו חשבון' : s.error || s.again ? 'בגיבוי בגוגל: עוד לא נמחק, ויימחק לבד בחיבור הבא' : 'בגיבוי בגוגל: נמחק');
  };
}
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
  P.token = r.token; const kids = P.D.kids, only = P.at?.kid;
  box(`<h2>${esc(r.title)}</h2><p>${esc(r.about || '')}</p><p style="margin-top:8px">${esc(counts({ ...r.counts, questions: r.counts.questions + r.counts.true_false }))}${r.media ? `, קבצים מצורפים: ${r.media}` : ''}</p><div class="prev">${r.sample.text ? esc(r.sample.text) + '…<br>' : ''}${r.sample.words.map(([a, b]) => `${esc(a)} = ${esc(b)}`).join('<br>')}</div>${r.replaces ? '<p style="margin-top:8px"><b>החבילה כבר נמצאת בספרייה, והיא תוחלף בחדשה.</b> ההתקדמות נשמרת.</p>' : ''}
${kids.length ? `<h3 style="margin-top:14px">למי לשייך?</h3>${kids.map(k => `<label class="chk"><input type="checkbox" class="who" value="${k.id}" ${r.assigned ? r.assigned.includes(k.id) || k.id === only ? 'checked' : '' : !only || k.id === only ? 'checked' : ''}>${esc(k.name)}</label>`).join('')}<div class="row"><label class="chk"><input type="checkbox" id="isfocus" >לסמן כמיקוד</label></div><p style="color:var(--mute);font-size:16px">בלי סימון הפריט פעיל לצד המסלול הבסיסי. אפשר לשנות אחר כך</p>` : ''}<div class="acts"><button class="main" data-a="dopack">הוספה לספרייה</button>${close}</div>`);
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
  calm: (v, b) => calmTap(b),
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
  view(v) { viewNow(v); const y = scrollY; home(); scrollTo(0, y); }, sound() { me.sound = !me.sound; keepSound(); hush(); home(); }, big: v => Big.open(v), bigat: (v, b) => Big.open(b.dataset.g, v), bigout: () => Big.close().then(home),
  gload: async v => { P.games = await call('gameLoad', v); drawGames(); }, gstop: async v => { P.games = await call('gameStop', v); drawGames(); }, glook: async () => { P.games = await call('gamesView', true); drawGames(); },
  gdrop(v) { const g = P.games.list.find(x => x.id === v); sure(`להסיר את ${g.name}?`, `יתפנו ${mega(g.used)} מגה במחשב הזה. ההתקדמות של הילדים נשמרת, ואם המשחק יותקן שוב הם ימשיכו מאותו מקום.`, 'הסרה', async () => { P.games = await call('gameRemove', v); drawGames(); }); },
  voices: voicesBox, vdone: () => dlg.close(), vset: v => setVoice({ v }), sset: s => setVoice({ s }),
  game: start, boss, pick: (v, b) => pick(+v, b), tok: (v, b) => tok(b), ord: (v, b) => ord(b), pair, ear: () => ear(), slowly: () => ear(Voices.AGAIN), go: () => { hush(); next(); }, hearit: () => G.hear(), tell,
  spot: (v, b) => spot(+v, b), mend: (v, b) => mend(+v, b), abc, cl: (v, b) => G?.tap?.(v, b), clue: v => clue(+v), cell, flip: (v, b) => flip(+v, b),
  next: () => { hush(); G.i = 0; next(); }, line: v => line(+v), hint: () => { G.help = 1; play(G.q.audioHint, G.q.it?.kind === 'word' ? G.q.aud : null); },
  help() { G.help = 1; $('#help').textContent = G.q.askHe; $$('.opt').forEach((b, i) => { const t = G.q.opts?.[i]?.tip || (G.q.hes && G.q.hes[+b.dataset.v]); if (t && !b.querySelector('small')) b.insertAdjacentHTML('beforeend', `<small>${esc(t)}</small>`); }); },
  flash() { G.help = 1; flash(); }, lift() { G.help = 1; $('#help').textContent = G.q.lift; }, ladder: ladderScreen,
  back() { const e = $('#back'); if (e.hidden) peek(); else e.hidden = true; }, rule() { G.help = 1; const r = G.q.rule; box(`<h2>${esc(r.he)}</h2><div class="explain">${esc(r.explain)}</div><div class="acts"><button class="main" data-a="close">חזרה לשאלה</button></div>`); },
  word(v) { const i = me.ix.items.get(v); if (me.sound) play(i.en, i.aud); toast(`הפירוש הוא: ${i.he}`); },
  pickgame: (v, b) => edit(P.cur, { game: b.dataset.g, pin: v }), unpin: () => edit(P.cur, { unpin: 1 }), fits: () => { P.fits = 1; return parent(); }, fitsout: () => { P.fits = 0; return parent(); }, tab: v => { P.tab = v; P.fits = 0; P.open = P.from = null; return parent(); }, cur: v => { P.cur = v; return parent(); }, fig: v => edit(P.cur, { fig: v }),
  newkid() { box(`<h2>ילד חדש</h2><label style="display:block;margin-top:12px">שם<input class="txt" id="kidname" maxlength="20" autocomplete="off"></label><p class="err" id="err"></p><div class="acts" style="margin-top:4px"><button class="main" data-a="dokid">הוספה</button>${close}</div>`); $('#kidname').focus(); },
  async dokid() { let k; try { k = await call('addKid', $('#kidname').value); } catch (e) { return $('#err').textContent = e.message; } dlg.close(); P.cur = k.id; await parent(); },
  rmkid() { const k = P.D.kids.find(x => x.id === P.cur); sure(`להסיר את ${k.name}?`, 'ההתקדמות לא תופיע יותר בתוכנה. עותק נשאר בתיקיית הנתונים, בתיקייה removed ליתר ביטחון. כדי שלא יישאר עותק, בוחרים במקום זה במחיקה לגמרי.', 'הסרה', async () => { await call('removeKid', k.id); await parent(); }); },
  wipe: v => wipeBox([v || P.cur]), wiperest: () => wipeBox(P.gone.filter(k => !k.name).map(k => k.id)),
  rmpack(v, b) { sure(`למחוק את ${b.dataset.n}?`, 'הפריט יימחק מהספרייה ומכל הילדים. אם רק סיימתם איתו, עדיף להעביר לארכיון.', 'מחיקה', async () => { await call('removePack', v); P.open = null; await parent(); }); },
  newitem: (v, b) => newItem(b.dataset.k ? { kid: b.dataset.k } : b.dataset.f ? { folder: b.dataset.f } : {}), open: v => { P.from = null; return goItem(v); },
  newlist: () => nameBox('רשימת מילים חדשה', 'שם הרשימה', '', async t => { const id = await call('newList', t, P.at); P.from = P.at.kid ? 'kids' : null; P.tab = 'lib'; P.open = id; }),
  newtext: () => { dlg.close(); if (!P.edit || P.edit.id) P.edit = { title: '', text: '', off: new Set(), he: {}, questions: [], tf: [] }; P.edit.at = P.at; P.from = P.at.kid ? 'kids' : null; P.tab = 'lib'; P.open = null; return parent(); },
  async edittext(v) { const x = await call('readText', v), had = new Set(x.words.map(Learn.wordId)), f = Learn.textWords(BASE, Learn.cut(x.text)); P.edit = { ...x, off: new Set(f.words.map(Learn.wordId).filter(i => !had.has(i))), he: Object.fromEntries(x.words.filter(w => w.type === 'own').map(w => [w.en, w.he])), at: {} }; P.open = null; return parent(); },
  tword: (v, b) => { const o = P.edit.off; o.has(v) ? o.delete(v) : o.add(v); b.setAttribute('aria-pressed', String(!o.has(v))); $('#twn').textContent = P.edit.found.words.filter(w => !o.has(Learn.wordId(w))).length; },
  async qadd() { P.edit.questions.push(blankQ()); await parent(1); $$('[data-q="ask"]').at(-1).focus(); }, qdel: v => { P.edit.questions.splice(+v, 1); return parent(1); }, async tadd() { P.edit.tf.push({ en: '', true: true }); await parent(1); $$('[data-t1="en"]').at(-1).focus(); }, tdel: v => { P.edit.tf.splice(+v, 1); return parent(1); },
  async asktool() { if (!Learn.cut(P.edit.text).length) return toast('קודם מדביקים את הטקסט'); await call('copyPrompt', P.edit.text); P.at = P.edit.at; toast('הבקשה הועתקה, ואפשר להדביק אותה בכלי'); },
  async savetext() { const E = P.edit, f = Learn.textWords(BASE, Learn.cut(E.text)); let id; try { id = await call('saveText', { id: E.id, title: E.title, text: E.text, questions: E.questions, tf: E.tf, words: [...f.words.filter(w => !E.off.has(Learn.wordId(w))).map(w => ({ ...slim(w), forms: w.forms })), ...f.miss.filter(w => (E.he[w.en] || '').trim()).map(w => ({ en: w.en, he: E.he[w.en], type: 'own', forms: w.forms }))] }, E.at); } catch (e) { return $('#terr').textContent = e.message; } P.edit = null; P.open = id; await parent(); toast('נשמר בספרייה'); },
  back1() { const go = () => { if (P.open) { P.open = null; if (P.from === 'kids') P.tab = 'kids'; } else { const id = P.edit?.id; P.edit = null; if (id) P.open = id; else if (P.from === 'kids') P.tab = 'kids'; } if (P.tab === 'kids') P.from = null; return parent(); }; return !P.open && P.edit && (P.edit.text.trim() || P.edit.questions.length) ? sure('לצאת בלי לשמור?', P.edit.id ? 'השינויים בטקסט ובשאלות לא יישמרו.' : 'הטקסט והשאלות שכתבתם לא יישמרו.', 'יציאה', go) : go(); },
  state: (v, b) => { const p = b.dataset.p, k = b.dataset.k; return v === 'exam' ? examBox(k, p, itemOf(p).title) : edit(k, { pack: p, state: v }); },
  unlink1: async (v, b) => { await edit(b.dataset.k, { pack: v, assigned: false }); toast(`השיוך של ${b.dataset.n} הוסר, והפריט נשאר בספרייה`); },
  fromlib: (v, b) => { const k = P.D.kids.find(x => x.id === b.dataset.k); pickItems(`שיוך אל ${k.name}`, 'בוחרים מה לשייך. הפריטים יהיו פעילים, ואפשר לשנות את המצב אחר כך', P.D.library.filter(p => !p.archived && !k.packs[p.id]), 'שיוך', l => call('assign', l, [k.id])); },
  fold: v => { (P.F ??= {})[v] = $(`.fold[data-f="${v}"]`).classList.contains('shut'); return parent(1); }, fnew: () => nameBox('תיקייה חדשה', 'שם התיקייה', '', async t => { (P.F ??= {})[await call('newFolder', t)] = true; }), fname: v => nameBox('שינוי שם התיקייה', 'שם התיקייה', P.D.folders[v].name, t => call('renameFolder', v, t)),
  fdel: v => sure(`למחוק את התיקייה ${P.D.folders[v].name}?`, 'הפריטים שבה לא נמחקים. הם נשארים בספרייה בלי תיקייה, והשיוך שלהם לא משתנה.', 'מחיקת התיקייה', async () => { await call('removeFolder', v); await parent(1); }),
  fadd: v => pickItems(`הכנסת פריטים אל ${P.D.folders[v].name}`, 'פריט נמצא בתיקייה אחת בכל רגע', P.D.library.filter(p => !p.archived && folderOf(p) !== v), 'הכנסה לתיקייה', async l => { for (const p of l) await call('editItem', p, { folder: v }); (P.F ??= {})[v] = true; }), fapply: folderBox,
  ltype: v => { P.L.type = v; siftLib(); }, lkid: v => { P.L.kid = v; siftLib(); }, lold: () => { P.L.old = !P.L.old; return parent(1); },
  iname: v => nameBox('שינוי השם', 'שם הפריט', itemOf(v).title, t => call('editItem', v, { title: t })), async old1(v) { const on = !itemOf(v).archived; await call('editItem', v, { archived: on }); if (on) P.open = null; await parent(); toast(on ? 'הועבר לארכיון, וההתקדמות נשמרת' : 'הפריט חזר לספרייה'); },
  copy1(v) { const p = itemOf(v), h = holders(v), kids = h.length ? h : P.D.kids; act.docopy = async () => { const id = await call('copyItem', v, $('[name=ck]:checked').value); dlg.close(); P.edit = null; await goItem(id); toast('העותק מוכן, ואפשר לשנות אותו'); }; box(`<h2>עותק לילד אחד</h2><p style="margin-top:8px">העותק יבוא אצל הילד שתבחרו במקום ${esc(p.title)}, באותו מצב ועם אותה התקדמות. אצל האחרים שום דבר לא משתנה.</p>${kids.map((k, i) => `<label class="chk"><input type="radio" name="ck" value="${k.id}" ${i ? '' : 'checked'}>${esc(k.name)}</label>`).join('')}<div class="acts"><button class="main" data-a="docopy">יצירת עותק</button>${close}</div>`); },
  wpick: (v, b) => { const x = boxOf(b), W = stateOf(x.dataset.o); return addWords(x, [...W.pre.add, W.sug[+v]], W.pre.miss, W.pre.lost); }, wmany: (v, b) => { const x = boxOf(b), m = stateOf(x.dataset.o).many; return addWords(x, m.add, m.miss, m.lost); },
  wmine: (v, b) => { const x = boxOf(b); stateOf(x.dataset.o).own = 1; drawSug(x, 1); }, wown: (v, b) => { const x = boxOf(b); return addWords(x, [{ en: latin(x.querySelector('.wadd').value), he: x.querySelector('.wown').value, type: 'own' }]); },
  async whe(v, b) { const x = boxOf(b), W = stateOf(x.dataset.o), m = W.miss[+v], he = x.querySelector(`.whe[data-v="${v}"]`).value; if (!await saveWords(x, { add: [{ en: m, he, type: 'own' }] })) return; W.miss = W.miss.filter(z => z !== m); showWords(x); x.querySelector('.whe')?.focus(); },
  wskip: (v, b) => { const x = boxOf(b), W = stateOf(x.dataset.o); W.miss.splice(+v, 1); showWords(x, W.undo); }, wall: (v, b) => { const x = boxOf(b), W = stateOf(x.dataset.o); W.all = !W.all; showWords(x, W.undo); },
  wdel: (v, b) => { const x = boxOf(b), w = P.D.words[x.dataset.o].find(z => Learn.wordId(z) === v); return saveWords(x, { remove: [w] }, w); }, wundo: (v, b) => { const x = boxOf(b); return saveWords(x, { add: [slim(stateOf(x.dataset.o).undo)] }); },
  wstate: (v, b) => { const W = viewOf(b); W.state = v; sift(b.closest('.grid'), W); }, status: (v, b) => statusBox(b.dataset.k, v, b.dataset.n),
  async kcode() { const id = P.cur; await edit(id, { code: await twice('סיסמה חדשה לילד') }); toast('הסיסמה נשמרה'); },
  nophoto: async () => { await call('setPhoto', P.cur, null); await parent(1); },
  async newcode() { const r = await call('parentCode', await twice('קוד הורים חדש')); showRecovery(r.recovery, () => toast('הקוד הוחלף')); }, folder: () => call('showFolder'),
  packfile: async () => { if (dlg.open) dlg.close(); return packSeen(await call('pickPack')); },
  packpaste() { box(`<h2>הדבקת חבילה</h2><p style="margin-top:8px">מעתיקים מהכלי את כל הבלוק, ומדביקים כאן. חבילה שחולקה לכמה חלקים מדביקים ברצף, חלק אחרי חלק.</p><textarea class="txt" id="raw" style="height:200px;direction:ltr;margin-top:10px"></textarea><div class="acts"><button class="main" data-a="dopaste">בדיקה</button>${close}</div>`); $('#raw').focus(); },
  dopaste: async () => packSeen(await call('pastePack', $('#raw').value)), copyfix: () => toast(copyText($('#fix')) ? 'ההודעה הועתקה' : 'לא הצלחתי להעתיק, אפשר לסמן ולהעתיק ידנית'),
  async dopack() { await call('addPack', P.token, $$('.who').filter(e => e.checked).map(e => e.value), !!$('#isfocus')?.checked).then(id => { if (P.at?.folder) return call('editItem', id, { folder: P.at.folder }); }); if (P.edit && !P.edit.id) P.edit = null; if (P.at?.kid) { P.tab = 'kids'; P.from = null; } P.at = null; dlg.close(); await parent(); toast('נוסף לספרייה'); },
  async prompt() { if (await call('savePrompt')) toast('הפרומפט נשמר'); }, async copyprompt() { await call('copyPrompt'); toast('הפרומפט הועתק, ואפשר להדביק אותו בכלי'); }, rep: reportBox,
  async dorep() { let o; try { o = repOpt(); } catch (e) { return $('#err').textContent = e.message; } if (await call('saveReport', o)) { dlg.close(); toast(api.web ? 'הדוח ירד למכשיר' : 'הדוח נשמר ונפתח'); } },
  async copyrep() { let o; try { o = repOpt(); } catch (e) { return $('#err').textContent = e.message; } await call('copyReport', o); dlg.close(); toast('הנתונים הועתקו, ואפשר להדביק אותם בכלי'); }
};
const change = {
  fitrule: (v, b) => edit(P.cur, { fit: v, on: b.checked }),
  skill: (v, b) => edit(P.cur, { skill: v, on: b.checked }), assign: (v, b) => edit(b.dataset.k, { pack: v, assigned: b.checked }), folder: async (v, b) => { await call('editItem', v, { folder: b.value }); await parent(1); toast('נשמר'); },
  async haspw(v, b) { const id = P.cur; if (!b.checked) return edit(id, { code: null }); b.checked = false; await edit(id, { code: await twice('סיסמה לילד') }); toast('הסיסמה נשמרה'); }
};
const run = async f => { try { await f(); } catch (e) { toast(e.message); if (P && !G && !me) parent(1).catch(() => {}); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) run(() => act[b.dataset.a](b.dataset.v, b)); });
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset.c) return run(() => change[t.dataset.c](t.dataset.v, t));
  if (t.closest('.tform')) keepText(t); if (t.name === 'fs') $('#fday').hidden = t.value !== 'exam';
  if (t.id === 'range') $('#dates').hidden = t.value !== 'dates'; if (t.id === 'kname') run(() => edit(P.cur, { name: t.value }));
  if (t.id === 'photo' && t.files[0]) run(async () => { const m = await createImageBitmap(t.files[0]).catch(() => { throw new Error('אי אפשר לפתוח את התמונה הזאת'); }), s = Math.min(m.width, m.height), c = Object.assign(document.createElement('canvas'), { width: 400, height: 400 }); c.getContext('2d').drawImage(m, (m.width - s) / 2, (m.height - s) / 2, s, s, 0, 0, 400, 400); const b = await new Promise(y => c.toBlob(y, 'image/jpeg', .88)); await call('setPhoto', P.cur, new Uint8Array(await b.arrayBuffer())); await parent(1); });
});
document.addEventListener('input', e => { if (e.target.closest('.tform')) keepText(e.target); if (e.target.id === 'lq') { P.L.q = e.target.value; siftLib(); } if (e.target.matches('.wadd')) drawSug(boxOf(e.target)); if (e.target.matches('.wfind')) { const W = viewOf(e.target); W.find = e.target.value; sift(e.target.closest('.grid'), W); } });
document.addEventListener('paste', e => { // רשימה שמועתקת עם שורה לכל מילה
  const t = e.clipboardData?.getData('text') || ''; if (!e.target.matches('.wadd') || !/[\n,;]/.test(t.trim())) return; e.preventDefault(); const m = /[A-Za-z]/.test(t) ? Learn.parse(BASE, t) : Learn.typed(BASE, latin(t.trim().replace(/[\n\r]+/g, ','))).all; run(() => m?.add.length || m?.miss.length ? addWords(boxOf(e.target), m.add, m.miss, m.lost) : toast('לא נמצאו כאן מילים שהתוכנה מכירה'));
});
function typeWord(e) { // מקלדת בשורת ההקלדה
  const t = e.target, x = boxOf(t); if (e.key === 'Enter') e.preventDefault(); if (t.matches('.wown')) return e.key === 'Enter' && run(() => act.wown(0, t)); if (t.matches('.whe')) return e.key === 'Enter' && run(() => act.whe(t.dataset.v, t));
  const W = stateOf(x.dataset.o), n = W.sug.length; if (e.key === 'Escape') { t.value = ''; return drawSug(x); }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (n) { e.preventDefault(); W.on = (W.on + (e.key === 'ArrowDown' ? 1 : W.on < 0 ? 0 : -1) + n) % n; drawSug(x, 1); } return; }
  if (e.key === 'Enter' && t.value.trim()) run(() => W.on >= 0 ? act.wpick(W.on, t) : W.many ? act.wmany(0, t) : x.querySelector('[data-a="wmine"]') && !W.sug.some(w => w.exact) ? act.wmine(0, t) : 0);
}
document.addEventListener('keydown', e => {
  if (e.target.closest?.('.wbox') && e.target.tagName === 'INPUT' && e.target.type === 'text' && !e.isComposing) return typeWord(e);
  if (e.ctrlKey || e.metaKey || e.altKey) return; const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if (dlg.open) { if ($('.pins')) { if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('x'); } else if (e.key === 'Enter' && e.target.id === 'kidname') { e.preventDefault(); run(act.dokid); } else if (e.key === 'Enter' && e.target.id === 'lname') { e.preventDefault(); run(act.donamed); } return; }
  if (e.key === 'Enter' && e.target.id === 'c2') return run(act.dosetup); if (typing || !G) return;
  if (e.key === 'Enter' && G.enter) { e.preventDefault(); return G.enter(); } const z = letterOf(e); if (z && (G.key || G.grid || G.q?.type === 'type')) { if (z === 'back') e.preventDefault(); return abc(z); }
  if (G.q?.type === 'build' && !G.q.sep && z) { const c = $$('.chips button:not(.used)').find(b => b.dataset.v.toLowerCase() === z); if (c) tok(c); return; }
  if (G.q?.type === 'choice' && /^[1-6]$/.test(e.key)) $$('.opts .opt')[+e.key - 1]?.click();
  if (e.key === ' ' && G.q?.audio && e.target.tagName !== 'BUTTON') { e.preventDefault(); ear(); }
});
// הגיבוי הביא משהו ממחשב אחר, או הסתיים. מסך שאפשר לרענן בלי להפריע מתעדכן
api.onSync(s => run(async () => { if (s.games) { if (me && !G) renew(); return P?.tab === 'set' && !me ? drawGames(1) : undefined; } if (me) { if (s.changed) { stale = 1; if (Big.on) await Big.renew(); else if (!G) renew(); } return; } if (dlg.open || G || me) return; if (P?.tab === 'set') return parent(1); if (!s.busy && s.changed && !P && $('.house')) await login(); }));
boot().catch(e => { scrollTo(0, 0); app.innerHTML = `<main class="scene login"><section class="board"><h2>התוכנה לא נטענה</h2><p>${esc(e.message)}</p></section></main>`; });
