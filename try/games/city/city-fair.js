// משחק העיר: המסכים של השוק הגדול. הסיפור והכללים ב-city-market.js. K הוא מה ש-main.js נותן: המצב, החלון, השיחות, הלמידה והשמירה
// בכל יום יש אתגר אחר, והוא נראה אחרת: חיפוש ומפה, סידור דוכנים, שיחה עם עוברים ושבים, חקירה, הצלה מסערה, חיפוש בקהל ובישול
const CityFair = K => {
  'use strict';
  const M = CityMarket, { C, frame, lines, text, speech, face, mark, begin, esc, cash, mix, toast } = K, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const mk = () => K.st.mk, story = () => M.STORY[mk().d - 1], who = p => typeof p === 'number' ? '' : K.PEOPLE[p].n, has = n => !!CITY_PICS[n]; let on = false, t = null, raf = 0; // t: האתגר הפתוח

  /* ---- הכיכר ---- */
  // המידות הן של הציור market-ground: שמונה מקומות לדוכנים (מרכז הבסיס), והמקומות שלוחצים עליהם
  const W = 1536, H = 1024, SLOT = [[290, 372], [606, 372], [934, 372], [1246, 372], [268, 752], [600, 752], [947, 752], [1284, 752]], PIN = { gate: [104, 850], well: [768, 520], tower: [768, 118], houses: [1436, 210], press: [150, 190] };
  const pc = ([x, y]) => `left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%`, open = () => mk().done, ground = () => `art/market-ground${open() ? '' : '-ruin'}.webp`;
  const stallAt = (id, i, cls = '') => `<img class="fstall ${cls}" alt="" draggable="false" src="art/stall-${id}.webp" style="${pc(SLOT[i])};z-index:${SLOT[i][1]}">`;
  // מה שעומד בכיכר היום. הדוכנים נשארים איפה שהילד הציב אותם, וליאו פותח במקום הפנוי הראשון
  const standing = () => { const L = mk().map; if (!L) return [1, 3, 6].map(i => stallAt('old', i)).join(''); const leo = L.indexOf(null); return L.map((id, i) => id ? stallAt(id, i) : i === leo && (mk().d > 3 || mk().d === 3 && mk().s !== 'open') ? stallAt('rival', i) : mk().done && mk().d === 8 && i === L.lastIndexOf(null) ? stallAt('stage', i).replace('stall-stage', 'stage') : '').join(''); };
  // הרקע של השיחות. עד שהדוכנים חוזרים רואים את הכיכר הנטושה עצמה, ועד שהפעמון חוזר המגדל ריק
  const scene = () => { const m = mk(); if (!m?.map) return ''; const k = M.kind(m.d); return (k === 'pot' && m.s !== 'sum' ? 'kitchen' : k === 'storm' && m.s !== 'close' ? 'market-storm' : 'market') + (m.done ? '' : '-empty'); };
  const board = (inside = standing(), cls = '') => `<div class="fboard ${cls}" style="background-image:url(${ground()})">${inside}</div>`;
  const pins = (list, off = []) => list.map(p => `<button class="cspot fpin" data-a="f_pin" data-v="${p}" style="${pc(PIN[p])}" ${off.includes(p) ? 'disabled' : ''}>${M.PIN[p]}</button>`).join('');
  // הכיכר מאחורי שיחה או חלון
  const back = () => `<div class="fback">${board()}</div>`;

  /* ---- אנשים שעוברים בכיכר. השלב של ההליכה נקבע לפי הדרך שעברו, כמו ברחוב, ולכן הנעל לא מחליקה ---- */
  const LANE = [[606, 120, 1440], [890, 230, 1390], [640, 120, 1440], [930, 260, 1330], [606, 120, 1440], [890, 230, 1390]], TALL = 158, PACE = [62, 56, 58, 48, 44, 38];
  function people(n) {
    const el = $('#cwin .fboard'); cancelAnimationFrame(raf); if (!el || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const k = TALL / 88;
    const all = LANE.slice(0, n).map(([y, a, b], i) => { const w = 'walk-' + (i + 1), P = CITY_PICS[w], e = document.createElement('i'); e.className = 'fwalk'; e.style.cssText = `background-image:url(art/${w}.webp);width:${TALL * 700 / 688 * P[0] / P[1] / W * 100}%;aspect-ratio:${P[0]}/${P[1]};top:${y / H * 100}%;z-index:${y}`; el.append(e); return { e, w, a, b, east: i % 2 === 0, pace: PACE[i] * k, x: a + (b - a) * ((i * .37 + .2) % 1), gone: 0 }; }); let last = 0;
    const go = now => { if (!el.isConnected) return; raf = requestAnimationFrame(go); if (now - last < 28) return; const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; for (const o of all) { const s = o.east ? 1 : -1; o.x += s * o.pace * dt; o.gone += o.pace * dt; if (o.x > o.b) o.x = o.a; if (o.x < o.a) o.x = o.b; const [c, off] = CityArt.pose(o.w, o.gone / k), x = o.x + s * off * k; o.e.style.left = x / W * 100 + '%'; o.e.style.backgroundPositionX = c / 7 * 100 + '%'; o.e.style.opacity = Math.max(0, Math.min(1, (o.x - o.a) / 50, (o.b - o.x) / 50)); o.e.style.transform = `translate(-50%,-100%)${o.east ? ' scaleX(-1)' : ''}`; } }; raf = requestAnimationFrame(go);
  }

  /* ---- מהלך היום ---- */
  const leave = '<button class="cx" data-a="f_leave">לרחוב</button>', head = (h, n = '') => `<header class="ctop"><h2>${h}${n ? `<small>${n}</small>` : ''}</h2>${leave}</header>`;
  const map = (h, body, inside, cls = '') => { frame(`<div class="fside cbody">${head(h)}${body}</div>${board(inside, cls)}`, 'fair'); };
  const wide = (h, body) => frame(`<div class="cbody">${head(h)}${body}</div>`, 'wide'), say = s => `<p class="csay" role="status">${s}</p>`;
  function enter() { K.st.mk ||= M.fresh(); on = true; K.save(); step(); }
  function exit() { on = false; t = null; cancelAnimationFrame(raf); K.close(); }
  function step() { ({ open: opening, task, close: closing, sum })[mk().s](); }
  const to = s => { mk().s = s; K.save(); step(); };
  const opening = () => lines(story()?.open || [], () => to('task'), `mk${mk().d}-open`), closing = () => lines(story()?.close || [], () => { mk().s = 'sum'; K.save(); sum(); }, `mk${mk().d}-close`);
  const TITLE = { hunt: 'פתק ישן', place: 'לכל דוכן יש מקום', need: 'מי ישים לב קודם?', spy: 'מי זה היה?', storm: 'לפני הסערה', lost: 'אבודים בקהל', pot: 'הסיר הגדול', bell: 'איפה הפעמון?' };
  const INTRO = {
    hunt: ['בפתק הישן כתוב לאן ללכת. קוראים ולוחצים על המקום הנכון בכיכר.', 'מר סטון מצא פתק ישן מתחת לאבן רופפת. נראה לאן הוא מוביל.'], place: ['קוראים מה כל סוחר ביקש, לוחצים על הדוכן שלו ואז על מקום פנוי בכיכר.', 'הסוחרים רוצים להתחלף במקומות. קוראים מה כל אחד מבקש ומסדרים את הכיכר מחדש.'],
    need: ['אנשים עוצרים בין הדוכן שלך לדוכן של ליאו. מי שמבין מה חסר להם, אליו הם יבואו.', 'הכיכר מלאה, וכל אחד צריך משהו אחר.'], spy: ['שלושה אנשים ראו משהו בלילה. לוחצים על מי שלא מתאים, עד שנשאר רק אדם אחד.', ''], storm: ['נשאר זמן להכניס פנימה רק שלושה דברים. מה הכי דחוף להציל?', 'שוב מתקרבים עננים, ויש זמן להכניס פנימה רק שלושה דברים. מה הכי דחוף להציל?'],
    lost: ['ההורים מתארים את הילדים שלהם. מוצאים אותם בתוך הקהל.', 'גם היום הכיכר צפופה, וכמה ילדים התרחקו מההורים. מוצאים אותם בתוך הקהל.'], pot: ['ארבעה אורחים כבר יושבים עם כף ביד. בוחרים ארבעה מצרכים, כדי שכל אחד יוכל לאכול.', 'השולחן ערוך וארבעה אורחים חדשים מחכים. בוחרים ארבעה מצרכים, כדי שכל אחד יוכל לאכול.'], bell: ['כל אחד מהארבעה גילה לך דבר אחד. לוחצים על המקום שמתאים לכולם.', '']
  };
  function task() {
    const { d } = mk(), h = K.lv('r'), c = M.build(d, h), intro = c.he || INTRO[c.k][story() ? 0 : 1]; t = { c, n: 0, h, miss: [], cut: [], pick: [], L: Array(8).fill(null), say: intro, clean: true }; K.win({ kind: 'fair', look: 'square' }); start(); draw();
  }
  const keyOf = () => `#f${mk().d}-${t.n}`, start = () => { const { c, n } = t, l = c.rounds ? [c.rounds[n].en] : c.k === 'bell' ? [] : (c.stalls || c.clues || c.goods || c.eaters).flatMap(x => x.en); t.miss = []; begin('fair-' + c.k, l.join(' '), 'r', keyOf()); t.key = l.join(' ') + keyOf(); if (c.rounds && K.listens()) K.play(l[0]); };
  const sp = en => speech(en, { k: keyOf() }), draw = () => DRAW[t.c.k](t.c);
  // תשובה. טעות מורידה מטבע אחד מהפרס, ואפשר תמיד לנסות שוב
  function wrong(s, got) { mark(false, [], got); mk().miss++; t.clean = false; t.say = s; K.save(); draw(); }
  function right(s) { mark(true, []); if (K.been('hx', t.key)) t.clean = false; if (t.c.rounds && ++t.n < t.c.rounds.length) { t.say = s; start(); return draw(); } finish(); }
  function finish() {
    const { c, clean } = t, m = mk(), n = M.pay(c.k, m.miss); C.earn(K.st, n); K.st.rep += 2; if (clean) C.solo(K.st, 3); if (c.k === 'place') m.map = [...t.L]; if (c.k === 'bell') m.done = 1; m.got = n + (clean ? 3 : 0); t = null; toast(`${END[c.k]} קיבלת ${cash(m.got)}.`); to('close');
  }
  const END = { hunt: 'הגעת עד סוף הפתק!', place: 'כולם מרוצים מהמקום שלהם!', need: 'אף אחד לא הלך מכאן בידיים ריקות!', spy: 'התעלומה נפתרה!', storm: 'הכול בפנים, והגשם רק מתחיל!', lost: 'כל הילדים חזרו להורים!', pot: 'כל הצלחות ריקות!', bell: 'בשולי הבאר, מתחת לאבן, חיכה תא יבש ובתוכו הפעמון!' };
  function sum() {
    const m = mk(), part = story()?.part, way = m.d === 8 && M.WAY[m.way], clues = M.CLUES.slice(0, M.STORY.slice(0, m.d).filter(s => s.part).length); K.win({ kind: 'fair', look: 'square' });
    map(m.d === 8 ? 'השוק הגדול פתוח!' : 'סוף היום בשוק', `${m.d === 8 ? '<img class="fbell" alt="" src="art/bell.webp">' : ''}${way ? `<p class="chint">${way}</p>` : ''}${m.got ? `<p class="fpay"><i class="coin"></i>הרווחת היום ${cash(m.got)}</p>` : ''}${part ? '<p><b>גילית רמז חדש על הפעמון</b></p>' : ''}${clues.length && m.d < 8 ? notes(clues) : ''}<div class="acts"><button class="main" data-a="f_next">ליום הבא בשוק</button><button class="sub" data-a="f_leave">לרחוב</button></div>`); people(m.done ? 6 : 3);
  }
  const notes = l => `<ul class="fnotes">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
  function next() { const m = mk(); m.d++; m.miss = 0; m.got = 0; to('open'); }

  /* ---- האתגרים ---- */
  const step$ = c => `<p class="fdots" aria-label="${t.n + 1} מתוך ${c.rounds.length}">${c.rounds.map((_, i) => `<i class="${i < t.n ? 'ok' : i === t.n ? 'on' : ''}"></i>`).join('')}</p>`, thumb = p => `<canvas data-who="${p}"></canvas>`;
  const DRAW = {
    hunt(c) { map(TITLE.hunt, `${step$(c)}${say(t.say)}${speech(c.rounds[t.n].en, { cls: 'paper', k: keyOf() })}`, standing() + pins(Object.keys(M.PIN), t.miss)); },
    bell(c) { map(TITLE.bell, `${say(t.say)}${notes(M.CLUES)}`, standing() + pins(c.places, t.miss)); },
    place(c) {
      const { L, on: sel, bad = [] } = t, free = L.map((id, i) => id ? `<button class="fslot full ${bad.includes(id) ? 'bad' : ''}" data-a="f_slot" data-v="${i}" style="${pc(SLOT[i])};z-index:${SLOT[i][1]}" aria-label="להרים את ${M.STALLS[id].he}">${stallImg(id)}</button>` : `<button class="fslot ${sel ? 'ready' : ''}" data-a="f_slot" data-v="${i}" style="${pc(SLOT[i])};z-index:${SLOT[i][1]}"><span>${{ gate: 'ליד השער', tower: 'ליד המגדל', well: 'ליד הבאר', side: 'בצד הרחוק' }[M.ZONE[i]]}</span></button>`).join('');
      map(TITLE.place, `${say(t.say)}<div class="fwish">${c.stalls.map(s => `<div class="${sel === s.id ? 'on' : ''} ${bad.includes(s.id) ? 'bad' : ''}"><button data-a="f_take" data-v="${s.id}" aria-label="${M.STALLS[s.id].he}">${stallImg(s.id)}</button><div><b>${M.STALLS[s.id].he}</b>${sp(s.en.map(en => ({ en })))}</div></div>`).join('')}</div><p class="chint">שכנים הם שני דוכנים שעומדים זה ליד זה באותה שורה.</p><div class="acts"><button class="main" data-a="f_check" ${L.filter(Boolean).length < 4 ? 'disabled' : ''}>לפתוח את הדוכנים</button></div>`, free);
    },
    need(c) { const r = c.rounds[t.n]; frame(`${face(r.look)}<div class="cbody">${head(TITLE.need)}${step$(c)}${say(t.say)}${sp(r.en)}<p class="chint">מה לתת?</p><div class="fopts">${r.opts.map((o, i) => `<button class="fopt pic" data-a="f_opt" data-v="${i}" ${t.miss.includes(i) ? 'disabled' : ''}><img alt="" src="art/g-n-${r.pics[i]}.webp" draggable="false">${o}</button>`).join('')}</div></div>`, 'talk'); },
    spy(c) {
      const left = c.people.filter(p => !t.cut.includes(p)); wide(TITLE.spy, `${say(t.say)}<div class="fclues">${c.clues.map((q, i) => `<div class="${t.bad === i ? 'see' : ''}">${thumb(q.who)}<div><b>${who(q.who)}</b>${sp(q.en)}</div></div>`).join('')}</div><div class="fpeople">${c.people.map(p => `<button class="fperson ${t.cut.includes(p) ? 'cut' : ''}" data-a="f_cut" data-v="${p}" aria-pressed="${t.cut.includes(p)}">${CityArt.can(p) ? thumb(p) : ''}${who(p) ? `<b>${who(p)}</b>` : ''}</button>`).join('')}</div><div class="acts"><button class="main" data-a="f_check" ${left.length === 1 ? '' : 'disabled'}>מצאתי, זה מי שנשאר</button></div>`);
    },
    storm(c) { wide(TITLE.storm, `${say(t.say)}<div class="fgoods">${c.goods.map(g => `<div class="${t.pick.includes(g.g) ? 'on' : ''}"><button class="fgood" data-a="f_pick" data-v="${g.g}" aria-pressed="${t.pick.includes(g.g)}"><img alt="" src="${CityArt.icon(g.g)}" draggable="false"><b>${g.he}</b></button><div><small>${who(g.who)}</small>${sp(g.en)}</div></div>`).join('')}</div><div class="acts"><button class="main" data-a="f_check" ${t.pick.length === c.save ? '' : 'disabled'}>להכניס פנימה (${t.pick.length} מתוך ${c.save})</button></div>`); },
    lost(c) {
      const r = c.rounds[t.n], live = has('child-1'), order = C.rnd(`lost${mk().d}/${t.n}`), spots = [[430, 640], [1100, 610], [470, 905], [1160, 900], [775, 690], [760, 940]].map(z => [order(), z]).sort((a, b) => a[0] - b[0]).map(z => z[1]);
      map(TITLE.lost, `${step$(c)}${say(t.say)}${sp(r.en)}${live ? '' : `<div class="fopts">${M.KIDS.map((k, i) => `<button class="fopt" data-a="f_kid" data-v="${i}" ${t.miss.includes(i) ? 'disabled' : ''}>${k.he}</button>`).join('')}</div>`}`, standing() + (live ? M.KIDS.map((k, i) => c.rounds.slice(0, t.n).some(x => x.kid === i) ? '' : `<button class="fkid" data-a="f_kid" data-v="${i}" aria-label="${k.he}" style="${pc(spots[i])};z-index:${spots[i][1]}" ${t.miss.includes(i) ? 'disabled' : ''}><img alt="" src="art/child-${i + 1}.webp" draggable="false"></button>`).join('') : '')); people(6);
    },
    pot(c) { const P = t.pick; wide(TITLE.pot, `${say(t.say)}<div class="fclues four">${c.eaters.map(e => `<div class="${(t.bad || []).includes(e.who) ? 'see' : ''}">${CityArt.can(e.who) ? thumb(e.who) : ''}<div><b>${who(e.who)}</b>${sp(e.en.map(en => ({ en })))}</div></div>`).join('')}</div><div class="fcook"><div class="fpot">${P.map(k => `<img alt="" src="art/g-${k}.webp">`).join('')}</div><div class="ffood">${c.food.map(k => `<button class="${P.includes(k) ? 'on' : ''}" data-a="f_pick" data-v="${k}" aria-pressed="${P.includes(k)}">${has('g-' + k) ? `<img alt="" src="art/g-${k}.webp" draggable="false">` : ''}<b>${M.FOOD[k][1]}</b></button>`).join('')}</div></div><div class="acts"><button class="main" data-a="f_check" ${P.length === c.size ? '' : 'disabled'}>לבשל (${P.length} מתוך ${c.size})</button></div>`); }
  };
  const stallImg = id => `<img alt="" draggable="false" src="art/stall-${id}.webp">`, keep = f => { const b = $('#cwin'), y = b.scrollTop, side = $('.fside')?.scrollTop, a = document.activeElement?.dataset; f(); b.scrollTop = y; if (side && $('.fside')) $('.fside').scrollTop = side; if (a?.a) $(`#cwin [data-a="${a.a}"][data-v="${a.v}"]:not(:disabled)`)?.focus({ preventScroll: true }); };
  const NEXT = ['נכון! שורה הבאה.', 'בדיוק לשם. ממשיכים.', 'מצאת. עוד קצת!'], GLAD = ['בדיוק מה שהיה חסר! עוד מישהו עוצר לידך.', 'איזה חיוך קיבלת! והנה הבא בתור.', 'גם ליאו מסתכל בקנאה. מי הבא?', 'שמת לב לפני כולם. מישהו כבר מחכה.'];
  const CHECK = {
    place(c) { const bad = M.unhappy(c, t.L); if (!bad.length) return right(); t.bad = bad; wrong(bad.length === 1 ? `${M.STALLS[bad[0]].he} עוד לא במקום הנכון. כדאי לקרוא שוב מה ביקשו שם.` : `${bad.length === 4 ? 'אף אחד עוד לא מרוצה' : `עוד לא מרוצים: ${bad.map(x => M.STALLS[x].he).join(', ')}`}. כדאי לקרוא שוב מה ביקשו.`, bad.join(' ')); },
    spy(c) { const p = c.people.find(p => !t.cut.includes(p)); if (p === c.who) return right(); t.bad = c.clues.findIndex(q => !q.is.includes(p)); t.cut = []; wrong(`זה לא יכול להיות. ${who(c.clues[t.bad].who)} ראה משהו אחר. בודקים שוב.`.replace(/(גברת גולד|המורה) ראה/, '$1 ראתה'), String(p)); },
    storm(c) { const dry = c.goods.filter(g => t.pick.includes(g.g) && !g.bad); if (!dry.length) return right(); t.pick = t.pick.filter(x => !dry.some(g => g.g === x)); wrong(`${dry.map(g => g.he).join(' ו')}: שם הגשם לא יזיק. יש משהו אחר שבסכנה.`, dry.map(g => g.g).join(' ')); },
    pot(c) { const bad = M.upset(c, t.pick); if (!bad.length) return right(); t.bad = bad; wrong(`${bad.map(who).join(', ')}: מהסיר הזה אי אפשר לאכול בשמחה. כדאי לקרוא שוב מה ביקשו.`, t.pick.join(' ')); }
  };
  const acts = {
    f_enter: enter, f_leave: exit, f_next: next, f_check: () => CHECK[t.c.k](t.c),
    f_pin(v) { const { c } = t, at = c.at || c.rounds[t.n].at; if (v === at) return right(NEXT[t.n % 3]); t.miss.push(v); wrong(c.no?.[v] || `חיפשת ליד ${{ gate: 'השער', well: 'הבאר', tower: 'המגדל', houses: 'הבתים', press: 'בית הדפוס' }[v]}, ואין שם כלום. נקרא שוב את הפתק.`, v); },
    f_opt(v) { const r = t.c.rounds[t.n]; if (+v === r.right) return right(GLAD[t.n % 4]); t.miss.push(+v); wrong(r.no.replace('הוא רק רצה', 'מה שחסר כאן הוא'), r.opts[v]); },
    f_kid(v) { const r = t.c.rounds[t.n]; if (+v === r.kid) return right('מצאת! והנה עוד הורה שמחפש.'); t.miss.push(+v); wrong('זה לא הילד הנכון. כדאי לקרוא שוב את התיאור.', M.KIDS[v].he); },
    f_take(v) { t.on = t.on === v ? null : v; keep(draw); },
    f_slot(v) { const { L } = t, was = L[v]; t.bad = (t.bad || []).filter(x => x !== t.on && x !== was); if (t.on) { const i = L.indexOf(t.on); if (i >= 0) L[i] = was || null; L[v] = t.on; t.on = i < 0 && was ? was : null; } else if (was) { L[v] = null; t.on = was; } keep(draw); },
    f_cut(v) { const p = /^\d$/.test(v) ? +v : v; t.cut = t.cut.includes(p) ? t.cut.filter(x => x !== p) : [...t.cut, p]; keep(draw); },
    f_pick(v) { const max = t.c.save || t.c.size; if (t.pick.includes(v)) t.pick = t.pick.filter(x => x !== v); else if (t.pick.length < max) t.pick.push(v); else return toast(`אפשר לבחור רק ${max === 3 ? 'שלושה' : 'ארבעה'}. לוחצים שוב על אחד כדי להחליף.`); keep(draw); }
  };
  return { acts, enter, back, scene, get on() { return on; }, off() { on = false; t = null; }, get task() { return t; } };
};
