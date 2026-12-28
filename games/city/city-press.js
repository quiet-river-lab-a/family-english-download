// משחק העיר: עבודות בית הדפוס. כאן המילים, המשפטים והסיפורים של הילד הופכים למה שהרחוב צריך להדפיס. בלי מסך ובלי חיבור לתוכנה, ולכן נבדק לבד.
// המורה מזמינה חוברת לבית הספר (מבחן ומיקוד), נוסעים מבקשים תוויות, והעיתון צריך שורות בלי כתמי דיו. לכן כל מילה מתאימה, גם פועל או מונח בהיסטוריה
(function (root, make) { if (typeof module !== 'undefined') module.exports = make(); else root.CityPress = make(); })(this, function () {
  'use strict';
  const KINDS = ['match', 'stain', 'set', 'line', 'proof'], RANK = { exam: 0, focus: 1, active: 2, base: 3 }, STATE = { due: 0, work: 1, new: 2, done: 3 }, TIME = 20; // TIME: דקות לכל עבודה
  const low = s => String(s).toLowerCase().replace(/[^a-z0-9' ]/g, '').trim(), uniq = (a, f) => { const s = new Set(); return a.filter(x => !s.has(f(x)) && s.add(f(x))); };
  const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const RUDE = /\b(guns?|knife|kill\w*|dead|die[ds]?|blood|wars?|beer|wine|police)\b/i; // משפטים מהמסלול שלא מתאימים לרחוב. מה שההורה הוסיף תמיד נכנס
  const word = i => i?.kind === 'word' && i.he && /[a-z]/i.test(i.en) && i.en.length <= 34 && i.he.length <= 60, letters = i => word(i) && /^[A-Za-z]{3,10}$/.test(i.en);
  const tokens = s => s.trim().split(/\s+/), short = s => { const n = tokens(s).length; return n > 2 && n < 10; }, holes = i => i.kind === 'rule' && i.list?.some(x => x.he && x.wrong?.length > 1 && /\[.+\]/.test(x.en));
  // הסדר: מה שההורה סימן למבחן, אחריו מיקוד ורשימות, ואחריהם המסלול. בתוך כל קבוצה קודם מה שצריך לחזור עליו. פריטים שווים מתחלפים מיום ליום. urgent: מה שהתוכנה אומרת שהכי דחוף
  function sort(items, r, urgent = []) { const u = new Map(urgent.map((id, k) => [id, k])); return items.map(i => ({ i, k: (RANK[i.from] ?? 3) * 1000 + (u.has(i.id) ? u.get(i.id) : 100 + (STATE[i.state] ?? 2) * 100) + r() * 60 })).sort((a, b) => a.k - b.k).map(x => x.i); }
  // העבודות של היום: שלוש לכל היותר, משלושה סוגים שונים אם יש ממה. בשמירה יש רק מזהים, והעבודה נבנית מהם מחדש בכל פתיחה
  function plan({ words, texts = [], skills, stage, urgent = [], day, rnd, most = 3 }) {
    const r = rnd('press' + day), size = stage < 3 ? 3 : stage < 7 ? 4 : 5, near = i => i.from !== 'base' || i.stage <= stage && !RUDE.test(i.en), all = sort(words.filter(near), r, urgent), W = uniq(uniq(all.filter(word), i => i.he), i => low(i.en)), used = new Set(), out = [];
    const mine = w => w.from !== 'base', take = (l, n) => { const g = l.filter(i => !used.has(i.id)).slice(0, n); return g; }, add = (k, ids, x = {}) => { ids.forEach(i => used.add(i)); out.push({ k, ids, ...x }); };
    const lead = l => l[0]?.from === 'exam' || l[0]?.from === 'focus' ? 'teacher' : mine(l[0]) ? 'travellers' : 'gold';
    const tries = {
      match() { const g = take(W, size); if (g.length > 2) add('match', g.map(i => i.id), { who: lead(g) }); },
      stain() { const g = take(all.filter(i => i.kind === 'sent' && short(i.en) && cover(i, W) || holes(i)), 3); if (g.length > 1) add('stain', g.map(i => i.id), { who: mine(g[0]) ? 'teacher' : 'jacob' }); },
      set() { const g = skills.w ? take(W.filter(letters), 2) : []; if (g.length > 1) add('set', g.map(i => i.id), { who: lead(g) }); },
      line() { const g = take(all.filter(i => i.kind === 'sent' && short(i.en)), 2); if (g.length > 1) add('line', g.map(i => i.id), { who: mine(g[0]) ? 'teacher' : 'jacob' }); },
      proof() { const t = texts.length && texts[Math.floor(r() * texts.length)], l = t && t.text.filter(x => tokens(x.en).length > 2 && x.en.length < 130); if (!l || l.length < 3) return; const from = Math.floor(r() * (l.length - 2)); add('proof', [t.id], { at: from, who: 'jacob' }); }
    };
    // מה ששייך לילד עצמו בא ראשון, והשאר משלימים. סיפור של ההורה נכנס לעיתון ברוב הימים
    const own = W.some(mine), order = [...new Set([...(own ? [r() < .6 || !skills.w ? 'match' : 'set'] : []), ...(texts.length && r() < .6 ? ['proof'] : []), ...mix(['match', 'stain', 'set', 'line'], r)])]; for (const k of [...order, 'match', 'set']) if (out.length < most) tries[k](); return out;
  }
  // המילה שכתם הדיו מכסה: קודם מילה מהרשימה, אחרת המילה הארוכה במשפט. לא המילה הראשונה, כי האות הגדולה מסגירה אותה
  function cover(s, W) { const t = tokens(s.en).map(low), own = t.findIndex((x, i) => i && x.length > 2 && W.some(w => low(w.en) === x)); if (own > 0) return own; let best = 0; t.forEach((x, i) => { if (i && x.length > 3 && x.length > (best ? t[best].length : 0)) best = i; }); return best; }
  const near = (w, W, r, n, no = []) => { const a = low(w.en), ok = mix(W.filter(x => low(x.en) !== a && x.he !== w.he && !no.includes(low(x.en)) && !/\s/.test(x.en)), r), like = x => (x.type === w.type ? 0 : 2) + Math.min(3, Math.abs(x.en.length - w.en.length)) / 2; return uniq(ok.sort((x, y) => like(x) - like(y)), x => low(x.en)).slice(0, n); };
  // בונה את העבודה מהמזהים. null: הפריטים כבר לא קיימים, למשל כשההורה הסיר רשימה
  function build(job, bank, texts, rnd, day = 1) {
    const r = rnd(job.k + job.ids.join() + day), items = job.ids.map(i => bank.get(i)).filter(Boolean), W = [...bank.values()].filter(word), stain = (en, he, right, wrong, id) => { const [a, b] = en.split(/\[.+?\]/); return { id, a, b, he, right, opts: mix([right, ...wrong.map(x => /^[A-Z][a-z]/.test(right) ? x[0].toUpperCase() + x.slice(1) : x)], r) }; };
    if (job.k === 'match') { const l = items.filter(word); return l.length > 2 ? { ...job, rows: l.map(i => ({ id: i.id, en: i.en, he: i.he })), pool: mix(l.map(i => i.en), r) } : null; }
    if (job.k === 'set') { const l = items.filter(letters); return l.length ? { ...job, rows: l.map(i => spell(i, r)) } : null; }
    if (job.k === 'line') { const l = items.filter(i => i.kind === 'sent'); return l.length ? { ...job, rows: l.map(i => { const t = tokens(i.en); return { id: i.id, he: i.he, en: i.en, toks: t, order: mix(t.map((x, k) => k), r) }; }) } : null; }
    if (job.k === 'stain') {
      const rows = items.map(i => { if (holes(i)) { const l = i.list.filter(x => x.he && x.wrong?.length > 1 && /\[.+\]/.test(x.en)), x = l[Math.floor(r() * l.length)]; return stain(x.en, x.he, x.en.match(/\[(.+?)\]/)[1], x.wrong.slice(0, 2), i.id); }
        const t = tokens(i.en), k = cover(i, W); if (!k) return null; const right = t[k].replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''), w = W.find(x => low(x.en) === low(right)) || { en: right, he: '', type: '' }, cut = t.map((x, j) => j === k ? x.replace(right, '[' + right + ']') : x).join(' '); return stain(cut, i.he, right, near(w, W, r, 3, t.map(low)).map(x => x.en.toLowerCase()), i.id); }).filter(x => x && x.opts.length > 2); return rows.length ? { ...job, rows } : null;
    }
    if (job.k === 'proof') {
      const t = texts.find(x => x.id === job.ids[0]), l = t?.text.filter(x => tokens(x.en).length > 2 && x.en.length < 130).slice(job.at, job.at + 4); if (!l || l.length < 3) return null; const title = t.title;
      if (l.every(x => x.he) && uniq(l, x => x.he).length === l.length && uniq(l, x => x.en).length === l.length) return { ...job, title, rows: l.map((x, k) => ({ id: '', en: x.en, he: x.he })), pool: mix(l.map(x => x.en), r) };
      const rows = l.map(x => { const k = cover(x, W), toks = tokens(x.en); if (!k) return null; const right = toks[k].replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''), w = W.find(y => low(y.en) === low(right)); if (!right) return null; // בלי תרגום מציעים רק מילים מסוג אחר, כדי שרק אחת תתאים
        const wrong = mix(W.filter(y => !/\s/.test(y.en) && low(y.en) !== low(right) && (!w || y.type !== w.type) && !toks.some(z => low(z) === low(y.en))), r).slice(0, 2).map(y => y.en.toLowerCase()); return stain(toks.map((y, j) => j === k ? y.replace(right, '[' + right + ']') : y).join(' '), x.he || '', right, wrong, w?.id || ''); }).filter(x => x && x.opts.length > 2).slice(0, 3); return rows.length ? { ...job, title, holes: 1, rows } : null;
    }
    return null;
  }
  // סידור אותיות: האותיות של המילה, ועוד שתיים שלא שייכות אליה
  function spell(i, r) { const t = [...i.en.toLowerCase()], extra = mix([...'aeioustrnlmdpbg'].filter(c => !t.includes(c)), r).slice(0, 2), L = [...t, ...extra]; return { id: i.id, he: i.he, en: i.en.toLowerCase(), toks: t, tiles: mix(L, r) }; }
  // המילה שנועלת מגירה בעלילה: מילה של הילד, שכבר פגש אם אפשר
  function lock({ words, skills, stage, urgent = [], day, rnd, last = [] }) { const r = rnd('lock' + day), l = sort(words.filter(i => letters(i) && (i.from !== 'base' || i.stage <= stage && !RUDE.test(i.en)) && !last.includes(i.id)), r, urgent), i = l.find(x => x.state !== 'new') || l[0]; if (!i) return null; return { ...spell(i, r), write: !!skills.w, opts: mix([i.en.toLowerCase(), ...near(i, words.filter(word), r, 2).map(x => x.en.toLowerCase())], r) }; }
  const pay = (job, clean) => job.rows.length * 2 + (clean ? 3 : 0);
  // מה שמגיע מהשמירה
  const load = a => (Array.isArray(a) ? a : []).filter(j => j && KINDS.includes(j.k) && Array.isArray(j.ids) && j.ids.length && j.ids.length < 7 && j.ids.every(i => typeof i === 'string' && i.length < 160)).slice(0, 3).map(j => ({ k: j.k, ids: j.ids, who: ['teacher', 'travellers', 'gold', 'jacob'].includes(j.who) ? j.who : 'jacob', ...(Number.isInteger(j.at) && j.at >= 0 && j.at < 5000 ? { at: j.at } : {}), ...(j.ok ? { ok: 1 } : {}) }));
  return { plan, build, lock, pay, load, cover, TIME };
});
