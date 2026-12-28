// משחק העיר: המסכים. הכללים ב-city-core.js, העלילה ב-city-story.js והציור ב-city-art.js.
// נטען לפני app.js, ומשתמש בעזרים שלו (me, call, play, act). פעולות הלחיצה של המשחק מתחילות ב-c_
const CityGame = (() => {
  'use strict';
  const C = City, S = City.story; let st, view, dict, talk, win = {}, gone = 0;
  const cash = n => n === 1 ? 'מטבע אחד' : `${['', '', 'שני', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה', 'עשרה'][n] || n} מטבעות`, img = (id, k = 38) => `<img class="gi" alt="" src="${CityArt.icon(id)}" width="${k}" height="${k}" draggable="false">`;
  const real = s => C.level(st, s, me.an.stage[s].n), lv = s => { if (!(st.tall[s] <= real(s))) st.tall[s] = real(s); return st.tall[s]; }, store = (id, n = st.goods[id] || 0) => n ? `יש במחסן: ${C.heCount(id, n, 1)}` : 'אין במחסן', nowIn = id => `במחסן יש עכשיו ${C.heCount(id, st.goods[id])}`, listens = () => me.sound && me.kid.skills.l, box$ = () => $('#cwin');

  // real הגובה שהילד הגיע אליו, ו-lv הגובה של היום: טקסט לא נעשה קשה יותר באמצע יום, כדי שהזמנה שכבר קראו לא תתחלף

  /* ---- שמירה ולמידה ---- */
  function save() { st.at++; const e = { k: 'city', i: 'save', save: JSON.stringify(st) }; me.log.push({ ...e, t: new Date().toISOString() }); call('answer', e).catch(z => toast(z.message)); }
  const log = e => { const z = { r: G.r, k: 'city', g: 'city', ...e }; me.log.push({ ...z, d: today(), t: new Date().toISOString() }); call('answer', z).catch(x => toast(x.message)); };
  // talk: מה שהשחקן צריך להבין עכשיו. כל טקסט חדש פותח אחד, והתשובה הראשונה קובעת
  const begin = (code, text, s = 'r', k = '') => { talk = { code, text, s, key: text + k, help: new Set(), x: [], t0: Date.now(), over: 0 }; if (text && been('h', talk.key)) talk.help.add('x:before'); };
  // מי שמבין לבד מקבל תוספת קטנה: בלי טעות, ובלי פירוש למילה שכבר למד. st.once זוכר עד סוף היום לכל טקסט: h ביקשו בו פירוש, x הייתה בו טעות, p התוספת כבר ניתנה
  const been = (f, t) => [...f].some(c => st.once.includes(c + C.tag(t))), note = (c, t) => { if (!been(c, t)) st.once = [...st.once, c + C.tag(t)].slice(-120); };
  const known = id => 'rl'.split('').some(s => me.an.rec[s].has(id)) || me.ix.items.get(id).stage < me.an.stage.r.n; // מילה חדשה לא מבטלת את התוספת
  const own = n => { if (been('hxp', talk.key)) return ''; note('p', talk.key); C.solo(st, n); return ` הסתדרת בלי תרגום, וקיבלת בונוס: ${cash(n)}.`; };
  const LOST = { h: 'השתמשת בתרגום, ולכן הפעם אין בונוס', x: 'הייתה טעות, ולכן הפעם אין בונוס' }, solo = (n, l = [talk.key]) => l.some(t => been('p', t)) ? '' : l.some(t => been('hx', t)) ? `<p class="csolo off">${LOST[l.some(t => been('h', t)) ? 'h' : 'x']}</p>` : `<p class="csolo"><i class="coin"></i>מי שמסתדר בלי תרגום ובלי טעויות מקבל בונוס: ${cash(n)}</p>`;
  const lost = c => { const b = $('.csolo'); if (b) { b.classList.add('off'); b.textContent = LOST[c]; } };
  // keys: המילים שההחלטה תלויה בהן. רושמים רק מילים שהילד כבר פגש, או שהגיע לשלב שלהן, כדי שהמשחק לא ימלא את התרגול במילים מוקדמות מדי
  function mark(ok, keys, got) {
    if (got) talk.x.push(got); if (!ok) { note('x', talk.key); lost('x'); } if (talk.over) return; talk.over = 1; const s = talk.s, now = me.an.stage[s].n, ids = [...new Set(keys.map(k => dict(k)?.id).filter(id => id && me.ix.items.has(id)))].filter(id => me.an.rec[s].has(id) || me.ix.items.get(id).stage <= now + 1);
    const list = ok ? ids.filter(id => !talk.help.has(id)) : ids, row = { s, ok, q: talk.text, ms: Date.now() - talk.t0, h: talk.help.size ? 1 : 0, ...(ok ? {} : { x: talk.x.slice() }) };
    if (list.length) list.forEach(id => log({ ...row, i: id, src: srcOf(id), a: me.ix.items.get(id).en })); else log({ ...row, i: 'q:city/' + talk.code, src: 'base', a: keys.join(' ') || talk.text });
    if (ok && (talk.help.size || real(s) > lv(s))) return; const d = C.learned(st, s, ok, now); if (d > 0) toast('ממחר ידברו איתך ברחוב כמו עם סוחר מנוסה'); // עזרה במילה לא מורידה גובה, אבל גם לא מעלה
  }
  // טקסט באנגלית: לחיצה על מילה מציגה את הפירוש ומשמיעה אותה
  const text = t => String(t).split(/([A-Za-z]+(?:'[a-z]+)?)/).map((w, i) => i % 2 ? `<span class="cw" data-a="c_word" data-v="${esc(w)}">${esc(w)}</span>` : esc(w)).join('');
  const speech = (lines, o = {}) => { const all = (Array.isArray(lines) ? lines : [{ en: lines }]); return `<div class="ctext ${o.cls || ''}" lang="en" data-t="${esc(all.map(l => l.en).join(' ') + (o.k || ''))}">${me.sound ? `<button class="cear" data-a="c_ear" data-v="${esc(all.map(l => l.en).join(' '))}" aria-label="להשמיע">${spk}</button>` : ''}${all.map(l => `<p ${l.tag ? `data-tag="${l.tag}"` : ''} ${l.id ? `data-id="${l.id}"` : ''}>${text(l.en)}</p>`).join('')}</div>`; };
  function show(tags, keys = []) { // מסמן בטקסט את מה שלא נקרא
    $$('#cwin .ctext p').forEach(p => p.classList.toggle('see', tags.some(t => t === p.dataset.tag || t === p.dataset.id))); const k = new Set(keys.filter(Boolean)); $$('#cwin .ctext p.see .cw').forEach(w => w.classList.toggle('hit', k.has(w.dataset.v.toLowerCase()) || k.has(w.dataset.v.toLowerCase().replace(/e?s$/, '')))); $('#cwin p.see')?.scrollIntoView({ block: 'nearest' });
  }

  /* ---- המסך ---- */
  const night = () => ['close', 'sum'].includes(st.step);
  const scene = () => ({ st, night: night(), sky: C.plan(st.day).sky, stall: C.has(st, 'bakery'), ship: st.day === 5, boat: st.day === 4 || st.day === 6 || st.day > 6, actors: win.actors, look: win.look });
  function open() {
    if (!dict) dict = Learn.glossary(BASE, S.GLOSS); hush(); clearInterval(G?.tick); think(); G = { g: 'city', r: rid() }; st = C.last(me.log) || C.fresh(); win = {}; gone = 0;
    scrollTo(0, 0); app.innerHTML = `<main class="city"><div class="cmap"><canvas class="cback"></canvas><canvas class="cmove" role="img" aria-label="הרחוב הראשון"></canvas><div id="cspots"></div></div><div class="cscene" hidden></div><div class="czoom"><button data-a="c_zoom" data-v="1.35" aria-label="להתקרב">+</button><button data-a="c_zoom" data-v=".74" aria-label="להתרחק">−</button></div><header class="chud"><button class="pill" data-a="home">יציאה</button><span id="cday" class="cbadge"></span><span id="cclock" class="cbadge"></span><span id="ccoins" class="cbadge"></span><span id="crep" class="cbadge"></span><button class="pill" data-a="c_bag">המחסן</button><button class="pill" id="csound" data-a="c_sound"></button></header><div id="cnow" role="status" hidden></div><aside id="cgoal"></aside><section id="cwin" aria-live="polite" hidden></section></main>`;
    view = CityArt.stage($('.cmap'), scene); hud(); step();
  }
  // המשימה של עכשיו, במילים של בן. היא תמיד על המסך: ברחוב למעלה, ובתוך חלון בראש החלון, עם כפתור שמוביל למקום הנכון
  const TO = { orders: 'ללוח ההזמנות', market: 'לשוק', bakery: 'למאפייה', carpentry: 'לנגרייה', grocery: 'למכולת', stall: 'לדוכן' };
  function now(z = C.next(st)) {
    const o = z.i === undefined ? null : C.order(st.day, z.i), who = o && S.PEOPLE[o.who].n, one = st.day === 1 && !z.more, more = z.more ? 'כדאי לאפות עוד לחם, כדי שיהיה לנו מה למכור בדוכן. ' : '';
    return { orders: one ? `${who} השאירה לנו הזמנה ראשונה על הלוח! בואו נראה מה היא רוצה לקנות.` : 'יש הזמנה חדשה על הלוח. בואו נראה מה מבקשים מאיתנו.', read: one ? 'לחם? את זה אני יודע לאפות! בואו נקרא מה כתוב במתכון שלי.' : `${more}יש מתכון שעוד לא הכנו. הוא מחכה לנו ${z.at === 'bakery' ? 'במאפייה' : 'בנגרייה'}.`, buy: more + (one ? 'עכשיו קונים בשוק את החומרים שכתובים במתכון.' : z.top === z.g ? 'חלק ממה שהוזמן אפשר לקנות בשוק.' : 'חסרים לנו חומרים. אפשר לקנות אותם בשוק.'), make: more + (z.at === 'bakery' ? 'כל החומרים כבר אצלנו. אפשר להתחיל לאפות!' : 'כל החומרים כבר אצלנו. אפשר להתחיל לבנות!'), open: `כדי להכין את ההזמנה צריך קודם לפתוח את ${C.BUILD[z.at]?.he}.`, send: `הסחורה מוכנה! עכשיו אורזים אותה ושולחים. ההזמנה היא של ${who}.`, stall: 'יש לנו סחורה למכירה. הגיע הזמן לפתוח את הדוכן!', end: 'אין לנו היום עוד מה למכור. אפשר לסיים את היום ולהמשיך מחר.' }[z.do];
  }
  const nowHtml = (z, btn) => `<canvas data-who="ben"></canvas><p><b>בן</b>${now(z)}</p>${btn ? `<button class="main" data-a="c_go" data-v="${z.at}">${TO[z.at]}</button>` : ''}`;
  // מה שצריך להביא מהשוק: המתכון שקוראים, החומרים של מתכון מוכר או ההזמנה עצמה
  function wanted() {
    const z = C.next(st); if (z.do !== 'buy') return ''; const g = C.split(z.top).g, R = z.top !== z.g && C.RECIPES[g], h = lv('r'); if (R && st.books.includes(g)) return `<div class="cneed"><b>כדי ${C.HEB[g][5].more} צריך:</b><p class="cuse">${Object.entries(R.use).map(([id, n]) => `<span class="${(st.goods[id] || 0) < n ? 'no' : ''}">${img(id, 28)}${n}</span>`).join('')}</p></div>`;
    return `<div class="cneed"><b>${R ? 'מה כתוב במתכון:' : 'מה כתוב בהזמנה:'}</b>${speech(R ? R.text[h - 1] : C.orderText(C.order(st.day, z.i), h))}</div>`;
  }
  const HERE = { orders: 'orders', pack: 'orders', market: 'market', bakery: 'bakery', carpentry: 'carpentry', stall: 'stall' };
  function hud() {
    $('#cday').innerHTML = `<i class="sun"></i><b>יום ${st.day}</b>`; $('#cclock').innerHTML = `<i class="clk"></i><b>${night() ? 'ערב' : C.clock(st.min)}</b>`; $('#crep').innerHTML = `<i class="hrt"></i><b>${st.rep}</b>`; const c = $('#ccoins'), was = +c.dataset.n; c.innerHTML = `<i class="coin"></i><b>${st.coins}</b>`; c.dataset.n = st.coins; if (was >= 0 && was !== st.coins) { c.classList.remove('up', 'down'); void c.offsetWidth; c.classList.add(st.coins > was ? 'up' : 'down'); } $('#csound').textContent = me.sound ? 'הקול פועל' : 'משחקים בשקט';
    const work = st.step === 'work', os = orders(), left = os.filter(o => !st.orders[o.i]).length, spot = (v, t, n = '', cls = '') => `<button class="cspot ${cls}" data-spot="${v}" data-a="c_go" data-v="${v}">${t}${n ? `<b>${n}</b>` : ''}</button>`;
    $('#cspots').innerHTML = !work || !box$().hidden ? '' : spot('orders', 'לוח ההזמנות', left) + spot('market', 'השוק') + ['bakery', 'grocery', 'carpentry'].filter(b => C.BUILD[b].day <= st.day && !(b === 'grocery' && C.has(st, b))).map(b => C.has(st, b) ? spot(b, C.BUILD[b].he) : spot(b, `לפתוח את ${C.BUILD[b].he}`, C.BUILD[b].cost, 'shut')).join('') + spot('stall', 'הדוכן'); const z = work && box$().hidden && C.next(st), n = $('#cnow'); n.hidden = !z; if (z) { n.style.top = $('.chud').offsetHeight + 8 + 'px'; n.innerHTML = nowHtml(z); CityArt.portrait($('#cnow canvas'), 'ben'); $(`[data-spot="${z.at}"]`)?.classList.add('main', 'now'); }
    const goal = (t, ok) => `<li class="${ok ? 'ok' : ''}">${t}</li>`; $('#cgoal').hidden = !work || !box$().hidden; $('#cgoal').innerHTML = work ? `<h3>היום ברחוב</h3><ul>${os.map(o => goal(`הזמנה: ${S.PEOPLE[o.who].n}, עד ${C.clock(o.by)}. תשלום: ${cash(o.pay)}`, st.orders[o.i])).join('')}${Object.keys(C.RECIPES).filter(g => C.GOODS[g].day <= st.day && C.has(st, C.GOODS[g].at) && (!st.books.includes(g) || C.GOODS[g].day === st.day)).slice(-2).map(g => goal(`מתכון חדש: ${C.GOODS[g].he}`, st.books.includes(g))).join('')}${goal('להכין סחורה ולפתוח את הדוכן', 0)}</ul>${reread()}` : ''; view.fit();
  }
  const orders = () => C.plan(st.day).orders.map((_, i) => C.order(st.day, i));
  function frame(html, cls = '') { const b = box$(); b.className = cls; b.innerHTML = html; b.hidden = false; const at = st.step === 'work' && (HERE[win.kind] || win.kind === 'recipe' && C.GOODS[win.g].at); if (at) { const z = C.next(st); $('#cwin .ctop').insertAdjacentHTML('afterend', `<div class="cnow">${nowHtml(z, z.at !== at)}</div>`); } b.scrollTop = 0; hud(); stand(b); $$('#cwin canvas[data-who]').forEach(cv => CityArt.portrait(cv, /^\d$/.test(cv.dataset.who) ? +cv.dataset.who : cv.dataset.who)); }
  // הדובר עומד מעל החלון, מהמותניים ומעלה, אם נשאר שם מקום. אחרת הוא בצד
  function stand(b) { const f = b.matches('.talk') && b.querySelector('.cface'); b.classList.remove('over'); if (f) { b.classList.add('over'); const free = innerHeight - b.offsetHeight - 78; if (free < 190) b.classList.remove('over'); else b.style.setProperty('--fh', Math.min(free, 470) + 'px'); } const s = b.matches('.talk') && win.look && CityArt.scene(scenes()); const m = $('.cscene'); m.hidden = !s; m.classList.toggle('dusk', night() && !/night/.test(s)); if (s) m.style.backgroundImage = `url(${s})`; }
  // הרקע מאחורי הדובר. חנות שעוד לא נפתחה נראית מהרחוב. בנמל בלילה הציור מראה את המגדלור דולק, ולכן עד שהוא נדלק בעלילה רואים את הרחוב עצמו
  const scenes = () => { const shop = b => C.has(st, b) ? b : 'street', sea = () => !night() ? 'harbour' : st.pages > 5 ? 'harbour-night' : ''; return { bakery: () => C.has(st, 'bakery') ? 'bakery' : 'bakery-ruin', grocery: () => shop('grocery'), carpentry: () => shop('carpentry'), light: sea, market: sea, stall: () => 'harbour', houses: () => 'street' }[win.look]?.(); };
  function close() { $('.cscene').hidden = true; box$().hidden = true; win = {}; hush(); hud(); }
  const face = who => `<canvas class="cface" data-who="${who}"></canvas>`, x = '<button class="cx" data-a="c_close">לרחוב</button>', back = (a, v, t) => `<span><button class="cx" data-a="${a}" data-v="${v}">${t}</button> ${x}</span>`;
  function step() { ({ open: morning, work: () => { close(); if (C.broke(st)) poor(); }, stall: guestNext, close: evening, sum: summary })[st.step](); }

  /* ---- שיחות ---- */
  // לאן המצלמה נוסעת כשמישהו מדבר
  const PLACE = { ben: 'bakery', gold: 'grocery', sam: 'carpentry', dan: 'light', finn: 'market', captain: 'market', farmer: 'market', miller: 'market', teacher: 'houses', nurse: 'houses' };
  const lookOf = l => l.at || PLACE[l.who] || win.look || 'bakery';
  const said = (z, low, top = '') => { const { l, h } = z, P = S.PEOPLE[l.who], en = l.en?.[h - 1]; frame(`${l.who ? face(l.who) : ''}<div class="cbody">${top}${P ? `<h2>${P.n}<small>${l.paper ? 'מתוך הפתק' : P.job}</small></h2>` : ''}${l.he ? `<p class="chint">${esc(l.he)}</p>` : ''}${en ? speech(en, { cls: l.paper ? 'paper' : '' }) : ''}${low}</div>`, 'talk'); };
  // לקרוא שוב מה שכבר נאמר. כאן רק קוראים: שום תשובה לא נבחרת שוב
  function past(seen, j, end, label) {
    const z = seen[j], last = j + 1 >= seen.length, p = z.l.pick?.[z.said]; win = { look: z.look, past: 1, prev: () => past(seen, j - 1, end, label), next: () => last ? end() : past(seen, j + 1, end, label), skip: end };
    said(z, `${p ? `<p class="chint">התשובה שלך:</p>${speech(p.en[z.h - 1], { cls: 'mine' })}` : ''}<div class="acts"><button class="main" data-a="c_next">${last ? label : 'לשורה הבאה'}</button>${j ? '<button class="sub" data-a="c_prev">לשורה הקודמת</button>' : ''}${last ? '' : `<button class="sub" data-a="c_skip">${label}</button>`}</div>`, '<p class="cpast">מה שנאמר קודם</p>');
  }
  function lines(list, done, code) {
    const seen = [], pays = list.some(l => l.pick), texts = () => seen.map(z => z.l.en?.[z.h - 1]).filter(Boolean); let i = -1;
    const next = () => {
      if (++i >= list.length) { if (pays && !texts().some(t => been('hx', t))) { C.solo(st, 2); toast(`הסתדרת בלי תרגום, וקיבלת בונוס: ${cash(2)}`); } return done(); }
      const l = list[i], h = lv('r'), en = l.en?.[h - 1], z = seen[i] = { l, h, look: lookOf(l), miss: new Set(), say: '', order: l.pick && Learn.mix(l.pick.map((p, k) => k)) }; begin(`${code}-${i}`, en || ''); draw(z);
      if (en && listens()) { play(en); const n = list[i + 1]?.en?.[h - 1]; if (n) loud(n); }
    };
    function draw(z) {
      const { l, h } = z, need = l.build && !C.has(st, l.build) && C.BUILD[l.build].cost, prev = i ? '<button class="sub" data-a="c_prev">מה נאמר קודם?</button>' : ''; win = { next, look: z.look, prev: () => past(seen.slice(0, i), i - 1, () => draw(z), l.pick ? 'חזרה לשאלה' : 'חזרה לשיחה') };
      said(z, `<p class="csay" role="status">${z.say}</p>${z.order ? `<div class="cpicks">${z.order.map(k => `<button class="copt en ${z.miss.has(k) ? 'miss' : ''}" data-a="c_reply" data-v="${k}" ${z.miss.has(k) ? 'disabled' : ''}>${esc(l.pick[k].en[h - 1])}</button>`).join('')}</div>${prev && `<div class="acts">${prev}</div>`}` : `<div class="acts">${need ? `<button class="main" data-a="c_give" ${st.coins < need ? 'disabled' : ''}>לתת ${cash(need)}</button><button class="sub" data-a="c_next">אולי אחר כך</button>` : '<button class="main" data-a="c_next">המשך</button>'}${prev}</div>`}${pays ? solo(2, texts()) : ''}`);
      win.give = () => { C.build(st, l.build); view.redraw(); next(); };
      win.reply = (k, b) => { const p = l.pick[k]; if (p.no) { b.classList.add('miss'); b.disabled = true; z.miss.add(k); mark(false, [], p.en[h - 1]); $('.csay').textContent = z.say = p.no; return; } z.said = k; mark(true, []); if (p.fx === 'bakery' && !C.has(st, 'bakery')) { C.build(st, 'bakery'); view.redraw(); } else st.rep++; next(); };
    }
    next();
  }
  // באמצע היום אפשר לחזור לעיתון ולשיחת הבוקר
  const reread = () => `<div class="cagain"><button class="sub" data-a="c_news">העיתון של היום</button>${S.DAYS[st.day] ? '<button class="sub" data-a="c_told">השיחה של הבוקר</button>' : ''}</div>`;
  function told() { win = {}; begin('told', ''); const h = lv('r'), seen = S.DAYS[st.day].open.map(l => { win.look = lookOf(l); return { l, h, look: win.look, said: l.pick?.findIndex(p => !p.no) }; }); past(seen, 0, close, 'לרחוב'); }
  function morning() { const d = S.DAYS[st.day]; lines(d?.open || [], () => { save(); lesson(); }, st.day + '-open'); }
  // המילים החדשות של היום, למי שעוד לא מכיר אותן
  function lesson() {
    const keys = [...new Set(Object.values(C.GOODS).filter(g => g.day === st.day).map(g => g.key)), ...(st.day === 1 ? ['coin'] : [])], fresh = keys.map(k => [k, dict(k)]).filter(([, w]) => !(w.id && 'rl'.split('').some(s => me.an.rec[s].get(w.id)?.done))); if (!fresh.length) return paper(); win = {};
    frame(`<div class="cbody"><h2>פנקס הסוחר, יום ${st.day}</h2><p>כמה מילים שכדאי להכיר לפני שיוצאים לרחוב. לוחצים על מילה כדי לשמוע אותה.</p><div class="ccards">${fresh.map(([k, w]) => `<button class="ccard" data-a="c_hear" data-v="${k}">${k === 'coin' ? '<i class="coin big"></i>' : img(Object.keys(C.GOODS).find(g => C.GOODS[g].key === k), 60)}<b class="en">${k}</b><small>${esc(w.he)}</small></button>`).join('')}</div><div class="acts"><button class="main" data-a="c_paper">לקרוא את עיתון הבוקר</button></div></div>`, 'wide');
  }
  function paper(again) {
    const n = C.news(st.day, lv('r')), due = win.got; begin('news', n.map(x => x.en).join(' ')); win = {};
    frame(`<div class="cbody"><div class="cnews"><h2 class="en">The Harbour News</h2><p class="en cdate">Day ${C.num(st.day)}</p>${speech(n)}</div><p class="chint">בעיתון כתוב מה אנשים רוצים לקנות היום ומה יתייקר מחר.</p>${due ? `<p class="chint">${due}</p>` : ''}<div class="acts">${again ? '<button class="main" data-a="c_close">לרחוב</button>' : '<button class="main" data-a="c_start">יוצאים לרחוב</button>'}</div></div>`, 'wide');
  }

  /* ---- ארגזים בלי תוויות: מילים שהילד ביקש להן עזרה, ומילים של מיקוד והכנה למבחן ---- */
  function crates() {
    const all = Learn.uniq([...st.help.map(id => me.ix.items.get(id)), ...(Learn.pick(me.cx, 'pairs', 8))].filter(i => i?.kind === 'word' && i.en.length < 22), i => i.he).filter((i, k, a) => a.findIndex(z => z.en === i.en) === k).slice(0, 5); if (st.day < 2 || all.length < 3) return work();
    win = { crates: all, left: Learn.mix(all), tried: new Set() }; begin('crates', ''); drawCrates();
  }
  function drawCrates(say = 'הסבל הביא ארגזים, אבל התוויות נפלו מהם בדרך. לוחצים על תווית, ואז על הארגז שהיא שייכת אליו. על כל התאמה נכונה בניסיון הראשון מקבלים מטבע.') {
    const L = win.left; frame(`<div class="cbody"><h2>ארגזים בלי תוויות</h2><p class="csay" role="status">${say}</p><div class="ccards">${win.crates.map((i, k) => `<button class="ccard crate ${i.ok ? 'ok' : ''}" data-a="c_crate" data-v="${k}">${itemPic(i) || ''}<small>${esc(i.he)}</small>${i.ok ? `<b class="en">${esc(i.en)}</b>` : '<b>?</b>'}</button>`).join('')}</div><div class="clabels">${L.map((i, k) => `<button class="clabel en ${win.on === k ? 'on' : ''}" data-a="c_label" data-v="${k}">${esc(i.en)}</button>`).join('')}</div><div class="acts">${L.length ? '<button class="sub" data-a="c_work">לדלג ולצאת לרחוב</button>' : '<button class="main" data-a="c_work">לרחוב</button>'}</div></div>`, 'wide');
  }
  function crate(k) {
    const i = win.crates[k], l = win.left[win.on]; if (i.ok) return; if (!l) return drawCrates('קודם לוחצים על תווית, ורק אחר כך על ארגז.');
    const ok = l === i, first = !win.tried.has(l.id); win.tried.add(l.id); if (first) log({ s: 'r', i: l.id, src: srcOf(l.id), ok, q: l.he, a: l.en, ...(ok ? {} : { x: [i.he] }) });
    if (!ok) return drawCrates(`זה לא הארגז הנכון. כאן יש ${esc(i.he)}.`); win.crates[k] = { ...i, ok: 1 }; win.left.splice(win.on, 1); win.on = undefined; st.help = st.help.filter(z => z !== i.id); if (first) C.earn(st, 1); drawCrates(win.left.length ? 'נכון! ועכשיו התווית הבאה.' : 'מעולה, כל התוויות חזרו למקום.');
  }
  function work() { st.step = 'work'; save(); close(); if (C.broke(st)) poor(); }
  function poor() { frame(`<div class="cbody"><h2>הקופה ריקה</h2><p>גברת גולד צריכה עזרה בסידור המדפים. היא תשלם שנים עשר מטבעות על שעת עבודה.</p><div class="acts"><button class="main" data-a="c_chore">לעזור לה</button>${x}</div></div>`); }

  /* ---- השוק ---- */
  const stepper = (k, n, max, extra = '') => `<span class="cstep"><button data-a="c_less" data-v="${k}" ${n <= 0 ? 'disabled' : ''} aria-label="פחות">−</button><b>${n}</b><button data-a="c_more" data-v="${k}" ${n >= max ? 'disabled' : ''} aria-label="עוד">+</button>${extra}</span>`;
  function market(say = '') {
    const h = lv('r'), list = C.offers(st.day); win = { ...win, kind: 'market', o: null }; begin('market', '');
    frame(`<div class="cbody"><header class="ctop"><h2>השוק</h2>${x}</header><p class="csay" role="status">${say || 'כל מוכר כתב מה הוא מוכר, כמה זה עולה ומתי מקבלים את הסחורה. כדאי להשוות לפני שקונים.'}</p>${wanted()}<div class="coffers">${list.map(o => `<article class="coffer">${face(o.who)}<div>${speech(C.offerText(o, h))}<div class="acts"><button class="main" data-a="c_offer" data-v="${o.k}">לקנות</button>${h === 1 ? img(o.g) : ''}</div></div></article>`).join('')}</div></div>`, 'wide');
  }
  function offer(k) { const o = C.offers(st.day)[k], t = C.offerText(o, lv('r')); begin('offer', t.map(z => z.en).join(' ')); win = { ...win, o, t, n: 1, pay: 0 }; drawOffer(); }
  function drawOffer(say = '') {
    const { o, t, n, pay } = win; frame(`<div class="cbody"><header class="ctop"><h2>${S.PEOPLE[o.who].n}</h2>${back('c_market', '', 'חזרה לשוק')}</header>${wanted()}<div class="cduo">${face(o.who)}${speech(t)}</div><div class="crow"><span>כמה לקנות?</span>${stepper('n', n, 20)}</div><div class="crow"><span>כמה מטבעות לשלם?</span>${stepper('pay', pay, st.coins, `<button data-a="c_more5" ${pay + 5 > st.coins ? 'disabled' : ''}>+5</button>`)}</div><p class="csay" role="status">${say}</p>${solo(1)}<div class="acts"><button class="main" data-a="c_pay">לשלם</button></div></div>`);
  }
  function pay() {
    const { o, n, pay } = win, need = C.total(o, n), keys = [C.GOODS[o.g].key, C.num(o.price)]; if (!n) return drawOffer('קודם צריך לבחור כמה לקנות.');
    if (pay < need) { const fee = o.fee && pay === need - o.fee; mark(false, [C.num(fee ? o.fee : o.price)], C.num(pay)); drawOffer(fee ? 'זה לא כל הסכום. המוכר מצביע על השורה האחרונה.' : st.coins < need ? 'אין לך מספיק מטבעות. אפשר לקנות כמות קטנה יותר.' : 'זה לא מספיק. המחיר מסומן כאן.'); return show(fee ? ['fee'] : ['price'], [C.num(fee ? o.fee : o.price)]); }
    if (pay > need) mark(false, [C.num(o.price)], C.num(pay)); else mark(true, keys); const more = own(1); if (!win.went) { win.went = 1; C.pass(st, C.TIME.buy); } const got = C.buy(st, o, n); save();
    const bits = [pay > need ? `שילמת ${cash(pay)}, אבל המחיר היה ${cash(need)}. קיבלת עודף.` : `שילמת ${cash(need)}.`, o.when ? `הסחורה תגיע מחר בבוקר, כמו שהמוכר כתב: ${C.heCount(o.g, got)}.` : got ? `${nowIn(o.g)}.` : 'לא קיבלת שום סחורה.', o.bad ? `בשורה האחרונה היה כתוב שחלק מהסחורה מקולקל: ${C.heCount(o.g, o.bad)}.` : '', more.trim()].filter(Boolean);
    if (o.bad || pay > need) { drawOffer(bits.join(' ')); show(o.bad ? ['bad'] : ['price'], [C.num(o.bad || o.price)]); $('#cwin .crow').remove(); $('#cwin .crow').remove(); $('#cwin .acts').innerHTML = '<button class="main" data-a="c_market">חזרה לשוק</button>'; } else market(bits.join(' '));
  }

  /* ---- הזמנות ---- */
  function board(say = '') {
    const h = lv('r'); for (const o of orders()) if (!st.once.includes('r' + o.i)) st.once = [...st.once, 'r' + o.i]; win = { kind: 'orders' }; begin('orders', '');
    frame(`<div class="cbody"><header class="ctop"><h2>לוח ההזמנות</h2>${x}</header><p class="csay" role="status">${say || (st.day === 1 && !st.orders[0] ? 'הזמנה היא פתק של לקוח: מה הוא רוצה לקנות, כמה ועד איזו שעה. מכינים בדיוק את זה, שולחים לו ומקבלים תשלום.' : 'מכינים לכל לקוח בדיוק מה שהוא ביקש. על משלוח שמגיע באיחור משלמים פחות.')}</p><div class="cnotes">${orders().map(o => `<article class="cnote ${st.orders[o.i] ? 'ok' : ''}">${face(o.who)}<h3>${S.PEOPLE[o.who].n}</h3>${speech(C.orderText(o, h))}<div class="acts">${st.orders[o.i] ? `<b>${st.orders[o.i] === 'late' ? 'נמסר באיחור' : 'נמסר'}</b>` : `<span class="cpay"><i class="coin"></i>תשלום: ${cash(o.pay)}</span>${o.items.every(x => (st.goods[x.id] || 0) >= x.n) ? `<button class="main" data-a="c_pack" data-v="${o.i}">לארוז ולשלוח</button>` : '<small>הסחורה עוד לא מוכנה</small>'}`}</div></article>`).join('')}</div>${reread()}</div>`, 'wide');
  }
  const mine = f => Object.keys(st.goods).filter(id => !f || f(C.split(id).G)).sort();
  function pack(i) { const o = C.order(st.day, i), t = C.orderText(o, lv('r')); begin('order', t.map(z => z.en).join(' ')); win = { kind: 'pack', o, t, put: {} }; drawPack(); }
  function drawPack(say = '') {
    const ids = mine(g => g.price); frame(`<div class="cbody"><header class="ctop"><h2>המשלוח של ${S.PEOPLE[win.o.who].n}</h2>${back('c_go', 'orders', 'חזרה ללוח')}</header><div class="cduo">${face(win.o.who)}${speech(win.t)}</div>${ids.length ? `<div class="cshelf">${ids.map(id => `<div class="cgood">${img(id)}<span>${C.heName(id)}<small>${store(id)}</small></span>${stepper('put:' + id, win.put[id] || 0, st.goods[id])}</div>`).join('')}</div>` : '<p class="chint">המחסן ריק. קודם צריך לקנות חומרים ולהכין סחורה.</p>'}<p class="csay" role="status">${say}</p>${solo(2)}<div class="acts"><button class="main" data-a="c_send" ${ids.length ? '' : 'disabled'}>לשלוח</button></div></div>`);
  }
  // המילים שלא נקראו נכון, מתוך ההשוואה
  const blame = bad => bad.map(b => b.key).filter(Boolean), gotOf = bad => bad.map(b => b.got).filter(Boolean).join(', ');
  const why = b => b.why === 'n' ? 'הכמות לא נכונה' : b.why === 'color' ? 'הצבע לא נכון' : b.why === 'extra' ? 'יש בארגז משהו שלא הוזמן' : 'חסר בארגז משהו שהוזמן';
  function send() {
    if (!Object.values(win.put).some(Boolean)) return drawPack('הארגז עדיין ריק.'); if (!C.canWork(st, C.TIME.send)) return drawPack('כבר מאוחר מדי לשלוח היום. עדיין אפשר לפתוח את הדוכן.'); const { o } = win, r = C.send(st, o, win.put);
    if (r.bad.length) { mark(false, blame(r.bad), gotOf(r.bad) || 'חסר'); save(); drawPack(`הלקוח החזיר את הארגז. ${why(r.bad[0])}. איבדנו חצי שעה, אבל אפשר לתקן ולשלוח שוב.`); return show(['items', 'no', ...r.bad.map(b => b.id)], blame(r.bad)); }
    mark(true, C.keysOf(o.items)); const more = own(2); save(); view.redraw(); board(`ההזמנה של ${S.PEOPLE[o.who].n} הגיעה מדויקת, וקיבלת ${cash(r.pay)}.${r.late ? ' המשלוח איחר, ולכן התשלום היה נמוך יותר.' : ''}${more}`);
  }

  /* ---- מאפייה ונגרייה ---- */
  function shop(b, say = '') {
    win = { kind: b }; const list = Object.keys(C.RECIPES).filter(g => C.GOODS[g].at === b && C.GOODS[g].day <= st.day);
    frame(`<div class="cbody"><header class="ctop"><h2>${C.BUILD[b].he}</h2>${x}</header><p class="csay" role="status">${say || (b === 'bakery' ? 'כל אפייה אורכת ארבעים דקות.' : 'כל עבודה אורכת ארבעים דקות.')}</p><div class="crecipes">${list.map(g => { const known = st.books.includes(g), m = C.most(st, g); return `<article class="crecipe">${img(C.GOODS[g].color ? g + '.red' : g, 56)}<div><h3>${C.GOODS[g].he}<small>${store(g, mine().filter(id => C.split(id).g === g).reduce((a, id) => a + st.goods[id], 0))}</small></h3>${known ? `<p class="cuse">${Object.entries(C.RECIPES[g].use).map(([id, n]) => `<span class="${(st.goods[id] || 0) < n ? 'no' : ''}">${img(id, 28)}${n}</span>`).join('')}<span>${C.batch(st, g) > 1 ? C.HEB[g][4] ? 'מתקבלות' : 'מתקבלים' : 'מתקבל'} ${C.heCount(g, C.batch(st, g), 1)}</span></p>${C.GOODS[g].color ? colors(g) : ''}` : '<p>מתכון חדש שעוד לא הכנת</p>'}<div class="acts">${known ? m ? `<button class="main" data-a="c_again" data-v="${g}">${C.HEB[g][5].more.split(' ')[0]} עוד</button>` : `<b>${C.heLack(st, g)}</b><button class="sub" data-a="c_go" data-v="market">לקנות בשוק</button>` : `<button class="main" data-a="c_recipe" data-v="${g}">לקרוא את המתכון</button>`}</div></div></article>`; }).join('')}</div></div>`, 'wide');
  }
  const colors = g => `<div class="ccolors">${Object.keys(C.COLORS).map((c, i) => `<label><input type="radio" name="col-${g}" value="${c}" ${(win.color || 'red') === c ? 'checked' : ''}><i style="background:${{ red: '#c8412f', blue: '#2f6fb0', green: '#3d8a50', white: '#f3efe4' }[c]}"></i><span>${C.COLORS[c]}</span></label>`).join('')}</div>`, colorOf = g => C.GOODS[g].color && ($(`[name="col-${g}"]:checked`)?.value || 'red');
  function recipe(g) { const R = C.RECIPES[g], t = R.text[lv('r') - 1]; begin('recipe-' + g, t); win = { kind: 'recipe', g, t: t.match(/[^.]+\./g).map(s => ({ en: s.trim(), tag: 'all' })), put: {}, time: 0, steps: [] }; if (!st.once.includes('v' + g)) st.once = [...st.once, 'v' + g]; drawRecipe(); }
  function drawRecipe(say = '') {
    const { g, t, put, time, steps } = win, R = C.RECIPES[g], food = C.GOODS[g].at === 'bakery', ids = food ? Object.keys(C.GOODS).filter(id => ['flour', 'milk', 'sugar', 'egg', 'apple', 'honey'].includes(id) && C.GOODS[id].day <= st.day) : ['wood'], color = win.color;
    frame(`<div class="cbody"><header class="ctop"><h2>מתכון חדש: ${C.GOODS[g].he}</h2>${back('c_go', C.GOODS[g].at, 'חזרה')}</header>${speech(t, { cls: 'paper' })}<div class="cshelf">${ids.map(id => `<div class="cgood">${img(id)}<span>${C.heName(id)}<small>${store(id)}</small></span>${stepper('put:' + id, put[id] || 0, st.goods[id] || 0)}</div>`).join('')}</div>${food ? `<div class="crow"><span>כמה דקות בתנור?</span><span class="ctimes">${[10, 20, 30, 40, 50].map(n => `<button class="${time === n ? 'on' : ''}" data-a="c_time" data-v="${n}">${n}</button>`).join('')}</span></div>` : `<div class="crow"><span>סדר העבודה</span><span class="ctimes">${['paint', 'build', ...(R.steps.includes('wash') ? ['wash'] : []), 'cut'].map(s => `<button class="en ${steps.includes(s) ? 'on' : ''}" data-a="c_stepx" data-v="${s}">${steps.includes(s) ? steps.indexOf(s) + 1 + '. ' : ''}${C.STEPS[s]}</button>`).join('')}</span></div>${colors(g)}`}<p class="csay" role="status">${say}</p>${solo(2)}<div class="acts"><button class="main" data-a="c_make">${food ? 'לאפות' : 'לבנות'}</button></div></div>`); if (color) $(`[name="col-${g}"][value="${color}"]`)?.click();
  }
  async function make() {
    const { g, put, time, steps } = win, R = C.RECIPES[g], food = C.GOODS[g].at === 'bakery', col = colorOf(g); win.color = col; if (!Object.values(put).some(Boolean)) return drawRecipe('עוד לא בחרת חומרים. את מה שחסר במחסן אפשר לקנות בשוק.'); if (food && !time) return drawRecipe('צריך לבחור את זמן האפייה.'); if (!food && steps.length < R.steps.length) return drawRecipe('צריך לסדר את כל שלבי העבודה.'); if (!C.canWork(st, C.minutes(g))) return drawRecipe('כבר מאוחר מדי להתחיל עבודה חדשה. עדיין אפשר לפתוח את הדוכן.');
    const bad = C.wrongs(g, put, time, steps), n = C.make(st, g, col, 1, !!bad.length, Object.fromEntries(Object.entries(put).filter(z => z[1]))); mark(!bad.length, bad.length ? bad.map(b => b.key).filter(Boolean) : [...Object.entries(R.use).flatMap(([id, k]) => [C.GOODS[id].key, C.num(k)])], bad.map(b => b.got).filter(Boolean).join(', ') || undefined); const more = bad.length ? '' : own(2); save(); await busy(food);
    if (!bad.length) { view.redraw(); return shop(C.GOODS[g].at, `${C.HEB[g][5].ok} ${nowIn(C.idOf(g, col))}. מעכשיו אפשר ${C.HEB[g][5].more} בלחיצה אחת.${more}`); }
    win.put = {}; win.steps = []; const b = bad[0], tip = b.id === 'time' ? 'זמן האפייה לא היה נכון' : b.id === 'steps' ? 'סדר העבודה לא היה נכון' : b.got && !b.key ? 'הוספת משהו שלא כתוב במתכון' : 'הכמויות לא היו נכונות'; drawRecipe(`לא יצא טוב. ${tip}. ${n ? `הצלחנו להציל ${C.heCount(C.idOf(g, col), n)}. אפשר לנסות שוב.` : 'אפשר לנסות שוב.'}`); const near = new RegExp(b.id === 'time' ? 'minutes' : b.id === 'steps' ? 'first|then|end|before|after|when' : b.key ? `\\b(${b.key}|${C.GOODS[b.id].key})` : '\\b(no|not|enough)\\b', 'i'); win.t.forEach(l => { l.tag = near.test(l.en) ? 'see' : 'all'; }); const said = $('.csay').textContent; drawRecipe(said); show([win.t.some(l => l.tag === 'see') ? 'see' : 'all'], blame(bad));
  }
  const busy = food => { const b = box$(); b.insertAdjacentHTML('beforeend', `<div class="cbusy"><i></i><p>${food ? 'בתנור' : 'בעבודה'}</p></div>`); return new Promise(y => setTimeout(y, 1100)); };
  async function again(g) { const col = colorOf(g); if (!C.canWork(st, C.minutes(g))) return shop(C.GOODS[g].at, 'כבר מאוחר מדי להתחיל עבודה חדשה. עדיין אפשר לפתוח את הדוכן.'); const n = C.make(st, g, col); save(); await busy(C.GOODS[g].at === 'bakery'); win.color = col; const c = col; shop(C.GOODS[g].at, `${C.HEB[g][5].ok} ${nowIn(C.idOf(g, col))}. השעה ${C.clock(st.min)}.`); if (c) $(`[name="col-${g}"][value="${c}"]`).checked = true; }

  /* ---- הדוכן ---- */
  function stall(say = '') {
    const ids = [...new Set(mine(g => g.price).map(id => C.split(id).g))], w = me.kid.skills.w; win = { kind: 'stall' }; if (ids.length && listens()) loud(C.guest(st, 0, lv('l')).en); // הכנת הקול לוקחת כמה שניות
    frame(`<div class="cbody"><header class="ctop"><h2>הדוכן</h2>${x}</header><p class="csay" role="status">${say || (!ids.length ? 'הדוכן עדיין ריק. לקוחות יבואו רק כשיהיה לנו מה למכור.' : `קובעים מחיר לכל מוצר ופותחים. ${st.day > 1 ? 'מוצר שכולם מחפשים היום, לפי העיתון, אפשר למכור במחיר גבוה. ' : ''}אחרי שפותחים את הדוכן, אי אפשר לחזור לעבודה עד מחר.`)}</p>${ids.length ? `<div class="cshelf prices">${ids.map(g => `<div class="cgood">${img(C.GOODS[g].color ? g + '.red' : g)}<span>${C.GOODS[g].he}<small>המחיר: ${cash(C.priceOf(st, g))}</small></span><span class="ctimes">${[[-1, 'זול'], [0, 'רגיל'], [1, 'יקר']].map(([v, n]) => `<button class="${(st.price[g] || 0) === v ? 'on' : ''}" data-a="c_price" data-v="${g}" data-n="${v}">${n}</button>`).join('')}</span></div>`).join('')}</div>` : ''}<div class="acts">${w && ids.length ? st.sign === st.day ? '<b>השלט כבר תלוי, ובזכותו יגיעו עוד שני לקוחות</b>' : '<button class="sub" data-a="c_sign">לכתוב שלט שיביא עוד לקוחות</button>' : ''}${ids.length ? '<button class="main" data-a="c_openstall">לפתוח את הדוכן</button>' : '<button class="sub" data-a="c_endday">לסיים את היום בלי לפתוח את הדוכן</button>'}</div></div>`);
  }
  function sign() { const s = C.sign(st, lv('w')); begin('sign-' + s.g, s.he, 'w'); win = { kind: 'sign', s, toks: s.en.split(' '), at: 0, miss: 0 }; win.mix = Learn.mix(win.toks.map((t, i) => i)); drawSign(); }
  function drawSign(say = '') { const { s, toks, at, mix, used = [] } = win; frame(`<div class="cbody"><header class="ctop"><h2>שלט לדוכן</h2>${back('c_go', 'stall', 'חזרה')}</header><p>על השלט צריך להיות כתוב: <b>${esc(s.he)}</b></p><div class="csign en">${toks.map((t, i) => i < at ? `<span>${esc(t)}</span>` : '<i></i>').join(' ')}</div><div class="clabels">${mix.map(i => `<button class="clabel en" data-a="c_tile" data-v="${i}" ${used.includes(i) ? 'disabled' : ''}>${esc(toks[i])}</button>`).join('')}</div><p class="csay" role="status">${say}</p></div>`); }
  function tile(i) { const { toks } = win; if (toks[i] !== toks[win.at]) { mark(false, [], [...toks.slice(0, win.at), toks[i]].join(' ')); win.miss++; return drawSign(win.miss > 2 ? `המילה הבאה בשלט היא: ${en(toks[win.at])}` : 'זאת לא המילה הבאה.'); } win.at++; (win.used ||= []).push(i); if (win.at < toks.length) return drawSign(); mark(true, []); st.sign = st.day; save(); if (listens()) play(win.s.en); stall('השלט מוכן, ותלינו אותו על הדוכן.'); }
  function openStall() { st.many = C.crowd(st); st.guest = 0; st.step = 'stall'; save(); guestNext(); }
  function guestNext() {
    if (st.guest >= st.many || !Object.keys(st.goods).some(id => C.split(id).G.price)) return endStall(); const s = listens() ? 'l' : 'r', g = C.guest(st, st.guest, lv(s)); begin('guest', g.en, s, '#' + st.guest); win = { kind: 'guest', g, put: {}, t0: Date.now(), wait: 26 + lv(s) * 8, look: 'stall', actors: [{ who: g.look, u: 12.9, v: 8.3 }] }; if (s === 'l') { win.quiet = win.mute = 1; const n = C.guest(st, st.guest + 1, lv(s)); if (st.guest + 1 < st.many) loud(n.en); } drawGuest(st.day === 1 && !st.guest && s === 'r' ? 'הלקוח הראשון שלנו! קוראים מה הוא מבקש, בוחרים בדיוק את זה ולוחצים על "בבקשה".' : ''); if (s === 'l') hearGuest();
  }
  // השעון של הלקוח מתחיל רק אחרי שהוא סיים לדבר
  async function hearGuest() { const w = win, ok = await play(w.g.en); if (win !== w) return; if (!ok && w.quiet) { w.quiet = 0; talk.s = 'r'; } if (w.mute) { w.mute = 0; w.t0 = Date.now(); drawGuest(ok ? '' : 'הקול לא זמין כרגע, אז הנה מה שהלקוח אמר.'); } }
  function drawGuest(say = '', end) {
    const { g, put } = win, ids = mine(z => z.price); frame(`${face(g.look)}<div class="cbody"><header class="ctop"><h2>לקוח ${st.guest + 1} מתוך ${st.many}</h2><button class="cx" data-a="c_shut">לסגור את הדוכן</button></header>${win.quiet ? `<div class="cquiet"><button class="ear" data-a="c_again1" aria-label="להשמיע שוב">${spk}</button><button class="sub" data-a="c_read">להראות את המילים</button></div>` : speech(end && win.bye ? [{ en: g.en }, { en: g.no }] : [{ en: g.en, tag: 'items' }], { k: '#' + st.guest })}<i class="cwait" style="--s:${win.wait}s;--d:-${Math.round((Date.now() - win.t0) / 1000)}s" ${end || win.slow || win.mute ? 'hidden' : ''}></i><p class="csay" role="status">${say}</p>${end ? '<div class="acts"><button class="main" data-a="c_nextguest">הלקוח הבא</button></div>' : `<div class="cshelf tray">${ids.map(id => `<div class="cgood big">${img(id, 76)}<span>${C.heName(id)}<small>${store(id)}</small></span>${stepper('put:' + id, put[id] || 0, st.goods[id])}</div>`).join('')}</div>${solo(1)}<div class="acts"><button class="main" data-a="c_serve">בבקשה</button><button class="sub" data-a="c_none">מצטערים, זה לא במלאי</button></div>`}</div>`, 'talk');
  }
  const after = say => { hush(); win.mute = 0; st.guest++; save(); st.guest--; win.quiet = 0; drawGuest(say, 1); };
  function serve() {
    const { g, put } = win; if (!Object.values(put).some(Boolean)) return drawGuest('עוד לא בחרת מה לתת ללקוח.'); if (g.walks && !C.compare([g], put).length) { win.bye = 1; mark(true, C.keysOf([g])); return after('הבנת נכון, אבל המחיר היה גבוה מדי והלקוח הלך.' + own(1)); }
    const r = C.serve(st, g, put, !win.slow && (win.mute || Date.now() - win.t0 < win.wait * 1000)); if (r.bad.length) { mark(false, blame(r.bad), gotOf(r.bad)); win.slow = 1; win.quiet = 0; win.put = {}; drawGuest(`לא בדיוק. ${why(r.bad[0]).replace(' בארגז', '')}. אפשר לנסות שוב.`); return show(['items'], blame(r.bad)); }
    mark(true, C.keysOf([g])); const more = own(1); view.redraw(); after(`הלקוח מרוצה! קיבלת ${cash(r.pay + r.tip)}${r.tip ? ', כולל טיפ על שירות מהיר' : ''}.${more}`);
  }
  function none() { const { g } = win; if ((st.goods[g.id] || 0) >= g.n) { mark(false, C.keysOf([g]).slice(0, 1), 'אין לנו'); win.slow = 1; win.quiet = 0; drawGuest('דווקא יש לך את זה. כדאי לבדוק שוב מה הלקוח ביקש.'); return show(['items'], [C.GOODS[C.split(g.id).g].key]); } mark(true, C.keysOf([g])); after('נכון, זה באמת לא נמצא בדוכן. הלקוח הודה לך והמשיך בדרכו.' + own(1)); }
  function endStall() { st.step = 'close'; save(); evening(); }

  /* ---- הערב ---- */
  function evening(say = '') {
    win = { kind: 'build' }; const l = C.offerBuild(st); view.redraw(); if (!l.length) return tale();
    frame(`<div class="cbody"><header class="ctop"><h2>מה בונים הערב?</h2></header><p class="csay" role="status">${say || 'הדוכן נסגר להיום. אפשר לבנות משהו חדש ברחוב או לשמור את הכסף למחר.'}</p><div class="crecipes">${l.map(b => { const B = C.BUILD[b]; return `<article class="crecipe"><div><h3 class="en">${text(B.en)}</h3><p>${B.fx}</p><div class="acts"><button class="main" data-a="c_build" data-v="${b}" ${st.coins < B.cost ? 'disabled' : ''}>לבנות ב־${cash(B.cost)}</button></div></div></article>`; }).join('')}</div><div class="acts"><button class="main" data-a="c_tale">להמשיך בלי לבנות</button></div></div>`, 'wide');
  }
  function tale() { lines(S.DAYS[st.day]?.close || [], () => { if (S.DAYS[st.day]) st.pages = Math.max(st.pages, st.day); st.step = 'sum'; save(); view.redraw(); summary(); }, st.day + '-close'); }
  function summary() {
    const s = st.sum, d = s.in - s.out, W = st.help.map(id => me.ix.items.get(id)).filter(Boolean).slice(-8), row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`; win = {};
    frame(`<div class="cbody"><h2>סיכום יום ${st.day}</h2><dl class="csum">${row('הכנסות', cash(s.in))}${row('הוצאות', cash(s.out))}${row(d >= 0 ? 'רווח היום' : 'הפסד היום', cash(Math.abs(d)))}${row('הזמנות שנמסרו', `${s.sent} מתוך ${orders().length}`)}${row('פריטים שנמכרו בדוכן', s.sold)}${row('טעויות', s.bad)}${s.solo ? row('בונוס על הסתדרות בלי תרגום', cash(s.solo)) : ''}</dl>${W.length ? `<h3>מילים שתרגמת היום</h3><p>מחר הן יופיעו על התוויות של הארגזים.</p><div class="clabels">${W.map(i => `<button class="clabel" data-a="c_hear" data-v="${esc(i.en)}"><b class="en">${esc(i.en)}</b><small>${esc(i.he)}</small></button>`).join('')}</div>` : ''}<div class="acts"><button class="main" data-a="c_day">למחר בבוקר</button><button class="sub" data-a="home">יציאה (הכול נשמר)</button></div></div>`, 'wide');
  }
  function day() { const got = C.nextDay(st); save(); think(); view.redraw(); hud(); const n = got.length && 'הסחורה שהזמנת מהשוק הגיעה: ' + got.map(d => C.heCount(d.id, d.n)).join(', ') + '.'; if (n) toast(n); step(); }
  function bag() { const l = mine(); box(`<h2>המחסן</h2>${l.length ? `<div class="cshelf">${l.map(id => `<div class="cgood">${img(id)}<span>${C.heName(id)}</span><b>${st.goods[id]}</b></div>`).join('')}</div>` : '<p style="margin-top:8px">המחסן ריק. חומרים אפשר לקנות בשוק.</p>'}${st.due.length ? `<p style="margin-top:10px">יגיע מחר: ${st.due.map(d => C.heCount(d.id, d.n)).join(', ')}</p>` : ''}<div class="acts"><button class="main" data-a="close">סגירה</button></div>`); }

  function word(v, b) {
    const w = dict(v), id = w?.id && me.ix.items.has(w.id) ? w.id : null; $('.ctip')?.remove(); if (!w) return; b.insertAdjacentHTML('beforeend', `<span class="ctip" dir="rtl">${esc(w.he)}</span>`); const t = $('.ctip'), r = t.getBoundingClientRect(); const f = box$().getBoundingClientRect(), L = Math.max(8, f.left + 24), R = Math.min(innerWidth - 8, f.right - 24); if (r.left < L) t.style.marginLeft = 2 * (L - r.left) + 'px'; if (r.right > R) t.style.marginLeft = 2 * (R - r.right) + 'px'; if (me.sound) play(v === 'I' ? v : v.toLowerCase());
    clearTimeout(gone); gone = setTimeout(() => t.remove(), 3200); if (talk) talk.help.add(id || 'x:' + v.toLowerCase()); const t0 = b.closest('.ctext')?.dataset.t; if (id && t0 && known(id) && !been('h', t0)) { note('h', t0); save(); if (t0 === talk?.key) lost('h'); } if (id && !me.an.rec.r.get(id)?.done) st.help = [...st.help.filter(z => z !== id), id].slice(-20);
  }
  const redraw = () => ({ pack: drawPack, recipe: drawRecipe, guest: drawGuest }[win.kind] || drawOffer)();
  function bump(v, by) {
    if (win.kind === 'recipe') win.color = colorOf(win.g); if (v.startsWith('put:')) { const id = v.slice(4); win.put[id] = Math.max(0, Math.min(st.goods[id] || 0, (win.put[id] || 0) + by)); } else win[v] = Math.max(0, Math.min(v === 'pay' ? st.coins : 20, win[v] + by));
    const top = box$().scrollTop; redraw(); box$().scrollTop = top; $(`#cwin [data-a="${by > 0 ? 'c_more' : 'c_less'}"][data-v="${v}"]`)?.focus({ preventScroll: true });
  }
  const go = { orders: () => board(), market: () => market(), stall: () => stall(), bakery: () => enter('bakery'), carpentry: () => enter('carpentry'), grocery: () => enter('grocery') };
  function enter(b, say) { if (C.has(st, b)) return b === 'grocery' ? close() : shop(b, say); const B = C.BUILD[b]; frame(`<div class="cbody"><h2>לפתוח את ${B.he}?</h2><p>השיפוץ עולה ${cash(B.cost)}. ${b === 'grocery' ? 'אחרי הפתיחה אפשר יהיה למכור בדוכן גם תפוחים, תה וסבון.' : 'אחרי הפתיחה אפשר יהיה לבנות כיסאות וקופסאות ולמכור אותם.'}</p><div class="acts"><button class="main" data-a="c_fix" data-v="${b}" ${st.coins < B.cost ? 'disabled' : ''}>לפתוח</button>${x}</div></div>`); }

  const acts = {
    city: open, c_zoom: v => view.zoom(+v), c_word: word, c_ear: v => play(v), c_hear: v => me.sound ? play(v) : toast('משחקים עכשיו בשקט'), c_next: () => win.next(), c_reply: (v, b) => win.reply(+v, b), c_give: () => win.give(), c_close: close, c_go: v => go[v](), c_bag: bag, c_sound() { me.sound = !me.sound; try { localStorage['sound-' + me.kid.id] = me.sound ? '1' : '0'; } catch { /* נשמר רק עד היציאה */ } hush(); hud(); if (win.kind === 'guest' && win.quiet && !me.sound) { win.quiet = 0; talk.s = 'r'; drawGuest(); } },
    c_paper: () => paper(), c_news: () => paper(1), c_told: told, c_prev: () => win.prev(), c_skip: () => win.skip(), c_start: crates, c_label: v => { win.on = +v; drawCrates(); }, c_crate: v => crate(+v), c_work: work, c_chore() { C.chore(st); save(); close(); }, c_market: () => market(), c_offer: v => offer(+v), c_less: v => bump(v, -1), c_more: v => bump(v, 1), c_more5: () => bump('pay', 5), c_pay: pay, c_pack: v => pack(+v), c_send: send,
    c_recipe: recipe, c_time: v => { win.time = +v; drawRecipe(); }, c_stepx: v => { win.color = colorOf(win.g); win.steps = win.steps.includes(v) ? win.steps.filter(s => s !== v) : [...win.steps, v]; drawRecipe(); }, c_make: make, c_again: again, c_price: (v, b) => { st.price[v] = +b.dataset.n; save(); stall(); }, c_sign: sign, c_tile: v => tile(+v), c_openstall: openStall, c_endday: endStall, c_shut: endStall,
    c_serve: serve, c_none: none, c_again1: () => play(win.g.en), c_read() { talk.s = 'r'; win.quiet = 0; drawGuest(); }, c_nextguest() { st.guest++; guestNext(); }, c_build(v) { C.build(st, v); save(); evening('סם כבר מתחיל לעבוד על זה.'); }, c_tale: tale, c_day: day, c_fix(v) { C.build(st, v); save(); view.redraw(); close(); toast(`${C.BUILD[v].he} פתוחה`); }
  };
  // הכרטיס במסך הבית
  // כל יום עם הסוד שנשאר פתוח בערב שלפניו
  const HOOK = ['', 'רחוב נטוש. מפתח אחד. ומישהו שלא רוצה שתדע למה כולם ברחו.', 'מאחורי התנור הישן הסתתר פתק. מי כתב אותו, ולמה הוא ברח?', 'דן הזקן יודע מה קרה כאן. אבל הוא לא מוכן לדבר.', 'שנים עשר כיסאות מחכים כבר עשרים שנה. למה אף אחד לא בא לקחת אותם?', 'באמצע הלילה נדלק אור במגדלור. מי הדליק אותו?', 'מישהו שלח מכתב שהנמל סגור. אבל אף אחד מהרחוב לא סגר אותו.', 'החוזה הישן עדיין מוסתר איפשהו בשוק. בינתיים, הלקוחות כבר מחכים לך.'];
  const tile0 = () => { const s = C.last(me.log); return `<button class="tile citytile" data-a="city"><div>${s ? `<span>יום ${s.day}, ${cash(s.coins)} בקופה</span>` : ''}<b>הרחוב הראשון</b><span>${HOOK[Math.min(s?.day || 1, HOOK.length - 1)]}</span></div></button>`; };
  return { acts, tile: tile0, get state() { return st; }, get win() { return win; } };
})();
