// המסכים שיש רק בדף ההורים שבדפדפן. כל השאר מגיע מ-src/ui/app.js, ונטען אחרי הקובץ הזה
'use strict';
const gateBox = (h, sub = '') => { scrollTo(0, 0); app.innerHTML = `<main class="scene login">${land}<h1>דף ההורים</h1><p>אנגלית למשפחה</p><section class="board web">${h}</section>${sub}<div class="path" style="height:34px;margin-top:auto"></div></main>`; };
let another; // לבחור חשבון אחר במקום זה שזכור במכשיר
function gate() {
  Object.assign(act, webAct); api.web.onState(webState); me = G = P = null; const s = api.web.state(), old = api.web.saved(), hint = !another && api.web.hint();
  if (s.on) {
    gateBox(`<h2>${s.demo ? 'דוגמה עם ילדים שאינם אמיתיים' : 'החשבון מחובר'}</h2><p>${s.demo ? 'אפשר ללחוץ על הכול. שום דבר לא נשמר, ורענון של הדף מחזיר את ההתחלה.' : esc(s.email)}</p><p>${s.demo ? 'בדף האמיתי נכנסים עם חשבון הגוגל של המשפחה ועם קוד ההורים. כאן אין צורך בהם.' : 'הכניסה היא באותו קוד הורים של התוכנה במחשב.'}</p><button class="main" data-a="${s.demo ? 'demoin' : 'door'}">${s.demo ? 'כניסה לדוגמה' : 'כניסה עם קוד'}</button>${s.demo ? '' : '<p><button class="sub" data-a="webleave">יציאה מחשבון הגוגל</button></p>'}`);
    if (!s.demo) act.door(); return;
  }
  gateBox(`<h2>כניסה עם חשבון הגוגל של המשפחה</h2><p>זה החשבון שהגיבוי של התוכנה מחובר אליו. הדף רואה בדרייב רק את הקבצים שהתוכנה יצרה.</p><button class="main" data-a="${old ? 'webresume' : 'webin'}">${old ? 'להמשיך' : 'כניסה עם גוגל'}</button>${hint ? `<p class="sel en">${esc(hint)}</p>` : ''}
<label class="chk"><input type="checkbox" id="mine" ${hint ? 'checked' : ''}>המכשיר הזה שלי, לזכור את כתובת החשבון</label><p class="err" id="err" role="status"></p>${hint ? '<p><button class="sub" data-a="webother">חשבון אחר</button></p>' : ''}`);
  if (old) run(webAct.webresume);
}
async function webEnter(f) {
  const b = $('.board .main'); b.disabled = true; $('#err').textContent = 'טוען את הנתונים מהדרייב'; let r;
  try { r = await f(); } catch (e) { const s = api.web.saved(); $('#err').textContent = e.message; b.disabled = false; b.dataset.a = s ? 'webresume' : 'webin'; return; }
  if (r?.found) { another = 0; return gate(); }
  gateBox(`<h2>לא נמצא גיבוי בחשבון הזה</h2><p class="sel en">${esc(r?.email || '')}</p><p>כדאי לבדוק בתוכנה שבמחשב, באזור ההורים, בלשונית ההגדרות: לאיזה חשבון הגיבוי מחובר, ואם הושלם גיבוי. שום דבר לא נכתב לחשבון.</p><button class="main" data-a="weboops">חזרה</button>`);
}
const webAct = {
  demoin: async () => { await call('parentIn', '1234'); await parent(); },
  webin: () => { const keep = $('#mine').checked; return webEnter(() => api.web.connect(!!another, keep)); }, webresume: () => webEnter(() => api.web.resume()),
  webother: () => { another = 1; gate(); }, weboops: () => { another = 1; gate(); },
  webleave: () => { const go = async () => { await call('out'); api.web.leave(); another = 0; gate(); }; return api.web.state().dirty ? sure('לצאת בלי לשמור?', 'יש שינוי שעוד לא נשמר בדרייב, והוא יאבד.', 'יציאה', go) : go(); },
  async websync() { const s = api.web.state(); if (s.demo) return toast('בדוגמה שום דבר לא נשמר'); if (s.again) await api.web.renew(); else await api.web.refresh(); const n = api.web.state(); if (P && !dlg.open) await parent(1); toast(n.error || 'הכול מעודכן'); }
};
// כפתור קטן בראש הדף: מה מצב השמירה, ולחיצה עליו מסנכרנת או מחדשת את הכניסה
function webState() {
  const e = $('#saved'); if (!e) return; const s = api.web.state();
  e.textContent = s.demo ? 'דוגמה' : s.again ? (s.dirty ? 'לא נשמר, להתחבר שוב' : 'להתחבר שוב') : s.busy ? 'שומר' : s.dirty || s.error ? 'לא נשמר, לנסות שוב' : 'נשמר בדרייב'; e.classList.toggle('warn', !s.demo && !s.busy && !!(s.again || s.dirty || s.error));
}
const webSet = () => { const s = P.B || {}; return `<div class="cols"><section class="card"><h2>החיבור לגוגל דרייב</h2>${s.demo ? '<p>בדוגמה אין חיבור לחשבון.</p>' : `<p>${s.last ? `סונכרן: ${esc(when(s.last))}` : 'עוד לא סונכרן'}</p><p class="sel en" style="display:block;margin:10px 0">${esc(s.email)}</p>`}<p>שינוי שנעשה כאן נשמר מיד בדרייב. המחשב של הילדים מקבל אותו כשהתוכנה פתוחה ויש רשת, בדרך כלל תוך כמה דקות. גם ההתקדמות שמוצגת כאן מעודכנת לפי הסנכרון האחרון של המחשב.</p><div class="acts" style="margin:14px 0 0">${s.demo ? '' : '<button class="sub" data-a="websync">סנכרון עכשיו</button><button class="sub" data-a="webleave">יציאה מהחשבון</button>'}</div></section>
<section class="card"><h2>קוד ההורים</h2><p>הקוד משותף לדף ולתוכנה. החלפה שלו יוצרת גם קוד חדש לשעת הצורך</p><div class="acts" style="margin:14px 0 0"><button class="sub" data-a="newcode">החלפת הקוד</button></div></section>
<section class="card"><h2>על הדף</h2><p>דף ההורים של אנגלית למשפחה, גרסה ${esc(P.D.version)}. הדף מתחבר ישירות לדרייב של המשפחה, בלי שרת באמצע. הנתונים של הילדים נמצאים בזיכרון רק כל עוד הדף פתוח, ולא נשמרים במכשיר.</p></section></div>`; };
// חזרה לדף אחרי זמן מה, וכל כמה דקות: מביאים את מה שהתחדש, בלי להפריע למי שבאמצע פעולה
async function webFresh() { const s = api.web.state(); if (document.hidden || !P || s.demo || !s.on || s.again) return webState(); await api.web.refresh(); if (P && !dlg.open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) await parent(1); }
document.addEventListener('visibilitychange', () => { webFresh().catch(() => {}); }); setInterval(() => webFresh().catch(() => {}), 3 * 60000); setInterval(webState, 20000);
addEventListener('beforeunload', e => { if (api.web.state().dirty) e.preventDefault(); });
