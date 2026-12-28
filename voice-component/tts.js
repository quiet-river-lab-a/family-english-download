// הקראה באנגלית בלי רשת. פועל בתהליך נפרד, כדי שהמסך לא ייתקע בזמן שהקול נוצר
const path = require('path');
const VOICE = 'kokoro-bella-1'; // שינוי של הקול או של ההגדרות מחייב שינוי כאן, כדי שלא ייעשה שימוש בקובצי קול ישנים
let engine;
function load(dir) {
  if (engine) return engine;
  const f = n => path.join(dir, n).split(path.sep).join('/');
  engine = require('./vendor/sherpa-onnx/index.js').createOfflineTts({
    offlineTtsModelConfig: { offlineTtsKokoroModelConfig: { model: f('model.int8.onnx'), voices: f('voices.bin'), tokens: f('tokens.txt'), dataDir: f('espeak-ng-data'), lengthScale: 1 }, numThreads: 1, debug: 0, provider: 'cpu' },
    maxNumSentences: 1, silenceScale: 1
  });
  return engine;
}
// טקסט להקראה: בלי סימון, ועם נקודה בסוף, שנותנת הגייה יציבה יותר למילה בודדת
const clean = t => { const s = String(t).replace(/[\[\]]/g, '').replace(/[“”"]/g, '').replace(/[’]/g, "'").replace(/\s+/g, ' ').trim(); return /[.!?]$/.test(s) ? s : s + '.'; };
function wav(samples, rate) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.max(-1, Math.min(1, samples[i])) * 32767 | 0, 44 + i * 2);
  return b;
}
function say(dir, text, sid = 1) {
  const t = clean(text);
  const a = load(dir).generate({ text: t, sid, speed: .85 }), x = a.samples, edge = Math.round(a.sampleRate * .05);
  let from = 0, to = x.length; while (from < to && Math.abs(x[from]) < .003) from++; while (to > from && Math.abs(x[to - 1]) < .003) to--; // השקט הארוך שהקול מוסיף בקצוות
  if (from >= to) throw new Error('empty audio');
  from = Math.max(0, from - edge); to = Math.min(x.length, to + edge); const pad = Math.round(a.sampleRate * .08), s = new Float32Array(to - from + pad * 2); s.set(x.subarray(from, to), pad);
  return wav(s, a.sampleRate);
}
module.exports = { VOICE, clean, say, load };
if (process.parentPort) process.parentPort.on('message', e => {
  const { id, dir, text, sid } = e.data;
  try { process.parentPort.postMessage({ id, wav: say(dir, text, sid) }); } catch (x) { process.parentPort.postMessage({ id, error: String(x && x.message || x) }); }
});
