'use strict';
// פתיחת משחק גדול בתוך מסגרת סגורה, והצד של התוכנה בחיבור (ממשק 1). הצד של המשחק: fe-game.js שבתוך המשחק.
// המשחק לא רואה את הילד, את הקבצים או את הרשת. הוא מבקש כאן מילים, פירוש, קול ושמירה, ומדווח על תשובות. נטען לפני app.js, ומשתמש בעזרים שלו
const Big = (() => {
  const API = 1, WAIT = 20000, LEAVE = 1500, SAVE = 1000, TEXT = 600, PICK = { r: { word: 'pairs', sent: 'mean', rule: 'gap' }, l: { word: 'hear', sent: 'echo' }, w: { word: 'spell', sent: 'sent' } };
  let now = null; // המשחק הפתוח: g פרטים, frame, port, key סבב, own פירושים, offered מה שהמשחק ביקש לתרגל
  const obj = o => o && typeof o === 'object' ? o : {}, str = (v, n) => typeof v === 'string' ? v.slice(0, n) : undefined, bad = t => { throw new Error(t); };
  const tell = (on, v) => now?.port?.postMessage({ on, v });

  /* ---- מה שהמשחק מקבל ---- */
  const stage = () => Object.fromEntries([...'rlw'].map(s => [s, me.an.stage[s].n])), learner = () => ({ key: now.g.key, skills: { r: !!me.kid.skills.r, l: !!me.kid.skills.l, w: !!me.kid.skills.w }, stage: stage(), level: Learn.level(me.an, me.kid), speed: Voices.speed(mine().s).rate });
  const main = () => [...'rlw'].find(s => me.kid.skills[s]) || 'r', state = id => Learn.stateOf(me.cx, main(), id);
  function item(it) {
    const at = Learn.live(me.kid).filter(p => me.ix.sources[p]?.items.includes(it.id)), k = me.kid.packs, exam = at.find(p => k[p].focus && k[p].exam), focus = at.find(p => k[p].focus), src = exam || focus || at[0] || 'base';
    return { id: it.id, en: it.en, he: it.he, kind: it.kind, type: it.kind === 'word' ? it.id.split('|')[1] : undefined, stage: it.stage, state: state(it.id), from: exam ? 'exam' : focus ? 'focus' : at.length ? 'active' : 'base', src, list: it.kind === 'rule' ? it.list?.slice(0, 8).map(x => ({ en: x.en, he: x.he, wrong: x.wrong })) : undefined }; // list: דוגמאות של כלל, והמילה הנכונה בסוגריים מרובעים
  }
  function words() { // כל מה ששייך לילד עכשיו: המסלול עד שלב אחד קדימה, מה שכבר נפגש, ומה שההורה שייך
    const top = Math.max(...Object.values(stage())) + 1, met = i => [...'rlw'].some(s => me.an.rec[s].has(i)), ids = new Set(Learn.live(me.kid).flatMap(p => me.ix.sources[p]?.items || [])); for (const i of me.ix.sources.base.items) if (me.ix.items.get(i).stage <= top || met(i)) ids.add(i);
    return [...ids].map(i => me.ix.items.get(i)).filter(i => ['word', 'sent', 'rule'].includes(i.kind)).map(item);
  }
  const texts = () => Learn.live(me.kid).flatMap(p => me.ix.sources[p]?.tales || []).slice(0, 60).map(t => ({ id: t.key, title: t.title, title_he: t.title_he, text: t.text.map(x => ({ en: x.en, he: x.he })) }));
  const seen = new Map(); // תמונות של מילים, כטקסט, כי המסגרת לא יכולה לטעון קבצים של התוכנה
  async function picture(it) {
    const u = it?.img ? mediaOf(it.img) : it?.pic ? pics(it.pic) : ''; if (!u) return undefined; if (!seen.has(u)) seen.set(u, fetch(u).then(r => r.ok ? r.blob() : bad('no picture')).then(b => new Promise((y, n) => { const f = new FileReader(); f.onload = () => y(f.result); f.onerror = n; f.readAsDataURL(b); })).catch(() => { seen.delete(u); })); return seen.get(u);
  }

  /* ---- מה שהמשחק מבקש ---- */
  const calls = {
    async next(o) {
      const { skill: s = 'r', kind = 'word', n = 5 } = obj(o), g = Object.hasOwn(PICK, s) ? PICK[s][kind] : bad('skill'), want = Math.max(1, Math.min(40, Math.trunc(n) || 5)); if (!g || !me.kid.skills[s] || s === 'l' && !me.sound) return [];
      let l = []; for (let k = want; k <= 320; k *= 2) { l = Learn.pick(me.cx, g, k).filter(i => i.kind === kind); if (l.length >= want) break; } // התור מכיל גם אותיות וצלילים, שהמשחק לא ביקש
      l = l.slice(0, want); l.forEach(i => now.offered.add(i.id)); return Promise.all(l.map(async i => ({ ...item(i), pic: await picture(i) })));
    },
    answer(o) {
      o = obj(o); const s = o.skill; if (!['r', 'l', 'w'].includes(s) || typeof o.ok !== 'boolean' || !Array.isArray(o.items) || o.items.length > 30) bad('answer'); if (now.trial) return { counted: [], state: {}, stage: stage() };
      const ids = [...new Set(o.items)].filter(i => me.ix.items.has(i)), help = new Set(Array.isArray(o.help) ? o.help : o.help ? ids : []), st = me.an.stage[s].n;
      const met = ids.filter(i => { const it = me.ix.items.get(i); return now.offered.has(i) || !it.stage || it.stage <= st + 1 || me.an.rec[s].has(i); }), counted = o.ok ? met.filter(i => !help.has(i)) : met; // הצלחה אחרי פירוש לא נספרת. מילה שרחוקה מהילד לא נספרת לשום כיוון
      const at = str(o.at, 40), row = { r: now.key, k: now.g.id, g: now.g.id, s, ok: o.ok, q: str(o.shown, TEXT), x: Array.isArray(o.chose) ? o.chose.filter(x => typeof x === 'string').slice(0, 12).map(x => x.slice(0, 200)) : [], h: help.size ? 1 : 0, ms: Number.isFinite(o.ms) ? o.ms : undefined, at };
      const was = Object.fromEntries(ids.map(i => [i, state(i)])), list = counted.map(i => { const it = me.ix.items.get(i), src = srcOf(i); return { ...row, i, src, st: src === 'base' ? it.stage : undefined, a: it.en }; }); if (!list.length) list.push({ ...row, i: `q:${now.g.id}/${at || ''}`, src: 'base', a: str(o.right, 200) || row.q, ...(Number.isInteger(o.st) && o.st > 0 && o.st <= 16 ? { st: o.st, p: ['sent', 'quest'].includes(o.part) ? o.part : undefined } : {}) }); // st: שלב הטקסט שהמשחק הציג, וכך החלטה על טקסט שלם מזיזה את הדרגה
      for (const e of list) { me.log.push({ ...e, d: today(), t: new Date().toISOString() }); call('answer', e).catch(z => toast(z.message)); } think();
      return { counted, state: Object.fromEntries(ids.map(i => [i, state(i)]).filter(([i, v]) => v !== was[i])), stage: stage() };
    },
    async look(t, o) { // קודם הפירוש של המשחק לצורה הזאת בדיוק, אחר כך מילים שההורה הוסיף, ואחר כך כל המאגר
      const w = Learn.norm(String(t).slice(0, 200)).replace(/’/g, "'"), own = Object.hasOwn(now.own, w) && typeof now.own[w] === 'string' ? now.own[w] : '', it = Learn.roots(w).map(r => now.mine.get(r)).find(Boolean), b = it || now.bank(w); if (!own && !b) return null;
      const v = { en: own ? w : b.en, he: own || b.he, id: b?.id }; if (obj(o).pic) v.pic = await picture(me.ix.items.get(v.id)); return v;
    },
    say: t => typeof t === 'string' && t.trim() && t.length <= TEXT && me.sound ? play(t) : false, hush: () => hush(), ready: t => { if (typeof t === 'string' && t.trim() && t.length <= TEXT && me.sound) loud(t); },
    quiet(on) { if (me.sound === !on) return; me.sound = !on; keepSound(); hush(); think(); },
    store(json, o) {
      o = obj(o); if (typeof json !== 'string' || new Blob([json]).size > 64000) bad('השמירה גדולה מדי'); if (o.v !== now.g.save) bad('v שונה מ-save שב-game.json'); if (!Array.isArray(o.rank) || !o.rank.length || o.rank.length > 4 || !o.rank.every(n => Number.isSafeInteger(n) && n >= 0)) bad('rank'); if (now.trial) { api.tried?.set(now.g.id, json); return true; }
      now.save = { v: o.v, rank: o.rank, line: str(o.line, 60), hook: str(o.hook, 160), state: json }; now.timer ||= setTimeout(flushSave, SAVE); return true;
    },
    playing() { const w = now; clearTimeout(w.slow); w.on = true; $('.gload')?.remove(); w.frame.focus(); if (document.hidden) tell('pause'); },
    exit() { setTimeout(() => close().then(home)); }
  };
  // שמירות תכופות נאספות לאחת. מה שלא נכתב נשאר, ומנסים אותו שוב בשמירה הבאה
  async function flushSave(w = now) {
    if (!w) return; clearTimeout(w.timer); w.timer = 0; const d = w.save; if (!d) return; w.save = null;
    try { const r = await call('gameSave', w.g.id, d), c = me?.games?.find(x => x.id === w.g.id); if (c) Object.assign(c, r, { saved: true }); } catch (e) { w.save ||= d; toast(`ההתקדמות עוד לא נשמרה. ${e.message}`); }
  }

  /* ---- פתיחה וסגירה ---- */
  async function open(id, start = null) {
    if (now) return; const c = me.games.find(x => x.id === id), w = now = { trial: !!me.trial, start, key: rid(), offered: new Set() }; flush(); hush(); G = { big: id, items: [] };
    scrollTo(0, 0); app.innerHTML = `<main class="game"><section class="gload" role="status" style="--gp:url('${esc(picOf(c))}')"><div><h1>${esc(c.name)}</h1><p class="gsay">פותחים את המשחק</p><button class="pill" data-a="bigout">חזרה</button></div></section></main>`;
    const fail = t => { if (now !== w) return; clearTimeout(w.slow); w.frame?.remove(); w.port?.close(); w.port = w.frame = null; const e = $('.gsay'); if (e) e.textContent = t; };
    let g; try { g = await call('gameOpen', id); } catch (e) { return fail(e.message); } if (now !== w) return;
    w.g = g; w.own = obj(g.words); index(); const f = w.frame = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.allow = 'autoplay; fullscreen'; f.title = g.name; f.className = 'gframe';
    const hello = e => {
      if (now !== w || e.source !== f.contentWindow || e.data?.fe !== API || !e.data.hello) return; removeEventListener('message', hello); const { port1: p, port2 } = new MessageChannel(); w.port = p;
      p.onmessage = async ({ data: d }) => {
        if (now !== w || !d) return; if (d.ack) return w.acked?.();
        try { if (!Object.hasOwn(calls, d.m)) bad('אין פעולה כזאת'); const v = await calls[d.m](...(Array.isArray(d.a) ? d.a : [])); p.postMessage({ id: d.id, v }); } catch (x) { p.postMessage({ id: d.id, error: x.message }); }
      };
      let save = null; try { save = w.trial ? !start && api.tried ? JSON.parse(api.tried.get(id)) : null : g.saved ? JSON.parse(g.saved.state) : null; } catch { return fail('השמירה של המשחק לא נקראת'); }
      f.contentWindow.postMessage({ fe: API, init: { api: API, trial: w.trial, start, learner: learner(), sound: me.sound, words: words(), texts: texts(), save } }, '*', [port2]); // למסגרת סגורה אין כתובת, ולכן '*'. ההודעה מגיעה רק אליה
    };
    addEventListener('message', hello); w.off = () => removeEventListener('message', hello); w.slow = setTimeout(() => fail('המשחק לא נפתח. אפשר לחזור ולנסות שוב'), WAIT); f.src = g.url; $('.game').prepend(f);
  }
  function index() { now.bank = Learn.glossary(BASE); now.mine = new Map(Learn.live(me.kid).flatMap(p => me.ix.sources[p]?.items || []).map(i => me.ix.items.get(i)).filter(i => i.kind === 'word').reverse().map(i => [Learn.norm(i.en), i])); }
  async function close() {
    const w = now; if (!w || w.closing) return w?.closing; return w.closing = (async () => {
      clearTimeout(w.slow); if (w.port && w.on) await Promise.race([new Promise(y => { w.acked = y; w.port.postMessage({ on: 'close', ack: 1 }); }), new Promise(y => setTimeout(y, LEAVE))]); // למשחק יש זמן לשמירה אחרונה
      w.off?.(); w.port?.close(); w.frame?.remove(); hush(); await flushSave(w); now = null;
    })();
  }
  // ההורה שינה משהו ממחשב אחר: המשחק מקבל את הרשימה החדשה וממשיך
  async function renew() { const m = me, w = now, r = await call('mine'); if (now !== w || me !== m) return; stale = 0; Object.assign(me, r, { ix: Learn.index(BASE, r.packs) }); think(); index(); tell('learner', learner()); tell('words', words()); }
  document.addEventListener('visibilitychange', () => { if (!now?.on) return; if (document.hidden) { hush(); flushSave(); } tell(document.hidden ? 'pause' : 'resume'); });

  /* ---- הכרטיס במסך הבית ---- */
  const picOf = c => c.img || `gamepic/${c.id}?${c.pic}`, fits = c => c.skills.every(s => me.kid.skills[s] && (s !== 'l' || me.sound)) && Math.max(...c.skills.map(s => me.an.stage[s].n)) >= c.minStage;
  const tile = c => `<button class="tile bigtile" data-a="big" data-v="${esc(c.id)}" style="--gp:url('${esc(picOf(c))}')"><div>${c.line ? `<span>${esc(c.line)}</span>` : ''}<b>${esc(c.name)}</b>${c.hook || c.tease ? `<span>${esc(c.hook || c.tease)}</span>` : ''}</div></button>`;
  return { open, close, renew, tile, fits, get on() { return !!now?.on; }, get frame() { return now?.frame; } };
})();
