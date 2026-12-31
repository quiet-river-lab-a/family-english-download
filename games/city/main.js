// משחק העיר: המסכים. הכללים ב-city-core.js, העלילה ב-city-story.js והציור ב-city-art.js.
// רץ במסגרת סגורה, ומדבר עם התוכנה רק דרך fe (ראה fe-game.js): מילים, פירושים, תשובות, קול ושמירה. פעולות הלחיצה של המשחק מתחילות ב-c_
const CityGame = (() => {
  'use strict';
  const C = City, S = City.story, P = City.press; Object.assign(S.PEOPLE, CityMarket.PEOPLE); let fair, fe, st, view, talk, win = {}, gone = 0, bank = new Map(), list = false; // list: רשימת היום פתוחה
  /* ---- עזרים ---- */
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $('#app'), dlg = $('#dlg'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), en = s => `<bdi class="en" lang="en">${esc(s)}</bdi>`;
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, uniq = (a, f) => { const s = new Set(); return a.filter(x => !s.has(f(x)) && s.add(f(x))); };
  let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3600); }, box = h => { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); };
  const spk = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M6 22h12L34 8v44L18 38H6z" fill="#fff"/><path d="M42 20q8 10 0 20M49 12q15 18 0 36" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
  const play = t => fe.say(t), loud = t => fe.ready(t), hush = () => fe.hush(), fail = e => toast(e.message);
  // פירושים: המילים שהמשחק בודק נטענות בפתיחה, והשאר כשלוחצים עליהן
  const found = new Map(), look = async (w, o) => { const k = String(w).toLowerCase(); if (!found.has(k) || o) found.set(k, await fe.look(w, o)); return found.get(k); }, dict = w => found.get(String(w).toLowerCase());
  const KEYS = [...new Set([...Object.values(C.GOODS).flatMap(g => [g.key, g.also]), ...Object.keys(C.COLORS), ...C.NUM, 'coin'].filter(Boolean))], stock = () => { bank = new Map(fe.words.map(w => [w.id, w])); };
  const cash = n => n === 1 ? 'מטבע אחד' : `${['', '', 'שני', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה', 'עשרה'][n] || n} מטבעות`, img = (id, k = 38) => `<img class="gi" alt="" src="${CityArt.icon(id)}" width="${k}" height="${k}" draggable="false">`;
  const real = s => C.level(st, s, fe.learner.stage[s]), lv = s => { if (!(st.tall[s] <= real(s))) st.tall[s] = real(s); return st.tall[s]; }, store = (id, n = st.goods[id] || 0) => n ? `במחסן יש ${C.heCount(id, n)}` : 'אין במחסן', nowIn = id => `במחסן יש עכשיו ${C.heCount(id, st.goods[id])}`, listens = () => fe.sound && fe.learner.skills.l, box$ = () => $('#cwin');

  // real הגובה שהילד הגיע אליו, ו-lv הגובה של היום: טקסט לא נעשה קשה יותר באמצע יום, כדי שהזמנה שכבר קראו לא תתחלף

  /* ---- שמירה ולמידה ---- */
  let kept = ''; const save = () => { st.at++; return put(); };
  function put() { kept = JSON.stringify(st); return fe.store(st, { v: 1, rank: [st.run, st.day, st.at], line: `יום ${st.day}, ${cash(st.coins)} בקופה`, hook: st.day < HOOK.length ? HOOK[st.day] : MORE[st.ch] }).catch(fail); }
  // talk: מה שהשחקן צריך להבין עכשיו. כל טקסט חדש פותח אחד, והתשובה הראשונה קובעת
  const begin = (code, text, s = 'r', k = '') => { talk = { code, text, s, key: text + k, help: new Set(), x: [], t0: Date.now(), over: 0 }; if (text && been('h', talk.key)) talk.help.add('x:before'); };
  // מי שמבין לבד מקבל תוספת קטנה: בלי טעות, ובלי פירוש למילה שכבר למד. st.once זוכר עד סוף היום לכל טקסט: h ביקשו בו פירוש, x הייתה בו טעות, p התוספת כבר ניתנה
  const been = (f, t) => [...f].some(c => st.once.includes(c + C.tag(t))), note = (c, t) => { if (!been(c, t)) st.once = [...st.once, c + C.tag(t)].slice(-120); };
  const known = id => { const w = bank.get(id); return !!w && (w.state !== 'new' || w.stage < fe.learner.stage.r); }; // מילה חדשה לא מבטלת את התוספת
  const own = n => { if (been('hxp', talk.key)) return ''; note('p', talk.key); C.solo(st, n); gain(n); return ` הסתדרת בלי תרגום! קיבלת עוד ${cash(n)}.`; };
  const LOST = { h: 'הפעם נעזרת בתרגום, אז אין בונוס', x: 'הפעם נפלה טעות, אז אין בונוס' }, solo = (n, l = [talk.key]) => l.some(t => been('p', t)) ? '' : l.some(t => been('hx', t)) ? `<p class="csolo off">${LOST[l.some(t => been('h', t)) ? 'h' : 'x']}</p>` : `<p class="csolo"><i class="coin"></i>בלי טעויות ובלי תרגום מקבלים עוד ${cash(n)}</p>`;
  // בשיחה ובדוכן יש רק מטבע קטן עם המספר. gain: התוספת עולה ליד המטבעות
  const chip = (n, l = [talk.key]) => l.some(t => been('p', t)) ? '' : `<span class="csolo tiny ${l.some(t => been('hx', t)) ? 'off' : ''}" title="בלי טעויות ובלי תרגום מקבלים עוד ${cash(n)}"><i class="coin"></i>+${n}</span>`;
  const gain = n => { $('.cgain')?.remove(); $('.city').insertAdjacentHTML('beforeend', `<b class="cgain" role="status"><i class="coin"></i>+${n} הסתדרת בלי תרגום!</b>`); const g = $('.cgain'), a = $('#ccoins').getBoundingClientRect(); g.style.left = a.left + a.width / 2 + 'px'; g.addEventListener('animationend', () => g.remove()); };
  const lost = c => { const b = $('.csolo'); if (b) { b.classList.add('off'); if (!b.matches('.tiny')) b.textContent = LOST[c]; } };
  // keys: המילים שההחלטה תלויה בהן. התוכנה מחליטה מה מהן נספר: רק מילים שהילד כבר פגש, או שהגיע לשלב שלהן
  function mark(ok, keys, got, right = keys.join(' ')) { // right: הטקסט הנכון, כשהוא באנגלית ומה שמוצג בעברית
    
    if (got) talk.x.push(got); if (!ok) { note('x', talk.key); lost('x'); } if (talk.over) return; talk.over = 1; const s = talk.s, now = fe.learner.stage[s];
    fe.answer({ skill: s, items: [...new Set(keys.map(k => dict(k)?.id).filter(Boolean))], ok, shown: talk.text, right, chose: ok ? [] : talk.x.slice(), help: [...talk.help], ms: Date.now() - talk.t0, at: talk.code }).catch(fail);
    if (ok && (talk.help.size || real(s) > lv(s))) return; const d = C.learned(st, s, ok, now); if (d > 0) toast('ממחר כבר ידברו איתך ברחוב כמו עם מי שמכיר את השוק היטב'); // עזרה במילה לא מורידה גובה, אבל גם לא מעלה
  }
  // טקסט באנגלית: לחיצה על מילה מציגה את הפירוש ומשמיעה אותה
  const text = t => String(t).split(/([A-Za-z]+(?:'[a-z]+)?)/).map((w, i) => i % 2 ? `<span class="cw" data-a="c_word" data-v="${esc(w)}">${esc(w)}</span>` : esc(w)).join('');
  const speech = (lines, o = {}) => { const all = (Array.isArray(lines) ? lines : [{ en: lines }]); return `<div class="ctext ${o.cls || ''}" lang="en" data-t="${esc(all.map(l => l.en).join(' ') + (o.k || ''))}">${fe.sound && !o.mute ? `<button class="cear" data-a="c_ear" data-v="${esc(all.map(l => l.en).join(' '))}" aria-label="להשמיע">${spk}</button>` : ''}${all.map(l => `<p ${l.tag ? `data-tag="${l.tag}"` : ''} ${l.id ? `data-id="${l.id}"` : ''}>${text(l.en)}</p>`).join('')}</div>`; };
  function show(tags, keys = []) { // מסמן בטקסט את מה שלא נקרא
    $$('#cwin .ctext p').forEach(p => p.classList.toggle('see', tags.some(t => t === p.dataset.tag || t === p.dataset.id))); const k = new Set(keys.filter(Boolean)); $$('#cwin .ctext p.see .cw').forEach(w => w.classList.toggle('hit', k.has(w.dataset.v.toLowerCase()) || k.has(w.dataset.v.toLowerCase().replace(/e?s$/, '')))); $('#cwin p.see')?.scrollIntoView({ block: 'nearest' });
  }

  /* ---- המסך ---- */
  const night = () => ['close', 'sum'].includes(st.step);
  const scene = () => ({ off: fair?.on, st, night: night(), sky: C.plan(st.day).sky, stall: C.has(st, 'bakery'), ship: st.day === 5 || C.plan(st.day).event === 'ship', boat: st.day === 4 || st.day === 6 || st.day > 6 && C.plan(st.day).event !== 'ship', actors: win.actors, look: win.look });
  function open(other) {
    const day = fe.trial && /^(day|fair)(\d+)$/.exec(fe.start || ''); st = other || (day ? day[1] === 'fair' ? C.fair(+day[2]) : C.sample(+day[2]) : C.load(fe.save) || C.fresh()); win = {}; gone = 0; list = false; fair.off();
    scrollTo(0, 0); app.innerHTML = `<main class="city"><div class="cmap"><canvas class="cback"></canvas><canvas class="cmove" role="img" aria-label="הרחוב הראשון"></canvas><div id="cspots"></div></div><div class="cscene" hidden></div><div class="czoom"><button data-a="c_zoom" data-v="1.35" aria-label="להתקרב">+</button><button data-a="c_zoom" data-v=".74" aria-label="להתרחק">−</button></div><header class="chud"><button class="pill" data-a="exit">יציאה</button><span id="cday" class="cbadge"></span><span id="cclock" class="cbadge"></span><span id="ccoins" class="cbadge"></span><span id="crep" class="cbadge"></span><button class="pill" data-a="c_bag">המחסן</button><button class="pill" data-a="c_streets">הרחובות שלי</button><button class="pill" id="csound" data-a="c_sound"></button></header><div id="cnow" role="status" hidden></div><aside id="cgoal"></aside><section id="cwin" aria-live="polite" hidden></section></main>`;
    view = CityArt.stage($('.cmap'), scene); hud(); if (day?.[1] === 'fair') fair.enter(); else step();
  }
  // המשימה של עכשיו, במילים של בן. היא תמיד על המסך: ברחוב למעלה, ובתוך חלון בראש החלון, עם כפתור שמוביל למקום הנכון
  const TO = { orders: 'ללוח ההזמנות', market: 'לשוק', bakery: 'למאפייה', carpentry: 'לנגרייה', grocery: 'למכולת', stall: 'לדוכן', press: 'לבית הדפוס' };
  function now(z = C.next(st)) {
    const o = z.i === undefined ? null : ord(z.i), who = o && S.PEOPLE[o.who].n, one = st.day === 1 && !z.more, more = z.more ? 'כדאי לאפות עוד לחם, כדי שיהיה לנו מה למכור בדוכן. ' : '';
    return { orders: one ? `${who} השאירה לנו את ההזמנה הראשונה על הלוח! מה היא רוצה לקנות?` : 'יש הזמנה חדשה על הלוח. בואו נראה מה מבקשים מאיתנו.', read: one ? 'לחם? זה בדיוק מה שאני יודע לאפות! נראה מה צריך לפי המתכון שלי.' : `${more}${z.at === 'bakery' ? 'במאפייה' : 'בנגרייה'} מחכה לנו מתכון שעוד לא ניסינו.`, buy: more + (one ? 'עכשיו ניגש לשוק ונקנה את החומרים למתכון.' : z.top === z.g ? 'חלק ממה שהוזמן אפשר לקנות בשוק.' : 'חסרים לנו חומרים. אפשר לקנות אותם בשוק.'), make: more + (z.at === 'bakery' ? 'כל החומרים כבר אצלנו. אפשר להתחיל לאפות!' : 'כל החומרים כבר אצלנו. אפשר להתחיל לבנות!'), open: z.at === 'press' ? 'יש לנו מספיק כסף כדי לתקן את המכונה של יעקב. הולכים?' : `כדי להכין את ההזמנה צריך קודם לפתוח את ${C.BUILD[z.at]?.he}.`, print: 'ליעקב יש עבודות דפוס בשבילך. על כל דף שיוצא מהמכונה מקבלים תשלום.', send: `הסחורה של ${who} מוכנה! נשאר רק לארוז ולשלוח.`, stall: 'יש לנו סחורה למכירה. הגיע הזמן לפתוח את הדוכן!', end: 'לא נשאר לנו מה למכור היום. אפשר לסיים את היום ולהמשיך מחר.' }[z.do];
  }
  const nowHtml = (z, btn) => `<canvas data-who="ben"></canvas><p><b>בן</b>${now(z)}</p>${btn ? `<button class="main" data-a="c_go" data-v="${z.at}">${TO[z.at]}</button>` : ''}`;
  // מה שצריך להביא מהשוק: המתכון שקוראים, החומרים של מתכון מוכר או ההזמנה עצמה
  function wanted() {
    const z = C.next(st); if (z.do !== 'buy') return ''; const g = C.split(z.top).g, R = z.top !== z.g && C.RECIPES[g], h = lv('r'); if (R && st.books.includes(g)) return `<div class="cneed"><b>כדי ${C.HEB[g][5].more} צריך:</b><p class="cuse">${Object.entries(R.use).map(([id, n]) => `<span class="${(st.goods[id] || 0) < n ? 'no' : ''}">${img(id, 28)}${n}</span>`).join('')}</p></div>`;
    return `<div class="cneed"><b>${R ? 'מה כתוב במתכון:' : 'מה כתוב בהזמנה:'}</b>${speech(R ? R.text[h - 1] : C.orderText(ord(z.i), h))}</div>`;
  }
  const HERE = { orders: 'orders', pack: 'orders', market: 'market', bakery: 'bakery', carpentry: 'carpentry', stall: 'stall', press: 'press' };
  function hud() {
    $('#cday').innerHTML = `<i class="sun"></i><b>${fair.on ? 'השוק, ' : ''}יום ${fair.on ? st.mk.d : st.day}</b>`; $('#cclock').hidden = fair.on; $('#cclock').innerHTML = `<i class="clk"></i><b>${night() ? 'ערב' : C.clock(st.min)}</b>`; $('#crep').innerHTML = `<i class="hrt"></i><b>${st.rep}</b>`; const c = $('#ccoins'), was = +c.dataset.n; c.innerHTML = `<i class="coin"></i><b>${st.coins}</b>`; c.dataset.n = st.coins; if (was >= 0 && was !== st.coins) { c.classList.remove('up', 'down'); void c.offsetWidth; c.classList.add(st.coins > was ? 'up' : 'down'); } $('#csound').textContent = fe.sound ? 'הקול פועל' : 'משחקים בשקט';
    $('.city').style.setProperty('--hud', $('.chud').offsetHeight + 'px'); const work = st.step === 'work', os = orders(), left = os.filter(o => !st.orders[o.i]).length, spot = (v, t, n = '', cls = '') => `<button class="cspot ${cls}" data-spot="${v}" data-a="c_go" data-v="${v}">${t}${n ? `<b>${n}</b>` : ''}</button>`;
    $('#cspots').innerHTML = !work || !box$().hidden ? '' : spot('orders', 'לוח ההזמנות', left) + spot('market', 'השוק') + ['bakery', 'grocery', 'carpentry', 'press'].filter(b => C.BUILD[b].day <= st.day && (b !== 'press' || st.heard || C.has(st, b)) && !(b === 'grocery' && C.has(st, b))).map(b => C.has(st, b) ? spot(b, C.BUILD[b].he, b === 'press' ? st.jobs.filter(j => !j.ok).length || '' : '') : spot(b, `לפתוח את ${C.BUILD[b].he}`, C.BUILD[b].cost, 'shut')).join('') + spot('stall', 'הדוכן') + (C.square(st) ? spot('square', 'השוק הגדול') : ''); const z = work && box$().hidden && C.next(st), n = $('#cnow'); n.hidden = !z; if (z) { n.style.top = $('.chud').offsetHeight + 8 + 'px'; n.innerHTML = nowHtml(z); $('.city').style.setProperty('--now', n.offsetHeight + 'px'); CityArt.portrait($('#cnow canvas'), 'ben'); $(`[data-spot="${z.at}"]`)?.classList.add('main', 'now'); }
    const goal = (t, ok) => `<li class="${ok ? 'ok' : ''}">${t}</li>`; const L = $('#cgoal'); L.hidden = !work || !box$().hidden; L.className = list ? 'open' : ''; L.innerHTML = work ? `<h3><button data-a="c_list" aria-expanded="${!!list}">היום ברחוב<b>${os.length - left}/${os.length}</b></button></h3><div><ul>${os.map(o => goal(`הזמנה: ${S.PEOPLE[o.who].n}, עד ${C.clock(o.by)}. תשלום: ${cash(o.pay)}`, st.orders[o.i])).join('')}${Object.keys(C.RECIPES).filter(g => C.GOODS[g].day <= st.day && C.has(st, C.GOODS[g].at) && (!st.books.includes(g) || C.GOODS[g].day === st.day)).slice(-2).map(g => goal(`מתכון חדש: ${C.GOODS[g].he}`, st.books.includes(g))).join('')}${st.jobs.length ? goal('להדפיס בבית הדפוס', st.jobs.every(j => j.ok)) : ''}${goal('להכין סחורה ולפתוח את הדוכן', 0)}</ul>${reread()}</div>` : ''; view.fit();
  }
  const ord = i => C.order(st.day, i, st.tier), orders = () => C.plan(st.day, st.tier).orders.map((_, i) => ord(i));
  function frame(html, cls = '') { const b = box$(); b.className = cls; b.innerHTML = html; b.hidden = false; const at = st.step === 'work' && (HERE[win.kind] || win.kind === 'recipe' && C.GOODS[win.g].at); if (at) { const z = C.next(st); $('#cwin .ctop').insertAdjacentHTML('afterend', `<div class="cnow">${nowHtml(z, z.at !== at)}</div>`); } b.scrollTop = 0; hud(); stand(b); $$('#cwin canvas[data-who]').forEach(cv => CityArt.portrait(cv, /^\d$/.test(cv.dataset.who) ? +cv.dataset.who : cv.dataset.who)); }
  // הדובר עומד מעל החלון, מהמותניים ומעלה, אם נשאר שם מקום. אחרת הוא בצד
  function stand(b) { const f = b.matches('.talk') && b.querySelector('.cface'); b.classList.remove('over'); if (f) { b.classList.add('over'); const free = innerHeight - b.offsetHeight - 78; if (free < 190) b.classList.remove('over'); else b.style.setProperty('--fh', Math.min(free, 470) + 'px'); } const s = (fair.on || inside() || b.matches('.talk,.counter') && win.look) && CityArt.scene(scenes()); const m = $('.cscene'); if (fair.on) { m.hidden = false; m.className = 'cscene'; m.style.backgroundImage = s ? `url(${s})` : ''; m.innerHTML = s ? '' : fair.back(); return; } m.innerHTML = ''; m.hidden = !s; m.classList.toggle('dusk', night() && !/night|dusk/.test(s)); if (s) m.style.backgroundImage = `url(${s})`; }
  // הרקע מאחורי הדובר. חנות שעוד לא נפתחה נראית מהרחוב. בנמל בלילה הציור מראה את המגדלור דולק, ולכן עד שהוא נדלק בעלילה רואים את הרחוב עצמו
  const scenes = () => { const eve = night() ? '-dusk' : '', shop = b => C.has(st, b) ? b + eve : 'street', sea = () => !night() ? 'harbour' : st.pages > 5 ? 'harbour-night' : ''; return { bakery: () => C.has(st, 'bakery') ? 'bakery' + eve : 'bakery-ruin', grocery: () => shop('grocery'), carpentry: () => shop('carpentry'), light: sea, market: sea, stall: () => 'harbour', houses: () => 'street', press: () => C.has(st, 'press') ? 'press' + eve : 'press-ruin', meeting: () => 'meeting', square: () => fair.scene() }[fair.on ? 'square' : win.look || inside()]?.(); };
  const inside = () => win.kind === 'recipe' ? C.GOODS[win.g].at : { bakery: 'bakery', carpentry: 'carpentry', press: 'press', job: 'press' }[win.kind]; // כשעובדים בתוך חנות רואים אותה מבפנים
  function close() { $('.cscene').hidden = true; box$().hidden = true; win = {}; hush(); hud(); }
  const face = who => CityArt.can(who) ? `<canvas class="cface" data-who="${who}"></canvas>` : '', x = '<button class="cx" data-a="c_close">לרחוב</button>', back = (a, v, t) => `<span><button class="cx" data-a="${a}" data-v="${v}">${t}</button> ${x}</span>`;
  function step() { ({ open: morning, work: () => { close(); if (C.broke(st)) poor(); }, stall: guestNext, close: evening, sum: () => summary() })[st.step](); }

  /* ---- שיחות ---- */
  // לאן המצלמה נוסעת כשמישהו מדבר
  const PLACE = { ben: 'bakery', gold: 'grocery', sam: 'carpentry', dan: 'light', finn: 'market', captain: 'market', farmer: 'market', miller: 'market', teacher: 'houses', nurse: 'houses', jacob: 'press' };
  const lookOf = l => fair.on ? 'square' : l.at || PLACE[l.who] || win.look || 'bakery';
  const said = (z, low, top = '', plus = '') => { const { l, h } = z, P = S.PEOPLE[l.who], en = l.en?.[h - 1]; frame(`${l.who ? face(l.who) : ''}<div class="cbody">${top}${P ? `<h2>${P.n}<small>${l.paper ? l.paper.length ? l.paper : 'מתוך הפתק' : P.job}</small>${en ? plus : ''}</h2>` : ''}${l.he ? `<p class="chint">${esc(l.he)}</p>` : ''}${en ? speech(en, { cls: l.paper ? 'paper' : '' }) : ''}${low}</div>`, 'talk'); };
  // לקרוא שוב מה שכבר נאמר. כאן רק קוראים: שום תשובה לא נבחרת שוב
  function past(seen, j, end, label) {
    const z = seen[j], last = j + 1 >= seen.length, p = z.l.pick?.[z.said]; win = { look: z.look, past: 1, prev: () => past(seen, j - 1, end, label), next: () => last ? end() : past(seen, j + 1, end, label), skip: end };
    said(z, `${p ? `<p class="chint">התשובה שלך:</p>${speech(p.en[z.h - 1], { cls: 'mine' })}` : ''}<div class="acts"><button class="main" data-a="c_next">${last ? label : 'לשורה הבאה'}</button>${j ? '<button class="sub" data-a="c_prev">לשורה הקודמת</button>' : ''}${last ? '' : `<button class="sub" data-a="c_skip">${label}</button>`}</div>`, '<p class="cpast">מה שנאמר קודם</p>');
  }
  function lines(list, done, code) {
    const seen = [], pays = list.some(l => l.pick), texts = () => seen.map(z => z.l.en?.[z.h - 1]).filter(Boolean); let i = -1;
    const next = () => {
      if (++i >= list.length) { if (pays && !texts().some(t => been('hx', t))) { C.solo(st, 2); gain(2); } return done(); }
      const l = list[i], h = lv('r'), en = l.en?.[h - 1], z = seen[i] = { l, h, look: lookOf(l), miss: new Set(), say: '', order: l.pick && mix(l.pick.map((p, k) => k)) }; if (l.lock) { const k = lockOf(st.ch + '-' + i); if (!k) return next(); win = { look: z.look }; return bolt(k, l.he, next, l.who); } begin(`${code}-${i}`, en || ''); draw(z);
      if (en && listens()) { play(en); const n = list[i + 1]?.en?.[h - 1]; if (n) loud(n); }
    };
    function draw(z) {
      const { l, h } = z, need = l.build && !C.has(st, l.build) && C.BUILD[l.build].cost, prev = i ? '<button class="sub" data-a="c_prev">מה נאמר קודם?</button>' : ''; win = { next, look: z.look, prev: () => past(seen.slice(0, i), i - 1, () => draw(z), l.pick ? 'חזרה לשאלה' : 'חזרה לשיחה') };
      said(z, `<p class="csay" role="status">${z.say}</p>${z.order ? `<div class="cpicks">${z.order.map(k => `<button class="copt en ${z.miss.has(k) ? 'miss' : ''}" data-a="c_reply" data-v="${k}" ${z.miss.has(k) ? 'disabled' : ''}>${esc(l.pick[k].en[h - 1])}</button>`).join('')}</div>${prev && `<div class="acts">${prev}</div>`}` : `<div class="acts">${need ? `<button class="main" data-a="c_give" ${st.coins < need ? 'disabled' : ''}>לתת ${cash(need)}</button><button class="sub" data-a="c_next">אולי אחר כך</button>` : '<button class="main" data-a="c_next">המשך</button>'}${prev}</div>`}`, '', pays ? chip(2, texts()) : '');
      win.give = () => { C.build(st, l.build); view.redraw(); next(); };
      win.reply = (k, b) => { const p = l.pick[k]; if (p.no) { b.classList.add('miss'); b.disabled = true; z.miss.add(k); if (!p.soft) mark(false, [], p.en[h - 1]); $('.csay').textContent = z.say = p.no; return; } z.said = k; mark(true, []); if (p.way) st.mk.way = p.way; if (p.fx === 'bakery' && !C.has(st, 'bakery')) { C.build(st, 'bakery'); view.redraw(); } else st.rep++; if (p.get) { for (const [g, n] of Object.entries(p.get)) { C.add(st, g, n); toast(`קיבלת במתנה ${C.heCount(g, n)}`); } hud(); } next(); };
    }
    next();
  }
  // באמצע היום אפשר לחזור לעיתון ולשיחת הבוקר
  const reread = () => `<div class="cagain"><button class="sub" data-a="c_news">העיתון של היום</button><button class="sub" data-a="c_told">השיחה של הבוקר</button></div>`;
  function told() { win = {}; begin('told', ''); const h = lv('r'), seen = C.talks(st).map(l => { const ok = l.pick?.filter(p => !p.no); win.look = lookOf(l); return { l, h, look: win.look, said: ok?.length === 1 ? l.pick.indexOf(ok[0]) : undefined }; }); past(seen, 0, close, 'לרחוב'); }
  function morning() { const c = C.chapter(st), l = C.talks(st); lines(l, () => { if (c?.open === l) st.heard = st.day; save(); lesson(); }, st.day + '-open'); }
  // המילים החדשות של היום, למי שעוד לא מכיר אותן
  function lesson() {
    const keys = [...new Set(Object.values(C.GOODS).filter(g => g.day === st.day).map(g => g.key)), ...(st.day === 1 ? ['coin'] : [])], fresh = keys.map(k => [k, dict(k)]).filter(([, w]) => !['done', 'due'].includes(bank.get(w?.id)?.state)); if (!fresh.length) return paper(); win = {};
    frame(`<div class="cbody"><h2>פנקס הסוחר, יום ${st.day}</h2><p>רגע לפני שיוצאים לרחוב, אפשר ללחוץ על כל מילה ולשמוע אותה.</p><div class="ccards">${fresh.map(([k, w]) => `<button class="ccard" data-a="c_hear" data-v="${k}">${k === 'coin' ? '<i class="coin big"></i>' : img(Object.keys(C.GOODS).find(g => C.GOODS[g].key === k), 60)}<b class="en">${k}</b><small>${esc(w.he)}</small></button>`).join('')}</div><div class="acts"><button class="main" data-a="c_paper">לקרוא את עיתון הבוקר</button></div></div>`, 'wide');
  }
  function paper(again) {
    const n = C.news(st.day, lv('r')), due = win.got; begin('news', n.map(x => x.en).join(' ')); win = {};
    frame(`<div class="cbody"><div class="cnews"><h2 class="en">The Harbour News</h2><p class="en cdate">Day ${C.num(st.day)}</p>${speech(n)}${printed()}</div><p class="chint">בעיתון כתוב מה אנשים רוצים לקנות היום ומה יתייקר מחר.</p>${due ? `<p class="chint">${due}</p>` : ''}<div class="acts">${again ? '<button class="main" data-a="c_close">לרחוב</button>' : '<button class="main" data-a="c_start">יוצאים לרחוב</button>'}</div></div>`, 'wide');
  }

  /* ---- ארגזים בלי תוויות: מילים שהילד ביקש להן עזרה, ומילים של מיקוד והכנה למבחן ---- */
  async function crates() {
    if (win.wait) return; win.wait = 1; await jobs(); const old = await Promise.all(st.help.map(id => bank.get(id)).filter(Boolean).map(async w => ({ ...w, pic: (await look(w.en, { pic: true }))?.pic })));
    const all = uniq([...old, ...await fe.next({ skill: 'r', kind: 'word', n: 8 })].filter(i => i?.kind === 'word' && i.en.length < 22), i => i.he).filter((i, k, a) => a.findIndex(z => z.en === i.en) === k).slice(0, 5); if (st.day < 2 || all.length < 3) return work();
    win = { crates: all, left: mix(all), tried: new Set() }; begin('crates', ''); drawCrates();
  }
  function drawCrates(say = 'הסבל הביא את הארגזים, אבל התוויות נפלו בדרך. לוחצים על תווית ואז על הארגז המתאים. כל תווית שחוזרת למקום בניסיון הראשון שווה מטבע.') {
    const L = win.left; frame(`<div class="cbody"><h2>ארגזים בלי תוויות</h2><p class="csay" role="status">${say}</p><div class="ccards">${win.crates.map((i, k) => `<button class="ccard crate ${i.ok ? 'ok' : ''}" data-a="c_crate" data-v="${k}">${i.pic ? `<img class="a" alt="" src="${esc(i.pic)}">` : ''}<small>${esc(i.he)}</small>${i.ok ? `<b class="en">${esc(i.en)}</b>` : '<b>?</b>'}</button>`).join('')}</div><div class="clabels">${L.map((i, k) => `<button class="clabel en ${win.on === k ? 'on' : ''}" data-a="c_label" data-v="${k}">${esc(i.en)}</button>`).join('')}</div><div class="acts">${L.length ? '<button class="sub" data-a="c_work">לדלג ולצאת לרחוב</button>' : '<button class="main" data-a="c_work">לרחוב</button>'}</div></div>`, 'wide');
  }
  function crate(k) {
    const i = win.crates[k], l = win.left[win.on]; if (i.ok) return; if (!l) return drawCrates('קודם לוחצים על תווית, ורק אחר כך על ארגז.');
    const ok = l === i, first = !win.tried.has(l.id); win.tried.add(l.id); if (first) fe.answer({ skill: 'r', items: [l.id], ok, shown: l.he, right: l.en, chose: ok ? [] : [i.he], at: 'crates' }).catch(fail);
    if (!ok) return drawCrates(`בארגז הזה יש ${esc(i.he)}. התווית שייכת לארגז אחר.`); win.crates[k] = { ...i, ok: 1 }; win.left.splice(win.on, 1); win.on = undefined; st.help = st.help.filter(z => z !== i.id); if (first) C.earn(st, 1); drawCrates(win.left.length ? 'התווית במקום. איפה נדביק את הבאה?' : 'זהו, לכל ארגז יש תווית!');
  }
  function work() { st.step = 'work'; save(); close(); if (C.broke(st)) poor(); else if (C.square(st) && !st.mk) invite(); }
  // הזמנה ראשונה לשוק הגדול, אחרי שהסיפור של הרחוב נגמר
  function invite() { win = { look: 'press' }; frame(`<div class="cbody"><h2>השער שמעבר לבית הדפוס</h2><p>כל בוקר עובר ברחוב איש עם צרור מפתחות ועוצר ליד שער ברזל ישן. היום השער פתוח חצי, והוא מסמן לך לבוא.</p><div class="acts"><button class="main" data-a="c_go" data-v="square">לבדוק מה יש שם</button><button class="sub" data-a="c_close">אחר כך, קודם הרחוב</button></div></div>`, 'talk'); }
  function poor() { frame(`<div class="cbody"><h2>הקופה ריקה</h2><p>גברת גולד צריכה עזרה בסידור המדפים. היא תשלם שנים עשר מטבעות על שעת עבודה.</p><div class="acts"><button class="main" data-a="c_chore">לעזור לה</button>${x}</div></div>`); }

  /* ---- השוק ---- */
  const stepper = (k, n, max, extra = '') => `<span class="cstep"><button data-a="c_less" data-v="${k}" ${n <= 0 ? 'disabled' : ''} aria-label="פחות">−</button><b>${n}</b><button data-a="c_more" data-v="${k}" ${n >= max ? 'disabled' : ''} aria-label="עוד">+</button>${extra}</span>`;
  function market(say = '') {
    const h = lv('r'), list = C.offers(st.day); win = { ...win, kind: 'market', o: null }; begin('market', '');
    frame(`<div class="cbody"><header class="ctop"><h2>השוק</h2>${x}</header><p class="csay" role="status">${say || 'בכל הצעה כתוב מה מוצע למכירה, מה המחיר ומתי תגיע הסחורה. כדאי להשוות לפני שקונים.'}</p>${wanted()}<div class="coffers">${list.map(o => `<article class="coffer">${face(o.who)}<div>${speech(C.offerText(o, h, st.ch > 5))}<div class="acts"><button class="main" data-a="c_offer" data-v="${o.k}">לקנות</button>${h === 1 ? img(o.g) : ''}</div></div></article>`).join('')}</div></div>`, 'wide');
  }
  // המשחק מציע כמות לפי מה שחסר היום. בקנייה הראשונה של היום הילד משלם לבד, ואחריה התשלום מחושב, כדי שהחשבון יישאר במינון קטן
  const PAID = 'ppaid';
  function offer(k) { const o = C.offers(st.day)[k], t = C.offerText(o, lv('r'), st.ch > 5), most = Math.max(1, Math.min(20, Math.floor((st.coins - (o.fee || 0)) / o.price))); begin('offer', t.map(z => z.en).join(' ')); win = { ...win, o, t, most, count: !st.once.includes(PAID), pay: 0, n: Math.max(1, Math.min(most, C.short(st, o.g) || 1)) }; drawOffer(); }
  function drawOffer(say = '') {
    const { o, t, n, most, count, pay } = win, sum = C.total(o, n), poor = st.coins < sum; frame(`<div class="cbody"><header class="ctop"><h2>${S.PEOPLE[o.who].n}</h2>${back('c_market', '', 'חזרה לשוק')}</header>${wanted()}<div class="cduo">${face(o.who)}${speech(t)}</div><div class="crow"><span>כמה לקנות?</span>${stepper('n', n, most)}</div>${count ? `<div class="crow"><span>כמה מטבעות לשלם?</span>${stepper('pay', pay, st.coins, `<button data-a="c_more5" ${pay + 5 > st.coins ? 'disabled' : ''}>+5</button>`)}</div>` : ''}<p class="csay" role="status">${say || (poor ? 'אין לך מספיק מטבעות בשביל ההצעה הזאת.' : '')}</p>${solo(1)}<div class="acts"><button class="main" data-a="c_pay" ${poor || !n ? 'disabled' : ''}>${count || !n ? 'לשלם' : `לקנות ב־${cash(sum)}`}</button></div></div>`);
  }
  function pay() {
    const { o, n, count } = win, need = C.total(o, n), paid = count ? win.pay : need; if (!n || st.coins < need) return drawOffer();
    if (paid < need) { const fee = o.fee && paid === need - o.fee; mark(false, [C.num(fee ? o.fee : o.price)], C.num(paid)); drawOffer(fee ? 'עדיין חסר כסף. המוכר מצביע על הסכום בשורה האחרונה.' : 'זה לא מספיק. המחיר מסומן כאן.'); return show(fee ? ['fee'] : ['price'], [C.num(fee ? o.fee : o.price)]); }
    if (paid > need) mark(false, [C.num(o.price)], C.num(paid)); else if (count) mark(true, [C.GOODS[o.g].key, C.num(o.price)]); else if (!o.bad && !o.when) mark(true, [C.GOODS[o.g].key]); const more = paid === need && !o.bad ? own(1) : ''; if (count) st.once = [...st.once, PAID].slice(-120); if (!win.went) { win.went = 1; C.pass(st, C.TIME.buy); } const got = C.buy(st, o, n); save();
    const bits = [paid > need ? `שילמת ${cash(paid)}. המחיר היה ${need}, אז קיבלת ${cash(paid - need)} בחזרה.` : `שילמת ${cash(need)}.`, o.when ? `כמו שהבטיח המוכר, ${C.heCount(o.g, got)} ${C.heAgree(o.g, got, ['יגיע', 'תגיע', 'יגיעו', 'יגיעו'])} מחר בבוקר.` : got ? `${nowIn(o.g)}.` : 'לא קיבלת שום סחורה.', o.bad ? `בשורה האחרונה היה כתוב ש${C.heCount(o.g, o.bad)} ${C.heAgree(o.g, o.bad, ['מקולקל', 'מקולקלת', 'מקולקלים', 'מקולקלות'])}.` : '', more.trim()].filter(Boolean);
    if (o.bad || paid > need) { drawOffer(bits.join(' ')); show(o.bad ? ['bad'] : ['price'], [C.num(o.bad || o.price)]); $$('#cwin .crow').forEach(r => r.remove()); $('#cwin .csolo')?.remove(); $('#cwin .acts').innerHTML = '<button class="main" data-a="c_market">חזרה לשוק</button>'; } else market(bits.join(' '));
  }

  /* ---- הזמנות ---- */
  function board(say = '') {
    const h = lv('r'); for (const o of orders()) if (!st.once.includes('r' + o.i)) st.once = [...st.once, 'r' + o.i]; win = { kind: 'orders' }; begin('orders', '');
    frame(`<div class="cbody"><header class="ctop"><h2>לוח ההזמנות</h2>${x}</header><p class="csay" role="status">${say || (st.day === 1 && !st.orders[0] ? 'כל לקוח משאיר פתק, ובו כתוב מה הוא רוצה לקנות, באיזו כמות ועד איזו שעה המשלוח צריך להגיע. מכינים את הסחורה, אורזים ושולחים. כשהמשלוח מגיע, מקבלים תשלום.' : 'מכינים לכל לקוח בדיוק מה שביקש. אם המשלוח מאחר, מקבלים פחות.')}</p><div class="cnotes">${orders().map(o => `<article class="cnote ${st.orders[o.i] ? 'ok' : ''}">${face(o.who)}<h3>${S.PEOPLE[o.who].n}</h3>${speech(C.orderText(o, h))}<div class="acts">${st.orders[o.i] ? `<b>${st.orders[o.i] === 'late' ? 'נמסר באיחור' : 'נמסר'}</b>` : `<span class="cpay"><i class="coin"></i>תשלום: ${cash(o.pay)}</span>${o.items.every(x => (st.goods[x.id] || 0) >= x.n) ? `<button class="main" data-a="c_pack" data-v="${o.i}">לארוז ולשלוח</button>` : '<small>הסחורה עוד לא מוכנה</small>'}`}</div></article>`).join('')}</div>${reread()}</div>`, 'wide');
  }
  const mine = f => Object.keys(st.goods).filter(id => !f || f(C.split(id).G)).sort();
  function pack(i) { const o = ord(i), t = C.orderText(o, lv('r')); begin('order', t.map(z => z.en).join(' ')); win = { kind: 'pack', o, t, put: {} }; drawPack(); }
  function drawPack(say = '') {
    const ids = mine(g => g.price); frame(`<div class="cbody"><header class="ctop"><h2>המשלוח של ${S.PEOPLE[win.o.who].n}</h2>${back('c_go', 'orders', 'חזרה ללוח')}</header><div class="cduo">${face(win.o.who)}${speech(win.t)}</div>${ids.length ? `<div class="cshelf">${ids.map(id => `<div class="cgood">${img(id)}<span>${C.heName(id)}<small>${store(id)}</small></span>${stepper('put:' + id, win.put[id] || 0, st.goods[id])}</div>`).join('')}</div>` : '<p class="chint">המחסן ריק. קודם צריך לקנות חומרים ולהכין סחורה.</p>'}<p class="csay" role="status">${say}</p>${solo(2)}<div class="acts"><button class="main" data-a="c_send" ${ids.length ? '' : 'disabled'}>לשלוח</button></div></div>`);
  }
  // המילים שלא נקראו נכון, מתוך ההשוואה
  const blame = bad => bad.map(b => b.key).filter(Boolean), gotOf = bad => bad.map(b => b.got).filter(Boolean).join(', ');
  const why = b => ({ n: 'הכמות לא מתאימה להזמנה', color: 'הצבע לא מתאים להזמנה', extra: 'יש כאן משהו שלא הוזמן' })[b.why] || 'חסר פריט מההזמנה';
  function send() {
    if (!Object.values(win.put).some(Boolean)) return drawPack('הארגז עדיין ריק.'); if (!C.canWork(st, C.TIME.send)) return drawPack('כבר מאוחר מדי לשלוח היום. עדיין אפשר לפתוח את הדוכן.'); const { o } = win, r = C.send(st, o, win.put);
    if (r.bad.length) { mark(false, blame(r.bad), gotOf(r.bad) || 'חסר'); save(); drawPack(`הארגז חזר אלינו. ${why(r.bad[0])}. הפסדנו חצי שעה, אבל אפשר לתקן ולשלוח שוב.`); return show(['items', 'no', ...r.bad.map(b => b.id)], blame(r.bad)); }
    mark(true, C.keysOf(o.items)); const more = own(2); save(); view.redraw(); board(`${S.PEOPLE[o.who].n} ${S.PEOPLE[o.who].f ? 'קיבלה בדיוק מה שהזמינה ושילמה' : 'קיבל בדיוק מה שהזמין ושילם'} לך ${cash(r.pay)}.${r.late ? ' המשלוח איחר, ולכן התשלום היה נמוך יותר.' : ''}${more}`);
  }

  /* ---- מאפייה ונגרייה ---- */
  function shop(b, say = '') {
    win = { kind: b }; const list = Object.keys(C.RECIPES).filter(g => C.GOODS[g].at === b && C.GOODS[g].day <= st.day);
    frame(`<div class="cbody"><header class="ctop"><h2>${C.BUILD[b].he}</h2>${x}</header><p class="csay" role="status">${say || `${b === 'bakery' ? 'כל אפייה' : 'כל עבודה'} אורכת ${C.has(st, b === 'bakery' ? 'mixer' : 'saw') ? 'עשרים וחמש' : 'ארבעים'} דקות.`}</p><div class="crecipes">${list.map(g => { const known = st.books.includes(g), m = C.most(st, g); return `<article class="crecipe">${img(C.GOODS[g].color ? g + '.red' : g, 56)}<div><h3>${C.GOODS[g].he}<small>${store(g, mine().filter(id => C.split(id).g === g).reduce((a, id) => a + st.goods[id], 0))}</small></h3>${known ? `<p class="cuse">${Object.entries(C.RECIPES[g].use).map(([id, n]) => `<span class="${(st.goods[id] || 0) < n ? 'no' : ''}">${img(id, 28)}${n}</span>`).join('')}<span>${C.heAgree(g, C.batch(st, g), ['יוצא', 'יוצאת', 'יוצאים', 'יוצאות'])} ${C.heCount(g, C.batch(st, g))}</span></p>${C.GOODS[g].color ? colors(g) : ''}` : '<p>מתכון שעוד לא ניסית</p>'}<div class="acts">${known ? m ? `<button class="main" data-a="c_again" data-v="${g}">${C.HEB[g][5].more.split(' ')[0]} עוד</button>` : `<b>${C.heLack(st, g)}</b><button class="sub" data-a="c_go" data-v="market">לקנות בשוק</button>` : `<button class="main" data-a="c_recipe" data-v="${g}">לקרוא את המתכון</button>`}</div></div></article>`; }).join('')}</div></div>`, 'wide');
  }
  const colors = g => `<div class="ccolors">${Object.keys(C.COLORS).map((c, i) => `<label><input type="radio" name="col-${g}" value="${c}" ${(win.color || 'red') === c ? 'checked' : ''}><i style="background:${{ red: '#c8412f', blue: '#2f6fb0', green: '#3d8a50', white: '#f3efe4' }[c]}"></i><span>${C.COLORS[c]}</span></label>`).join('')}</div>`, colorOf = g => C.GOODS[g].color && ($(`[name="col-${g}"]:checked`)?.value || 'red');
  function recipe(g) { const R = C.RECIPES[g], t = R.text[lv('r') - 1]; begin('recipe-' + g, t); win = { kind: 'recipe', g, t: t.match(/[^.]+\./g).map(s => ({ en: s.trim(), tag: 'all' })), put: {}, time: 0, steps: [] }; if (!st.once.includes('v' + g)) st.once = [...st.once, 'v' + g]; drawRecipe(); }
  function drawRecipe(say = '') {
    const { g, t, put, time, steps } = win, R = C.RECIPES[g], food = C.GOODS[g].at === 'bakery', ids = food ? Object.keys(C.GOODS).filter(id => ['flour', 'milk', 'sugar', 'egg', 'apple', 'honey'].includes(id) && C.GOODS[id].day <= st.day) : ['wood'], color = win.color;
    frame(`<div class="cbody"><header class="ctop"><h2>מתכון חדש: ${C.GOODS[g].he}</h2>${back('c_go', C.GOODS[g].at, 'חזרה')}</header>${speech(t, { cls: 'paper' })}<div class="cshelf">${ids.map(id => `<div class="cgood">${img(id)}<span>${C.heName(id)}<small>${store(id)}</small></span>${stepper('put:' + id, put[id] || 0, st.goods[id] || 0)}</div>`).join('')}</div>${food ? `<div class="crow"><span>כמה דקות בתנור?</span><span class="ctimes">${[10, 20, 30, 40, 50].map(n => `<button class="${time === n ? 'on' : ''}" data-a="c_time" data-v="${n}">${n}</button>`).join('')}</span></div>` : `<div class="crow"><span>סדר העבודה</span><span class="ctimes">${['paint', 'build', ...(R.steps.includes('wash') ? ['wash'] : []), 'cut'].map(s => `<button class="en ${steps.includes(s) ? 'on' : ''}" data-a="c_stepx" data-v="${s}">${steps.includes(s) ? steps.indexOf(s) + 1 + '. ' : ''}${C.STEPS[s]}</button>`).join('')}</span></div>${colors(g)}`}<p class="csay" role="status">${say}</p>${solo(2)}<div class="acts"><button class="main" data-a="c_make">${food ? 'לאפות' : 'לבנות'}</button></div></div>`); if (color) $(`[name="col-${g}"][value="${color}"]`)?.click();
  }
  async function make() {
    const { g, put, time, steps } = win, R = C.RECIPES[g], food = C.GOODS[g].at === 'bakery', col = colorOf(g); win.color = col; if (!Object.values(put).some(Boolean)) return drawRecipe('עוד לא בחרת חומרים. את מה שחסר במחסן אפשר לקנות בשוק.'); if (food && !time) return drawRecipe('צריך לבחור את זמן האפייה.'); if (!food && steps.length < R.steps.length) return drawRecipe('צריך לסדר את כל שלבי העבודה.'); if (!C.canWork(st, C.minutes(st, g))) return drawRecipe('כבר מאוחר מדי להתחיל עבודה חדשה. עדיין אפשר לפתוח את הדוכן.');
    const bad = C.wrongs(g, put, time, steps), n = C.make(st, g, col, 1, !!bad.length, Object.fromEntries(Object.entries(put).filter(z => z[1]))); mark(!bad.length, bad.length ? bad.map(b => b.key).filter(Boolean) : [...Object.entries(R.use).flatMap(([id, k]) => [C.GOODS[id].key, C.num(k)])], bad.map(b => b.got).filter(Boolean).join(', ') || undefined); const more = bad.length ? '' : own(2); save(); await busy(food);
    if (!bad.length) { view.redraw(); return shop(C.GOODS[g].at, `${C.HEB[g][5].ok} ${nowIn(C.idOf(g, col))}. מעכשיו אפשר ${C.HEB[g][5].more} בלחיצה אחת.${more}`); }
    win.put = {}; win.steps = []; const b = bad[0], tip = b.id === 'time' ? 'זמן האפייה לא התאים למתכון' : b.id === 'steps' ? 'שלבי העבודה התבצעו בסדר שונה מההוראות' : b.got && !b.key ? 'הוספת מרכיב שלא מופיע במתכון' : 'הכמויות לא היו נכונות'; drawRecipe(`לא יצא טוב. ${tip}. ${n ? `הצלחנו להציל ${C.heCount(C.idOf(g, col), n)}. אפשר לנסות שוב.` : 'אפשר לנסות שוב.'}`); const near = new RegExp(b.id === 'time' ? 'minutes' : b.id === 'steps' ? 'first|then|end|before|after|when' : b.key ? `\\b(${b.key}|${C.GOODS[b.id].key})` : '\\b(no|not|enough)\\b', 'i'); win.t.forEach(l => { l.tag = near.test(l.en) ? 'see' : 'all'; }); const said = $('.csay').textContent; drawRecipe(said); show([win.t.some(l => l.tag === 'see') ? 'see' : 'all'], blame(bad));
  }
  const busy = food => { const b = box$(); b.insertAdjacentHTML('beforeend', `<div class="cbusy"><i></i><p>${food ? 'בתנור' : 'בעבודה'}</p></div>`); return new Promise(y => setTimeout(y, 1100)); };
  async function again(g) { const col = colorOf(g); if (!C.canWork(st, C.minutes(st, g))) return shop(C.GOODS[g].at, 'כבר מאוחר מדי להתחיל עבודה חדשה. עדיין אפשר לפתוח את הדוכן.'); const n = C.make(st, g, col); save(); await busy(C.GOODS[g].at === 'bakery'); win.color = col; const c = col; shop(C.GOODS[g].at, `${C.HEB[g][5].ok} ${nowIn(C.idOf(g, col))}. השעה ${C.clock(st.min)}.`); if (c) $(`[name="col-${g}"][value="${c}"]`).checked = true; }

  /* ---- בית הדפוס: המילים, המשפטים והסיפורים של הילד הם מה שהרחוב צריך להדפיס. בניית העבודות ב-city-press.js ---- */
  const JOB = {
    match: { teacher: ['חוברת לבית הספר', 'המורה צריכה חוברת לכיתה. ליד כל מילה בעברית מדפיסים את המילה באנגלית.'], travellers: ['כרטיסים לנוסעים', 'למשפחות שהגיעו בסירה יש רשימה של מילים שהן צריכות. ליד כל אחת מדפיסים אותה באנגלית.'], gold: ['מילון כיס', 'גברת גולד רוצה מילון קטן ללקוחות שבאים מרחוק. ליד כל מילה בעברית מדפיסים את המילה באנגלית.'] },
    stain: { teacher: ['דף עם כתמים', 'על הדף של המורה נשפך דיו, ובכל שורה התכסתה מילה. מגלים מה היה שם ומדפיסים מחדש.'], jacob: ['ספר עם כתמים', 'בספר ישן מצא יעקב כתמי דיו, ובכל שורה התכסתה מילה. מגלים מה היה שם ומדפיסים מחדש.'] },
    set: { teacher: ['כותרות לחוברת', 'את הכותרות של החוברת מסדרים באותיות מתכת, אות אחרי אות.'], travellers: ['שלטים לדלתות', 'הנוסעים רוצים שלטים קטנים לדלתות. מסדרים כל מילה באותיות מתכת, אות אחרי אות.'], gold: ['שלטים לחנות', 'גברת גולד הזמינה שלטים. מסדרים כל מילה באותיות מתכת, אות אחרי אות.'] },
    line: { teacher: ['דף תרגילים', 'המילים של המורה התבלבלו בדרך. מסדרים כל שורה מחדש ומדפיסים.'], jacob: ['שורות שהתפרקו', 'מגש של שורות מוכנות נפל, והמילים התבלבלו. מסדרים כל שורה מחדש ומדפיסים.'] }, proof: { jacob: ['סיפור לעיתון', 'ליד כל שורה של הסיפור בעברית מניחים את אותה שורה באנגלית.'] }
  };
  const about = j => { const a = JOB[j.k][j.who] || JOB[j.k].jacob || JOB[j.k].gold; return j.holes ? [a[0], 'הסיפור מוכן לדפוס, אבל כתמי דיו כיסו כמה מילים. מגלים מה היה שם.'] : a; };
  const made = (j, day = st.day) => P.build(j, bank, fe.texts, C.rnd, day), kid = () => ({ words: [...bank.values()], texts: fe.texts, skills: fe.learner.skills, stage: fe.learner.stage.r, day: st.day, rnd: C.rnd });
  // בוחר את העבודות של היום, פעם אחת. עבודה שהמילים שלה כבר לא קיימות יורדת מהרשימה
  async function jobs() {
    if (!C.has(st, 'press')) return; st.jobs = st.jobs.filter(j => made(j)); if (st.jobs.length) return; const ask = kind => fe.next({ skill: 'r', kind, n: 12 }).catch(() => []), urgent = (await Promise.all(['word', 'sent', 'rule'].map(ask))).flat().map(i => i.id); st.jobs = P.plan({ ...kid(), urgent }).filter(j => made(j)); save();
  }
  async function press(say = '') {
    await jobs(); win = { kind: 'press' }; begin('press', ''); const left = st.jobs.some(j => !j.ok), safe = !left && st.ch > 0 && st.drawer !== st.day && lockOf('day' + st.day);
    frame(`<div class="cbody"><header class="ctop"><h2>בית הדפוס</h2>${x}</header><p class="csay" role="status">${say || (left ? 'כל עבודה אורכת עשרים דקות. עבודה בלי אף טעות שווה יותר.' : 'כל העבודות של היום מוכנות.')}</p><div class="crecipes">${st.jobs.map((j, k) => { const b = made(j), [name, text] = about(b); return `<article class="crecipe cjob ${j.ok ? 'ok' : ''}">${face(j.who)}<div><h3>${name}</h3><p>${b.title ? `<bdi class="en">${esc(b.title)}</bdi><br>` : ''}${text}</p><div class="acts">${j.ok ? '<b>הודפס</b>' : `<span class="cpay"><i class="coin"></i>תשלום: ${cash(P.pay(b, false) + (C.has(st, 'paper') ? 3 : 0))}</span><button class="main" data-a="c_job" data-v="${k}">להתחיל</button>`}</div></div></article>`; }).join('')}${safe ? `<article class="crecipe cjob">${face('jacob')}<div><h3>עוד מגירה נעולה</h3><p>בארון של יעקב יש מגירות שאף אחד לא פתח כבר עשרים שנה. מה שנמצא בפנים שלך.</p><div class="acts"><button class="main" data-a="c_drawer">לנסות לפתוח</button></div></div></article>` : ''}</div></div>`, 'wide');
  }
  function job(k) { if (!C.canWork(st, P.TIME)) return press('כבר מאוחר מדי להתחיל עבודה חדשה. עדיין אפשר לפתוח את הדוכן.'); const b = made(st.jobs[k]); win = { kind: 'job', k, b, n: 0, done: {}, clean: true, tried: new Set() }; if (b.pool) win.pool = [...b.pool]; ready(); drawJob(); }
  const setsOf = b => ['set', 'line'].includes(b.k), wide$ = b => b.k === 'proof', skillOf = b => setsOf(b) && fe.learner.skills.w ? 'w' : 'r';
  function ready() { const { b, n } = win, z = b.rows[n]; win.at = 0; win.used = []; win.miss = 0; win.gone = []; begin('press-' + b.k, b.pool ? '' : z.he || `${z.a}___${z.b}`, skillOf(b), '#p' + n); }
  // רק הניסיון הראשון נספר, וגם רק הוא קובע אם העבודה נקייה
  function judge(ok, id, right, chose, key = win.n) {
    if (!ok || talk.help.size) win.clean = false; if (win.tried?.has(key)) return; win.tried?.add(key); fe.answer({ skill: talk.s, items: id ? [id] : [], ok, shown: talk.text || right, right, chose: ok ? [] : [chose], help: [...talk.help], ms: Date.now() - talk.t0, at: talk.code }).catch(fail);
  }
  const ink = '<span class="cink" role="img" aria-label="כתם דיו"></span>', full = z => z.en || z.a + z.right + z.b;
  function drawJob(say = '') {
    const { b, n, done, pool, on, at, used, gone } = win, [name, text$] = about(b), over = b.pool ? !pool.length : n >= b.rows.length, z = b.rows[n]; let sheet, tools = '';
    if (b.pool) { // לכל שורה בעברית מניחים את הלוח המתאים
      sheet = b.rows.map((q, i) => `<div class="cslip ${done[i] ? 'ok' : ''}"><span dir="rtl">${esc(q.he)}</span>${done[i] ? `<b class="ctext" lang="en" data-t="${esc(q.en)}">${text(q.en)}</b>` : `<button data-a="c_slip" data-v="${i}" aria-label="להניח כאן, ליד ${esc(q.he)}"></button>`}</div>`).join(''); tools = pool.map((t, i) => `<button class="clabel cblock en ${on === i ? 'on' : ''}" data-a="c_block" data-v="${i}">${esc(t)}</button>`).join('');
    } else {
      sheet = b.rows.map((q, i) => i < n ? `<div class="cslip ok one"><b class="ctext" lang="en" data-t="${esc(full(q))}">${text(full(q))}</b>${q.he ? `<span dir="rtl">${esc(q.he)}</span>` : ''}</div>` : i > n ? '<div class="cslip one wait"></div>' : `<div class="cslip one now">${setsOf(b) ? `<b class="cset ${b.k}" lang="en">${q.toks.map((t, j) => j < at ? `<span>${esc(t)}</span>` : '<i></i>').join('')}</b>` : `<b class="ctext" lang="en" data-t="${esc(full(q))}">${text(q.a)}${ink}${text(q.b)}</b>`}${q.he ? `<span dir="rtl">${esc(q.he)}</span>` : ''}</div>`).join('');
      if (!over) tools = setsOf(b) ? (b.k === 'set' ? z.tiles.map((t, i) => [t, i]) : z.order.map(i => [z.toks[i], i])).map(([t, i]) => `<button class="clabel cblock en ${b.k === 'set' ? 'cletter' : ''}" data-a="c_letter" data-v="${i}" ${used.includes(i) ? 'disabled' : ''}>${esc(t)}</button>`).join('') : z.opts.map((t, i) => `<button class="clabel cblock en" data-a="c_opt" data-v="${i}" ${gone.includes(i) ? 'disabled' : ''}>${esc(t)}</button>`).join('');
    }
    frame(`<div class="cbody"><header class="ctop"><h2>${name}</h2>${back('c_go', 'press', 'חזרה')}</header><p class="csay" role="status">${say || text$}</p><div class="csheet ${b.k} ${over ? 'over' : ''}">${b.title ? `<h3 class="en">${esc(b.title)}</h3>` : ''}${sheet}</div><div class="clabels ${wide$(b) && b.pool ? 'long' : ''}">${tools}</div>${over ? '<div class="acts"><button class="main" data-a="c_go" data-v="press">חזרה לבית הדפוס</button></div>' : ''}</div>`, 'wide');
  }
  const EXACT = ['מתאים בדיוק!', 'יושב במקום!', 'יפה, הלאה!'];
  function finish() { const { k, b, clean } = win, n = C.printed(st, k, b, clean); save(); hud(); drawJob(`הדף יצא מהמכונה! קיבלת ${cash(n)}.${clean ? ' לא הייתה בו אף טעות.' : ''}`); }
  function slip(i) {
    const { b, pool, on } = win, t = pool[on], q = b.rows[i]; if (t === undefined) return drawJob(wide$(b) ? 'קודם לוחצים על שורה באנגלית, ואז על המקום שלה.' : 'קודם לוחצים על מילה באנגלית, ואז על המקום שלה.'); const own = b.rows.find(r => r.en === t), ok = own === q; talk.text = own.he; judge(ok, own.id, own.en, q.he, own.en);
    if (!ok) return drawJob(wide$(b) ? 'השורה הזאת שייכת למקום אחר בסיפור.' : 'המילה הזאת שייכת למקום אחר.'); if (listens()) play(t); win.done[i] = 1; pool.splice(on, 1); win.on = undefined; talk.t0 = Date.now(); pool.length ? drawJob(EXACT[pool.length % 3]) : finish();
  }
  function onward() { const { b, n } = win; if (listens()) play(full(b.rows[n])); win.n++; if (win.n >= b.rows.length) return finish(); ready(); drawJob(EXACT[win.n % 3]); }
  function stamp(i) { if (win.kind === 'lock') return turn(win.z.opts[i] === win.z.en, i); const { b, n } = win, z = b.rows[n], ok = z.opts[i] === z.right; judge(ok, z.id, z.right, z.opts[i]); if (ok) return onward(); win.gone.push(i); drawJob('המילה הזאת לא מתאימה למשפט. מה עוד יכול היה להיות מתחת לכתם?'); }
  function letter(i) {
    const lock = win.kind === 'lock', z = lock ? win.z : win.b.rows[win.n], L = lock || win.b.k === 'set' ? z.tiles : z.toks, paint = lock ? drawLock : drawJob; if (win.used.includes(i)) return;
    if (L[i] !== z.toks[win.at]) { judge(false, z.id, z.en, [...z.toks.slice(0, win.at), L[i]].join(L === z.toks ? ' ' : '')); win.miss++; const what = L === z.toks ? 'המילה' : 'האות'; return paint(win.miss > 2 ? `${what} הבאה היא: ${en(z.toks[win.at])}` : `זאת לא ${what} הבאה.`); }
    win.used.push(i); win.at++; if (win.at < z.toks.length) return paint(); judge(true, z.id, z.en); lock ? opened() : onward();
  }
  // מגירה שננעלה במילה, והרמז עליה בעברית. המילה באה מהרשימות של הילד
  const lockOf = seed => P.lock({ ...kid(), day: seed });
  function bolt(z, he, done, who = 'jacob') { win = { kind: 'lock', z, he, done, who, look: win.look, at: 0, used: [], gone: [], miss: 0, tried: new Set() }; begin('lock', z.he, z.write ? 'w' : 'r', '#lock'); drawLock(); }
  function drawLock(say = '') {
    const { z, he, who, at, used, gone } = win; frame(`${face(who)}<div class="cbody"><p class="chint">${he}</p><div class="clock"><p>${esc(z.he)}</p><b class="cset set" lang="en">${z.toks.map((t, i) => i < at ? `<span>${esc(t)}</span>` : '<i></i>').join('')}</b></div><div class="clabels">${z.write ? z.tiles.map((t, i) => `<button class="clabel cblock cletter en" data-a="c_letter" data-v="${i}" ${used.includes(i) ? 'disabled' : ''}>${esc(t)}</button>`).join('') : z.opts.map((t, i) => `<button class="clabel cblock en" data-a="c_opt" data-v="${i}" ${gone.includes(i) ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div><p class="csay" role="status">${say}</p></div>`, 'talk');
  }
  function turn(ok, i) { judge(ok, win.z.id, win.z.en, win.z.opts[i]); if (ok) { win.at = win.z.toks.length; return opened(); } win.gone.push(i); drawLock('המנעול לא זז. המילה הזאת לא מתאימה לרמז.'); }
  function opened() { const w = win; if (listens()) play(w.z.en); drawLock('המנעול נפתח!'); $$('#cwin .cblock').forEach(b => b.disabled = true); setTimeout(() => { if (win === w) w.done(); }, 1100); }
  function drawer() { win.look = 'press'; bolt(lockOf('day' + st.day), 'על המגירה מודבק רמז בעברית. המילה באנגלית פותחת אותה.', () => { st.drawer = st.day; C.earn(st, 5); save(); press(`במגירה חיכו ${cash(5)} ישנים, והם שלך.`); }); }
  // מה שיצא אתמול מהמכונה מופיע בעיתון של הבוקר
  const printed = () => { const all = st.ed.map(j => made(j, st.day - 1)).filter(Boolean), of = f => all.filter(f).flatMap(b => b.rows.map(full)), one = b => ['match', 'set'].includes(b.k), words = of(one), l = [...(words.length ? [words.join(' · ')] : []), ...of(b => !one(b)).slice(0, 4)]; return l.length ? `<h3 class="en cfrom">Printed on our street</h3>${speech(l.map(en => ({ en })), { cls: 'cfrom', mute: 1 })}` : ''; };

  /* ---- הדוכן ---- */
  function stall(say = '') {
    const ids = [...new Set(mine(g => g.price).map(id => C.split(id).g))], w = fe.learner.skills.w; win = { kind: 'stall' }; if (ids.length && listens()) loud(C.guest(st, 0, lv('l')).en); // הכנת הקול לוקחת כמה שניות
    frame(`<div class="cbody"><header class="ctop"><h2>הדוכן</h2>${x}</header><p class="csay" role="status">${say || (!ids.length ? 'הדוכן עדיין ריק. לקוחות יבואו רק כשיהיה לנו מה למכור.' : `קובעים מחיר לכל מוצר ואז פותחים את הדוכן. ${st.day > 1 ? 'בעיתון כתוב אילו מוצרים מבוקשים היום. עליהם אפשר לבקש מחיר גבוה יותר. ' : ''}אחרי הפתיחה אי אפשר לחזור לעבודה עד מחר.`)}</p>${ids.length ? `<div class="cshelf prices">${ids.map(g => `<div class="cgood">${img(C.GOODS[g].color ? g + '.red' : g)}<span>${C.GOODS[g].he}<small>המחיר: ${cash(C.priceOf(st, g))}</small></span><span class="ctimes">${[[-1, 'זול'], [0, 'רגיל'], [1, 'יקר']].map(([v, n]) => `<button class="${(st.price[g] || 0) === v ? 'on' : ''}" data-a="c_price" data-v="${g}" data-n="${v}">${n}</button>`).join('')}</span></div>`).join('')}</div>` : ''}<div class="acts">${w && ids.length ? st.sign === st.day ? '<b>השלט כבר תלוי, ובזכותו יגיעו עוד שני לקוחות</b>' : '<button class="sub" data-a="c_sign">לכתוב שלט שיביא עוד לקוחות</button>' : ''}${ids.length ? '<button class="main" data-a="c_openstall">לפתוח את הדוכן</button>' : '<button class="sub" data-a="c_endday">לסיים את היום בלי לפתוח את הדוכן</button>'}</div></div>`);
  }
  function sign() { const s = C.sign(st, lv('w')); begin('sign-' + s.g, s.he, 'w'); win = { kind: 'sign', s, toks: s.en.split(' '), at: 0, miss: 0 }; win.mix = mix(win.toks.map((t, i) => i)); drawSign(); }
  function drawSign(say = '') { const { s, toks, at, mix, used = [] } = win; frame(`<div class="cbody"><header class="ctop"><h2>שלט לדוכן</h2>${back('c_go', 'stall', 'חזרה')}</header><p>זה הנוסח שצריך לכתוב על השלט: <b>${esc(s.he)}</b></p><div class="csign en">${toks.map((t, i) => i < at ? `<span>${esc(t)}</span>` : '<i></i>').join(' ')}</div><div class="clabels">${mix.map(i => `<button class="clabel en" data-a="c_tile" data-v="${i}" ${used.includes(i) ? 'disabled' : ''}>${esc(toks[i])}</button>`).join('')}</div><p class="csay" role="status">${say}</p></div>`); }
  function tile(i) { const { toks } = win; if (toks[i] !== toks[win.at]) { mark(false, [], [...toks.slice(0, win.at), toks[i]].join(' '), win.s.en); win.miss++; return drawSign(win.miss > 2 ? `המילה הבאה בשלט היא: ${en(toks[win.at])}` : 'זאת לא המילה הבאה.'); } win.at++; (win.used ||= []).push(i); if (win.at < toks.length) return drawSign(); mark(true, [], '', win.s.en); st.sign = st.day; save(); if (listens()) play(win.s.en); stall('השלט מוכן, ותלינו אותו על הדוכן.'); }
  function openStall() { st.many = C.crowd(st); st.guest = 0; st.step = 'stall'; save(); guestNext(); }
  function guestNext() {
    if (st.guest >= st.many || !Object.keys(st.goods).some(id => C.split(id).G.price)) return endStall(); const s = listens() ? 'l' : 'r', a = C.ask(st, st.guest, lv(s)); if (a) return askNext(a, s); const g = C.guest(st, st.guest, lv(s)); begin('guest', g.en, s, '#' + st.guest); win = { kind: 'guest', g, put: {}, t0: Date.now(), wait: 26 + lv(s) * 8, look: 'stall', actors: [{ who: g.look, u: 12.9, v: 8.3 }] }; if (s === 'l') { win.quiet = win.mute = 1; const n = C.ask(st, st.guest + 1, lv(s)); if (st.guest + 1 < st.many) loud(n.en); } drawGuest(st.day === 1 && !st.guest && s === 'r' ? 'הנה הלקוח הראשון שלנו! נראה מה הוא מבקש, נשים את זה על המגש ונלחץ על "בבקשה".' : ''); if (s === 'l') hearGuest();
  }
  // לקוח עם בקשה אחרת: בוחרים מקום, אדם, סחורה או תשובה. בלי שעון ובלי כמויות
  function askNext(a, s) {
    begin('ask', a.en, s, '#' + st.guest); const { look } = a; win = { kind: 'ask', a, look: 'stall', who: look, at: 0, gone: [], actors: [{ who: look, u: 12.9, v: 8.3 }], g: { en: a.en } }; if (s === 'l') { win.quiet = win.mute = 1; if (st.guest + 1 < st.many) loud(C.guest(st, st.guest + 1, lv(s)).en); } drawAsk(); if (s === 'l') hearGuest();
  }
  const optOf = o => o.en ? en(o.en) : `${o.face !== undefined ? `<canvas data-who="${o.face}" aria-label="${o.he}"></canvas>` : o.who ? `<canvas data-who="${o.who}"></canvas>` : o.good ? img(o.good, 96) : `<img alt="" src="art/${o.pic}.webp" draggable="false">`}${o.face !== undefined ? '' : `<small>${o.he}</small>`}`;
  function drawAsk(say = '', end) {
    const { a, at, gone, who } = win, done = i => a.right.slice(0, at).includes(i), many = a.right.length > 1;
    frame(`${face(who)}<button class="cx" data-a="c_shut">לסגור את הדוכן</button><div class="cbub cbody"><h2>לקוח ${st.guest + 1} מתוך ${st.many}${end ? '' : chip(1)}</h2>${win.quiet ? `<div class="cquiet"><button class="ear" data-a="c_again1" aria-label="להשמיע שוב">${spk}</button><button class="sub" data-a="c_read">להראות את המילים</button></div>` : speech([{ en: a.en, tag: 'items' }], { k: '#' + st.guest })}<p class="csay" role="status">${say || a.he}</p></div><div class="casks ${a.opts[0].en ? 'say' : ''}">${end ? '<button class="main" data-a="c_nextguest">הלקוח הבא</button>' : a.opts.map((o, i) => `<button class="cask ${done(i) ? 'ok' : gone.includes(i) ? 'miss' : ''}" data-a="c_ask" data-v="${i}" ${done(i) || gone.includes(i) ? 'disabled' : ''}>${optOf(o)}${many && done(i) ? `<b>${a.right.indexOf(i) + 1}</b>` : ''}</button>`).join('')}</div>`, 'counter asking');
  }
  function answer(i) {
    const { a } = win, o = a.opts[i], name = o.en || o.he; if (i !== a.right[win.at]) { mark(false, a.keys, name); win.bad = 1; win.quiet = win.mute = 0; hush(); if (a.right.length < 2) win.gone.push(i); drawAsk(o.no || a.no); return show(['items'], a.keys); }
    if (++win.at < a.right.length) return drawAsk('ומה אחר כך?'); mark(true, a.keys); const n = C.thank(st, !win.bad), more = own(1); hush(); win.mute = win.quiet = 0; st.guest++; save(); st.guest--; hud(); drawAsk(`${a.ok} קיבלת ${cash(n)}.${more}`, 1);
  }
  // השעון של הלקוח מתחיל רק אחרי שהוא סיים לדבר
  async function hearGuest() { const w = win, ok = await play(w.g.en); if (win !== w) return; if (!ok && w.quiet) { w.quiet = 0; talk.s = 'r'; } if (w.mute) { w.mute = 0; w.t0 = Date.now(); if (w.kind === 'ask') return ok ? null : drawAsk(); drawGuest(ok ? '' : 'הקול לא זמין כרגע, אז הנה מה שהלקוח אמר.'); } }
  function drawGuest(say = '', end) {
    const { g } = win, wait = `<i class="cwait" style="--s:${win.wait}s;--d:-${Math.round((Date.now() - win.t0) / 1000)}s" ${end || win.slow || win.mute ? 'hidden' : ''}></i>`;
    frame(`${face(g.look)}<button class="cx" data-a="c_shut">לסגור את הדוכן</button><div class="cbub cbody"><h2>לקוח ${st.guest + 1} מתוך ${st.many}${end ? '' : chip(1)}</h2>${win.quiet ? `<div class="cquiet"><button class="ear" data-a="c_again1" aria-label="להשמיע שוב">${spk}</button><button class="sub" data-a="c_read">להראות את המילים</button></div>` : speech(end && win.bye ? [{ en: g.en }, { en: g.no }] : [{ en: g.en, tag: 'items' }], { k: '#' + st.guest })}${wait}<p class="csay" role="status">${say}</p></div>${counter(end)}`, 'counter');
  }
  // הדלפק: לחיצה על סחורה מעבירה אחת למגש, ולחיצה עליה במגש מחזירה אותה. שתיהן כפתורים, ולכן עובדות גם מהמקלדת
  const FULL = 12;
  function counter(end) {
    const { put } = win, one = id => id === 'apple' ? '<img class="gi" alt="" src="art/g-apple1.webp" draggable="false">' : img(id, 96), ids = [...new Set([...mine(z => z.price), ...Object.keys(put)])].sort(), on = ids.flatMap(id => Array(put[id] || 0).fill(id)), left = id => (st.goods[id] || 0) - (end ? 0 : put[id] || 0);
    const good = id => `<button class="cware" data-a="c_more" data-v="put:${id}" ${end || left(id) < 1 || on.length >= FULL ? 'disabled' : ''} aria-label="להניח על המגש: ${C.heName(id)}. נשארו ${left(id)}"><span class="cpile">${img(id, 96).repeat(Math.max(1, Math.min(3, left(id))))}</span><small>${C.heName(id)}<b>${left(id)}</b></small></button>`;
    return `<div class="cdesk"><div class="cwares ${ids.length > 3 ? ids.length > 8 ? 'tight' : 'many' : ''}">${ids.map(good).join('')}</div><div class="ctray ${on.length > 4 ? on.length > 8 ? 'n12' : 'n8' : ''}" role="group" aria-label="המגש">${on.map((id, i) => `<button ${id === win.put1 && on[i + 1] !== id ? 'class="new"' : ''} data-a="c_less" data-v="put:${id}" ${end ? 'disabled' : ''} aria-label="להחזיר מהמגש: ${C.heName(id)}">${one(id)}</button>`).join('') || (end ? '' : '<p>לוחצים על סחורה, והיא עוברת למגש</p>')}</div></div><div class="cplates">${end ? '<span></span><button class="main" data-a="c_nextguest">הלקוח הבא</button>' : '<button class="sub" data-a="c_none">מצטערים, זה לא במלאי</button><button class="main" data-a="c_serve">בבקשה</button>'}</div>`;
  }
  const after = say => { hush(); win.mute = 0; st.guest++; save(); st.guest--; win.quiet = 0; drawGuest(say, 1); };
  function serve() {
    const { g, put } = win; if (!Object.values(put).some(Boolean)) return drawGuest('עוד לא בחרת מה לתת ללקוח.'); if (g.walks && !C.compare([g], put).length) { win.bye = 1; mark(true, C.keysOf([g])); return after('זה בדיוק מה שהלקוח ביקש, אבל המחיר היה גבוה מדי בשבילו והוא הלך.' + own(1)); }
    const r = C.serve(st, g, put, !win.slow && (win.mute || Date.now() - win.t0 < win.wait * 1000)); if (r.bad.length) { mark(false, blame(r.bad), gotOf(r.bad)); win.slow = 1; win.quiet = 0; win.put = {}; drawGuest(`${why(r.bad[0])}. אפשר לנסות שוב.`); return show(['items'], blame(r.bad)); }
    mark(true, C.keysOf([g])); const more = own(1); view.redraw(); after(`הלקוח מרוצה! קיבלת ${cash(r.pay + r.tip)}${r.tip ? ', כולל טיפ על שירות מהיר' : ''}.${more}`);
  }
  function none() { const { g } = win; if ((st.goods[g.id] || 0) >= g.n) { mark(false, C.keysOf([g]).slice(0, 1), 'אין לנו'); win.slow = 1; win.quiet = 0; drawGuest('המוצר הזה נמצא בדוכן. כדאי לבדוק שוב מה הלקוח ביקש.'); return show(['items'], [C.GOODS[C.split(g.id).g].key]); } mark(true, C.keysOf([g])); after('המוצר באמת חסר בדוכן. הלקוח הודה לך והמשיך בדרכו.' + own(1)); }
  function endStall() { st.step = 'close'; save(); evening(); }

  /* ---- הערב ---- */
  function evening(say = '') {
    win = { kind: 'build' }; const l = C.offerBuild(st); view.redraw(); if (!l.length) return tale();
    frame(`<div class="cbody"><header class="ctop"><h2>מה בונים הערב?</h2></header><p class="csay" role="status">${say || 'הדוכן נסגר להיום. אפשר לבנות משהו חדש ברחוב או לשמור את הכסף למחר.'}</p><div class="crecipes">${l.map(b => { const B = C.BUILD[b]; return `<article class="crecipe"><div><h3 class="en">${text(B.en)}</h3><p>${B.fx}</p><div class="acts"><button class="main" data-a="c_build" data-v="${b}" ${st.coins < B.cost ? 'disabled' : ''}>לבנות ב־${cash(B.cost)}</button></div></div></article>`; }).join('')}</div><div class="acts"><button class="main" data-a="c_tale">להמשיך בלי לבנות</button></div></div>`, 'wide');
  }
  function tale() { lines(C.closing(st), () => { if (S.DAYS[st.day]) st.pages = Math.max(st.pages, st.day); C.ended(st); st.step = 'sum'; const gift = C.ranked(st); save(); view.redraw(); summary(gift); }, st.day + '-close'); }
  // דרגת הרחוב: הלבבות שאוספים בכל עסקה טובה
  function street(gift) {
    const [from, name] = C.RANKS[st.rank], to = C.RANKS[st.rank + 1]; return `<div class="crank ${gift ? 'up' : ''}"><i class="hrt"></i><div><b>${gift ? 'הרחוב עלה דרגה: ' : ''}${name}</b>${gift ? `<p>הסוחרים אספו לך מתנה של ${cash(gift)}!</p>` : ''}${to ? `<span class="cbar"><i style="width:${Math.round(100 * (st.rep - from) / (to[0] - from))}%"></i></span><small>${to[0] - st.rep === 1 ? 'עוד לב אחד' : `עוד ${to[0] - st.rep} לבבות`} עד לדרגה הבאה</small>` : ''}</div></div>`;
  }
  function summary(gift = 0) {
    const s = st.sum, d = s.in - s.out, W = st.help.map(id => bank.get(id)).filter(Boolean).slice(-8), row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`; win = {};
    frame(`<div class="cbody"><h2>סיכום יום ${st.day}</h2>${street(gift)}<dl class="csum">${row('הכנסות', cash(s.in))}${row('הוצאות', cash(s.out))}${row(d >= 0 ? 'רווח היום' : 'הפסד היום', cash(Math.abs(d)))}${row('הזמנות שנמסרו', `${s.sent} מתוך ${orders().length}`)}${row('פריטים שנמכרו בדוכן', s.sold)}${row('טעויות', s.bad)}${st.jobs.length ? row('עבודות דפוס', `${st.jobs.filter(j => j.ok).length} מתוך ${st.jobs.length}`) : ''}${s.solo ? row('בונוס על משחק בלי תרגום', cash(s.solo)) : ''}</dl>${W.length ? `<h3>מילים שביקשת לתרגם היום</h3><p>מחר הן יופיעו על התוויות של הארגזים.</p><div class="clabels">${W.map(i => `<button class="clabel" data-a="c_hear" data-v="${esc(i.en)}"><b class="en">${esc(i.en)}</b><small>${esc(i.he)}</small></button>`).join('')}</div>` : ''}<div class="acts"><button class="main" data-a="c_day">לבוקר הבא</button><button class="sub" data-a="exit">יציאה (הכול נשמר)</button></div></div>`, 'wide');
  }
  function day() { const got = C.nextDay(st); save(); view.redraw(); hud(); const n = got.length && 'הסחורה שהזמנת מהשוק הגיעה: ' + got.map(d => C.heCount(d.id, d.n)).join(', ') + '.'; if (n) toast(n); step(); }
  function bag() { const l = mine(); box(`<h2>המחסן</h2>${l.length ? `<div class="cshelf">${l.map(id => `<div class="cgood">${img(id)}<span>${C.heName(id)}</span><b>${st.goods[id]}</b></div>`).join('')}</div>` : '<p style="margin-top:8px">המחסן ריק. חומרים אפשר לקנות בשוק.</p>'}${st.due.length ? `<p style="margin-top:10px">הסחורה שתגיע מחר: ${st.due.map(d => C.heCount(d.id, d.n)).join(', ')}</p>` : ''}<div class="acts"><button class="main" data-a="close">סגירה</button></div>`); }

  // הרחובות שלי: להתחיל רחוב חדש מהיום הראשון, או לחזור לרחוב קודם. שום רחוב לא נמחק בלי שנאמר מראש איזה
  const facts = s => `<b>יום ${s.day}</b><span>${C.RANKS[s.rank][1]}</span><span><i class="coin"></i>${s.coins}</span><span><i class="hrt"></i>${s.rep}</span>`;
  function streets() {
    box(`<h2>הרחובות שלי</h2><div class="cstreets"><div class="here"><small>הרחוב שלך עכשיו</small>${facts(st)}</div>${st.past.map((s, i) => `<div>${facts(s)}<button class="sub" data-a="c_back" data-v="${i}">לעבור לרחוב הזה</button></div>`).join('')}</div>${C.begun(st) ? '' : '<p>הרחוב הזה עוד בתחילת היום הראשון.</p>'}<div class="acts"><button class="main" data-a="close">להישאר כאן</button>${C.begun(st) ? '<button class="sub" data-a="c_restart">להתחיל רחוב חדש</button>' : ''}</div>`);
  }
  function restart() {
    const out = C.crowded(st); box(`<h2>להתחיל מהיום הראשון?</h2><p class="csure">הרחוב שלך, עם כל מה שבנית בו, יישמר בדיוק כמו שהוא. אפשר לחזור אליו מתי שרוצים, דרך "הרחובות שלי".</p>${out ? `<p class="cwarn">יש מקום ל־${C.KEEP} רחובות שמורים, והוא מלא. אם מתחילים עכשיו, הרחוב שהגיע רק ליום ${out.day} (${C.RANKS[out.rank][1]}, ${cash(out.coins)}) יימחק.</p>` : ''}<div class="acts"><button class="main" data-a="close">להישאר ברחוב שלי</button><button class="sub" data-a="c_fresh">כן, להתחיל מהתחלה</button></div>`);
  }
  function move(s) { dlg.close(); hush(); clearTimeout(gone); open(s); save(); if (C.begun(s)) toast(`חזרת לרחוב שלך, ליום ${s.day}`); }

  async function word(v, b) {
    const w = await look(v), id = w?.id && bank.has(w.id) ? w.id : null; $('.ctip')?.remove(); if (!w || !b.isConnected) return; b.insertAdjacentHTML('beforeend', `<span class="ctip" dir="rtl">${esc(w.he)}</span>`); const t = $('.ctip'), r = t.getBoundingClientRect(); const f = box$().getBoundingClientRect(), L = Math.max(8, f.left + 24), R = Math.min(innerWidth - 8, f.right - 24); if (r.left < L) t.style.marginLeft = 2 * (L - r.left) + 'px'; if (r.right > R) t.style.marginLeft = 2 * (R - r.right) + 'px'; if (fe.sound) play(v === 'I' ? v : v.toLowerCase());
    clearTimeout(gone); gone = setTimeout(() => t.remove(), 3200); if (talk) talk.help.add(id || 'x:' + v.toLowerCase()); const t0 = b.closest('.ctext')?.dataset.t; if (id && t0 && known(id) && !been('h', t0)) { note('h', t0); save(); if (t0 === talk?.key) lost('h'); } if (id && !['done', 'due'].includes(bank.get(id).state)) st.help = [...st.help.filter(z => z !== id), id].slice(-20);
  }
  const redraw = () => ({ pack: drawPack, recipe: drawRecipe, guest: drawGuest }[win.kind] || drawOffer)();
  function bump(v, by) {
    if (win.kind === 'recipe') win.color = colorOf(win.g); if (v.startsWith('put:')) { const id = v.slice(4); win.put1 = by > 0 && id; win.put[id] = Math.max(0, Math.min(st.goods[id] || 0, (win.put[id] || 0) + by)); } else win[v] = Math.max(0, Math.min(v === 'pay' ? st.coins : win.most || 20, win[v] + by));
    const top = box$().scrollTop; redraw(); box$().scrollTop = top; $(`#cwin [data-a="${by > 0 ? 'c_more' : 'c_less'}"][data-v="${v}"]`)?.focus({ preventScroll: true });
  }
  const go = { orders: () => board(), market: () => market(), stall: () => stall(), bakery: () => enter('bakery'), carpentry: () => enter('carpentry'), grocery: () => enter('grocery'), press: () => enter('press'), square: () => fair.enter() };
  function enter(b, say) { if (C.has(st, b)) return b === 'grocery' ? close() : b === 'press' ? press(say) : shop(b, say); const B = C.BUILD[b]; frame(`<div class="cbody"><h2>לפתוח את ${B.he}?</h2><p>השיפוץ עולה ${cash(B.cost)}. ${b === 'grocery' ? 'אחרי הפתיחה אפשר יהיה למכור בדוכן גם תפוחים, תה וסבון.' : b === 'press' ? 'אחרי הפתיחה אפשר יהיה להדפיס בשביל כל הרחוב, ולקבל תשלום על כל עבודה.' : 'אחרי הפתיחה אפשר יהיה לבנות כיסאות וקופסאות ולמכור אותם.'}</p><div class="acts"><button class="main" data-a="c_fix" data-v="${b}" ${st.coins < B.cost ? 'disabled' : ''}>לפתוח</button>${x}</div></div>`); }

  const acts = {
    exit: () => fe.exit(), close: () => dlg.close(), c_zoom: v => view.zoom(+v), c_word: word, c_ear: v => play(v), c_hear: v => fe.sound ? play(v) : toast('משחקים עכשיו בשקט'), c_next: () => win.next(), c_reply: (v, b) => win.reply(+v, b), c_give: () => win.give(), c_close: close, c_go: v => go[v](), c_bag: bag, c_streets: streets, c_restart: restart, c_fresh: () => move(C.restart(st)), c_back: v => move(C.back(st, +v)), c_sound() { fe.sound = !fe.sound; fe.quiet(!fe.sound); hush(); hud(); if (['guest', 'ask'].includes(win.kind) && win.quiet && !fe.sound) { win.quiet = win.mute = 0; talk.s = 'r'; (win.kind === 'ask' ? drawAsk : drawGuest)(); } },
    c_paper: () => paper(), c_news: () => paper(1), c_list() { list = !list; hud(); $('#cgoal button').focus(); }, c_told: told, c_prev: () => win.prev(), c_skip: () => win.skip(), c_start: crates, c_label: v => { win.on = +v; drawCrates(); }, c_crate: v => crate(+v), c_work: work, c_chore() { C.chore(st); save(); close(); }, c_market: () => market(), c_offer: v => offer(+v), c_less: v => bump(v, -1), c_more: v => bump(v, 1), c_more5: () => bump('pay', 5), c_pay: pay, c_pack: v => pack(+v), c_send: send,
    c_recipe: recipe, c_time: v => { win.time = +v; drawRecipe(); }, c_stepx: v => { win.color = colorOf(win.g); win.steps = win.steps.includes(v) ? win.steps.filter(s => s !== v) : [...win.steps, v]; drawRecipe(); }, c_make: make, c_again: again, c_price: (v, b) => { st.price[v] = +b.dataset.n; save(); stall(); }, c_sign: sign, c_tile: v => tile(+v), c_openstall: openStall, c_endday: endStall, c_shut: endStall,
    c_job: v => job(+v), c_block: v => { win.on = +v; drawJob(); }, c_slip: v => slip(+v), c_opt: v => stamp(+v), c_letter: v => letter(+v), c_drawer: drawer, c_serve: serve, c_ask: v => answer(+v), c_none: none, c_again1: () => play(win.g.en), c_read() { talk.s = 'r'; win.quiet = 0; (win.kind === 'ask' ? drawAsk : drawGuest)(); }, c_nextguest() { st.guest++; guestNext(); }, c_build(v) { C.build(st, v); save(); evening('סם כבר מתחיל לעבוד על זה.'); }, c_tale: tale, c_day: day, c_fix(v) { C.build(st, v); save(); view.redraw(); close(); toast(`${C.BUILD[v].he} פתוחה`); }
  };
  fair = CityFair({ C, frame, lines, text, speech, face, mark, begin, esc, cash, mix, toast, save, close, lv, been, listens, play, PEOPLE: S.PEOPLE, win: w => { win = w; }, get st() { return st; } }); Object.assign(acts, fair.acts);
  // השורה שבכרטיס המשחק: כל יום עם הסוד שנשאר פתוח בערב שלפניו
  const HOOK = ['', 'קיבלת מפתח לרחוב נטוש. ויש מישהו שלא רוצה שתדע למה כולם ברחו.', 'מאחורי התנור הישן הסתתר פתק. מי כתב אותו, ולמה הוא ברח?', 'דן הזקן יודע מה קרה כאן, אבל הוא לא מוכן לדבר.', 'שנים עשר כיסאות מחכים כבר עשרים שנה. למה אף אחד לא בא לקחת אותם?', 'באמצע הלילה נדלק אור במגדלור. מי הדליק אותו?', 'במכתב כתוב שהנמל נסגר. אבל אף אחד ברחוב לא סגר אותו. מי שלח את המכתב?', 'החוזה הישן עדיין מוסתר איפשהו בשוק. בינתיים, הלקוחות כבר מחכים לך.'];
  const MORE = ['החוזה הישן מוסתר בשוק. ולדן יש מפתח לשער.', 'אבא של יעקב נעל כל מגירה במילה. מה הוא החביא שם?', 'בחוזה חסר הסוף. מישהו ברחוב חייב לזכור משהו.', 'איש עם סירה ירוקה הביא את החוזה. איך יכול להיות שגם לו קראו פין?', '"החוזה ייגמר ביום שבו האור..." ומכאן הכול מכוסה בדיו.', 'שנים עשר כיסאות, חוזה אחד, ושורה אחרונה שאף אחד לא קרא.', 'הרחוב שוב שלך, והלקוחות כבר מחכים.'];
  // בסידור אותיות אפשר גם להקליד
  document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key)) return; const b = $$('#cwin [data-a="c_letter"]:not(:disabled)').find(b => b.textContent === e.key.toLowerCase()); if (b) b.click(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !fe) return; (async () => acts[b.dataset.a](b.dataset.v, b))().catch(fail); });
  (async () => { fe = await FE.start(); stock(); fe.on('words', stock); fe.on('close', () => st && !/^(open|close)$/.test(st.step) && JSON.stringify(st) !== kept ? put() : null); fe.on('sound', () => { if (view) hud(); }); await Promise.all([document.fonts?.ready, ...KEYS.map(k => look(k))]); open(); fe.playing(); })();
  return { get state() { return st; }, get win() { return win; }, get fe() { return fe; }, look, stock, get fair() { return fair; } };
})();
