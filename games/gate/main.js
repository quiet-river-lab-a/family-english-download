// שומר השער: המסכים. החוקים ב-gate-core.js, הסיפור ב-gate-story.js. מדבר עם התוכנה רק דרך fe (ראה fe-game.js)
'use strict';
(async () => {
  const G = Gate, T = GateTale, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], wait = ms => new Promise(y => setTimeout(y, ms));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), one = l => l[Math.random() * l.length | 0], img = (n, c = '') => `<img class="${c}" src="art/${n}.webp" alt="" draggable="false">`;
  const ui = $('#ui'), top = $('#top'), who = $('#who'), desk = $('#desk'); let fe, st, D, v, cur = 0, mode = '', helped = new Set(), asked = 0, hinted = 0, t0 = 0, pics = {}, busy = 0, again = 0;
  // כל מילה באנגלית אפשר ללחוץ, ומקבלים פירוש
  const words = s => esc(s).replace(/&#39;/g, "'").split(/([A-Za-z][A-Za-z'’]*)/).map((x, i) => i % 2 ? `<w>${x}</w>` : x).join(''), en = s => `<span class="en" dir="ltr" lang="en">${words(s)}</span>`;
  // הסבר בעברית שיש בו מילים באנגלית: [[...]]
  const he = s => esc(s).replace(/\[\[(.*?)\]\]/g, (_, x) => `<bdi class="en qq" dir="ltr">${x}</bdi>`), plain = s => String(s ?? '').replace(/\[\[|\]\]/g, '');
  const save = () => { st.at++; return fe.store(st, { v: 1, rank: [st.run, st.day, st.at], line: `יום ${st.day} בשער, ${lampsOf(st.lamps)}`, hook: hook() }); };
  const lampsOf = n => n === 1 ? 'פנס אחד' : `${n} פנסים`, hook = () => st.part >= 12 ? (st.calm ? 'השעון מצלצל, ומישהו מחכה ליד השער.' : 'מישהו מחכה ליד השער עם מכתב ישן.') : st.part ? 'השועל כבר בחר תחפושת חדשה. למצוא אותו?' : 'שועל אחד בתחפושת מחכה בתור. למצוא אותו?';

  /* ---- המקום: הציור ממלא את המסך, וקו הדלפק מחושב ממנו ---- */
  const DW = 1536, DH = 1024, LINE = .683; function place() {
    const W = innerWidth, H = innerHeight, tall = W < H * .95, box = tall ? H * .5 : H, k = Math.max(W / DW, box / DH), h = DH * k, y = Math.min(0, (box - h) * .72), s = document.documentElement.style;
    s.setProperty('--bw', DW * k + 'px'); s.setProperty('--bh', h + 'px'); s.setProperty('--bx', (W - DW * k) / 2 + 'px'); s.setProperty('--by', y + 'px'); s.setProperty('--line', y + h * LINE + 'px'); Air.size({ x: (W - DW * k) / 2, y, w: DW * k, h, h2: y + h * LINE }); s.setProperty('--fs', Math.max(tall ? 15 : 13, Math.min(W * (tall ? .024 : .0125), H * .022)) + 'px'); document.body.classList.toggle('tall', tall); document.body.classList.toggle('low', H < 520); $$('.doc').forEach(fit);
  }
  const fit = e => { const b = e.querySelector('.txt'); if (!b) return; let f = e.matches('.d-list') && D?.b === 2 ? 3 : 1.75; for (; f > .72; f -= .05) { b.style.fontSize = f + 'em'; if (b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1) break; } };

  /* ---- פירוש, הודעות ודיבור ---- */
  let gt; async function gloss(e) {
    const t = e.textContent.replace(/[’]/g, "'"), r = await fe.look(t).catch(() => null); $('.gl')?.remove(); if (!e.isConnected) return; const b = e.getBoundingClientRect(), d = document.createElement('div'); d.className = 'gl'; d.innerHTML = `<b>${esc(r?.he || (/^[A-Z]/.test(t) ? 'זה שם' : 'אין לי פירוש למילה הזאת'))}</b>`; document.body.append(d); d.style.left = Math.max(8, Math.min(innerWidth - d.offsetWidth - 8, b.left + b.width / 2 - d.offsetWidth / 2)) + 'px'; d.style.top = (b.top > 70 ? b.top - d.offsetHeight - 6 : b.bottom + 6) + 'px'; clearTimeout(gt); gt = setTimeout(() => d.remove(), 2600); if (r) helped.add(t.toLowerCase());
  }
  const speak = (t, k = '') => fe.sound ? `<button class="spk" data-say="${esc(t)}" aria-label="להשמיע"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M15 8.5q3 3.5 0 7M18 6q5 6 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>` : '';
  // הקפטן: מראה פנים ואומר משהו. מחכה ללחיצה כשיש מה לקרוא
  function captain(t, face = 'keeper', { btn, small, side, tale, extra = '' } = {}) { return new Promise(y => { top.innerHTML = `<div class="cap ${small || side ? 'small' : ''} ${side ? 'side' : ''}">${face === 'fox' ? wanted(null) : img(face)}<div class="capb">${tale ? '' : '<b>הקפטן</b>'}<p>${t}</p>${extra}${btn ? `<button class="go">${btn}</button>` : ''}</div></div>`; if (!btn) return y(); const g = top.querySelector('.go'); g.focus(); g.onclick = () => { Snd.fx.tap(); top.innerHTML = ''; y(); }; }); }

  /* ---- השועל: כרוז, תפיסה והתגנבות ---- */
  const worn = k => { const [id, , [x, y, w, r]] = T.DISGUISE[k % T.DISGUISE.length]; return `<img class="wr" src="art/x-${id}.webp" alt="" style="left:${x}%;top:${y}%;width:${w}%;rotate:${r}deg">`; }, foxy = k => `<span class="foxy">${img('fox')}${k === null ? '' : worn(k)}</span>`;
  const wanted = k => `<div class="wanted"><b>מבוקש!</b>${foxy(k)}<small>השועל הערמומי</small></div>`;
  async function caught() {
    const k = st.caught++, D1 = T.DISGUISE[k % T.DISGUISE.length], e = who.querySelector('.vis'), all = T.DISGUISE.length; e?.classList.add('shake'); await wait(420); Snd.fx.poof(); who.insertAdjacentHTML('beforeend', '<div class="puff">' + '<i></i>'.repeat(9) + '</div>'); if (e) e.style.opacity = 0; await wait(420); st.lamps += 3; add += 3;
    top.innerHTML = `<div class="catch"><div class="poster">${foxy(k)}<b class="got">נתפס!</b></div><div class="note2"><h2>תפסתם את השועל!</h2><p class="cry">"${one(T.CRY)}"</p><p class="wy">${he(v.why)}</p><p>הוא ברח, והתחפושת נשארה אצלכם: <b>${D1[1]}</b></p><p class="lampsup">+${add} פנסים</p><button class="go">לשים בארון התחפושות</button></div></div>`; hud(); const g = top.querySelector('.go'); g.focus(); await new Promise(y => { g.onclick = y; }); Snd.fx.tap(); top.innerHTML = ''; who.innerHTML = '';
  }
  async function sneaked() { Snd.fx.sneak(); const n = Math.min(2, st.lamps); st.lamps -= n; hud(); await captain(`<b class="big2">זה היה השועל! הוא התגנב לעיר${n ? ` ולקח ${n === 1 ? 'פנס אחד' : 'שני פנסים'}` : ''}.</b><br>${he(v.why)}.`, 'fox', { btn: 'נתפוס אותו מחר', side: 1, tale: 1 }); }
  const closet = () => `<div class="closet"><b>ארון התחפושות</b><div>${T.DISGUISE.map(([id, n], i) => `<span class="${i < st.caught ? i === st.caught - 1 && st.new ? 'new' : '' : 'no'}" title="${i < st.caught ? n : ''}">${i < st.caught ? img('x-' + id) : '?'}</span>`).join('')}</div></div>`;
  const spot = () => T.PLACES[(st.day - 1) % T.PLACES.length], scene = () => { const s = spot(); document.documentElement.style.setProperty('--sky', `url(art/${s.bg}.webp)`); document.body.classList.toggle('night', !!s.night); Air.set(s.rain ? 'rain' : s.night ? 'night' : 'day'); };

  /* ---- ציור המבקר והדלפק ---- */
  const enter = w => { who.innerHTML = img(w, 'vis in'); Snd.fx.step(); }, leave = async yes => { const e = who.querySelector('.vis'); if (!e) return; e.classList.remove('in'); e.classList.add(yes ? 'pass' : 'back'); Snd.fx.step(); await wait(850); who.innerHTML = ''; };
  const goodsArt = g => g.own ? `<img src="${pics[g.own.en] || ''}" alt="" draggable="false">` : img(`g-${g.id}${g.c ? '.' + g.c : ''}`);
  const line = (l, k, c = '') => `<div class="ln ${c} ${l.gone ? 'gone' : ''}" data-k="${k}">${l.gone ? '<i></i>' : words(l.t)}</div>`;
  function doc(d, i, n) {
    const L = d.l.map((l, j) => line(l, `d${i}.${j}`)).join(''), big = `<button class="zoom" data-zoom aria-label="להגדיל"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l6 6M7.5 10h5M10 7.5v5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>`;
    if (d.k === 'token') return `<div class="doc token"><div class="txt">${line(d.l[0], 'd0.0')}</div></div>`; if (d.k === 'tag') return `<div class="doc tag ${d.on ? 'onbag' : ''}" style="--n:${d.l.length}"><small>${d.on ? 'כתוב על התיק' : 'השם'}</small><div class="txt">${L}</div></div>`;
    const art = { pass: 'pass', letter: 'letter', list: 'list', contract: 'contract', ticket: 'ticket', order: 'list', notice: 'contract' }[d.k]; return `<div class="doc d-${art} n${n}" style="--i:${i}">${img('doc-' + art, 'bgd')}${d.face ? `<div class="face">${img(d.face)}</div>` : ''}${d.seal ? `<button class="seal ln" data-k="d${i}.seal">${img('seal-' + d.seal)}</button>` : ''}<div class="txt">${d.t && d.k !== 'pass' ? `<h4>${words(d.t)}</h4>` : ''}${L}</div>${big}</div>`;
  }
  function rules() {
    const list = t => `<div class="names" dir="ltr">${t.map(x => `<b>${esc(x)}</b>`).join('')}</div>`;
    if (v?.order) return `<h3>מי נכנס?</h3><div class="txt">${v.order.map((t, i) => line({ t }, 'o' + i)).join('')}</div>`;
    if (v?.names) return `<h3>הרשימה של היום</h3>${list(v.names)}`; if (v?.type === 'abc') return `<h3>האותיות של היום</h3><div class="abc">${D.abc.map(l => `<b>${l.toUpperCase()}</b>`).join('')}</div>`;
    if (v?.rule) return `<h3>ההוראה</h3><div class="txt">${line({ t: v.rule }, 'c')}</div>`; if (v?.mode || !D.rules.length) return ''; if (v && D.b < 3 && v.type !== 'things' && v.type !== 'rule' && v.type !== 'clash') return '';
    return `<h3>מה אסור ומה מותר היום</h3>${D.b > 3 ? `<div class="day en" dir="ltr">${words(D.week)}</div>` : ''}<div class="txt">${D.rules.map((r, i) => line(r, 'r' + i)).join('')}</div>`;
  }
  /* ---- מה עושים עכשיו: שורה אחת קבועה, תמיד באותו מקום ---- */
  const TASK = { tag: 'אותו שם בשני השלטים?', abc: 'האות הזאת נמצאת על הלוח?', names: 'השם הזה נמצא ברשימה?', mine: 'איזה תיק שלו? לחצו עליו', label: 'מה רואים בציור? לחצו על המילה', gather: 'לחצו על כל מה שכתוב ברשימה', things: 'הרשימה והדלפק מתאימים?', pile: 'מה ביקשו? לחצו על זה', trio: 'רק אחד מתאים לכל מה שכתוב על הלוח. לחצו עליו', case: 'לפי ההוראה, מותר להיכנס?', visitor: 'הכול מתאים, ושום דבר לא אסור?' };
  const kindOf = v => v.last ? 'case' : v.mode === 'pick' || v.mode === 'gather' || ['abc', 'tag', 'names', 'pile', 'trio', 'case'].includes(v.type) ? v.type : D.b === 2 ? 'things' : 'visitor', girl = v => G.WHO[v.who][3], taskOf = v => v.last ? 'קראו את המכתב. להכניס אותו?' : v.miss && !asked ? 'שורה אחת נמחקה באישור. אפשר לשאול עליה' : kindOf(v) === 'mine' && girl(v) ? 'איזה תיק שלה? לחצו עליו' : kindOf(v) === 'things' && D.rules.length ? 'הרשימה מתאימה לדלפק, ואין דבר אסור?' : TASK[kindOf(v)];
  const task = (t, c = '') => { const e = $('.task'); if (!e) return; e.className = 'task ' + c; e.innerHTML = `${v?.twice && !c ? '<i>אחרון להיום, שווה כפול</i>' : ''}<span>${t}</span>${c === 'pt' ? '<button class="pillb" data-a="no">חזרה</button>' : ''}`; };
  function hud() { const r = G.rank(st.lamps), next = G.RANKS[r + 1]?.[0]; $('.hud')?.remove(); ui.insertAdjacentHTML('beforeend', `<div class="hud"><button class="hb" data-a="exit">יציאה</button><button class="hb ${fe.sound ? '' : 'off'}" data-a="sound" aria-label="קול">${fe.sound ? 'קול' : 'שקט'}</button><div class="rk"><b>${G.NAMES[r]}</b>${st.row > 1 ? `<em>רצף ${st.row}</em>` : ''}<span class="lamps">${lampsOf(st.lamps)}${next ? `<i style="--p:${Math.round((st.lamps - G.RANKS[r][0]) / (next - G.RANKS[r][0]) * 100)}%"></i>` : ''}</span></div><div class="q">${D ? D.list.map((x, i) => `<i class="${i < cur ? 'was' + st.done[i]?.r : i === cur ? 'now' : ''}"></i>`).join('') : ''}</div></div>`); }
  const card = (d, i) => `<button class="opt card" data-o="${i}"><span class="cf">${img(v.all[i])}</span><span class="cl">${d.l.map((l, j) => `<span class="ln">${words(l.t)}</span>`).join('')}</span></button>`;
  function table() {
    const n = v.docs.length, m = v.mode, b = rules(), k = kindOf(v), bagOf = (g, i, tag, a) => `<${tag} class="it ln c${g.own ? 1 : g.n} ${m === 'pile' || m === 'gather' ? 'opt' : ''}" ${a}>${Array.from({ length: g.own ? 1 : g.n }, () => goodsArt(g)).join('')}</${tag}>`; got = [];
    ui.innerHTML = `${b ? `<div class="board">${b}</div>` : ''}${v.say.length ? `<div class="bub">${v.say.map((s, i) => line(s, 's' + i)).join('')}${speak(v.say.map(s => s.t).join(' '))}<div class="ans"></div></div>` : ''}<div class="bag b-${k} n${v.bag.length}">${v.bag.map((g, i) => m === 'pile' || m === 'gather' ? bagOf(g, i, 'button', `data-o="${i}" data-k="b${i}"`) : bagOf(g, i, 'div', `data-k="b${i}"`)).join('')}</div>
      ${m === 'trio' ? `<div class="trio">${v.docs.map(card).join('')}</div>` : `<div class="docs k${n} t-${k}">${v.docs.map((d, i) => doc(d, i, n)).join('')}${v.opts ? `<div class="opts">${v.opts.map((o, i) => `<button class="opt lbl" dir="ltr" data-o="${i}">${esc(o.t)}</button>`).join('')}</div>` : ''}</div>`}
      ${m ? m === 'gather' ? '<div class="acts one"><button class="go" data-a="done" disabled>זה הכול</button></div>' : '' : `<div class="acts"><button class="stp no" data-a="no">${img('stamp-no')}<b>לא נכנסים</b></button><button class="stp yes" data-a="yes">${img('stamp-yes')}<b>נכנסים</b></button></div>`}<div class="side">${v.asks ? '<button class="pillb" data-a="ask">לשאול שאלה</button>' : ''}${v.last ? '' : '<button class="pillb" data-a="hint">רמז</button>'}</div><div class="task" role="status"></div><div class="tellp" role="status"></div>`; ui.dataset.k = k; who.classList.toggle('hid', m === 'trio'); hud(); task(taskOf(v)); $$('.doc,.board').forEach(fit); mode = m ? 'pick' : 'look'; t0 = Date.now();
  }
  let got = []; function take(i) { // בחירה אחת מחליטה מיד. באיסוף אפשר לשנות עד שלוחצים על "זה הכול"
    if (v.mode !== 'gather') return settle(i); got = got.includes(i) ? got.filter(x => x !== i) : [...got, i]; Snd.fx.tap(); $$('.opt').forEach(e => e.classList.toggle('on', got.includes(+e.dataset.o))); $('[data-a="done"]').disabled = !got.length;
  }
  async function settle(x) {
    if (busy) return; busy = 1; mode = ''; tellp(''); const r = G.choose(v, x), all = Array.isArray(v.right) ? v.right : [v.right], my = [].concat(x); top.innerHTML = ''; Snd.fx.stamp(); report(null, r, x); gain(r); await wait(200);
    $$('.opt').forEach(e => { const i = +e.dataset.o; e.classList.remove('on'); e.classList.toggle('good', all.includes(i)); e.classList.toggle('bad', my.includes(i) && !all.includes(i)); e.classList.toggle('dim', !all.includes(i) && !my.includes(i)); });
    if (r) await cheer(); else { Snd.fx.bad(); hud(); const w = v.whys?.[x], t = v.type === 'trio' ? `האישור של ${G.WHO[v.all[x]][1]} לא מתאים. על הלוח כתוב ${w.map(q => `[[${q}]]`).join(' וגם ')}` : v.type === 'mine' ? `${v.why}. כאן כתוב [[${v.opts[x].t}]]` : v.type === 'label' ? `${v.why}, ולא [[${v.opts[x].t}]]` : v.type === 'pile' ? `${v.why}, וכאן יש [[${G.item(v.bag[x])}]]` : v.why; if (w) $$('.board .ln').forEach(e => e.classList.toggle('look', D.b > 4 || w.includes(e.textContent))); await captain('לא הפעם. ' + he(t) + '.', 'keeper-worried', { btn: 'הבנתי', side: 1 }); } await next(!!r || v.type !== 'mine');
  }
  // פנסים: שניים על תשובה נכונה, אחד עם רמז, כפול על האחרון, ועוד אחד כשיש רצף של שלושה ומעלה
  function gain(r, yes) { if (st.done.length !== cur) return; st.done[cur] = { r: r === 2 && hinted ? 1 : r, y: yes ? 1 : 0, g: r }; st.row = r === 2 ? st.row + 1 : 0; add = r === 2 ? (hinted ? 1 : 2) * (v.twice ? 2 : 1) + (st.row > 2 ? 1 : 0) : r; st.lamps += add; }
  let add = 0; const cheer = async (t = '') => { Snd.fx.good(); Snd.fx.lamp(); hud(); task(`<b>${one(['נכון!', 'יפה!', 'בדיוק!', 'עין חדה!'])}</b> ${t ? he(t) : ''} <u>+${add} ${add === 1 ? 'פנס' : 'פנסים'}</u>`, 'ok'); await wait(t ? 2300 : 1300); };
  const tellp = t => { const e = $('.tellp'); if (e) { e.innerHTML = t; e.classList.toggle('on', !!t); } };

  /* ---- מהלך המבקר ---- */
  async function meet() { v = D.list[cur]; helped = new Set(); asked = 0; hinted = 0; busy = 1; top.innerHTML = ''; ui.innerHTML = ''; hud(); if (v.mode !== 'trio') enter(v.who); await wait(550); table(); Snd.fx.paper(); await guide(); busy = 0; t0 = Date.now(); }
  /* ---- בפעם הראשונה שפוגשים סוג חדש של מבקר, הקפטן מראה צעד אחר צעד איפה מסתכלים ואיפה לוחצים ---- */
  const END = ['.acts', 'מתאים? לוחצים על החותמת הירוקה. לא מתאים? על האדומה'], GUIDE = {
    tag: [['.docs .tag:nth-child(1)', v => `כאן כתוב השם של ${G.WHO[v.who][1]}, באותיות גדולות`], ['.docs .tag:nth-child(2)', () => 'וזה השם שכתוב על התיק, באותיות קטנות'], ['.acts', () => 'אותו שם? לוחצים על הירוק. יש אות אחרת? לוחצים על האדום']],
    abc: [['.board', () => 'רק האותיות האלה נכנסות היום'], ['.docs .token', () => 'זאת האות שהגיעה אליכם. היא כתובה באות קטנה'], ['.acts', () => 'היא נמצאת על הלוח? ירוק. היא לא שם? אדום']],
    names: [['.board', () => 'רק מי שהשם שלו כאן נכנס היום'], ['.docs .tag', () => 'וזה השם של מי שהגיע'], ['.acts', () => 'השם ברשימה? ירוק. הוא לא שם? אדום']],
    mine: [['.docs .tag', () => 'זה השם, באותיות גדולות'], ['.opts', () => 'על אחד התיקים כתוב אותו שם, באותיות קטנות. לוחצים עליו']],
    things: [['.docs .doc', () => 'ברשימה כתוב מה צריך להיות על הדלפק'], ['.bag', () => 'וכאן רואים מה הביאו באמת'], ['.acts', () => 'הכול מתאים? ירוק. משהו אחר? אדום, ואז לוחצים על מה שלא מתאים']],
    label: [['.bag', () => 'את זה הביאו לשער'], ['.opts', () => 'לוחצים על המילה שמתאימה לציור']], gather: [['.docs .doc', () => 'ברשימה כתוב מה לקחת'], ['.bag', () => 'לוחצים על הדברים האלה, ובסוף על הכפתור "זה הכול"']],
    visitor: [['.docs .doc', () => 'זה האישור. קוראים מה כתוב בו'], ['.bub', () => 'כאן כתוב מה אומרים לכם'], ['.bag', () => 'וזה מה שהביאו. האישור, הדיבור והדלפק צריכים להתאים'], ['.board', () => 'כאן כתוב מה אסור היום. גם מי שהכול אצלו מתאים, לא נכנס עם דבר אסור'], ['.acts', () => 'הכול בסדר? ירוק. משהו לא בסדר? אדום, ואז לוחצים על מה שלא בסדר']],
    pile: [['.bub', () => 'כאן כתוב מה צריך'], ['.bag', () => 'לוחצים על הערמה שמתאימה, עם המספר הנכון והדבר הנכון']], trio: [['.board', () => 'כאן כתוב מי יכול להיכנס'], ['.trio', () => 'שלושה מחכים, ורק אחד מתאים לכל מה שכתוב. לוחצים על האישור שלו']],
    case: [['.board', () => 'קודם קוראים את ההוראה'], ['.docs .doc', () => 'אחר כך קוראים את המסמך, ומחפשים פרט שמשנה את ההחלטה'], ['.acts', () => 'לפי ההוראה מותר להיכנס? ירוק. אסור? אדום, ואז לוחצים על השורה שמוכיחה את זה']],
    ask: [['.docs .doc', () => 'הגשם מחק כאן שורה אחת'], ['[data-a="ask"]', () => 'לוחצים כאן, ושואלים על מה שחסר']]
  };
  async function guide() { for (const k of [kindOf(v), ...(v.miss ? ['ask'] : [])]) { if (v.last || st.met.includes(k)) continue; st.met.push(k); await wait(600); for (const [q, t] of GUIDE[k]) { const e = $(q); if (!e || !e.offsetWidth) continue; await point(e, t(v)); } } }
  const point = (e, t) => new Promise(y => { const b = e.getBoundingClientRect(), p = 8, d = document.createElement('div'); d.className = 'gd'; d.innerHTML = `<i style="left:${b.left - p}px;top:${b.top - p}px;width:${b.width + p * 2}px;height:${b.height + p * 2}px"></i><div class="gb">${img('keeper')}<div><p>${t}</p><button class="go">הבנתי</button></div></div>`; document.body.append(d); const g = d.querySelector('.gb'), w = g.offsetWidth, h = g.offsetHeight, W = innerWidth, H = innerHeight, cx = b.left + b.width / 2;
    const spots = [[b.right + 24, b.top + b.height / 2 - h / 2], [b.left - w - 24, b.top + b.height / 2 - h / 2], [cx - w / 2, b.bottom + 22], [cx - w / 2, b.top - h - 22]].map(([x, y]) => [Math.max(8, Math.min(W - w - 8, x)), Math.max(8, Math.min(H - h - 8, y))]), hit = ([x, y]) => Math.max(0, Math.min(x + w, b.right) - Math.max(x, b.left)) * Math.max(0, Math.min(y + h, b.bottom) - Math.max(y, b.top)), at = spots.sort((a, c) => hit(a) - hit(c))[0]; g.style.left = at[0] + 'px'; g.style.top = at[1] + 'px'; const btn = d.querySelector('.go'); btn.focus(); btn.onclick = () => { Snd.fx.tap(); d.remove(); y(); }; });
  async function ask() {
    if ($('.qs')) return $('.qs').remove(); ui.insertAdjacentHTML('beforeend', `<div class="qs">${v.asks.map(f => `<button data-q="${f}">${en(G.ASK[f])}</button>`).join('')}</div>`);
  }
  function answer(f) { const t = G.reply(v, f, D.b); $('.qs')?.remove(); asked++; const a = $('.ans'); a.innerHTML = `<div class="ln new" data-k="${f === v.miss ? 'a' : 'x' + f}">${words(t)}</div>${speak(t)}`; Snd.fx.tap(); $('.bub').classList.add('more'); task(taskOf(v)); }
  function hint() { // הרמז מראה איפה להסתכל, או מוריד אפשרות אחת לא נכונה. גם אצל מי שהכול תקין אצלו מסומן משהו, ולכן הסימון לא מגלה את התשובה
    if (hinted && v.mode !== 'gather') return; hinted = 1; let t = 'השוו את המקומות המסומנים'; if (v.mode === 'gather') { const i = v.right.find(i => !got.includes(i)); if (i !== undefined) take(i); t = 'הדבר הזה כתוב ברשימה'; }
    else if (v.mode) { const l = $$('.opt').filter(e => +e.dataset.o !== v.right), e = one(l); e.classList.add('dim'); e.disabled = true; t = 'זה לא זה. נשארו פחות אפשרויות'; }
    else { const k = v.miss ? [] : v.bad.length ? v.bad : v.key?.length ? v.key : v.type === 'tag' ? (i => [`d0.${i}`, `d1.${i}`])(Math.random() * v.docs[0].l.length | 0) : D.b === 2 && v.docs[0] ? (i => [`d0.${i}`, 'b' + v.bag.findIndex(g => g.own.en === v.docs[0].l[i].t)])(Math.random() * v.docs[0].l.length | 0) : v.v ? (x => $$('.board .ln,.docs .ln,.bag .ln').map(e => e.dataset.k).filter(q => x.some(p => q.startsWith(p))).slice(0, 4))(one([['r'], ['b', 'd0.' + v.docs[0].l.findIndex(l => l.f === 'bag')]])) : []; for (const e of $$('.ln')) e.classList.toggle('look', k.includes(e.dataset.k)); if (v.miss) t = 'חסרה שורה באישור. לוחצים על "לשאול שאלה"'; else if (v.type === 'abc' || v.type === 'names') t = v.type === 'abc' ? `האות הזאת, כשהיא גדולה: [[${v.letter.toUpperCase()}]]` : `השם הזה באותיות גדולות: [[${v.docs[0].l.map(l => l.t).join('').toUpperCase()}]]`; }
    captain(he(t), 'keeper', { small: 1 }); setTimeout(() => { if (top.querySelector('.small')) top.innerHTML = ''; }, 3600);
  }
  function no() { if (mode === 'point') { mode = 'look'; document.body.classList.remove('point'); task(taskOf(v)); return; } if (v.noWhy) return decide(false); mode = 'point'; document.body.classList.add('point'); Snd.fx.tap(); task(kindOf(v) === 'tag' ? 'איזו אות שונה? לחצו עליה' : kindOf(v) === 'case' ? 'איזו שורה מוכיחה את זה? לחצו עליה' : 'מה לא בסדר? לחצו עליו', 'pt'); }
  async function decide(yes, key) {
    if (busy) return; busy = 1; mode = ''; top.innerHTML = ''; document.body.classList.remove('point'); $('.qs')?.remove(); tellp(''); const r = G.judge(v, yes, key), ok = r === 2, e = $('.docs .doc'); if (e) e.insertAdjacentHTML('beforeend', `<div class="mark ${yes ? 'y' : 'n'}">${yes ? 'WELCOME' : 'NOT TODAY'}</div>`); Snd.fx.stamp(); $(`.stp.${yes ? 'yes' : 'no'}`)?.classList.add('hit');
    report(yes, r, key); gain(r, yes); await wait(620);
    if (ok && v.fox) await caught(); else if (yes && v.fox) await sneaked(); else if (ok) await cheer(!yes && v.why ? v.why : '');
    else { Snd.fx.bad(); hud(); for (const x of $$('.ln')) x.classList.toggle('look', (v.bad.length ? v.bad : v.key || []).includes(x.dataset.k)); if (v.miss && !v.ok) $('.ans')?.querySelector('.ln') || answer(v.miss); await captain((r === 1 ? v.fox ? 'זה היה השועל! הוא לא נכנס, אבל ברח לפני שמצאתם את הטעות שלו. ' : 'נכון שלא נכנסים, אבל הבעיה במקום אחר. ' : yes ? 'כאן היה צריך לעצור. ' : 'כאן אפשר היה להיכנס. ') + he(v.why) + '.', 'keeper-worried', { btn: 'הבנתי', side: 1 }); }
    await next(yes);
  }
  // רישום: בשלבים הראשונים המילים עצמן, ומשלב ארבע ההחלטה כולה, עם השלב של הטקסט
  const pickedText = x => [].concat(x).map(i => v.type === 'trio' ? v.docs[i].l[0].t : v.opts ? v.opts[i].t : v.bag[i].own?.en || G.item(v.bag[i])).join(', ').slice(0, 200);
  function report(yes, r, key) {
    const ok = r === 2, h = hinted || helped.size > 2 || again, id = `d${st.day}-${cur}`, shown = [...(v.order || []), ...(v.mode === 'pile' ? v.say.map(l => l.t) : []), ...(v.names ? [v.names.join(' ')] : []), ...v.docs.map(d => d.l.map(l => l.t).join(d.k === 'tag' ? '' : ' '))].join(' | ').slice(0, 580), base = { skill: 'r', ok, at: v.type === 'case' ? 'c' + v.id : id, shown, right: v.mode ? plain(v.why) : v.ok ? 'נכנסים' : plain(v.why), chose: [v.mode ? pickedText(key) : yes ? 'נכנסים' : 'לא נכנסים'], ms: Date.now() - t0 };
    if (D.b < 4) { const ids = v.words.map(w => fe.words.find(x => x.kind === 'word' && x.en.toLowerCase() === w)?.id).filter(Boolean); if (ids.length || D.b === 1) return void fe.answer({ ...base, items: D.b === 1 ? [] : ids, help: hinted ? true : ids.filter(i => helped.has(fe.words.find(x => x.id === i).en.toLowerCase())), ...(D.b === 1 ? {} : { st: D.n, part: 'sent' }) }).catch(console.error); }
    fe.answer({ ...base, items: [], help: h ? true : [], st: v.type === 'case' ? GateCases[v.id].n : D.n, part: v.type === 'case' ? 'quest' : 'sent' }).catch(console.error);
  }
  async function next(yes) { ui.querySelectorAll('.docs,.bag,.bub').forEach(e => e.classList.add('off')); await leave(yes); cur++; top.innerHTML = ''; await save(); busy = 0; if (v.last) return finale(yes); cur < D.list.length ? meet() : evening(); }

  /* ---- ערב: מה קרה בעיר, והקופסה ---- */
  async function evening() {
    document.body.classList.add('dusk'); document.body.classList.remove('night'); document.documentElement.style.setProperty('--sky', 'url(art/gate-day.webp)'); const lit = x => Math.min(Air.max, Math.ceil(x / 3)); Air.set('city', lit(Math.min(st.l0, st.lamps))); Snd.fx.evening(); who.innerHTML = ''; ui.innerHTML = `<div class="citylit">ערב. העיר מוארת ב־<b>${lampsOf(st.lamps)}</b></div>`; hud(); await wait(1100); for (let i = lit(st.l0) + 1; i <= lit(st.lamps); i++) { Air.set('city', i); Snd.fx.lamp(); await wait(380); } await wait(1100); const res = D.list.map((x, i) => ({ x, d: st.done[i] || { r: 0, y: 0 } })), right = o => (o.d.g ?? o.d.r) === 2, good = res.filter(right).length, was = G.rank(st.l0), now = G.rank(st.lamps), miss = res.filter(o => !right(o)), news = res.filter(o => !o.x.mode);
    // בשתי הרצועות הראשונות סיכום קצר בעברית. משם העיתון, במשפטים שבגובה הקורא
    ui.innerHTML = `<div class="paper"><h2>${good === res.length ? 'יום מושלם!' : res.some(o => o.x.fox && right(o)) ? 'השועל לא עבר!' : 'השועל חמק הפעם'}</h2><div class="sumr"><b>${good} מתוך ${res.length}</b><span>${st.lamps > st.l0 ? `נדלקו עוד ${lampsOf(st.lamps - st.l0)} בעיר` : 'העיר מחכה לעוד פנסים'}</span></div>${closet()}${D.b < 3 ? `<div class="faces">${res.map(o => `<span class="nf ${right(o) ? 'g' : 'b'}">${img(o.x.who)}</span>`).join('')}</div>${miss.length ? `<h4>מה כדאי לזכור למחר</h4><div class="news">${miss.map(o => `<div class="nw b"><p>${he(o.x.why)}</p></div>`).join('')}</div>` : '<p class="big">אף טעות אחת. הקפטן יכול לישון בשקט.</p>'}` : `<small>מה כתבו היום בעיתון</small><div class="news">${news.map(({ x, d }, i) => { const t = G.news(x, d.y, D.b, st.day * 5 + i); return `<div class="nw ${right({ d }) ? 'g' : 'b'}"><span class="nf">${img(x.who)}</span><p class="en" dir="ltr">${words(t)}</p>${speak(t)}</div>`; }).join('')}</div>`}<button class="go">${st.part < 12 ? 'יש משהו ליד השער' : 'למחר'}</button></div>`; hud();
    await new Promise(y => { ui.querySelector('.paper>.go').onclick = y; }); if (now > was) { Snd.fx.good(); await captain(`עליתם לדרגת שמירה חדשה: ${G.NAMES[now]}. כל הכבוד!`, 'keeper-happy', { btn: 'תודה!' }); }
    if (st.part < 12) { const P = T.PARTS[st.part]; st.part++; await box(P, st.part); } else { if (T.AFTER.length) await captain(T.AFTER[st.day % T.AFTER.length], 'keeper-happy', { btn: 'לילה טוב', tale: 1 }); }
    close(); await save(); await day();
  }
  function close() { for (const x of D.list) if (x.type === 'case' && !st.seen.includes(x.id)) st.seen.push(x.id); const l = D.list.map((x, i) => st.done[i]).filter((x, i) => x && !D.list[i].last); if (!START && l.length) G.mark(st, l.filter(x => x.r === 2).length / l.length, fe.learner); st.day++; st.n = 0; st.done = []; st.own = undefined; }
  async function box(P, k) {
    const n = P.n[T.high(D.b)], top1 = Array.isArray(n) ? n[0] : '', txt = Array.isArray(n) ? n[1] : n; Snd.fx.paper(); ui.innerHTML = `<div class="gift"><div class="clk">${ClockArt(k, k - 1)}</div><div class="note"><h3>${esc(P.he)}</h3>${k === 1 ? '<p>מישהו השאיר קופסה ליד השער. יש בה חלק אחד ופתק.</p>' : ''}${top1 ? `<p>${esc(top1)}</p>` : ''}<p class="en nt" dir="ltr">${words(txt)}</p>${speak(txt)}<div class="cnt">${k} מתוך 12</div><button class="go">לשים על המדף</button></div></div>`; hud(); setTimeout(() => Snd.fx.tick(), 500); await new Promise(y => { ui.querySelector('.go').onclick = y; }); if (P.cap) await captain(P.cap, 'keeper-worried', { btn: 'להמשיך', tale: 1 }); ui.innerHTML = '';
  }
  // סוף הסיפור: האיש עם המכתב, ושתי המילים הקטנות
  function lastOne() { const h = T.high(D.b), d = T.LAST.docs[h]; return { type: 'last', last: 1, who: 'clock', name: T.LAST.name, ok: true, docs: d.map(x => ({ k: x.k, t: x.t === 'Letter' ? '' : x.t, l: x.l.map(t => ({ t })) })), say: [{ t: T.LAST.say[h] }], bag: [], bad: [], key: d[0].l.flatMap((t, i) => /not/i.test(t) ? ['d0.' + i] : []), why: T.LAST.why, words: [], rule: h < 1 ? 'Read.' : h < 2 ? 'Read the letter.' : 'Read every letter to the end.' }; }
  async function finale(yes) {
    if (!yes) { again = 1; cur--; st.done.length = cur; await captain('חכו. גם אני טעיתי פעם במכתב הזה בדיוק. קראו אותו שוב, לאט, מילה אחרי מילה.', 'keeper-worried', { btn: 'לקרוא שוב' }); return meet(); }
    st.calm = 1; await save(); document.body.classList.add('dusk'); ui.innerHTML = ''; hud(); who.innerHTML = img('clock', 'vis in'); for (const [i, t] of T.LAST.end.entries()) { if (i === 2) { who.innerHTML = ''; ui.innerHTML = `<div class="gift fin"><div class="clk">${ClockArt(12)}</div></div>`; hud(); Snd.fx.clock(); } await captain(t, i ? 'keeper-happy' : 'keeper-worried', { btn: i === 2 ? 'להקשיב' : 'להמשיך', tale: 1 }); }
    ui.innerHTML = `<div class="paper"><h2 dir="ltr" class="en">${words('The Harbour News')}</h2><div class="gift fin"><div class="clk">${ClockArt(12)}</div></div><p class="en big" dir="ltr">${words(T.LAST.news[T.high(D.b)])}</p><button class="go">לפתוח את השער מחר</button></div>`; hud(); await new Promise(y => { ui.querySelector('.go').onclick = y; }); close(); st.n = 0; await save(); await day();
  }

  /* ---- בוקר ---- */
  async function own() { // המילים של הילד, עם ציור. מה שחסר מושלם מדברים שהמשחק מכיר
    const keep = st.own?.length ? st.own : null, list = []; if (keep) for (const w of keep) { const g = G.GOODS[w] && !pics[w] ? w : 0, r = g ? null : await fe.look(w, { pic: 1 }).catch(() => null); if (r?.pic) pics[w] = r.pic; else if (g) pics[w] = `art/g-${w}.webp`; if (pics[w]) list.push({ en: w }); }
    else { for (const x of await fe.next({ skill: 'r', kind: 'word', n: 24 }).catch(() => [])) if (x.pic && /^[a-z]+$/.test(x.en) && list.length < 14) { pics[x.en] = x.pic; list.push({ en: x.en }); } for (const w of ['egg', 'fish', 'map', 'lamp', 'apple', 'book', 'milk', 'clock', 'bread', 'plant', 'honey', 'tea']) if (list.length < 9 && !list.some(x => x.en === w)) { pics[w] = `art/g-${w}.webp`; list.push({ en: w }); } st.own = list.map(x => x.en); } return list;
  }
  async function day() {
    document.body.classList.remove('dusk'); scene(); top.innerHTML = ''; ui.innerHTML = ''; who.innerHTML = ''; v = null; if (!st.n) { st.n = START || G.level(st, fe.learner); st.few = !START && st.day < 3 || !START && st.n < fe.learner.stage.r ? 1 : 0; st.l0 = st.lamps; st.done = []; } const b = G.band(st.n), mine = b === 2 ? await own() : [];
    D = G.day({ n: st.n, d: st.day, seed: st.seed, own: mine, seen: st.seen, h: st.hard, few: st.few }); cur = Math.min(st.done.length, D.list.length); await save(); if (st.part >= 12 && !st.calm) D.list = [...D.list.slice(0, 2), lastOne()]; cur = Math.min(cur, D.list.length - 1);
    if (!cur) { Snd.fx.morning(); const b = rules(), N = D.list.length; ui.innerHTML = `<div class="morn">${wanted(null)}<small>יום ${st.day}: שומרים על ${spot().he}</small><div class="board big"><p class="heb">היום מחכים בתור ${['', '', '', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה'][N]} אנשים, ואחד מהם הוא השועל בתחפושת. תפסו אותו!</p>${b || ''}</div><button class="go">לפתוח את השער</button></div>`; hud(); $$('.board').forEach(fit); await new Promise(y => { ui.querySelector('.go').onclick = y; }); }
    meet();
  }

  /* ---- לחיצות ---- */
  addEventListener('click', e => {
    const s = e.target.closest('[data-say]'); if (s) return fe.say(s.dataset.say); const z = e.target.closest('[data-zoom]'); if (z) { z.closest('.doc').classList.toggle('zoomed'); return fit(z.closest('.doc')); } const q = e.target.closest('[data-q]'); if (q) return answer(q.dataset.q);
    const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'exit') return fe.exit(); if (a === 'sound') { fe.quiet(fe.sound); return; } if (busy || !mode) { const w = e.target.closest('w'); if (w) gloss(w); return; }
    if (a === 'done') return settle(got); if (a === 'hint') return hint(); const o = e.target.closest('.opt'); if (o && mode === 'pick') { if (!o.disabled) take(+o.dataset.o); return; }
    if (a === 'yes') { if (mode === 'point') no(); return decide(true); } if (a === 'no') return no(); if (a === 'ask') return ask();
    const l = e.target.closest('.ln'); if (mode === 'point' && l) return decide(false, l.dataset.k); const w = e.target.closest('w'); if (w) gloss(w);
  });
  // נוגעים במה שעומד מולכם, והוא מגיב
  addEventListener('click', e => { if (mode !== 'look' || busy) return; const i = e.target.closest('.bag .it'), r = who.querySelector('.vis')?.getBoundingClientRect(), hop = x => { x.classList.remove('hop'); void x.offsetWidth; x.classList.add('hop'); }; if (i) { hop(i); return Snd.fx.tap(); } if (r && !e.target.closest('.doc,.bub,.board,.acts,.side,.hud,.task,.gd,.cap,.qs') && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) { hop(who.querySelector('.vis')); if (v.say?.length) fe.say(v.say.map(s => s.t).join(' ')); else Snd.fx.step(); } });
  addEventListener('resize', place); addEventListener('keydown', e => { if (e.key === 'Escape') { if (mode === 'point') no(); $$('.zoomed').forEach(x => { x.classList.remove('zoomed'); fit(x); }); $('.qs')?.remove(); } });

  /* ---- פתיחה ---- */
  fe = await FE.start(); st = G.load(fe.save); let START = 0; if (fe.start) { const m = /^n(\d+)$/.exec(fe.start); st = G.fresh(); if (m) START = +m[1]; else { st.part = 12; st.day = 13; } }
  fe.on('sound', on => { Snd.on = on; if (D) hud(); }); fe.on('pause', () => Snd.hush(1)); fe.on('resume', () => Snd.hush(0)); fe.on('close', () => save()); Snd.on = fe.sound; place(); await document.fonts.ready;
  await Promise.all(['gate-day', 'gate-evening', 'keeper', 'keeper-happy', 'keeper-worried', 'stamp-yes', 'stamp-no', 'doc-pass', 'doc-letter', 'doc-list', 'doc-contract'].map(n => new Promise(y => { const i = new Image(); i.onload = i.onerror = y; i.src = `art/${n}.webp`; }))); window.GateGame = { get st() { return st; }, get v() { return v; }, get D() { return D; }, get cur() { return cur; }, get mode() { return mode; }, get busy() { return busy; } };
  $('#load').classList.add('off'); fe.playing(); top.innerHTML = `<div class="open"><h1>שומר השער</h1><button class="go">${st.at ? 'חוזרים לשער' : 'לקבל את המפתח'}</button></div>`; await new Promise(y => { top.querySelector('.go').onclick = y; }); Snd.start(); Snd.on = fe.sound; Snd.fx.tap(); top.innerHTML = '';
  if (!st.at && !fe.start) for (const o of T.OPEN) await captain(o.he, o.who === 'fox' ? 'fox' : 'keeper', { btn: 'להמשיך' }); await day();
})().catch(e => { console.error(e); (window.GERR ||= []).push(String(e.stack || e)); const l = document.querySelector('#load'); if (l) { l.className = ''; l.innerHTML = '<p>המשחק לא נפתח. אפשר לסגור ולנסות שוב</p>'; } });
