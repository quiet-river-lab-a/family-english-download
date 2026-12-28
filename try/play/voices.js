'use strict';
// הקולות והמהירויות שילד יכול לבחור, ומבנה קובצי ההקלטות. בלי תלות ב-Node, כי גם הדפדפן משתמש בזה.
// כל קול חוץ מהראשון יורד רק כשבוחרים בו. הוא מחולק ל-256 קבצים קטנים, לפי שתי הספרות הראשונות של המפתח, voices/<קול>/<xx>.bin, ולידם index.json
(root => {
  // sid: מספר הקול במנוע. crisp: חידוד נוסף. הראשון בא עם התוכנה, והאחרים יורדים
  const LIST = [
    { id: 'bella', sid: 1, name: 'בלה', about: 'נעים ורגיל', fig: 'woman-default' }, { id: 'emma', sid: 0, name: 'אמה', about: 'חד ומהוקצע', fig: 'woman-teacher-default', crisp: true },
    { id: 'michael', sid: 6, name: 'מייקל', about: 'רגוע וברור', fig: 'man-beard-default' } // הקול adam נבדק ונפסל: הוא מוסיף הברות למילים בודדות
  ];
  const SPEEDS = [{ id: 'slow', rate: .8, name: 'לאט', fig: 'turtle' }, { id: 'normal', rate: 1, name: 'רגיל', fig: 'person-walking-default' }, { id: 'fast', rate: 1.2, name: 'שוטף', fig: 'rabbit' }];
  const AGAIN = .65, FIRST = 'kokoro-bella-1', SAMPLE = 'Hello! I can read words and stories with you.'; // FIRST זהה ל-VOICE שב-tts.js
  const by = (l, id, d) => l.find(x => x.id === id) || l[d], voice = id => by(LIST, id, 0), speed = id => by(SPEEDS, id, 1);
  // הבחירה של ילד, גם כשהיא חסרה או מגרסה חדשה יותר
  const of = kid => ({ v: voice(kid?.voice?.v).id, s: speed(kid?.voice?.s).id });
  // זהה ל-clean שב-tts.js, שעומד לבדו בגלל הרישיון שלו. test/voices.test.js בודק שהם לא נפרדים
  const clean = t => { const s = String(t).replace(/[\[\]]/g, '').replace(/[“”"]/g, '').replace(/[’]/g, "'").replace(/\s+/g, ' ').trim(); return /[.!?]$/.test(s) ? s : s + '.'; };
  // sha1 מקבל טקסט ומחזיר ספרות הקסדצימליות, מיד או אחרי המתנה. אותו מפתח לכל הקולות
  const key = (t, sha1) => { const h = sha1(FIRST + '|' + clean(t)), cut = x => x.slice(0, 20); return typeof h === 'string' ? cut(h) : h.then(cut); };
  const file = (v, k) => `voices/${v}/${k.slice(0, 2)}.bin`;
  // קובץ: FEV1, מספר ההקלטות, לכל הקלטה מפתח של עשרה בתים, מקום ואורך, ואחריהן ההקלטות עצמן
  const HEAD = 8, ROW = 18, hex = (b, i) => Array.from(b.subarray(i, i + 10), x => x.toString(16).padStart(2, '0')).join('');
  function find(bytes, k) {
    const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), d = new DataView(b.buffer, b.byteOffset, b.byteLength); if (b.length < HEAD || d.getUint32(0) !== 0x46455631) return null;
    const n = d.getUint32(4); if (HEAD + n * ROW > b.length) return null;
    for (let i = 0; i < n; i++) { const p = HEAD + i * ROW; if (hex(b, p) === k) { const at = d.getUint32(p + 10), len = d.getUint32(p + 14); return at + len <= b.length ? b.subarray(at, at + len) : null; } }
    return null;
  }
  function pack(rows) { // [[מפתח, בתים]]
    rows = [...rows].sort((a, b) => a[0] < b[0] ? -1 : 1); let at = HEAD + rows.length * ROW; const b = new Uint8Array(rows.reduce((n, r) => n + r[1].length, at)), d = new DataView(b.buffer);
    d.setUint32(0, 0x46455631); d.setUint32(4, rows.length);
    rows.forEach(([k, x], i) => { const p = HEAD + i * ROW; for (let j = 0; j < 10; j++) b[p + j] = parseInt(k.slice(j * 2, j * 2 + 2), 16); d.setUint32(p + 10, at); d.setUint32(p + 14, x.length); b.set(x, at); at += x.length; });
    return b;
  }
  const Voices = { LIST, SPEEDS, AGAIN, FIRST, SAMPLE, voice, speed, of, clean, key, file, find, pack };
  if (typeof module !== 'undefined' && module.exports) module.exports = Voices; else root.Voices = Voices;
})(typeof globalThis !== 'undefined' ? globalThis : this);
