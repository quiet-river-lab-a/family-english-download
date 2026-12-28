// משחק העיר: הציור. כל מה שרואים ברחוב הוא ציור מתיקיית city. הקוד מניח אותם במקום, ומוסיף אור, צל, עשן, גשם ומצלמה.
// הרחוב הקבוע מצויר לתמונה אחת ברזולוציה של המסך, ומעליו קנבס של מה שזז
const CityArt = (() => {
  'use strict';
  const W = 1500, H = 900, X0 = 640, Y0 = 190; // שטח הציור, ונקודת האפס של הרשת
  const iso = (u, v, z = 0) => [X0 + (u - v) * 32, Y0 + (u + v) * 16 - z];
  const LIGHT = [186, 530]; // המגדלור, על אי קטן מול הרחוב
  const poly = (c, pts, fill) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = fill; c.fill(); };
  const oval = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); };

  /* ---- הציורים ---- */
  // הקבצים ב-city/ וב-pics.js נוצרים בכלים שב-tools/city. חפץ שאין לו ציור לא מופיע, וציור שעוד לא נטען מופיע כשהוא מגיע.
  const art = {}, waits = new Set(); let loaded = 0;
  const get1 = n => { if (!art[n] && (n === 'ground' || CITY_PICS[n])) { const i = new Image(); art[n] = { i, ok: false }; i.onload = () => { art[n].ok = true; loaded++; waits.forEach(f => f()); }; i.src = `city/${n}.webp`; } return art[n]; };
  const load = () => { for (const n of ['ground', ...Object.keys(CITY_PICS)]) if (!n.startsWith('scene')) get1(n); };
  const has = n => art[n]?.ok && CITY_PICS[n];
  // מניח ציור כך שהנקודה ax, ay שבו (בין אפס לאחת) יושבת ב-x, y
  const put = (c, n, x, y, w, ax = .5, ay = 1) => { const P = has(n); if (P) c.drawImage(art[n].i, x - w * ax, y - w * P[1] / P[0] * ay, w, w * P[1] / P[0]); return P; };
  // מקומות במידות של ציור המבנה, ביחס לפינה הקרובה שלו: כמה מוקטן מבנה, מרכז השלט, אור בחלונות וראש הארובה
  const SIZE = .311, SIGN = { bakery: [-8, -299, 132], grocery: [-10, -304, 132], carpentry: [-3, -322, 164] }, GLOW = [[-225, -215, 130], [-265, -530, 80], [-75, -490, 80], [238, -530, 80], [238, -300, 80]], POT = { bakery: [-185, -985], carpentry: [-150, -978] };
  function house(c, [x, y], b, ruin) {
    const n = (b === 'houses' ? 'house' : b) + (ruin ? '-ruin' : '-new'), P = has(n); if (!P) return; const [w, h, cx, cy] = P, s = SIGN[b];
    c.save(); c.translate(x, y); c.scale(SIZE, SIZE); poly(c, [[0, 0], [363, -182], [657, -94], [391, 63]], 'rgba(30,40,20,.2)'); poly(c, [[-357, -169], [0, 9], [363, -175], [363, -153], [0, 31], [-357, -147]], 'rgba(30,40,20,.35)'); c.drawImage(art[n].i, -cx, -cy, w, h);
    if (s && !ruin) { c.fillStyle = '#ffedc2'; c.font = '700 32px Fredoka, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.shadowColor = '#3a1c0a'; c.shadowBlur = 4; c.fillText(SIGNS[b], ...s); } c.restore();
  }
  // הדוכן, ועליו הסחורות שהשחקן הכין למכירה
  const STALL = iso(11.4, 8.5), WIDE = 166;
  function stall(put, st) {
    const [x, y] = STALL; if (!put('stall', x, y, WIDE, .687)) return; const at = (q, z) => [x + (q - .687) * WIDE, y - (1 - z) * WIDE * 1.243], ids = Object.keys(st?.goods || {}).filter(id => City.split(id).G.price && st.goods[id] > 0).slice(0, 5);
    ids.forEach((id, i) => { const t = ids.length > 1 ? i / (ids.length - 1) : .5, q = .2 + t * .4; for (const [dx, dz] of [[.13, -.055], [0, 0]]) { const p = at(q + dx, .625 + t * .1 + dz); put('g-' + id, p[0], p[1] + 4, 29); } });
  }
  // המגדלור: lit אחד הוא אור בחלונות, ושניים הוא הפנס הגדול
  const TOWER = 214, LAMP = [LIGHT[0], LIGHT[1] - 187];
  function glow(c, x, y, q, a) { c.save(); c.globalCompositeOperation = 'lighter'; const z = c.createRadialGradient(x, y, 1, x, y, q); z.addColorStop(0, `rgba(255,190,90,${a})`); z.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = z; c.fillRect(x - q, y - q, q * 2, q * 2); c.restore(); }
  function lighthouse(c, lit) { const [x, y] = LIGHT; c.save(); c.translate(x, y + 30); c.scale(1, .42); const g = c.createRadialGradient(0, 0, 80, 0, 0, 132); g.addColorStop(0, 'rgba(225,245,248,.55)'); g.addColorStop(1, 'rgba(225,245,248,0)'); oval(c, 0, 0, 132, 132, g); c.restore(); put(c, 'lighthouse', x, y, TOWER, .4994, .7994); if (lit) for (const z of [57, 94, 129]) glow(c, x - 12, y - z, 13, .75); if (lit > 1) glow(c, ...LAMP, 30, .95); }
  

  const SIGNS = { bakery: 'BAKERY', grocery: 'GROCERY', carpentry: 'CARPENTER' }, PLOT = { bakery: 0, grocery: 1, carpentry: 2, houses: 3 }, at = b => iso(5.05 + PLOT[b] * 6, 4.65); // הפינה הקרובה של כל מבנה
  const up = (p, z) => [p[0], p[1] - z];
  // הנקודות שאפשר ללחוץ עליהן, במידות הציור
  const SPOTS = { bakery: up(at('bakery'), 170), grocery: up(at('grocery'), 170), carpentry: up(at('carpentry'), 170), houses: up(at('houses'), 170), stall: up(STALL, 192), market: iso(16.7, 10.4, 60), light: up(LIGHT, 200), orders: iso(3, 6.5, 84) };

  function base(st, night, sky, k) { // כל מה שלא זז, k פיקסלים לכל יחידת ציור
    const cv = Object.assign(document.createElement('canvas'), { width: Math.round(W * k), height: Math.round(H * k) }), c = cv.getContext('2d', { alpha: false }); c.scale(k, k); c.imageSmoothingQuality = 'high';
    c.fillStyle = '#7fa04a'; c.fillRect(0, 0, W, H); if (art.ground?.ok) c.drawImage(art.ground.i, 0, 0, W, H); lighthouse(c, st.pages > 5 ? 2 : st.day > 3 ? 1 : 0);
    for (const b of Object.keys(PLOT)) house(c, at(b), b, !st.built.includes(b)); if (st.built.includes('flowers')) for (const u of [.9, 3.6, 6.9, 9.6, 12.9, 15.6, 18.9]) put(c, 'planter', ...iso(u + .4, 6), 46);
    put(c, 'crates', ...iso(17, 10.8), 116); put(c, 'board', ...iso(3, 6.7), 62);
    if (sky !== 'sun') { c.fillStyle = sky === 'rain' ? 'rgba(48,72,92,.34)' : 'rgba(80,98,108,.2)'; c.fillRect(0, 0, W, H); }
    if (night) { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#3d4f86'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; for (const b of Object.keys(PLOT)) if (st.built.includes(b)) for (const [x, y, q] of GLOW) glow(c, at(b)[0] + x * SIZE, at(b)[1] + y * SIZE, q * SIZE * 1.35, .42); if (st.built.includes('lamps') && has('lamp')) for (const u of LAMPS) glow(c, ...iso(u, LANE, 118), 110, .7); if (st.day > 3) glow(c, LIGHT[0], LIGHT[1] - 94, 60, .5); if (st.pages > 5) glow(c, ...LAMP, 70, .9); }
    return cv;
  }
  const LAMPS = [-1.2, 6.2, 14.6, 20.5], LANE = 8.85;

  /* ---- אנשים ---- */
  // העוברים והשבים הם crowd-1 עד crowd-6. הציורים פונים שמאלה, והופכים אותם כשהולכים ימינה
  const FOLK = 6, whoIs = who => typeof who === 'number' ? 'crowd-' + (who % FOLK + 1) : who;
  // גברת גולד מצוירת עם הבן שלה. בתמונה קטנה רואים רק אותה
  const CLOSE = { gold: [0, .63] };
  function portrait(cv, name, t = 0) {
    const who = whoIs(name), k = Math.min(3, Math.max(2, devicePixelRatio || 1)), w = cv.clientWidth || 150, h = cv.clientHeight || 170, P = has(who); if (cv.width !== w * k) { cv.width = w * k; cv.height = h * k; } const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h);
    if (!P) { get1(who)?.i.addEventListener('load', () => cv.isConnected && portrait(cv, name, t), { once: true }); return; }
    const [a, z] = w < 150 && CLOSE[who] || [0, 1], sw = P[0] * (z - a), q = Math.max(w / sw, Math.min(h / P[1], w / sw)), sh = Math.min(P[1], h / q); c.imageSmoothingQuality = 'high'; c.drawImage(art[who].i, P[0] * a, 0, sw, sh, 0, h - sh * q, w, sh * q);
  }
  // סמל של סחורה: ציור בשם g- והמזהה שלה. רהיט בלי צבע מופיע בלבן
  const icon = id => `city/g-${CITY_PICS['g-' + id] ? id : id + '.white'}.webp`;

  /* ---- הקנבס שזז ---- */
  // המצלמה: גוררים את הרחוב, ומתקרבים בגלגלת או בכפתורים. בשיחה היא נוסעת לבד למקום שבו מדברים (get().look).
  // מודד את עצמו: כשהמחשב לא עומד בקצב, הרחוב עובר לתצוגה חסכונית עם פחות אנשים, פחות גשם ובלי נסיעות מצלמה
  function stage(el, get) {
    const back = el.querySelector('.cback'), front = el.querySelector('.cmove'), c = front.getContext('2d'); load(); let raf = 0, prev = 0, slow = 0, eco = false, last = 0, dead = false, key = '', cv, w = 1, h = 1, d = 1, low = 1, cam = null, user = null, drag = null, settled = 0; const still = matchMedia('(prefers-reduced-motion: reduce)').matches, folk = Array.from({ length: FOLK }, (_, i) => ({ who: 'crowd-' + (i + 1), u: 1 + i * 3.4, v: 5.9 + i * 1.7 % 2.6, d: i % 2 ? 1 : -1, q: .4 + i % 3 * .12 })), drops = Array.from({ length: 170 }, () => [Math.random() * W, Math.random() * H, .7 + Math.random() * .6]), cups = {};
    const clamp = q => { const z = Math.max(low, Math.min(low * 2.4, q.z)), mx = w / 2 / z, my = h / 2 / z; return { z, x: Math.max(mx, Math.min(W - mx, q.x)), y: Math.max(my, Math.min(H - my, q.y)) }; };
    const HOME = [720, 365, 1.2], goal = () => { const f = get().look; if (!f || !SPOTS[f]) return clamp(user); const p = SPOTS[f], z = low * (f === 'stall' ? 1.5 : 1.9); return clamp({ z, x: p[0], y: p[1] + (h / 2 - (f === 'stall' ? 84 : h * .36)) / z }); };
    // תמונה מוקטנת מוכנה מראש, חדה יותר ומהירה יותר מהקטנה בכל פעם
    const small = (n, px) => { const P = has(n); if (!P) return null; px = Math.min(P[1], Math.max(8, Math.round(px))); const dark = get().night, o = cups[n]; if (o && o.dark === dark && (o.px === px || !settled)) return o.s; const s = Object.assign(document.createElement('canvas'), { height: px, width: Math.max(1, Math.round(px * P[0] / P[1])) }), z = s.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(art[n].i, 0, 0, s.width, s.height); if (dark) { z.globalCompositeOperation = 'multiply'; z.fillStyle = '#4a5c94'; z.fillRect(0, 0, s.width, s.height); z.globalCompositeOperation = 'destination-in'; z.drawImage(art[n].i, 0, 0, s.width, s.height); } cups[n] = { s, px, dark }; return s; };
    const quick = (n, x, y, w1, ax = .5, ay = 1) => { const P = has(n), s = P && small(n, w1 * P[1] / P[0] * cam.z * d); if (s) c.drawImage(s, x - w1 * ax, y - w1 * P[1] / P[0] * ay, w1, w1 * P[1] / P[0]); return s; };
    function figure(n, x, y, tall, t, flip = 1, walk = 0) { const s = small(n, tall * cam.z * d), P = has(n); if (!s) return; const q = tall * P[0] / P[1], step = walk ? Math.abs(Math.sin(t * 5)) * 1.5 : 0; oval(c, x + 2, y - 2, q * .4, tall * .055, 'rgba(0,20,20,.28)'); c.save(); c.translate(x, y - step); c.scale(flip, 1); if (walk) c.rotate(Math.sin(t * 5) * .018); const b = walk ? tall : tall * (1 + Math.sin(t * 1.7) * .004); c.drawImage(s, -q / 2, -b, q, b); c.restore(); }
    function pins() { const goal = document.querySelector('#cgoal:not([hidden])')?.getBoundingClientRect(); // תווית לא מסתתרת מאחורי לוח המשימות
      el.querySelectorAll('[data-spot]').forEach(b => { const p = SPOTS[b.dataset.spot], half = b.offsetWidth / 2 + 8; let x = Math.max(half, Math.min(w - half, w / 2 + (p[0] - cam.x) * cam.z)), y = Math.max(120, Math.min(h - 14, h / 2 + (p[1] - cam.y) * cam.z)); if (goal && y - b.offsetHeight < goal.bottom && x - half < goal.right) x = goal.right + half; b.style.left = x + 'px'; b.style.top = y + 'px'; }); }
    function fit() { const nw = el.clientWidth, nh = el.clientHeight; if (nw !== w || nh !== h || !cam) { w = nw; h = nh; d = Math.min(2, devicePixelRatio || 1); low = Math.max(w / 1290, h / 800); user = clamp(user ? { ...user } : { x: HOME[0], y: HOME[1], z: low * HOME[2] }); cam = goal(); for (const z of [back, front]) { z.width = Math.round(w * d); z.height = Math.round(h * d); } key = ''; settled = 1; } pins(); }
    function travel(dt) { // מקרב את המצלמה אל היעד
      const g = goal(), far = Math.hypot(g.x - cam.x, g.y - cam.y) * cam.z + Math.abs(g.z / cam.z - 1) * 400; if (far < .6) { if (!settled) { cam = g; settled = 1; key = ''; pins(); } return; } settled = 0; const k = still || eco || drag ? 1 : 1 - Math.exp(-dt * 5.5); cam = { x: cam.x + (g.x - cam.x) * k, y: cam.y + (g.y - cam.y) * k, z: cam.z * (g.z / cam.z) ** k }; pins();
    }
    function paint() {
      const s = get(), k = [s.st.built.join(), s.night, s.sky, s.st.day, s.st.pages, loaded].join('|'), res = Math.min(3, cam.z * d), now = [k, cam.x, cam.y, cam.z, w, h, d].join(); if (now === key) return; key = now; if (cv?.key !== k || settled && !drag && Math.abs(cv.res / res - 1) > .02) { cv = base(s.st, s.night, s.sky, res); cv.key = k; cv.res = res; }
      const z = back.getContext('2d', { alpha: false }), q = cv.width / W, sw = w / cam.z, sh = h / cam.z; z.imageSmoothingQuality = 'high'; z.drawImage(cv, (cam.x - sw / 2) * q, (cam.y - sh / 2) * q, sw * q, sh * q, 0, 0, back.width, back.height);
    }
    function frame(now) {
      if (dead) return; raf = requestAnimationFrame(frame); if (!el.isConnected) return stop(); const gap = eco ? 80 : settled ? 32 : 15; if (now - last < gap - 4) return; const dt = Math.min(.12, (now - last) / 1000 || 0); if (last && !document.hidden && settled) { slow = slow * .95 + (now - last > gap + 26 ? 1 : 0) * .05; if (slow > .6 && now - prev > 4000) eco = true; } prev ||= now; last = now; draw(now / 1000, dt);
    }
    function draw(t, dt) {
      const s = get(); travel(dt); paint(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, front.width, front.height); const q = d * cam.z; c.setTransform(q, 0, 0, q, d * w / 2 - cam.x * q, d * h / 2 - cam.y * q); const n = Math.min(folk.length, 2 + s.st.built.length), items = [];
      const mist = s.sky === 'rain', bob = Math.sin(t * 1.1) * 2.4, sea = (n, x, y, W1) => { c.save(); c.translate(x, y + bob); c.rotate(Math.sin(t * .8) * .008); if (has(n)) oval(c, W1 * .02, -W1 * .1, W1 * .44, W1 * .13, 'rgba(6,40,70,.4)'); quick(n, 0, 0, W1); c.restore(); }; if (s.ship) sea('ship', 420, 800, 330); if (s.boat) sea(CITY_PICS.boat ? 'boat' : 'ship', 500, 770, 190);
      if (s.st.built.includes('lamps')) for (const u of LAMPS) items.push([LANE + u, () => quick('lamp', ...iso(u, LANE), 34, .5, .985)]);
      if (s.st.built.includes('fountain')) items.push([8.2, () => quick('fountain', ...iso(.5, 7.7, -34), 128)]); if (s.stall) items.push([19, () => stall(quick, s.st)]);
      if (!mist || !eco) for (const f of folk.slice(0, eco ? Math.min(n, 3) : n)) if (!s.actors?.some(a => whoIs(a.who) === f.who)) { if (!s.night || f.d > 0) { if (!still) f.u += f.d * f.q * dt; if (f.u > 25) f.d = -1; if (f.u < -5) f.d = 1; items.push([f.u + f.v, () => figure(f.who, ...iso(f.u, f.v), 84, t + f.q * 9, f.d > 0 ? -1 : 1, still ? 0 : 1)]); } }
      for (const a of s.actors || []) items.push([a.u + a.v, () => figure(whoIs(a.who), ...iso(a.u, a.v), 90, t + a.u)]);
      items.sort((a, b) => a[0] - b[0]).forEach(x => x[1]());
      for (const b of Object.keys(POT)) if (s.st.built.includes(b)) for (let i = 0; i < 4; i++) { const q = (t * .22 + i / 4) % 1; c.globalAlpha = .34 * (1 - q); oval(c, at(b)[0] + POT[b][0] * SIZE + q * 30 + Math.sin(t + i) * 4, at(b)[1] + POT[b][1] * SIZE - q * 74, 6 + q * 15, 6 + q * 15, s.night ? '#a8b0c8' : '#fff'); } c.globalAlpha = 1;
      if (!s.night && !mist) for (let i = 0; i < 4; i++) { const x = (t * (26 + i * 5) + i * 420) % (W + 200) - 100; quick('gull', x, 330 + i * 95 + Math.sin(t + i * 2) * 16, 40 + i % 2 * 8); }
      if (s.st.pages > 5 && s.night) { const a = Math.sin(t * .5) * .7 + .3; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(...LAMP); c.rotate(a); const g = c.createLinearGradient(0, 0, 620, 0); g.addColorStop(0, 'rgba(255,230,150,.55)'); g.addColorStop(1, 'rgba(255,230,150,0)'); poly(c, [[0, -5], [620, -70], [620, 70], [0, 5]], g); c.restore(); }
      if (mist) { c.strokeStyle = 'rgba(210,232,245,.45)'; c.lineWidth = 1.2; c.beginPath(); for (const p of eco ? drops.slice(0, 60) : drops) { if (!still) { p[1] = (p[1] + 620 * p[2] * dt) % H; p[0] = (p[0] - 110 * dt + W) % W; } c.moveTo(p[0], p[1]); c.lineTo(p[0] - 4, p[1] + 17 * p[2]); } c.stroke(); }
    }
    // הזזה והתקרבות. הנקודה שמתחת לסמן נשארת במקומה
    function zoom(k, px = w / 2, py = h / 2) { if (get().look) return; const a = clamp(user), z = Math.max(low, Math.min(low * 2.4, a.z * k)); user = clamp({ z, x: a.x + (px - w / 2) * (1 / a.z - 1 / z), y: a.y + (py - h / 2) * (1 / a.z - 1 / z) }); }
    el.addEventListener('wheel', e => { e.preventDefault(); const r = el.getBoundingClientRect(); zoom(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .002), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    front.addEventListener('pointerdown', e => { if (get().look || e.button) return; drag = { x: e.clientX, y: e.clientY, u: clamp(user) }; front.setPointerCapture(e.pointerId); front.classList.add('grab'); });
    front.addEventListener('pointermove', e => { if (drag) user = clamp({ z: drag.u.z, x: drag.u.x - (e.clientX - drag.x) / drag.u.z, y: drag.u.y - (e.clientY - drag.y) / drag.u.z }); });
    for (const n of ['pointerup', 'pointercancel']) front.addEventListener(n, () => { drag = null; front.classList.remove('grab'); });
    const ro = new ResizeObserver(() => { fit(); draw(last / 1000 || 0, 0); }), stop = () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); waits.delete(fresh); }, fresh = () => { for (const n in cups) delete cups[n]; draw(last / 1000 || 0, 0); }; waits.add(fresh); ro.observe(el); fit(); draw(0, 0); raf = requestAnimationFrame(frame);
    return { stop, fit, zoom, redraw() { key = ''; draw(last / 1000 || 0, 0); }, get eco() { return eco; } };
  }
  return { stage, portrait, icon, scene: n => CITY_PICS['scene-' + n] ? `city/scene-${n}.webp` : '', SPOTS };
})();
