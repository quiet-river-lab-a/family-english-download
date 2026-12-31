// המסכים שיש רק בדפדפן: הכניסה עם גוגל, ניסיון המשחקים ומצב השמירה. כל השאר מגיע מ-src/ui/app.js, ונטען אחרי הקובץ הזה
'use strict';
// הילדים והמשחקים מיועדים למסך של מחשב. בטלפון נשאר דף ההורים בלבד
const wide = () => innerWidth >= 760, webHouse = () => { const s = api.web.state(); return s.on && !s.demo && wide(); };
const gateBox = (h, sub = '') => { scrollTo(0, 0); app.innerHTML = `<main class="scene login">${land}${wide() && !api.web.state().demo ? '<h1>אנגלית למשפחה</h1><p>בדפדפן, בלי התקנה</p>' : '<h1>דף ההורים</h1><p>אנגלית למשפחה</p>'}${sub ? `<div class="boards"><section class="board web">${h}</section>${sub}</div>` : `<section class="board web">${h}</section>`}<div class="path" style="height:34px;margin-top:auto"></div></main>`; };
const tryCard = () => wide() ? '<section class="board web"><h2>ניסיון המשחקים</h2><p>כל המשחקים, בכל שלב, כולל משחק העיר. בלי חשבון, ושום דבר לא נשמר ולא משפיע על הילדים.</p><button class="main" data-a="try">כניסה לניסיון</button></section>' : '';
let left; // אחרי יציאה מהחשבון
let another; // לבחור חשבון אחר במקום זה שזכור במכשיר
function gate() {
  Object.assign(act, webAct); if (api.tried) return wide() ? trialIn(1) : gateBox('<h2>צריך מסך רחב יותר</h2><p>המשחק מיועד למסך של מחשב. אפשר לפתוח את אותו קישור במחשב.</p>'); api.web.onState(webState); me = G = P = null; const s = api.web.state(), old = api.web.saved(), hint = !another && api.web.hint(); if (webHouse()) return login();
  if (s.on) {
    gateBox(`<h2>${s.demo ? 'דוגמה עם ילדים שאינם אמיתיים' : 'החשבון מחובר'}</h2><p>${s.demo ? 'אפשר ללחוץ על הכול. שום דבר לא נשמר, ורענון של הדף מחזיר את ההתחלה.' : esc(s.email)}</p><p>${s.demo ? 'בדף האמיתי נכנסים עם חשבון הגוגל של המשפחה ועם קוד ההורים. כאן אין צורך בהם.' : 'הכניסה היא באותו קוד הורים של התוכנה במחשב.'}</p><button class="main" data-a="${s.demo ? 'demoin' : 'door'}">${s.demo ? 'כניסה לדוגמה' : 'כניסה עם קוד'}</button>${s.demo ? '' : '<p><button class="sub" data-a="webleave">יציאה מחשבון הגוגל</button></p>'}`);
    if (!s.demo) act.door(); return;
  }
  gateBox(`<h2>כניסה עם חשבון הגוגל של המשפחה</h2><p>כבר לומדים אצלכם? זה החשבון שהתוכנה מחוברת אליו. משפחה חדשה? בחשבון הזה תישמר ההתקדמות.</p><p>הדף רואה בדרייב רק קבצים של אנגלית למשפחה.</p>${wide() ? '' : '<p>הילדים משחקים במחשב. בטלפון ההורים רואים את ההתקדמות וקובעים מה לומדים.</p>'}<button class="main" data-a="${old ? 'webresume' : 'webin'}">${old ? 'להמשיך' : 'כניסה עם גוגל'}</button>${hint ? `<p class="sel en">${esc(hint)}</p>` : ''}
<label class="chk"><input type="checkbox" id="mine" ${hint ? 'checked' : ''}>המכשיר הזה שלי, לזכור את כתובת החשבון</label><p class="err" id="err" role="status"></p>${hint ? '<p><button class="sub" data-a="webother">חשבון אחר</button></p>' : ''}${left ? '<p>יצאתם, וכל מה שהדף שמר במחשב הזה נמחק. אם המחשב לא שלכם, כדאי לצאת גם מחשבון הגוגל שבדפדפן.</p><p><a class="sub" href="https://accounts.google.com/Logout" target="_blank" rel="noopener">יציאה מגוגל בדפדפן הזה</a></p>' : ''}`, tryCard());
  if (old) run(webAct.webresume);
}
let mineTick; // הסימון שהמכשיר שלי, עד שהמשפחה החדשה נוצרת
async function webEnter(f) {
  const b = $('.board .main'); b.disabled = true; $('#err').textContent = 'טוען את הנתונים מהדרייב'; let r;
  try { r = await f(); } catch (e) { const s = api.web.saved(); $('#err').textContent = e.message; b.disabled = false; b.dataset.a = s ? 'webresume' : 'webin'; return; }
  if (r?.found) { another = left = 0; return gate(); }
  if (r?.fresh) return webNew(r.email);
  gateBox(`<h2>לא נמצא גיבוי בחשבון הזה</h2><p class="sel en">${esc(r?.email || '')}</p><p>כדאי לבדוק בתוכנה שבמחשב, באזור ההורים, בלשונית ההגדרות: לאיזה חשבון הגיבוי מחובר, ואם הושלם גיבוי. שום דבר לא נכתב לחשבון.</p><button class="main" data-a="weboops">חזרה</button>`);
}
// חשבון שאין בו עדיין כלום: קובעים קוד הורים ומתחילים, בלי להתקין
function webNew(email) {
  const f = (id, t) => `<label style="display:block;margin:14px auto 0;max-width:220px">${t}<input class="txt code" style="width:100%" id="${id}" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label>`;
  gateBox(`<h2>משפחה חדשה, מתחילים כאן</h2><p class="sel en">${esc(email)}</p><p>קובעים קוד הורים של ארבע ספרות. הוא פותח את האזור שבו מוסיפים ילדים ורואים התקדמות.</p>${f('c1', 'קוד חדש')}${f('c2', 'שוב אותו קוד')}<p class="err" id="err" role="status"></p><button class="main" data-a="dosetup">להתחיל</button><p>התוכנה כבר מותקנת אצלכם? קודם מחברים אותה לחשבון גוגל, בהגדרות שבאזור ההורים, ואז נכנסים כאן עם אותו חשבון.</p><p><button class="sub" data-a="weboops">חשבון אחר</button></p>`); $('#c1').focus();
}
const webAct = {
  async dosetup() {
    const a = $('#c1').value, e = $('#err'), b = $('.board .main'); if (!/^\d{4}$/.test(a)) return e.textContent = 'הקוד צריך להיות של ארבע ספרות'; if (a !== $('#c2').value) return e.textContent = 'שני הקודים לא זהים';
    if (b.disabled) return; b.disabled = true; e.textContent = 'שומר בדרייב'; let r; try { r = await api.web.create(a, mineTick); } catch (x) { e.textContent = x.message; b.disabled = false; return; }
    another = left = 0; if (r.recovery) return showRecovery(r.recovery, () => parent()); gate(); toast('בחשבון הזה כבר יש משפחה. נכנסים עם הקוד שלה');
  },
  demoin: async () => { await call('parentIn', '1234'); await parent(); },
  webin: () => { const keep = mineTick = $('#mine').checked; return webEnter(() => api.web.connect(!!another, keep)); }, webresume: () => webEnter(() => api.web.resume()),
  webother: () => { another = 1; gate(); }, weboops: () => { another = 1; gate(); },
  async webleave() {
    const go = async () => { await call('out'); await api.web.leave(); another = 0; left = 1; gate(); }; let s = api.web.state(); if (s.dirty && !s.again) { toast('שומר לפני היציאה'); await api.web.refresh(); s = api.web.state(); }
    return s.dirty ? sure('לצאת בלי לשמור?', `יש תשובות או שינויים שעוד לא נשמרו בדרייב, והם יאבדו. ${s.again ? 'כדי לשמור אותם חוזרים, ולוחצים על הכפתור להתחבר שוב.' : 'כדי לשמור אותם חוזרים, ומנסים שוב כשיש רשת.'}`, 'יציאה בלי לשמור', go) : go();
  },
  try: () => trialIn(me?.trial || 1), trystage: v => trialIn(+v),
  async websync() { const s = api.web.state(); if (s.demo) return toast('בדוגמה שום דבר לא נשמר'); if (s.again) await api.web.renew(); else await api.web.refresh(); const n = api.web.state(); if (P && !dlg.open) await parent(1); toast(n.error || 'הכול מעודכן'); }
};
/* ניסיון המשחקים: ילד מדומה שנבנה בזיכרון. התשובות לא יוצאות מהמסך, ו-answer ב-bridge.js לא כותב אותן */
async function trialIn(n) { const sound = me?.trial ? me.sound : true, r = await call('trial', n); P = G = null; me = { ...r, sound, first: 1, ix: Learn.index(BASE, r.packs) }; home(); }
function trialHome() {
  const n = me.trial, st = me.an.stage; if (!me.first && [...'rwl'].some(s => st[s].n !== n || st[s].all)) return trialIn(n); me.first = 0; // עברו שלב בזמן הניסיון. השלב נקבע רק בכפתורים
  const open = Learn.open(me.cx), tile = g => { const x = Learn.gameOf(g), on = !!Learn.CLASSIC[g] || open.includes(g); return `<button class="tile ${DARK[g] ? 'dark' : ''} ${on ? '' : 'shut'}" style="--c:${COLORS[g]}" data-a="game" data-v="${g}" ${on ? '' : 'disabled'}><b>${x.n}</b><span>${on ? x.d : x.s === 'l' && !me.sound ? 'נפתח כשהקול פועל' : 'אין לו חומר בשלב הזה'}</span><span class="art" style="padding-inline:0">${sceneSvg(g)}</span></button>`; };
  const boss = s => `<button class="tile boss" data-a="boss" data-v="${s}" ${s === 'l' && !me.sound ? 'disabled' : ''}>${pic('trophy')}<div><b>האתגר הגדול ב${SKILLS[s]}</b><span>סוף השלב, בלי לחכות שיהיו מוכנים אליו</span></div></button>`, bigOne = c => `<h2 class="kind">${esc(c.name)}</h2>${Big.tile(c)}${c.trial.length > 1 ? `<section class="shelf"><h2>או לקפוץ למקום אחר</h2><div class="chipset">${c.trial.map(t => `<button class="chip" data-a="bigat" data-g="${esc(c.id)}" data-v="${esc(t.id)}">${esc(t.name)}</button>`).join('')}</div><p>המשחק נפתח במצב שמתאים למקום שנבחר. גובה האנגלית נקבע לפי השלב.</p></section>` : ''}`;
  const T = api.tried; scrollTo(0, 0); app.innerHTML = `<main class="scene kid try">${land}<div class="wrap"><div class="top"><h1>${T ? 'גרסת ניסיון' : 'ניסיון המשחקים'}</h1><button class="pill ${me.sound ? '' : 'off'}" data-a="sound" aria-pressed="${me.sound}">${me.sound ? 'הקול פועל' : 'משחקים בשקט'}</button>${me.sound ? `<button class="pill mine" data-a="voices">${pic(Voices.voice(mine().v).fig)}קולות</button>` : ''}${T ? '' : '<button class="pill" data-a="out">יציאה מהניסיון</button>'}</div>${T ? (me.games || []).map(bigOne).join('') : ''}
<section class="shelf"><h2>באיזה שלב?</h2><div class="chipset">${BASE.stages.map(s => `<button class="chip" data-a="trystage" data-v="${s.n}" aria-pressed="${s.n === n}">שלב ${s.n}, ${esc(s.name)}</button>`).join('')}</div><p>${T ? 'השלב קובע את גובה האנגלית במשחק. ההתקדמות נשמרת רק בדפדפן הזה, ולא משפיעה על אף ילד.' : 'שום דבר מכאן לא נשמר, ולא משפיע על אף ילד. החלפת שלב מתחילה מחדש.'}</p></section>
${T ? '' : (me.games || []).map(bigOne).join('')}
${T ? '' : `<h2 class="kind">משחקים קלאסיים</h2><div class="tiles small trio">${Learn.classics(me.cx).map(tile).join('')}</div>`}
${T ? '' : Object.entries({ r: 'קוראים', l: 'מקשיבים', w: 'כותבים' }).map(([s, t]) => `<h2 class="kind">${t}</h2><div class="tiles small">${Object.keys(GAMES).filter(g => GAMES[g].s === s).map(tile).join('')}</div><div class="tiles n1 bossrow">${boss(s)}</div>`).join('')}</div></main>`;
}
const webBar = () => `<div class="webbar"><span class="en sel">${esc(api.web.state().email)}</span><button class="pill" id="saved" data-a="websync" role="status"></button><button class="pill" data-a="try">ניסיון המשחקים</button><button class="pill" data-a="webleave">יציאה ומחיקה מהמחשב הזה</button></div>`;
// כפתור קטן בראש הדף: מה מצב השמירה, ולחיצה עליו מסנכרנת או מחדשת את הכניסה
let told;
function webState() {
  const e = $('#saved'), s = api.web.state(); if (!s.again) told = 0; else if (G && me && !me.trial && !told) { told = 1; toast('החיבור לגוגל פג. התשובות נשמרות בינתיים במחשב הזה, ובמסך הבית אפשר להתחבר שוב'); } if (!e) return;
  e.textContent = s.demo ? 'דוגמה' : s.again ? (s.dirty ? 'לא נשמר, להתחבר שוב' : 'להתחבר שוב') : s.busy ? 'שומר' : s.dirty || s.error ? 'לא נשמר, לנסות שוב' : 'נשמר בדרייב'; e.classList.toggle('warn', !s.demo && !s.busy && !!(s.again || s.dirty || s.error));
}
const webSet = () => { const s = P.B || {}; return `<div class="cols"><section class="card"><h2>החיבור לגוגל דרייב</h2>${s.demo ? '<p>בדוגמה אין חיבור לחשבון.</p>' : `<p>${s.last ? `סונכרן: ${esc(when(s.last))}` : 'עוד לא סונכרן'}</p><p class="sel en" style="display:block;margin:10px 0">${esc(s.email)}</p>`}<p>שינוי שנעשה כאן נשמר מיד בדרייב. המחשב של הילדים מקבל אותו כשהתוכנה פתוחה ויש רשת, בדרך כלל תוך כמה דקות. גם ההתקדמות שמוצגת כאן מעודכנת לפי הסנכרון האחרון של המחשב.</p><div class="acts" style="margin:14px 0 0">${s.demo ? '' : '<button class="sub" data-a="websync">סנכרון עכשיו</button><button class="sub" data-a="webleave">יציאה מהחשבון</button>'}</div></section>
<section class="card"><h2>קוד ההורים</h2><p>הקוד משותף לדף ולתוכנה. החלפה שלו יוצרת גם קוד חדש לשעת הצורך</p><div class="acts" style="margin:14px 0 0"><button class="sub" data-a="newcode">החלפת הקוד</button></div></section>
${goneCard()}<section class="card"><h2>על הדף</h2><p>אנגלית למשפחה בדפדפן, גרסה ${esc(P.D.version)}. הדף מתחבר ישירות לדרייב של המשפחה, בלי שרת באמצע. הנתונים של הילדים נמצאים בזיכרון רק כל עוד הדף פתוח. תשובות של ילד שלומד כאן נכתבות במחשב רק עד שהן נשמרות בדרייב.</p></section></div>`; };
// חזרה לדף אחרי זמן מה, וכל כמה דקות: מביאים את מה שהתחדש, בלי להפריע למי שבאמצע פעולה
async function webFresh() {
  const s = api.web.state(); if (s.demo || !s.on || s.again || document.hidden && !s.dirty) return webState();
  await api.web.refresh(); if (!document.hidden && P && !dlg.open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) await parent(1);
}
document.addEventListener('visibilitychange', () => { webFresh().catch(() => {}); }); setInterval(() => webFresh().catch(() => {}), 3 * 60000); setInterval(webState, 20000); addEventListener('online', () => webFresh().catch(() => {}));
addEventListener('beforeunload', e => { if (api.web.state().dirty) e.preventDefault(); });
