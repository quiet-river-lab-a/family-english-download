// משחק העיר: הכללים, הכלכלה והטקסטים שנבנים לפי המצב. בלי מסך ובלי קבצים, ולכן נבדק לבד.
// מה שקורה בכל יום נגזר ממספר היום, ולכן אותו יום נראה אותו דבר בכל מחשב, ובשמירה יש רק את מה שהשחקן עשה
(function (root, make) { if (typeof module !== 'undefined') module.exports = make(require('./city-story.js'), require('./city-press.js'), require('./city-asks.js'), require('./city-market.js')); else root.City = make(root.CityStory, root.CityPress, root.CityAsks, root.CityMarket); })(this, function (S, Press, Asks, Market) {
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const COLORS = { red: 'אדום', blue: 'כחול', green: 'ירוק', white: 'לבן' }, FEM = { red: 'אדומה', blue: 'כחולה', green: 'ירוקה', white: 'לבנה' };
  // one ו-many: השם במשפט. at: איפה מוכרים או מכינים. cost: מחיר קנייה. price: מחיר מכירה רגיל. day: היום שבו המוצר מופיע
  const GOODS = {
    flour: { he: 'קמח', key: 'flour', one: 'bag of flour', many: 'bags of flour', cost: 2, day: 1 }, milk: { he: 'חלב', key: 'milk', one: 'bottle of milk', many: 'bottles of milk', cost: 2, day: 1 },
    sugar: { he: 'סוכר', key: 'sugar', one: 'bag of sugar', many: 'bags of sugar', cost: 2, day: 2 }, egg: { he: 'ביצים', key: 'egg', one: 'egg', many: 'eggs', cost: 1, day: 4 }, wood: { he: 'עץ', key: 'wood', one: 'piece of wood', many: 'pieces of wood', cost: 3, day: 3 },
    apple: { he: 'תפוחים', key: 'apple', one: 'apple', many: 'apples', cost: 1, price: 2, day: 2, at: 'grocery' }, tea: { he: 'תה', key: 'tea', one: 'bag of tea', many: 'bags of tea', cost: 2, price: 4, day: 2, at: 'grocery' },
    soap: { he: 'סבון', key: 'soap', one: 'bar of soap', many: 'bars of soap', cost: 2, price: 4, day: 2, at: 'grocery' }, honey: { he: 'דבש', key: 'honey', one: 'jar of honey', many: 'jars of honey', cost: 3, price: 6, day: 4, at: 'grocery' },
    bread: { he: 'לחם', key: 'bread', one: 'loaf of bread', many: 'loaves of bread', price: 3, day: 1, at: 'bakery' }, applecake: { he: 'עוגת תפוחים', key: 'apple', also: 'cake', one: 'apple cake', many: 'apple cakes', price: 7, day: 2, at: 'bakery' }, honeycake: { he: 'עוגת דבש', key: 'honey', also: 'cake', one: 'honey cake', many: 'honey cakes', price: 8, day: 4, at: 'bakery' },
    chair: { he: 'כיסא', key: 'chair', one: 'chair', many: 'chairs', price: 12, day: 3, at: 'carpentry', color: 1 }, box: { he: 'קופסה', key: 'box', one: 'box', many: 'boxes', price: 5, day: 3, at: 'carpentry', color: 1, fem: 1 }, table: { he: 'שולחן', key: 'table', one: 'table', many: 'tables', price: 24, day: 5, at: 'carpentry', color: 1 }
  };
  // מתכון: use חומרים, out כמה יוצא, time דקות בתנור, steps סדר העבודה בנגרייה
  const RECIPES = {
    bread: { use: { flour: 2, milk: 1 }, out: 6, time: 20, text: ['Bread. Two flour, one milk. Twenty minutes. No sugar.', 'Take two bags of flour and one bottle of milk. Do not use sugar. Bake for twenty minutes.', 'Mix two bags of flour with one bottle of milk. Do not add any sugar, even if it looks like a good idea. Take the bread out after twenty minutes, or it will burn.'] },
    applecake: { use: { flour: 1, apple: 3, sugar: 1 }, out: 3, time: 40, text: ['Apple cake. One flour, three apples, one sugar. Forty minutes.', 'Cut three apples. Add one bag of flour and one bag of sugar. Bake for forty minutes.', 'Cut three apples into small pieces and mix them with one bag of flour. One bag of sugar is enough, because the apples are sweet. The cake needs twice as much time as bread, so leave it in the oven for forty minutes.'] },
    honeycake: { use: { flour: 1, egg: 2, honey: 1 }, out: 3, time: 30, text: ['Honey cake. One flour, two eggs, one honey. Thirty minutes. No sugar.', 'Mix two eggs with one jar of honey. Then add one bag of flour. Do not use sugar. Bake for thirty minutes.', 'Break two eggs and mix them slowly with one jar of honey. Add one bag of flour, but no sugar, since the honey is sweet enough. Thirty minutes in the oven are enough, although it may still look soft.'] },
    box: { use: { wood: 1 }, out: 2, steps: ['cut', 'paint', 'build'], text: ['Box. One wood. First cut. Then paint. Then build.', 'Take one piece of wood. Cut it first. Then paint it, and build the box at the end.', 'One piece of wood is enough for two boxes. It is hard to paint inside a box, so paint the wood after you cut it and before you build.'] },
    chair: { use: { wood: 2 }, out: 1, steps: ['cut', 'build', 'paint'], text: ['Chair. Two wood. First cut. Then build. Then paint.', 'Take two pieces of wood. Cut them first. Then build the chair, and paint it at the end.', 'You need two pieces of wood for a chair. Do not start to paint before the chair is built, and of course you cannot build it until you cut the wood.'] },
    table: { use: { wood: 4 }, out: 1, steps: ['cut', 'wash', 'build', 'paint'], text: ['Table. Four wood. First cut. Then wash. Then build. Then paint.', 'Take four pieces of wood. Cut them and then wash them. Build the table, and paint it at the end.', 'A table takes four pieces of wood. After you cut them, wash off the dust, because paint does not stay on dusty wood. Only when the table is built should you paint it.'] }
  };
  const STEPS = { cut: 'Cut', build: 'Build', paint: 'Paint', wash: 'Wash' };
  const BUILD = {
    bakery: { he: 'המאפייה', cost: 10, day: 1, story: 1 }, grocery: { he: 'המכולת', cost: 20, day: 2, story: 1 }, carpentry: { he: 'הנגרייה', cost: 30, day: 3, story: 1 }, press: { he: 'בית הדפוס', cost: 40, day: 7, story: 1 },
    lamps: { he: 'פנסי רחוב', en: 'Street lamps', cost: 15, day: 1, fx: 'לקוח נוסף בכל יום' }, flowers: { he: 'עציצים ועצים', en: 'Flowers and trees', cost: 15, day: 2, fx: 'לקוח נוסף בכל יום' }, oven: { he: 'תנור גדול', en: 'A bigger oven', cost: 30, day: 3, fx: 'שתי יחידות נוספות בכל אפייה' },
    cart: { he: 'עגלת משלוחים', en: 'A delivery cart', cost: 25, day: 3, fx: 'כל משלוח אורך רק רבע שעה' }, houses: { he: 'תיקון הבית הישן', en: 'Fix the old house', cost: 45, day: 4, fx: 'משפחה חדשה עוברת לגור ברחוב, ומגיעים שני לקוחות נוספים בכל יום' }, fountain: { he: 'מזרקה', en: 'A fountain', cost: 60, day: 5, fx: 'הלקוחות נהנים להישאר ברחוב, וכל אחד משלם מטבע נוסף' },
    shelves: { he: 'מדפים חדשים במכולת', en: 'New shelves for the grocery', cost: 90, day: 7, fx: 'תפוחים, תה, סבון ודבש נמכרים במטבע אחד יותר' }, mixer: { he: 'מכונת בצק', en: 'A dough machine', cost: 130, day: 8, fx: 'כל אפייה אורכת רק עשרים וחמש דקות' }, paper: { he: 'נייר משובח', en: 'Better paper for the press', cost: 110, day: 9, fx: 'כל עבודה בבית הדפוס מכניסה עוד שלושה מטבעות', at: 'press' },
    saw: { he: 'מסור חשמלי', en: 'An electric saw', cost: 170, day: 10, fx: 'כל עבודה בנגרייה אורכת רק עשרים וחמש דקות' }, rooms: { he: 'חדרים לאורחים', en: 'Rooms for travellers', cost: 240, day: 11, fx: 'מגיעים שני לקוחות נוספים בכל יום' }
  };
  const TIME = { start: 480, end: 1080, buy: 20, bake: 40, work: 40, send: 30 }; // בדקות. היום מתחיל בשמונה ונגמר בשש
  // מה מיוחד בכל יום. want: מה מבקשים היום. dear: מה יקר היום, והעיתון של אתמול הזהיר
  const PLAN = {
    1: { want: ['bread'], sky: 'sun', orders: [['gold', [['bread', 4]], 12]] },
    2: { want: ['apple'], sky: 'sun', orders: [['gold', [['bread', 6]], 12], ['teacher', [['applecake', 2], ['apple', 4]], 16, 'soap']] },
    3: { want: ['tea'], dear: ['sugar'], sky: 'cloud', orders: [['sam', [['bread', 3], ['tea', 1]], 12], ['teacher', [['chair', 2, 'red']], 16, 'chair.blue']] },
    4: { want: ['tea', 'soap'], sky: 'rain', orders: [['dan', [['bread', 2], ['tea', 2]], 12, 'soap'], ['ben', [['honeycake', 2], ['box', 2, 'green']], 16, 'box.red']] },
    5: { want: ['bread'], dear: ['flour'], sky: 'sun', orders: [['captain', [['bread', 10], ['apple', 6]], 16, 'applecake'], ['nurse', [['soap', 3], ['table', 1, 'white']], 15, 'table.red']] },
    6: { want: ['honeycake', 'applecake'], dear: ['wood'], sky: 'sun', orders: [['gold', [['honeycake', 3], ['applecake', 1]], 12, 'bread'], ['teacher', [['chair', 1, 'blue'], ['chair', 1, 'white']], 15, 'chair.red'], ['dan', [['bread', 1], ['honey', 1]], 16, 'tea']] }
  };

  /* ---- עזר ---- */
  function rnd(key) { let h = 1779033703 ^ key.length; for (const c of key) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } return () => { h = h + 0x6d2b79f5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const from = (r, a) => a[Math.floor(r() * a.length)], cap = s => s[0].toUpperCase() + s.slice(1), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const split = id => { const [g, c] = id.split('.'); return { g, c, G: GOODS[g] }; }, idOf = (g, c) => c ? g + '.' + c : g;
  // העברית של כל סחורה: יחידה ורבים לבד, יחידה ורבים עם השם, ומין היחידה. the: השם המיודע. ok: מה אומרים כשזה הצליח. more: מה אפשר לאפות או לבנות
  const HEB = {
    flour: ['שק', 'שקים', 'שק קמח', 'שקי קמח', 0, { the: 'הקמח' }], milk: ['בקבוק', 'בקבוקים', 'בקבוק חלב', 'בקבוקי חלב', 0, { the: 'החלב' }], sugar: ['שק', 'שקים', 'שק סוכר', 'שקי סוכר', 0, { the: 'הסוכר' }], egg: ['ביצה', 'ביצים', 'ביצה', 'ביצים', 1, { the: 'הביצים', many: 1 }], wood: ['קורה', 'קורות', 'קורת עץ', 'קורות עץ', 1, { the: 'העץ' }],
    apple: ['תפוח', 'תפוחים', 'תפוח', 'תפוחים', 0, { the: 'התפוחים', many: 1 }], tea: ['שקית', 'שקיות', 'שקית תה', 'שקיות תה', 1, { the: 'התה' }], soap: ['סבון', 'סבונים', 'סבון', 'סבונים', 0, { the: 'הסבון' }], honey: ['צנצנת', 'צנצנות', 'צנצנת דבש', 'צנצנות דבש', 1, { the: 'הדבש' }],
    bread: ['כיכר', 'כיכרות', 'כיכר לחם', 'כיכרות לחם', 1, { ok: 'הלחם יצא מעולה!', more: 'לאפות לחם' }], applecake: ['עוגה', 'עוגות', 'עוגת תפוחים', 'עוגות תפוחים', 1, { ok: 'עוגות התפוחים יצאו מעולות!', more: 'לאפות עוגות תפוחים' }], honeycake: ['עוגה', 'עוגות', 'עוגת דבש', 'עוגות דבש', 1, { ok: 'עוגות הדבש יצאו מעולות!', more: 'לאפות עוגות דבש' }],
    chair: ['כיסא', 'כיסאות', 'כיסא', 'כיסאות', 0, { ok: 'הכיסא יצא מעולה!', more: 'לבנות כיסאות' }], box: ['קופסה', 'קופסאות', 'קופסה', 'קופסאות', 1, { ok: 'הקופסאות יצאו מעולות!', more: 'לבנות קופסאות' }], table: ['שולחן', 'שולחנות', 'שולחן', 'שולחנות', 0, { ok: 'השולחן יצא מעולה!', more: 'לבנות שולחנות' }]
  };
  const HOW = [['', 'אחד', 'שני', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה', 'עשרה'], ['', 'אחת', 'שתי', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר']], MANY = [{ red: 'אדומים', blue: 'כחולים', green: 'ירוקים', white: 'לבנים' }, { red: 'אדומות', blue: 'כחולות', green: 'ירוקות', white: 'לבנות' }];
  // כמה יש, בעברית תקינה: כיכר לחם אחת, שני שקי קמח, 12 קופסאות אדומות. short: בלי שם הסחורה, ובספרות
  function heCount(id, n, short) { const { g, c } = split(id), H = HEB[g], f = H[4], col = c ? ' ' + (n === 1 ? (f ? FEM : COLORS)[c] : MANY[f][c]) : ''; return n === 1 ? `${H[short ? 0 : 2]}${col} ${HOW[f][1]}` : `${short ? n : HOW[f][n] || n} ${H[short ? 1 : 3]}${col}`; }
  // מילה שמתאימה לסחורה: [זכר, נקבה, זכר ברבים, נקבה ברבים]
  const heAgree = (id, n, w) => w[(n === 1 ? 0 : 2) + (HEB[split(id).g][4] ? 1 : 0)];
  // מה חסר למתכון מוכר: "נגמרו הקמח והחלב", או "אין מספיק ביצים"
  function heLack(st, g) { const l = Object.entries(RECIPES[g].use).filter(([u, m]) => (st.goods[u] || 0) < m).map(x => x[0]), and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ו' + a.at(-1); return l.every(u => !st.goods[u]) ? `${l.length > 1 || HEB[l[0]][5].many ? 'נגמרו' : 'נגמר'} ${and(l.map(u => HEB[u][5].the))}` : `אין מספיק ${and(l.map(u => GOODS[u].he))}`; }
  const heName = id => { const { c, G } = split(id); return G.he + (c ? ' ' + (G.fem ? FEM : COLORS)[c] : ''); };
  const num = n => NUM[n] || String(n), name = (id, n) => { const { c, G } = split(id); return (c ? c + ' ' : '') + (n === 1 ? G.one : G.many); }, amount = (id, n) => `${num(n)} ${name(id, n)}`, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
  const bare = id => { const { g, c } = split(id); return (c ? c + ' ' : '') + (g === 'applecake' ? 'apple cake' : g === 'honeycake' ? 'honey cake' : GOODS[g].key); }, coins = n => `${num(n)} ${n === 1 ? 'coin' : 'coins'}`;
  const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, hour = h => num(h > 12 ? h - 12 : h);
  const has = (st, b) => st.built.includes(b), open = st => Object.keys(GOODS).filter(g => GOODS[g].day <= st.day && (!GOODS[g].at || has(st, GOODS[g].at)));

  /* ---- היום ---- */
  // אחרי ששת הימים הכתובים הימים נבנים כאן. tier: כמה הרחוב עמוס, מאפס עד ארבע, לפי ההצלחה של הילד (ראה nextDay). המחירים, המזג והמבוקשים לא תלויים בו
  const LOAD = [{ n: 2, two: 0, most: .5 }, { n: 3, two: 1, most: .7 }, { n: 3, two: 2, most: 1 }, { n: 4, two: 2, most: 1 }, { n: 4, two: 3, most: 1.3 }];
  function plan(day, tier = 1) {
    if (PLAN[day]) return PLAN[day]; const r = rnd('day' + day), L = LOAD[tier], who = L => { const a = []; while (a.length < L) { const p = from(r, ['gold', 'sam', 'teacher', 'nurse', 'dan', 'ben', 'jacob']); if (!a.includes(p)) a.push(p); } return a; };
    const pick = no => { let g; do g = from(r, ['bread', 'bread', 'applecake', 'honeycake', 'chair', 'box', 'table', 'apple', 'tea', 'soap', 'honey']); while (no.includes(g)); return g; }, max = { bread: 9, table: 1, chair: 2, box: 4, applecake: 4, honeycake: 4 };
    const orders = who(L.n).map((p, k) => { const items = [], used = []; for (let i = 0; i < (k ? L.two === 3 && k === 1 ? 3 : L.two ? 2 : 1 : L.two > 1 ? 2 : 1); i++) { const g = pick(used), top = Math.max(1, Math.round((max[g] || 5) * L.most)); used.push(g); items.push([g, 1 + Math.floor(r() * top), GOODS[g].color && from(r, Object.keys(COLORS))]); } const f = split(idOf(items[0][0], items[0][2])); return [p, items, [12, 15, 16, 17][k], f.c ? idOf(f.g, from(r, Object.keys(COLORS).filter(c => c !== f.c && !items.some(i => i[2] === c)))) : pick(used)]; });
    const q = rnd('sky' + day), v = visit(day); return { want: v.want || [from(q, ['bread', 'tea', 'apple', 'soap']), from(q, ['applecake', 'honeycake', 'honey'])], dear: [from(q, ['flour', 'sugar', 'wood', 'milk'])], sky: v.sky || from(q, ['sun', 'sun', 'cloud', 'rain']), orders, event: v.kind };
  }
  // מי עובר ברחוב בבוקר. שמונה ביקורים שמתחלפים בסדר אחר בכל סבב, ובכל פעם עם פרטים אחרים. הפרטים קובעים מה התשובה הנכונה, ולפעמים גם מה יקנו היום
  const VISITS = ['ship', 'school', 'gift', 'count', 'storm', 'ill', 'bag', 'oven'], both = g => ['apple', 'applecake', 'honeycake'].includes(g) ? GOODS[g].many : bare(g);
  function visit(day) {
    const n = day - 7, r0 = rnd('week' + Math.floor(n / 8)), order = [...VISITS]; for (let i = 7; i > 0; i--) { const j = Math.floor(r0() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const kind = order[n % 8], r = rnd('visit' + day), two = a => { const x = from(r, a); return [x, from(r, a.filter(y => y !== x))]; }, L = (who, en, pick, x = {}) => ({ kind, lines: [{ who, en, pick, ...x }], ...x.day }), no = he => ({ no: he });
    if (kind === 'ship') { const [g, h] = two(['bread', 'apple', 'soap', 'tea']), a = both(g), b = both(h); return { ...L('captain', [`My men come today. They want ${a}. No ${b}!`, `My men will visit your street today. They want to buy ${a}, but they do not need ${b}.`, `My men have a free day, and they will spend it on your street. We still have plenty of ${b} on the ship, so what they really need is ${a}.`], [
      { en: [`Good. We have ${a}.`, `Good. We will have a lot of ${a} today.`, `They are welcome. I will make sure that we have enough ${a}.`] }, { en: [`Good. We have ${b}.`, `Good. We will have a lot of ${b} today.`, `They are welcome. I will make sure that we have enough ${b}.`], ...no('הקברניט מגרד בזקנו. דווקא מזה יש להם מספיק על האונייה.') }, { en: ['No. I have no ship.', 'Sorry, we do not want to buy a ship.', 'I am sorry, but nobody here is looking for a ship.'], ...no('הקברניט צוחק. האונייה לא למכירה, האנשים שלו פשוט באים לקנות.') }], { he: 'אונייה גדולה נכנסת לנמל, והקברניט הוותיק יורד ממנה ומחייך.' }), want: [g] }; }
    if (kind === 'school') { const [t, u] = two(['two', 'three', 'four']); return { ...L('teacher', [`The children come here at ${t}. Not at ${u}!`, `I will bring my class to your street today. We will come at ${t}, not at ${u}.`, `I promised my class a walk along your street. We wanted to come at ${u}, but there is a lesson then, so we will be here at ${t}.`], [
      { en: [`Good. Come at ${t}.`, `Wonderful. We will wait for you at ${t}.`, `Wonderful. Everything will be ready for the children at ${t}.`] }, { en: [`Good. Come at ${u}.`, `Wonderful. We will wait for you at ${u}.`, `Wonderful. Everything will be ready for the children at ${u}.`], ...no('המורה בודקת שוב את השעון. הכיתה מגיעה בשעה אחרת.') }, { en: [`I come to school at ${t}.`, `Thank you. I will come to the school at ${t}.`, `Thank you. I will be at your school at ${t}, and I will bring my friends.`], ...no('המורה מחייכת. לא צריך לבוא לבית הספר, הכיתה היא שמגיעה לכאן.') }]), want: ['applecake', 'apple'] }; }
    if (kind === 'gift') { const n = from(r, [3, 4, 5]), k = num(n); return L('farmer', [`This is for you: ${k} eggs or one jar of honey. Not both!`, `I have a present for you. You can take ${k} eggs or one jar of honey, but not both.`, `You helped me sell everything last week, so choose a present. There are ${k} fresh eggs and one jar of honey on my cart, and only one of the two is yours.`], [
      { en: [`The eggs, please.`, `Thank you! I will take the eggs, please.`, `That is very kind of you. I would like to have the eggs.`], get: { egg: n } }, { en: [`The honey, please.`, `Thank you! I will take the honey, please.`, `That is very kind of you. I would like to have the honey.`], get: { honey: 1 } }, { en: ['All of it, please!', 'Thank you! I will take the eggs and the honey.', 'That is very kind of you. I would like to have the eggs and the honey as well.'], ...no('החקלאי צוחק ומחזיק את העגלה. מותר לבחור רק מתנה אחת.') }], { he: 'החקלאי עוצר לידך את העגלה שלו.' }); }
    if (kind === 'count') { const a = from(r, [8, 9, 10]), b = from(r, [2, 3]), A = num(a), B = num(b), ok = a - b; return L('finn', [`I have ${A} apples. ${cap(B)} are bad. How many are good?`, `There are ${A} apples in this box, but ${B} of them are bad. How many good apples are there?`, `I counted ${A} apples in this box this morning, but ${B} of them got wet on the way and nobody can eat them. How many can we still sell, my friend?`], [[ok, 0], [a, 'מר פין מרים שני תפוחים מקולקלים ומחכה. את אלה אי אפשר לספור.'], [b, 'מר פין מנענע בראשו. זה מספר התפוחים שהתקלקלו. הוא שאל כמה טובים נשארו.']].map(([n, he]) => ({ en: [`${cap(num(n))}.`, `There are ${num(n)} good apples.`, `If I read you right, we can still sell ${num(n)} of them.`], ...(he ? no(he) : { get: { apple: 2 } }) })), { he: 'מר פין מניח לפניך ארגז תפוחים. מי שסופר נכון מקבל ממנו שני תפוחים מתנה.' }); }
    if (kind === 'storm') { const [a, b] = two(['windows', 'doors']); return { ...L('dan', [`A storm comes tonight! Close the ${a}. Do not close the ${b}.`, `There will be a storm tonight. Please close the ${a}, but leave the ${b} open.`, `I can smell a storm in the air. Close all the ${a} before the evening, but leave the ${b} open, because the old locks break when the wind is strong.`], [
      { en: [`I will close the ${a}.`, `I will close the ${a} and leave the ${b} open.`, `Do not worry. I will close the ${a}, and nobody will touch the ${b}.`] }, { en: [`I will close the ${b}.`, `I will close the ${b} and leave the ${a} open.`, `Do not worry. I will close the ${b}, and nobody will touch the ${a}.`], ...no('דן נבהל. זה בדיוק ההפך ממה שהוא ביקש.') }, { en: ['I will open it all.', 'I will open everything, because it is hot today.', 'Do not worry. I will leave everything open until the storm is over.'], ...no('דן מצביע על העננים השחורים. הוא ביקש להתכונן לסערה.') }], { he: 'דן הזקן ירד מהמגדלור במיוחד כדי להזהיר אותך.' }), sky: 'rain' }; }
    if (kind === 'ill') { const p = from(r, ['The miller', 'The farmer', 'The captain']), d = from(r, ['tea', 'soup']); return L('nurse', [`${p} is ill. He needs ${d} and sleep. No work!`, `${p} is ill today. He needs hot ${d} and a lot of sleep. He must not work.`, `${p} did not sleep all night, and now he has to stay in bed. Some hot ${d} would help him, but whatever he says, do not let him go to work.`], [
      { en: [`I will bring him ${d}.`, `I will bring him hot ${d} and let him sleep.`, `I will bring him some hot ${d}, and then I will let him sleep.`] }, { en: ['I will bring him work.', 'I will wake him up and give him some work.', 'I will wake him up, because work is good for people.'], ...no('האחות מניחה יד על המותן. החולה צריך לנוח, ואסור לו לעבוד היום.') }, { en: [`He will bring me ${d}.`, `Thank you. I will ask him to bring me hot ${d}.`, `Thank you. I would love some hot ${d} if he brings it here.`], ...no('האחות מחייכת. מי שצריך לשתות משהו חם זה החולה, לא אנחנו.') }], { at: 'houses' }); }
    if (kind === 'bag') { const [a, b] = two(['under', 'behind', 'on', 'near']), p = from(r, ['table', 'door', 'big box'].filter(x => x !== 'door' || !['on', 'under'].some(y => y === a || y === b))); return L('gold', [`My bag is ${a} the ${p}. Can you bring it?`, `I cannot find my bag. Ben saw it ${a} the ${p}. Can you bring it to me?`, `I was sure that I left my bag ${b} the ${p}, but it is not there. Ben says that he saw it ${a} the ${p} this morning. Could you bring it to me?`], [
      { en: [`I will look ${a} the ${p}.`, `Of course. I will look for it ${a} the ${p}.`, `Of course. If it is still ${a} the ${p}, you will have it in a minute.`] }, { en: [`I will look ${b} the ${p}.`, `Of course. I will look for it ${b} the ${p}.`, `Of course. If it is still ${b} the ${p}, you will have it in a minute.`], ...no('חיפשת שם, והתיק לא היה. כדאי לקרוא שוב איפה בדיוק ראו אותו.') }, { en: ['I will look for Ben.', 'Of course. I will look for Ben and bring him here.', 'Of course. Ben cannot be far away, so I will find him in a minute.'], ...no('גברת גולד צוחקת. בן לא אבד, רק התיק שלה.') }]); }
    const [a, b] = from(r, [['ten', 'fifteen'], ['ten', 'twenty'], ['fifteen', 'twenty']]); return L('ben', [`The oven is very hot today. Bread: ${a} minutes. Not ${b}!`, `The oven is very hot today, so the first bread needs only ${a} minutes, not ${b}.`, `Somebody left too much wood in the oven, and it is hotter than ever. The first bread usually takes ${b} minutes, but today it will be ready after ${a}.`], [
      { en: [`I will wait ${a} minutes.`, `I will take the bread out after ${a} minutes.`, `All right, I will take the bread out after ${a} minutes.`], get: { bread: 2 } }, { en: [`I will wait ${b} minutes.`, `I will take the bread out after ${b} minutes.`, `All right, I will take the bread out after ${b} minutes.`], ...no('בן כבר מריח משהו שרוף. היום התנור עובד אחרת, וצריך להוציא את הלחם בזמן שהוא אמר.') }, { en: ['No bread today.', 'I see. Then we will not bake bread today.', 'I see, so there will be no bread until the oven is cold.'], ...no('בן מופתע. התנור חם במיוחד, וזה דווקא טוב. צריך רק לשים לב לזמן.') }], { he: 'בן קורא לך מתוך המאפייה. אם הלחם הראשון יצא טוב, שתי כיכרות יחכו לך במחסן.' });
  }
  const cost = (g, day) => GOODS[g].cost + ((plan(day).dear || []).includes(g) ? 2 : 0);
  function news(day, h) {
    const p = plan(day), next = plan(day + 1), w = p.want.filter(g => GOODS[g].day <= day), dear = (next.dear || [])[0], out = [];
    out.push({ en: { sun: ['Sun today.', 'It is a sunny day today.', 'The sun is out this morning, and it will stay with us until the evening.'], cloud: ['Clouds today. It is cold.', 'It is a cold and cloudy day.', 'It is cloudy and quite cold this morning, but the rain will wait until tomorrow.'], rain: ['Rain today!', 'It is raining today. Take an umbrella.', 'It has been raining since last night, and it will not stop before tomorrow.'] }[p.sky][h - 1] });
    const E = day > 6 && { ship: ['A big ship is here!', 'A big ship is in the harbour today.', 'A big ship reached the harbour before sunrise, and its men are already on their way to the street.'], school: ['The school children come today.', 'The school children will visit the street today.', 'The school children are coming to visit the street today, and children are always hungry.'], storm: ['A storm comes tonight.', 'There will be a storm tonight.', 'Old Dan says that a storm is on its way, and he is never wrong about the weather.'] }[p.event]; if (E) out.push({ en: E[h - 1], tag: 'event' });
    if (w.length) { const a = list(w.map(g => ['apple', 'applecake', 'honeycake'].includes(g) ? GOODS[g].many : bare(g))); out.push({ en: [`People want ${a} today.`, `Today many people want to buy ${a}.`, `Everybody on the street is asking for ${a} today, and some people will even pay more.`][h - 1], tag: 'want', g: w }); }
    if (dear) { const g = GOODS[dear].key, n = cost(dear, day + 1); out.push({ en: [`Tomorrow: ${g}, ${coins(n)}.`, `Tomorrow ${g} will cost ${coins(n)}. Buy it today.`, `Little ${g} came to the harbour this week, so from tomorrow the price goes up to ${coins(n)}. Those who need ${g} should buy it today.`][h - 1], tag: 'dear', g: [dear] }); }
    return out;
  }
  // הזמנה מתוך תוכנית היום. no: מה המזמין ביקש דווקא לא לקבל
  function order(day, i, tier = 1) { const o = plan(day, tier).orders[i]; if (!o) return null; const items = o[1].map(([g, n, c]) => ({ id: idOf(g, c), n })), sum = items.reduce((a, x) => a + split(x.id).G.price * x.n, 0); return { i, who: o[0], items, by: o[2] * 60, no: o[3], pay: Math.round(sum * (1.35 + (PLAN[day] ? 0 : .05 * (tier - 1)))) + 2 }; }
  function orderText(o, h) { // מחזיר שורות, כדי שאפשר יהיה לסמן את השורה שלא נקראה
    const items = o.items.map(x => amount(x.id, x.n)), A = S.ASK[o.who], by = hour(o.by / 60), no = o.no && (split(o.no).c ? name(o.no, 2) : ['tea', 'soap', 'bread', 'honey'].includes(o.no) ? bare(o.no) : name(o.no, 2));
    if (h === 1) return [{ en: cap(S.PEOPLE[o.who].en) + '.' }, ...o.items.map(x => ({ en: cap(`${bare(x.id)}: ${num(x.n)}.`), id: x.id })), ...(no ? [{ en: `No ${no}!`, tag: 'no' }] : []), { en: `Time: ${by}.`, tag: 'by' }];
    if (h === 2) return [{ en: A.hi[0] }, { en: A.why[0] }, { en: `I need ${list(items)}.`, tag: 'items' }, ...(no ? [{ en: `I do not want ${no}.`, tag: 'no' }] : []), { en: `Please come before ${by} o'clock.`, tag: 'by' }];
    return [{ en: A.hi[1] }, { en: A.why[1] }, { en: `Could you please send me ${list(items)}?`, tag: 'items' }, ...(no ? [{ en: o.who === 'captain' ? `Please do not send ${no}, because we cannot keep them fresh at sea.` : `Last time I got ${no} by mistake, so please do not send ${no.endsWith('s') ? 'those' : 'that'} again.`, tag: 'no' }] : []), { en: `I must have everything by ${by} o'clock at the latest.`, tag: 'by' }];
  }

  /* ---- השוק: כל מוכר והתנאים שלו ---- */
  // when: 1 אם הסחורה מגיעה רק מחר. fee: תשלום נוסף שכתוב בסוף. bad: כמה מהיחידות שבורות
  function offers(day) {
    const out = [], add = (who, g, price, x = {}) => out.push({ k: out.length, who, g, price, ...x }), r = rnd('m' + day);
    for (const g of Object.keys(GOODS)) { if (!GOODS[g].cost || GOODS[g].day > day || g === 'wood') continue; add(['flour', 'sugar'].includes(g) ? 'miller' : 'farmer', g, cost(g, day)); if (g === 'flour' && day > 1 && cost(g, day) > 1) add('farmer', g, cost(g, day) - 1, { when: 1 }); }
    if (day > 2) { add('sam', 'wood', cost('wood', day)); add('farmer', 'wood', cost('wood', day) - 1, { when: 1 }); }
    if (day === 4) { add('finn', 'honey', 2, { fee: 5 }); add('finn', 'sugar', 1, { bad: 2 }); } if (day === 5) { add('finn', 'flour', 1, { fee: 6 }); add('finn', 'apple', 1, { bad: 3 }); } if (day > 6) add('finn', from(r, ['honey', 'flour', 'wood', 'tea']), 1, r() < .5 ? { fee: 4 + Math.floor(r() * 5) } : { bad: 2 + Math.floor(r() * 2) });
    return out.map((o, k) => ({ ...o, k }));
  }
  function offerText(o, h, fair) { // fair: מר פין אחרי סוף העלילה, שכבר לא מסתיר את השורה האחרונה
    const G = GOODS[o.g], g = G.key, p = coins(o.price), one = G.one, thing = one.includes(' of ') ? one.split(' of ')[0] : one, rest = ['egg', 'apple'].includes(o.g) ? G.many : g, are = rest === g ? 'is' : 'are', them = rest === g ? 'it' : 'them';
    const k = Object.keys(GOODS).indexOf(o.g) + (o.when ? 2 : 0), pitch = [`I am selling ${rest} at ${p} for each ${thing}, and you will not find better ${rest} in this harbour.`, `My ${rest} ${are} not the cheapest, but ${p} for each ${thing} is a fair price.`, `If you are looking for ${rest}, I ask for ${p} for each ${thing}.`, `Yesterday I asked for more, but today each ${thing} costs only ${p}, so take as much ${rest} as you need.`];
    if (rest === G.many) pitch[3] = `Yesterday I asked for more, but today each ${thing} costs only ${p}, so take as many ${rest} as you need.`;
    const out = [{ en: [`${cap(rest)}. ${cap(p)}.`, `${cap(rest)} ${are} ${p} ${rest === G.many ? 'each' : 'a ' + thing}.`, pitch[k % 4]][h - 1], tag: 'price' }];
    if (o.when) out.push({ en: ['Not today. Tomorrow!', `You cannot take ${them} today. ${cap(them)} ${are === 'is' ? 'comes' : 'come'} tomorrow.`, `The only problem is that the cart is late, so you will get ${them} tomorrow morning and not a minute before.`][h - 1], tag: 'when' });
    else if (o.who !== 'finn') out.push({ en: ['Take now.', `You can take ${them} now.`, `Pay now, and you can take ${them} with you.`][h - 1], tag: 'when' });
    if (o.who === 'finn') out.push({ en: (fair ? ['Read to the end, please!', 'Please read everything to the end before you pay me.', 'I have learned my lesson, so please read everything to the end before you pay me.'] : ['Very good! Very cheap!', 'It is so cheap, my friend! Everybody buys from me.', 'Look at that price, my friend! My poor mother cries when she hears how little I ask.'])[h - 1] });
    if (o.fee) out.push({ en: [`And ${num(o.fee)} coins for my boat.`, `You also pay ${num(o.fee)} coins for my boat.`, `Naturally, there are also ${num(o.fee)} coins to pay for the boat that brought ${them} here.`][h - 1], tag: 'fee' });
    if (o.bad) out.push({ en: [`${cap(num(o.bad))} are bad.`, `${cap(num(o.bad))} of them are bad. Sorry!`, `By the way, ${num(o.bad)} of them got wet in the storm and cannot be used, but who counts?`][h - 1], tag: 'bad' });
    return out;
  }
  // כמה חסר מסחורה מסוימת לכל מה שעוד מחכה היום, כדי שהמשחק יציע את הכמות לבד. מה שכבר במחסן מנוכה
  function short(st, g) {
    const have = { ...st.goods }, need = {}, want = (id, n) => { const k = Math.min(have[id] || 0, n); have[id] = (have[id] || 0) - k; n -= k; if (!n) return; const { g } = split(id), R = RECIPES[g]; if (!R) { need[g] = (need[g] || 0) + n; return; } const t = Math.ceil(n / batch(st, g)); have[id] += t * batch(st, g) - n; for (const [u, m] of Object.entries(R.use)) want(u, m * t); };
    plan(st.day, st.tier).orders.forEach((_, i) => { if (!st.orders[i]) order(st.day, i, st.tier).items.forEach(x => { if (open(st).includes(split(x.id).g)) want(x.id, x.n); }); }); if (!need[g] && open(st).includes('bread')) want('bread', (have.bread || 0) + 1); return need[g] || 0;
  }
  const total = (o, n) => n * o.price + (o.fee || 0), gets = (o, n) => Math.max(0, n - (o.bad || 0));

  /* ---- הלקוחות בדוכן ---- */
  const forSale = st => open(st).filter(g => GOODS[g].price), stock = (st, g) => Object.entries(st.goods).filter(([id, n]) => n > 0 && split(id).g === g).map(x => x[0]);
  function crowd(st) { const left = Math.max(0, Math.floor((TIME.end - st.min) / 60)); return clamp(2 + Math.ceil(left / 2) + Math.min(3, Math.floor(st.rep / 6)) + ['lamps', 'flowers'].filter(b => has(st, b)).length + (has(st, 'houses') ? 2 : 0) + (has(st, 'rooms') ? 2 : 0) + (st.sign === st.day ? 2 : 0), 3, has(st, 'rooms') ? 14 : 12); }
  // לקוח אחד: מה הוא רוצה ומה הוא אומר. rush: גובה המחיר שהוא מוכן לשלם
  function guest(st, i, h) {
    const r = rnd(`g${st.day}/${i}`), W = plan(st.day).want, all = forSale(st).filter(g => g !== 'table'), inStock = all.filter(g => stock(st, g).length), hot = inStock.filter(g => W.includes(g));
    const g = hot.length && r() < .5 ? from(r, hot) : inStock.length && r() < .85 ? from(r, inStock) : from(r, all), G = GOODS[g], colors = stock(st, g).map(x => split(x).c), c = G.color ? (colors.length && r() < .8 ? from(r, colors) : from(r, Object.keys(COLORS))) : undefined, id = idOf(g, c), have = st.goods[id] || 0, n = have ? 1 + Math.floor(r() * Math.min(have, G.price > 5 ? 2 : 4)) : 1;
    const hot2 = W.includes(g), level = st.price[g] || 0, walks = level > 0 && !hot2 && r() < .6, hint = h > 2 && !c && S.HINTS[g] && r() < .6, look = Math.floor(r() * 6);
    const many = amount(id, n), en = h === 1 ? `${cap(many)}, please.` : hint ? `${S.HINTS[g]} ${n === 1 ? 'One is enough.' : `I will take ${num(n)}, please.`}` : h === 2 ? from(r, [`Can I have ${many}, please?`, `I want ${many}, please.`, `Hello! ${cap(many)}, please.`]) : from(r, [`Good afternoon. I would like ${many}, if you still have any.`, `My neighbour told me about this shop. Could I please have ${many}?`, `I am in a hurry, so just give me ${many}, please.`]);
    return { i, id, n, en, look, hint: !!hint, pay: priceOf(st, g) * n + (has(st, 'fountain') ? 1 : 0), walks, no: ['Too much! Goodbye.', `${cap(coins(priceOf(st, g)))}? That is too much for me.`, `${cap(coins(priceOf(st, g)))}? I am sorry, but I can find it for less at another place.`][h - 1] };
  }
  // כל לקוח שני בא עם בקשה אחרת ולא כדי לקנות (city-asks.js). מי שעזר בלי טעות מקבל יותר
  const ask = (st, i, h) => { const look = Math.floor(rnd(`look${st.day}/${i}`)() * 6); return i % 2 ? Asks.ask({ day: st.day, i: i >> 1, look, h, built: st.built, rnd }) : null; }, THANKS = 4;
  function thank(st, clean) { const n = clean ? THANKS + Math.min(4, st.day >> 1) : 2; earn(st, n); st.rep++; if (!clean) st.sum.bad++; return n; }
  const priceOf = (st, g) => { const p = GOODS[g].price + (GOODS[g].at === 'grocery' && has(st, 'shelves') ? 1 : 0), l = st.price[g] || 0; return l > 0 ? p + Math.max(1, Math.round(p * .35)) : l < 0 ? p - Math.max(1, Math.round(p * .2)) : p; };
  // מה לא מתאים בין מה שהתבקש למה שניתן. מחזיר את המילים שלא נקראו נכון
  function compare(want, gave) {
    const out = [], G = Object.entries(gave).filter(x => x[1] > 0).map(x => x[0]), extra = G.filter(id => !want.some(w => w.id === id));
    for (const w of want) { if (gave[w.id] === w.n) continue; const { g, c } = split(w.id); if (gave[w.id] > 0) out.push({ id: w.id, why: 'n', key: num(w.n), got: num(gave[w.id]) }); else { const twin = c && extra.find(x => split(x).g === g); out.push(twin ? { id: w.id, why: 'color', key: c, got: split(twin).c } : { id: w.id, why: 'item', key: GOODS[g].key, got: extra[0] ? bare(extra[0]) : '' }); } }
    if (!out.length) extra.forEach(x => out.push({ id: x, why: 'extra', key: '', got: bare(x) })); return out;
  }
  const keysOf = items => [...new Set(items.flatMap(x => { const { c, G } = split(x.id); return [G.key, G.also, c, num(x.n)]; }).filter(Boolean))];

  /* ---- מצב המשחק ---- */
  const fresh = (run = 1) => ({ v: 1, run, day: 1, step: 'open', min: TIME.start, coins: 40, rep: 0, goods: {}, due: [], orders: {}, built: [], books: [], price: {}, sign: 0, help: [], once: [], tall: {}, ch: 0, heard: 0, tier: 1, rank: 0, jobs: [], ed: [], drawer: 0, mk: null, past: [], adj: { r: 0, l: 0, w: 0 }, row: { r: 0, l: 0, w: 0 }, sum: { in: 0, out: 0, sold: 0, sent: 0, bad: 0, solo: 0 }, pages: 0, at: 0 });
  // מה שמגיע מהקובץ נבדק כאן. מה שלא במבנה המוכר לא נכנס
  function load(x, deep = true) {
    if (!x || typeof x !== 'object' || x.v !== 1) return null; const s = fresh(), int = (v, a, b, d) => Number.isInteger(v) && v >= a && v <= b ? v : d, okId = i => { const { g, c, G } = split(String(i)); return Object.hasOwn(GOODS, g) && (G.color ? Object.hasOwn(COLORS, c) : c === undefined); };
    s.run = int(x.run, 1, 1e6, 1); s.day = int(x.day, 1, 1e5, 1); s.step = ['open', 'work', 'stall', 'close', 'sum'].includes(x.step) ? x.step : 'open'; s.min = int(x.min, TIME.start, TIME.end, TIME.start); s.coins = int(x.coins, 0, 1e7, 0); s.rep = int(x.rep, 0, 1e6, 0); s.sign = int(x.sign, 0, 1e5, 0); s.pages = int(x.pages, 0, 99, 0); s.at = int(x.at, 0, 1e9, 0); s.guest = int(x.guest, 0, 99, 0); s.many = int(x.many, 0, 14, 0); s.ch = int(x.ch, 0, S.CHAPTER.length, 0); s.heard = int(x.heard, 0, 1e5, 0); s.tier = int(x.tier, 0, 4, 1); s.rank = int(x.rank, 0, RANKS.length - 1, rankOf(s.rep)); s.jobs = Press.load(x.jobs); s.ed = Press.load(x.ed); s.drawer = int(x.drawer, 0, 1e5, 0); s.mk = Market.load(x.mk);
    for (const [k, v] of Object.entries(x.goods || {})) if (okId(k) && int(v, 1, 9999, 0)) s.goods[k] = v; s.due = (Array.isArray(x.due) ? x.due : []).filter(d => d && okId(d.id) && int(d.n, 1, 9999, 0) && int(d.day, 1, 1e5, 0)).map(d => ({ id: d.id, n: d.n, day: d.day }));
    for (const [k, v] of Object.entries(x.orders || {})) if (/^\d$/.test(k) && ['done', 'late'].includes(v)) s.orders[k] = v; s.built = (Array.isArray(x.built) ? x.built : []).filter(b => Object.hasOwn(BUILD, b)); s.books = (Array.isArray(x.books) ? x.books : []).filter(b => Object.hasOwn(RECIPES, b));
    for (const [k, v] of Object.entries(x.price || {})) if (Object.hasOwn(GOODS, k) && GOODS[k].price && [-1, 0, 1].includes(v)) s.price[k] = v; s.help = (Array.isArray(x.help) ? x.help : []).filter(w => typeof w === 'string' && w.length < 60).slice(-20); s.once = (Array.isArray(x.once) ? x.once : []).filter(w => /^[hxprv][a-z0-9]{1,10}$/.test(w)).slice(-120);
    for (const k of 'rlw') { if (int(x.tall?.[k], 1, 3, 0)) s.tall[k] = x.tall[k]; s.adj[k] = int(x.adj?.[k], -2, 2, 0); s.row[k] = int(x.row?.[k], -9, 9, 0); } for (const k of Object.keys(s.sum)) s.sum[k] = int(x.sum?.[k], 0, 1e7, 0); if (deep) s.past = (Array.isArray(x.past) ? x.past : []).slice(0, KEEP).map(p => load(p, false)).filter(Boolean); return s;
  }
  /* ---- כמה רחובות: מי שמתחיל מהיום הראשון שומר את הרחוב הקודם בתוך השמירה (past), ויכול לחזור אליו. run עולה בכל מעבר, ולכן המעבר האחרון קובע גם במחשב אחר ---- */
  const KEEP = 4, begun = st => st.day > 1 || st.step !== 'open', away = st => { const { past, ...s } = structuredClone(st); return { ...s, past: [] }; };
  const crowded = st => begun(st) && st.past.length >= KEEP ? st.past.reduce((a, p) => p.day < a.day || p.day === a.day && p.rep < a.rep ? p : a) : null; // הרחוב שיפנה מקום כשאין יותר: הכי פחות מתקדם
  const moved = (st, to, past) => ({ ...to, run: st.run + 1, past: begun(st) ? [away(st), ...past] : past });
  const restart = st => { const out = crowded(st), s = fresh(); s.adj = { ...st.adj }; s.row = { ...st.row }; return moved(st, s, st.past.filter(p => p !== out)); }; // הגובה של הטקסטים הוא של הילד ולא של הרחוב
  const back = (st, i) => st.past[i] ? moved(st, away(st.past[i]), st.past.filter((_, k) => k !== i)) : st;
  /* ---- דרגת הרחוב: עולה עם המוניטין, ובכל עלייה הסוחרים אוספים מתנה ---- */
  const RANKS = [[0, 'רחוב נטוש'], [20, 'רחוב שמתעורר'], [60, 'רחוב שמדברים עליו'], [120, 'רחוב מבוקש'], [200, 'רחוב המסחר'], [300, 'גאוות הנמל'], [430, 'רחוב מפורסם'], [600, 'לב העיר'], [820, 'שער הים'], [1100, 'רחוב של אגדה']];
  const rankOf = rep => RANKS.findLastIndex(x => rep >= x[0]), ranked = st => { const n = rankOf(st.rep); if (n <= st.rank) return 0; const g = 10 * n; st.rank = n; st.coins += g; return g; }; // המתנה שהתקבלה עכשיו
  /* ---- ההמשך של העלילה, אחרי היום השישי: ch כמה פרקים הסתיימו, ו-heard היום שבו נשמעה הפתיחה של הפרק הנוכחי ---- */
  const chapter = st => st.day > 6 && st.ch < S.CHAPTER.length ? S.CHAPTER[st.ch] : null, talks = st => S.DAYS[st.day] ? S.DAYS[st.day].open : chapter(st) && (!st.heard || st.heard === st.day) ? chapter(st).open : visit(st.day).lines; // מה אומרים הבוקר
  const square = st => st.day > 6 && st.ch >= S.CHAPTER.length; // השוק הגדול נפתח כשהסיפור של הרחוב נגמר
  const closing = st => S.DAYS[st.day] ? S.DAYS[st.day].close : chapter(st) && st.heard && has(st, 'press') ? chapter(st).close : []; // הערב. הפרק ממתין עד שבית הדפוס עובד
  const ended = st => { if (chapter(st) && st.heard && has(st, 'press')) { st.ch++; st.heard = 0; } };
  // מצב סביר בתחילת יום מסוים, לניסיון של ההורה
  function sample(day) { const st = fresh(); st.day = day; st.built = Object.keys(BUILD).filter(b => BUILD[b].story && BUILD[b].day < day); st.books = Object.keys(RECIPES).filter(g => GOODS[g].day < day); st.coins = 40 + 15 * (day - 1); st.rep = 12 * (day - 1); st.rank = rankOf(st.rep); if (day > 6) { st.pages = 6; st.ch = Math.min(S.CHAPTER.length, day - 7); } return st; }
  const fair = d => { const st = sample(14); st.step = 'work'; st.mk = Market.load({ d, way: d > 3 ? 'partner' : '', map: d > 2 ? ['cloth', null, 'fruit', null, 'spice', null, 'pots', null] : null }); return st; }; // יום בשוק הגדול, לניסיון של ההורה
  // עד גרסה 1.10 השמירות היו רק שורות ביומן התשובות. הכי מתקדמת קובעת
  const newer = (a, b) => a.run - b.run || a.day - b.day || a.at - b.at;
  function last(log) { let best = null; for (const e of log) if (e.k === 'city' && e.i === 'save') { let s = null; try { s = load(JSON.parse(e.save)); } catch { /* שורה פגומה */ } if (s && (!best || newer(s, best) >= 0)) best = s; } return best; }

  const add = (st, id, n) => { st.goods[id] = (st.goods[id] || 0) + n; if (st.goods[id] <= 0) delete st.goods[id]; }, spend = (st, n) => { st.coins -= n; st.sum.out += n; }, earn = (st, n) => { st.coins += n; st.sum.in += n; };
  const pass = (st, m) => { st.min = Math.min(TIME.end, st.min + m); };
  const canWork = (st, m) => st.min + m <= TIME.end - 60; // שעה אחרונה נשמרת לדוכן
  function buy(st, o, n) { spend(st, total(o, n)); const k = gets(o, n); if (k) { if (o.when) st.due.push({ id: o.g, n: k, day: st.day + 1 }); else add(st, o.g, k); } return k; }
  // מתכון. put: מה הוכנס. מחזיר את מה שלא התאים, או רשימה ריקה
  function wrongs(g, put, time, steps) {
    const R = RECIPES[g], out = []; for (const id of new Set([...Object.keys(R.use), ...Object.keys(put)])) if ((put[id] || 0) !== (R.use[id] || 0)) out.push(R.use[id] ? put[id] ? { key: num(R.use[id]), got: num(put[id]), id } : { key: GOODS[id].key, got: '', id } : { key: '', got: bare(id), id });
    if (R.time && time !== R.time) out.push({ key: '', got: String(time), id: 'time' }); if (R.steps && steps.join() !== R.steps.join()) out.push({ key: '', got: steps.join(' '), id: 'steps' }); return out;
  }
  const batch = (st, g) => RECIPES[g].out + (GOODS[g].at === 'bakery' && has(st, 'oven') ? 2 : 0), minutes = (st, g) => has(st, GOODS[g].at === 'bakery' ? 'mixer' : 'saw') ? 25 : GOODS[g].at === 'bakery' ? TIME.bake : TIME.work;
  const most = (st, g) => Math.min(...Object.entries(RECIPES[g].use).map(([id, n]) => Math.floor((st.goods[id] || 0) / n)));
  function make(st, g, color, times = 1, bad = false, put = RECIPES[g].use) { for (const [id, n] of Object.entries(put)) add(st, id, -n * times); pass(st, minutes(st, g) * times); const n = bad ? Math.floor(RECIPES[g].out / 3) : batch(st, g) * times; if (n) add(st, idOf(g, color), n); if (!bad && !st.books.includes(g)) st.books.push(g); return n; }
  // משלוח: בלי טעות הסחורה נמסרת. עם טעות הארגז חוזר, עבר זמן, ואפשר לתקן ולשלוח שוב
  function send(st, o, gave) {
    const bad = compare(o.items, gave); if (bad.length) { pass(st, TIME.send); st.sum.bad++; return { bad }; }
    const late = st.min > o.by; pass(st, has(st, 'cart') ? 15 : TIME.send); for (const x of o.items) add(st, x.id, -x.n); const pay = late ? Math.ceil(o.pay * .6) : o.pay; earn(st, pay); st.orders[o.i] = late ? 'late' : 'done'; st.sum.sent++; st.rep += late ? 1 : 3; return { bad, pay, late };
  }
  function serve(st, G, gave, quick) { // לקוח בדוכן
    const bad = compare([{ id: G.id, n: G.n }], gave); if (bad.length) { st.sum.bad++; return { bad }; } add(st, G.id, -G.n); const tip = quick ? 1 : 0; earn(st, G.pay + tip); st.sum.sold += G.n; st.rep++; return { bad, pay: G.pay, tip };
  }
  const solo = (st, n) => { earn(st, n); st.sum.solo += n; }, tag = t => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); }; // תוספת למי שהבין לבד, וסימן קצר לכל טקסט
  /* ---- מה עושים עכשיו ---- */
  // הצעד הבא של היום: do מה עושים, at לאן הולכים, ו-g או i הסחורה או ההזמנה. more: ההזמנות מאחורינו, וזה בשביל הדוכן. st.once זוכר איזו הזמנה כבר נקראה (r) ואיזה מתכון כבר נפתח (v)
  function towards(st, id, n, top = id) { // הצעד הראשון בדרך אל n יחידות. null: כבר יש. no: היום זה לא אפשרי
    const { g, G } = split(id), R = RECIPES[g], miss = n - (st.goods[id] || 0); if (miss <= 0) return null;
    if (!open(st).includes(g)) return BUILD[G.at] && BUILD[G.at].day <= st.day && st.coins >= BUILD[G.at].cost ? { do: 'open', at: G.at, g } : { no: 1 }; if (!R) return st.coins >= cost(g, st.day) * miss && st.min + TIME.buy <= TIME.end - 60 ? { do: 'buy', at: 'market', g, top } : { no: 1 };
    const known = st.books.includes(g); if (!known && !st.once.includes('v' + g)) return { do: 'read', at: G.at, g }; const k = known ? Math.ceil(miss / batch(st, g)) : 1;
    let first = null; for (const [u, m] of Object.entries(R.use)) { const x = towards(st, u, m * k, id); if (x?.no) return x; first ||= x; } return first || (canWork(st, minutes(st, g)) ? { do: 'make', at: G.at, g } : { no: 1 });
  }
  function next(st) {
    const left = plan(st.day, st.tier).orders.map((_, i) => order(st.day, i, st.tier)).filter(o => !st.orders[o.i] && canWork(st, TIME.send)), unread = left.find(o => !st.once.includes('r' + o.i)); if (unread) return { do: 'orders', at: 'orders', i: unread.i };
    for (const o of left) { let x = null; for (const z of o.items) { const y = towards(st, z.id, z.n); if (y?.no) { x = y; break; } x ||= y; } if (!x) return { do: 'send', at: 'orders', i: o.i }; if (!x.no) return { ...x, i: o.i }; }
    if (st.day > 6 && !has(st, 'press') && st.heard && st.coins >= BUILD.press.cost) return { do: 'open', at: 'press' }; if (has(st, 'press') && st.jobs.some(j => !j.ok) && canWork(st, Press.TIME)) return { do: 'print', at: 'press' };
    const have = forSale(st).reduce((a, g) => a + stock(st, g).reduce((b, id) => b + st.goods[id], 0), 0); if (have < 8 && st.min < 14 * 60) { const x = towards(st, 'bread', (st.goods.bread || 0) + 1); if (x && !x.no) return { ...x, more: 1 }; }
    return have ? { do: 'stall', at: 'stall' } : { do: 'end', at: 'stall' };
  }
  const build = (st, b) => { spend(st, BUILD[b].cost); st.built.push(b); };
  const offerBuild = st => Object.keys(BUILD).filter(b => !BUILD[b].story && BUILD[b].day <= st.day && !has(st, b) && (!BUILD[b].at || has(st, BUILD[b].at)));
  function nextDay(st) {
    if (st.day > 6) { const all = plan(st.day, st.tier).orders.length; st.tier = clamp(st.tier + (st.sum.sent >= all && st.sum.bad < 3 ? 1 : st.sum.sent < all - 1 || st.sum.bad > 7 ? -1 : 0), 0, 4); } // יום מוצלח מביא מחר יותר עבודה, ויום קשה פחות
    st.ed = st.jobs.filter(j => j.ok); st.jobs = []; st.day++; st.step = 'open'; st.min = TIME.start; st.orders = {}; st.sum = { in: 0, out: 0, sold: 0, sent: 0, bad: 0, solo: 0 }; st.once = []; st.tall = {}; st.guest = 0; st.many = 0; for (const d of st.due.filter(d => d.day <= st.day)) add(st, d.id, d.n); const got = st.due.filter(d => d.day <= st.day); st.due = st.due.filter(d => d.day > st.day); return got;
  }
  // עבודה שנגמרה בבית הדפוס
  function printed(st, k, job, clean) { const n = Press.pay(job, clean) + (has(st, 'paper') ? 3 : 0); st.jobs[k].ok = 1; earn(st, n); st.rep++; pass(st, Press.TIME); return n; }
  // מי שנשאר בלי כסף ובלי סחורה מקבל עבודה קטנה, כדי שאף פעם לא נתקעים
  const broke = st => st.coins < 8 && !forSale(st).some(g => stock(st, g).length);
  function chore(st) { earn(st, 12); pass(st, 60); }

  /* ---- גובה האנגלית ---- */
  const level = (st, s, stage) => clamp((stage <= 2 ? 1 : stage <= 6 ? 2 : 3) + st.adj[s], 1, 3);
  function learned(st, s, ok, stage) { // ארבע הצלחות ברצף מעלות גובה, ושתי טעויות ברצף מורידות
    const h = level(st, s, stage); st.row[s] = ok ? Math.max(0, st.row[s]) + 1 : Math.min(0, st.row[s]) - 1; if (st.row[s] >= 4 && h < 3) { st.adj[s]++; st.row[s] = 0; return 1; } if (st.row[s] <= -2 && h > 1) { st.adj[s]--; st.row[s] = 0; return -1; } return 0;
  }
  function sign(st, h) { const g = [...plan(st.day).want, ...Object.keys(S.SIGNS)].find(g => S.SIGNS[g] && open(st).includes(g)); return { g, en: S.SIGNS[g][h - 1][0], he: S.SIGNS[g][h - 1][1] }; }
  return { RANKS, rankOf, ranked, chapter, talks, square, closing, ended, visit, press: Press, NUM, COLORS, GOODS, RECIPES, STEPS, BUILD, TIME, PLAN, story: S, rnd, split, idOf, heName, heCount, heLack, heAgree, HEB, num, coins, amount, bare, clock, hour, has, open, plan, cost, news, order, orderText, offers, offerText, total, gets, forSale, stock, crowd, guest, priceOf, compare, keysOf, fresh, KEEP, begun, crowded, restart, back, load, sample, fair, last, newer, add, pass, canWork, buy, wrongs, batch, minutes, most, make, send, serve, ask, thank, short, build, offerBuild, printed, nextDay, towards, next, broke, chore, level, learned, sign, spend, earn, solo, tag };
});
