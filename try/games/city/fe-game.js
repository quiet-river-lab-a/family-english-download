// החיבור של משחק לתוכנה "אנגלית למשפחה", ממשק 1. הקובץ מצורף לכל משחק כמו שהוא, ונטען לפני קוד המשחק.
// המשחק רץ בתוך מסגרת סגורה, וזו הדרך היחידה שלו לדבר עם התוכנה. שימוש: const fe = await FE.start()
(root => {
  'use strict';
  let port, seq = 0; const wait = new Map(), on = {};
  const ask = (m, ...a) => new Promise((yes, no) => { const id = ++seq; wait.set(id, { yes, no }); port.postMessage({ id, m, a }); });
  function start() {
    if (parent === window) return Promise.reject(new Error('המשחק נפתח דרך דף הניסיון או דרך התוכנה, לא ישירות'));
    return new Promise(ready => {
      addEventListener('message', function first(e) {
        if (e.source !== parent || e.data?.fe !== 1 || !e.ports[0]) return; removeEventListener('message', first); port = e.ports[0];
        port.onmessage = async ({ data: d }) => {
          if (d.id) { const w = wait.get(d.id); wait.delete(d.id); if (w) d.error ? w.no(new Error(d.error)) : w.yes(d.v); return; }
          if (['words', 'learner', 'sound'].includes(d.on)) fe[d.on] = d.v; // השדות תמיד מעודכנים, גם כשהמשחק לא מאזין
          try { await on[d.on]?.(d.v); } catch (x) { console.error(x); } if (d.ack) port.postMessage({ ack: d.ack });
        };
        const learnt = r => { for (const w of fe.words) if (Object.hasOwn(r.state || {}, w.id)) w.state = r.state[w.id]; if (r.stage) fe.learner.stage = r.stage; return r; }; // מה שהשתנה בעקבות התשובה
        const fe = { ...e.data.init,
          on: (name, f) => { on[name] = f; },                 // pause, resume, sound, words, close
          next: o => ask('next', o), answer: o => ask('answer', o).then(learnt), look: w => ask('look', w),
          say: t => ask('say', t), hush: () => ask('hush'), ready: t => ask('ready', t), quiet: on => ask('quiet', !!on), // ready: להכין משפט שייאמר מיד אחר כך. quiet: כפתור הקול שבתוך המשחק
          store: (state, o) => ask('store', JSON.stringify(state), o), playing: () => ask('playing'), exit: () => ask('exit') };
        ready(fe);
      });
      parent.postMessage({ fe: 1, hello: 1 }, '*');
    });
  }
  root.FE = { start };
})(globalThis);
