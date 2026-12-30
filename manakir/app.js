{
const WEB = 'web' in document.documentElement.dataset; window.VER = document.documentElement.dataset.v || '';
const $ = i => document.getElementById(i), { SHAPES, ARTS, FIN, clamp, mix } = NAIL, { make, forNail, title, sub, MOODS } = DESIGNS, cv = $('cv'), cx = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`), canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c };
const COLORS = '#ffffff #f7f0ea #f1ddd3 #edd3c8 #e8c6b8 #dfb5a5 #d3a08e #c08a76 #f7d5da #f2c4cb #e58f9f #d96c84 #d6336c #a80f52 #c3132b #a50f26 #8e0f24 #74091c #4c0a18 #3a0813 #ff7f6b #f08a5d #e2683c #c9481f #f2c14e #e5a13c #e8bd62 #d9a08f #d3d5da #9b9ba6 #55555f #1c1c21 #0b0b0d #efe3cf #c9a98a #a87a5c #8d5f45 #6f4531 #4a2c1f #2b1a14 #d8ecc9 #9dbd9a #7f9478 #46604a #1d4d3a #10332a #bfe9e6 #63c5c4 #17858c #123047 #bcd3ea #7ea3cf #3c78d8 #27488f #142349 #e2d4ee #cbb3e0 #a886c9 #7a58a6 #2a1f4a'.split(' ');
const ROOMN = { window: 'Window', sky: 'Outdoors', salon: 'Salon', studio: 'Studio' }, PATS = { all: 'All nails', two: 'Two nails', one: 'One nail' };

/* ---- state ---- */
let photo, clean, nails = [], des = { shape: 'almond', len: .3, c: ['#8e0f24', '#ffffff', '#e8bd62'], finish: 'gloss', art: 'foil', pat: 'one', sheer: 0, seed: 58 }, own = {}, sel = -1, slot = 0, hist = [], light = { x: -.3, y: -.5 }, env = { k: 1, t: [1, 1, 1], skin: [215, 170, 148], grain: .01, soft: 1 }, room = 'window', hide = false, fix = false, adding = false, real = false, stamp = 0;
/* a word is spelled across the hand in reading order, whichever hand it is; the thumb joins only when the word is long enough to need it */
const spell = (d, n, N = nails) => {
  if (d.art != 'letter') return d; const t = [...(d.txt || NAIL.WORD)], on = { one: [3], two: [2, 3] }[d.pat], H = N.filter(m => (m.h || 0) == (n.h || 0)), A = H.filter(m => m.f || m.loose), c = A.reduce((s, m) => s + Math.cos(m.a), 0), s = A.reduce((z, m) => z + Math.sin(m.a), 0);
  const way = /[\u0590-\u08ff]/.test(t[0]) ? -1 : 1, side = m => (m.y * c - m.x * s) * way, thumb = m => m.loose ? Math.cos(m.a - Math.atan2(s, c)) < .6 : !m.f, long = t.length < 2 || t.length > H.filter(m => !thumb(m)).length;
  const k = H.filter(m => on ? on.includes(m.f) : long || !thumb(m)).sort((a, b) => side(a) - side(b)).indexOf(n), ch = t.length < 2 ? t[0] : t[k]; return k < 0 || !ch ? { ...d, art: 'none' } : { ...d, txt: ch }
};
const cur = () => sel >= 0 && own[sel] || des, wear = (n, i) => own[i] || spell(forNail(des, n.f), n);
const push = () => { hist.push(JSON.stringify([des, own, nails])); if (hist.length > 60) hist.shift(); $('undo').disabled = false };
function set(p, quiet) { if (!quiet) push(); if (sel >= 0) own[sel] = { ...cur(), ...(own[sel] ? {} : { txt: spell(des, nails[sel]).txt }), pat: 'all', acc: 0, ...p }; else { des = { ...des, ...p }; own = {} } dirty(); if (!quiet) sync() }
const say = (t, ms = 5000) => { $('msg').textContent = t; $('msg').hidden = !t; clearTimeout(say.t); if (ms) say.t = setTimeout(() => $('msg').hidden = true, ms) };

/* ---- read the photo's own light, focus and grain, so the polish belongs to it ---- */
const lm = p => p[0] * .3 + p[1] * .59 + p[2] * .11;
function readLight() {
  stamp++; const w = photo.width, h = photo.height, s = 320 / Math.max(w, h), c = canvas(w * s, h * s), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(photo, 0, 0, c.width, c.height);
  const D = g.getImageData(0, 0, c.width, c.height).data, px = (x, y) => { x = clamp(x * s | 0, 0, c.width - 1); y = clamp(y * s | 0, 0, c.height - 1); const i = (y * c.width + x) * 4; return [D[i], D[i + 1], D[i + 2]] };
  let gx = 0, gy = 0, sk = [0, 0, 0], n = 0;
  for (const N of nails) { const u = [Math.cos(N.a), Math.sin(N.a)], q = [-u[1], u[0]], at = (a, b) => px(N.x + q[0] * a * N.W + u[0] * b * N.W, N.y + q[1] * a * N.W + u[1] * b * N.W);
    for (const b of [-.35, -.7, -1.05]) { const l = lm(at(-.38, b)), r = lm(at(.38, b)), m = at(0, b); gx += q[0] * (r - l) / (r + l + 20); gy += q[1] * (r - l) / (r + l + 20); m.forEach((v, i) => sk[i] += v); n++ } }
  if (!n) sk = [205, 160, 138]; else { sk = sk.map(v => v / n); gx /= n; gy /= n; const m = Math.hypot(gx, gy), t = clamp(m * 9, 0, 1), d = m ? [gx / m, gy / m] : [0, -1]; light = { x: mix(-.3, d[0] * .6, t), y: mix(-.5, d[1] * .6, t) } }
  let a = [0, 0, 0]; for (let i = 0; i < D.length; i += 16) { a[0] += D[i]; a[1] += D[i + 1]; a[2] += D[i + 2] } const M = (a[0] + a[1] + a[2]) / 3 || 1, l = lm(sk) / 255;
  /* colour of the light: skin and the whole scene lean the same way under a warm or cool lamp */
  const typ = [1.2, .97, .83], sm = (sk[0] + sk[1] + sk[2]) / 3 || 1, t = a.map((v, i) => clamp(Math.pow(sk[i] / sm / typ[i], .65) * Math.pow(v / M, .14), .74, 1.22)), g0 = t[0] * .3 + t[1] * .59 + t[2] * .11, fx = photo.getContext('2d', { willReadFrequently: true }), nz = [], all = [];
  for (const N of nails) { const u = [Math.cos(N.a), Math.sin(N.a)], q = [-u[1], u[0]], R = Math.ceil(N.W * 1.3), X = Math.round(N.x - R), Y = Math.round(N.y - R), I = fx.getImageData(X, Y, 2 * R, 2 * R).data, L = (x, y) => { x = clamp(x - X | 0, 0, 2 * R - 1); y = clamp(y - Y | 0, 0, 2 * R - 1); const i = (y * 2 * R + x) * 4; return I[i] * .3 + I[i + 1] * .59 + I[i + 2] * .11 }, wd = [];
    for (const b of [-.25, -.4]) for (const s of [-1, 1]) { let pv = null, mg = 0, lo = 255, hi = 0; for (let k = N.W * .3; k < N.W * 1.15; k++) { const v = L(N.x + q[0] * k * s + u[0] * b * N.W, N.y + q[1] * k * s + u[1] * b * N.W); if (pv !== null) mg = Math.max(mg, Math.abs(v - pv)); pv = v; lo = Math.min(lo, v); hi = Math.max(hi, v) } if (hi - lo > 45 && mg) wd.push((hi - lo) / mg) } wd.sort((a, b) => a - b); N.soft = wd.length ? wd[wd.length >> 2] * .5 : 0; if (N.soft) all.push(N.soft);
    for (let i = 0; i < 40; i++) { const x = N.x - u[0] * N.W * (.35 + i % 8 * .04), y = N.y - u[1] * N.W * (.35 + (i >> 3) * .05); nz.push(Math.abs(L(x, y) - (L(x - 1, y) + L(x + 1, y) + L(x, y - 1) + L(x, y + 1)) / 4)) } }
  nz.sort((a, b) => a - b); all.sort((a, b) => a - b); const mid = all.length ? all[all.length >> 1] : 1; for (const N of nails) N.soft = clamp(N.soft || mid, 1, Math.max(1, N.W / 30));
  env = { skin: sk, k: clamp(.6 + .62 * l, .58, 1.06), t: t.map(v => v / g0), hc: t.map(v => Math.pow(v / g0, .6)), grain: clamp((nz[nz.length >> 1] || 0) / 255 * 2.4, .006, .05) };
  PLATE.pose(nails); clean = PLATE.clean(photo, nails, env.grain); if (GLN.ok) GLN.setPhoto(clean, photo);
  /* what the photo shows on each bare nail: broad light and shade for every polish, fine texture for sheer ones */
  const beds = []; for (const N of nails) { N.low = 0; if (N.polished) continue; const w = 24, h = 28, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }), k = w / N.W, kh = h / N.L, u = [Math.cos(N.a), Math.sin(N.a)], q = [-u[1], u[0]]; g.imageSmoothingQuality = 'high'; g.setTransform(q[0] * k, u[0] * kh, q[1] * k, u[1] * kh, w / 2 - (q[0] * N.x + q[1] * N.y) * k, -(u[0] * N.x + u[1] * N.y) * kh); g.drawImage(photo, 0, 0); const d = g.getImageData(0, 0, w, h).data, l = new Float32Array(w * h), cm = [0, 0, 0]; for (let i = 0; i < l.length; i++) l[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11 + 8;
    const blur = (s, R) => { const t = new Float32Array(s.length), z = new Float32Array(s.length); for (const [A, B, dx, dy] of [[s, t, 1, 0], [t, z, 0, 1]]) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let r = -R; r <= R; r++) m += A[clamp(y + r * dy, 0, h - 1) * w + clamp(x + r * dx, 0, w - 1)]; B[y * w + x] = m / (2 * R + 1) } return z }, lo = blur(blur(l, 4), 4), md = [...lo].sort((a, b) => a - b)[lo.length >> 1], o = new Uint8Array(w * h * 2);
    for (let i = 0; i < l.length; i++) { o[i * 2] = clamp(Math.pow(lo[i] / md, .9), .66, 1.25) * 127.5; o[i * 2 + 1] = clamp(l[i] / lo[i], .8, 1.22) * 127.5 } for (let y = 6; y < 20; y++) for (let x = 7; x < 17; x++) for (let j = 0; j < 3; j++) cm[j] += d[(y * w + x) * 4 + j] / 140; beds.push(cm); lows.set(N, { a: o, w, h }) }
  env.bed = beds.length ? [0, 1, 2].map(i => beds.map(b => b[i]).sort((a, b) => a - b)[beds.length >> 1]) : sk.map((v, i) => clamp(v * [1.1, 1.02, 1.04][i] + 6, 0, 252))
}
const lows = new WeakMap, envOf = n => ({ ...env, light, soft: n.soft || 1, bedOk: !n.polished, low: lows.get(n) });
const paintNail = (g, n, d, Z, S) => GLN.ok ? GLN.draw(g, n, d, n.f, envOf(n), Z, S) : NAIL.plain(g, n, d, n.f, env, Z);
/* photo, then nails, through whatever transform g already has; Z = its scale */
function hand(g, Z, pickD, S = 1.4, near) { nails.map((n, i) => [n, i]).sort((a, b) => a[0].y - b[0].y).forEach(([n, i]) => { if (!near || near(n)) paintNail(g, n, pickD(n, i), Z, S) }) }

/* ---- the big picture ---- */
const V = { s: 1, x: 0, y: 0, whole: false, free: false }; let layer = canvas(1, 1), LT = null, raf, need = 1, anim;
const dirty = () => { need = 1; tick() }, tick = () => { raf ||= requestAnimationFrame(() => { raf = 0; paint() }) };
const reach = (n, i) => NAIL.total({ b: n.L / (n.W / Math.cos(n.phi || 0)) }, wear(n, i)) * n.W / Math.cos(n.phi || 0);
function bounds(L, m) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [n, i] of L) for (const t of [0, reach(n, i)]) { const x = n.x + Math.cos(n.a) * t, y = n.y + Math.sin(n.a) * t; a = Math.min(a, x - n.W * m); b = Math.min(b, y - n.W * m); c = Math.max(c, x + n.W * m); d = Math.max(d, y + n.W * m) } return [a, b, c - a, d - b] }
function goal(w, h, p) {
  const top = 50 * p, bot = 74 * p, ah = h - top - bot, pw = photo.width, ph = photo.height, L = nails.map((n, i) => [n, i]), one = sel >= 0 && !V.whole, b = V.whole || !L.length || adding ? [0, 0, pw, ph] : bounds(one ? [L[sel]] : L, one ? 1.05 : .62), cover = Math.max(w / pw, h / ph);
  let s = V.whole || !L.length || adding ? Math.min(w / pw, h / ph) : Math.min(w / b[2], ah / b[3]); if (!V.whole && L.length && !adding) { const W = L.map(q => q[0].W).sort((a, b) => a - b)[L.length >> 1]; s = Math.max(s, cover < s * 1.9 ? cover : s * 1.35); s = Math.min(s, (one ? 150 : 92) * p / W) }
  const all = V.whole || !L.length || adding, put = (o, len, full, lo, room, max) => { const t = lo + (room - len * s) / 2 - o * s; return max * s >= full ? clamp(t, full - max * s, 0) : all ? (full - max * s) / 2 : clamp(t, Math.min(0, full - max * s), Math.max(0, full - max * s)) }; return { s, x: put(b[0], b[2], w, 0, w, pw), y: all ? put(0, ph, h, 0, h, ph) : put(b[1], b[3], h, top, ah, ph) }
}
function compose(w, h) {
  if (layer.width != w || layer.height != h) layer = canvas(w, h); const g = layer.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); backdrop(g, w, h); g.setTransform(V.s, 0, 0, V.s, V.x, V.y); g.imageSmoothingQuality = 'high'; g.drawImage(clean, 0, 0); const m = 2.6; hand(g, V.s, wear, 1.45, n => { const x = n.x * V.s + V.x, y = n.y * V.s + V.y, r = n.W * V.s * m * 1.4; return x > -r && y > -r && x < w + r && y < h + r }); LT = { ...V }; need = 0
}
let bd; function backdrop(g, w, h) { if (V.x <= 0 && V.y <= 0 && V.x + photo.width * V.s >= w && V.y + photo.height * V.s >= h) return; if (bd?.of != photo) { bd = canvas(20, 26); bd.of = photo; const q = bd.getContext('2d'); q.imageSmoothingQuality = 'high'; const z = canvas(120, 156); z.getContext('2d').drawImage(photo, 0, 0, 120, 156); q.drawImage(z, 0, 0, 20, 26) } g.imageSmoothingEnabled = true; g.drawImage(bd, 1, 1, 18, 24, 0, 0, w, h); g.fillStyle = '#120a0a70'; g.fillRect(0, 0, w, h) }
function paint() {
  if (!photo || LIVE.on) return; const r = cv.getBoundingClientRect(), p = Math.min(2.5, devicePixelRatio || 1); if (!r.width) return; const w = Math.round(r.width * p), h = Math.round(r.height * p); if (cv.width != w || cv.height != h) { cv.width = w; cv.height = h; V.free = false; need = 1 } V.p = p;
  if (anim) { const t = clamp((performance.now() - anim.t) / 300, 0, 1), e = 1 - (1 - t) ** 3; for (const k of ['s', 'x', 'y']) V[k] = mix(anim.a[k], anim.b[k], e); if (t >= 1) { anim = null; need = 1 } else tick() } else if (!V.free && !drag) { const g = goal(w, h, p); if (Math.abs(g.s - V.s) + Math.abs(g.x - V.x) + Math.abs(g.y - V.y) > .5) { Object.assign(V, g); need = 1 } }
  const moving = anim || pan; if (need && !moving) compose(w, h);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingQuality = 'high';
  if (hide) { backdrop(cx, w, h); cx.setTransform(V.s, 0, 0, V.s, V.x, V.y); cx.drawImage(photo, 0, 0) }
  else if (LT && (LT.s != V.s || LT.x != V.x || LT.y != V.y)) { backdrop(cx, w, h); cx.setTransform(V.s, 0, 0, V.s, V.x, V.y); cx.drawImage(clean, 0, 0); const k = V.s / LT.s; cx.setTransform(k, 0, 0, k, V.x - LT.x * k, V.y - LT.y * k); cx.drawImage(layer, 0, 0) }
  else cx.drawImage(layer, 0, 0);
  cx.setTransform(V.s, 0, 0, V.s, V.x, V.y); const L = p / V.s;
  if (fix) nails.forEach((n, i) => { const H = handles(n); cx.strokeStyle = i == sel ? '#fff' : '#ffffff90'; cx.lineWidth = (i == sel ? 2 : 1.3) * L; cx.beginPath(); cx.moveTo(...H.base); cx.lineTo(...H.tip); cx.moveTo(...H.l); cx.lineTo(...H.r); cx.stroke(); if (i == sel) for (const k of ['base', 'tip', 'l', 'r']) { cx.beginPath(); cx.arc(...H[k], 9 * L, 0, 7); cx.fillStyle = k == 'base' || k == 'tip' ? '#b0122c' : '#fff'; cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 2 * L; cx.stroke() } });
  if (adding && adding.a) { cx.strokeStyle = '#b0122c'; cx.lineWidth = 4 * L; cx.beginPath(); cx.moveTo(...adding.a); cx.lineTo(...adding.b); cx.stroke() }
}
/* glide to where the picture should now sit */
function reframe() { V.free = false; if (!photo) return; const g = goal(cv.width, cv.height, V.p || 1); if (still || !LT) { Object.assign(V, g); dirty(); return } anim = { t: performance.now(), a: { s: V.s, x: V.x, y: V.y }, b: g }; tick() }
new ResizeObserver(() => { need = 1; tick() }).observe($('stage'));
const handles = n => { const u = [Math.cos(n.a), Math.sin(n.a)], q = [-u[1], u[0]], m = [n.x + u[0] * n.L * .5, n.y + u[1] * n.L * .5]; return { base: [n.x, n.y], tip: [n.x + u[0] * n.L, n.y + u[1] * n.L], l: [m[0] - q[0] * n.W / 2, m[1] - q[1] * n.W / 2], r: [m[0] + q[0] * n.W / 2, m[1] + q[1] * n.W / 2] } };

/* ---- touching the picture: tap a nail, drag to look around, pinch to come closer ---- */
const spot = e => { const r = cv.getBoundingClientRect(), p = V.p || 1; return [(e.clientX - r.left) * p, (e.clientY - r.top) * p] }, pt = e => { const s = spot(e); return [(s[0] - V.x) / V.s, (s[1] - V.y) / V.s] };
const hit = p => { let b = -1, bd = 1e9; nails.forEach((n, i) => { const t = reach(n, i), u = [Math.cos(n.a), Math.sin(n.a)], k = clamp((p[0] - n.x) * u[0] + (p[1] - n.y) * u[1], 0, t), d = Math.hypot(p[0] - n.x - u[0] * k, p[1] - n.y - u[1] * k); if (d < Math.max(n.W * .62, 20 * (V.p || 1) / V.s) && d < bd) { bd = d; b = i } }); return b };
let drag, pan; const fingers = new Map;
cv.onpointerdown = e => {
  const p = pt(e); cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, spot(e)); if (fingers.size == 2) { drag = null; const [a, b] = [...fingers.values()]; pan = { two: true, d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v: { ...V }, moved: true }; return }
  if (adding) { adding = { a: p, b: p }; return }
  if (fix && sel >= 0) { const H = handles(nails[sel]); let k, bd = 26 * V.p / V.s; for (const h of ['tip', 'base', 'l', 'r']) { const d = Math.hypot(H[h][0] - p[0], H[h][1] - p[1]); if (d < bd) { bd = d; k = h } } if (!k && hit(p) == sel) k = 'move'; if (k) { push(); drag = { k, p }; V.free = true; return } }
  pan = { at: spot(e), v: { ...V }, moved: false }
};
cv.onpointermove = e => {
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, spot(e)); if (adding && adding.a) { adding.b = pt(e); tick(); return }
  if (drag) { const p = pt(e), n = nails[sel], H = handles(n), dx = p[0] - drag.p[0], dy = p[1] - drag.p[1]; drag.p = p; drag.did = true;
    if (drag.k == 'move') { n.x += dx; n.y += dy } else if (drag.k == 'tip' || drag.k == 'base') { const o = drag.k == 'tip' ? H.base : p, t = drag.k == 'tip' ? p : H.tip, l = Math.hypot(t[0] - o[0], t[1] - o[1]); if (l > 8) { n.x = o[0]; n.y = o[1]; n.a = Math.atan2(t[1] - o[1], t[0] - o[0]); n.L = l } } else { const m = [n.x + Math.cos(n.a) * n.L / 2, n.y + Math.sin(n.a) * n.L / 2]; n.W = Math.max(6, 2 * Math.abs((p[0] - m[0]) * -Math.sin(n.a) + (p[1] - m[1]) * Math.cos(n.a))) } dirty(); return }
  if (!pan) return; const v = pan.v, lim = () => { const w = cv.width, h = cv.height, W = photo.width * V.s, H = photo.height * V.s; V.x = W > w ? clamp(V.x, w - W - w * .2, w * .2) : clamp(V.x, 0, w - W); V.y = H > h ? clamp(V.y, h - H - h * .2, h * .2) : clamp(V.y, 0, h - H) };
  if (pan.two) { const [a, b] = [...fingers.values()]; if (!b) return; const k = clamp(Math.hypot(a[0] - b[0], a[1] - b[1]) / pan.d, .2, 6), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = clamp(v.s * k, Math.min(cv.width / photo.width, cv.height / photo.height) * .9, 6 * V.p), q = s / v.s; V.s = s; V.x = m[0] - (pan.m[0] - v.x) * q; V.y = m[1] - (pan.m[1] - v.y) * q; V.free = true; lim(); tick(); return }
  const s = spot(e), dx = s[0] - pan.at[0], dy = s[1] - pan.at[1]; if (!pan.moved && Math.hypot(dx, dy) < 7 * V.p) return; pan.moved = true; anim = null; V.free = true; V.x = v.x + dx; V.y = v.y + dy; lim(); tick()
};
cv.onpointerup = cv.onpointercancel = e => {
  fingers.delete(e.pointerId); const q = pan; if (q && !fingers.size) { pan = null; if (q.moved) { need = 1; tick(); return } if (e.type == 'pointerup') { const i = hit(pt(e)); if (i != sel || !fix) { sel = i == sel ? -1 : i; sync(); reframe(); need = 1 } } return } if (q) return;
  if (drag) { const d = drag; drag = null; if (!d.did) hist.pop(); need = 1; tick(); return } if (!adding || !adding.a) return; const { a, b } = adding, l = Math.hypot(b[0] - a[0], b[1] - a[1]); adding = false;
  if (l < 12 / V.s) { say('Put your finger where the nail starts, at the skin, and drag to its end.'); adding = true; tick(); return }
  tick(); addNail(a, b, l)
};
async function addNail(a, b, l) {
  push(); const an = Math.atan2(b[1] - a[1], b[0] - a[0]); let n = null; try { n = await HAND.refine(photo, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, an, l / .68); if (n && n.L > l * .6 && n.L < l * 1.5) n = await HAND.trace(photo, n) || n; else n = null } catch { } n ||= { x: a[0], y: a[1], a: an, W: l * .8, L: l };
  nails.push({ x: n.x, y: n.y, a: n.a, W: n.W, L: n.L, t: n.t, polished: n.polished, f: nails.length % 5 }); sel = nails.length - 1; readLight(); say('Added. Drag the dots if it needs a small fix.'); sync(); reframe(); fresh()
}
function fixUI() { bars(); $('fixbar').innerHTML = `<button class="pill go" data-x="ok">Done</button><button class="pill" data-x="add">Add a nail</button>${sel >= 0 ? '<button class="pill" data-x="flip">Flip</button><button class="pill" data-x="del">Delete</button>' : ''}` }
$('fixbar').onclick = e => { const x = e.target.dataset.x; if (!x) return; if (x == 'ok') { fix = adding = false; sel = -1; readLight(); say(''); fresh() } if (x == 'add') { adding = true; sel = -1; say('Drag a line from where the nail starts, at the skin, to its end.', 0) } if (x == 'flip') { push(); const n = nails[sel]; n.x += Math.cos(n.a) * n.L; n.y += Math.sin(n.a) * n.L; n.a += Math.PI; n.t = null } if (x == 'del') { push(); nails.splice(sel, 1); own = Object.fromEntries(Object.entries(own).filter(([i]) => i != sel).map(([i, v]) => [i > sel ? i - 1 : i, v])); sel = -1 } fixUI(); sync(); need = 1; reframe() };
$('fix').onclick = () => { fix = true; say('Tap the nail you want to adjust, then move it or drag its dots.', 7000); fixUI(); sync(); reframe() };

/* ---- taking the photo ---- */
const busy = (t, s = '', p = 0) => { $('load').hidden = !t; $('lt').textContent = t; $('ls').textContent = s; $('lp').style.width = p * 100 + '%'; $('lp').parentNode.hidden = false; $('again').hidden = true };
let prog = 0; const warm = () => HAND.load(p => { prog = p; $('lp').style.width = p * 100 + '%' });
async function decode(blob) {
  let im; try { im = await createImageBitmap(blob, { imageOrientation: 'from-image' }) } catch { try { const i = new Image; i.src = URL.createObjectURL(blob); await i.decode(); im = i } catch { busy(''); say('This picture didn’t open. Try another one, saved as JPG.', 7000); return } }
  const w = im.width, h = im.height, s = Math.min(1, 1900 / Math.max(w, h)), c = canvas(w * s, h * s), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); im.close?.(); return c
}
async function use(blob) { busy('Getting your photo ready'); const c = await decode(blob); if (c) await look(c) }
async function look(c) {
  let res = { nails: [] }, err;
  try { busy('Finding your nails', prog < 1 ? 'The first time takes longer, because the AI has to download. Your photo stays on your device.' : 'Your photo stays on your device.', prog); await warm(); await new Promise(r => setTimeout(r, 40)); res = await HAND.find(c) } catch (e) { err = e; console.error(e) }
  if (err?.net) { busy('The internet dropped during the download', 'Your photo is still here.'); $('lp').parentNode.hidden = true; $('again').hidden = false; $('again').onclick = () => look(c); return }
  start(c, res.nails); real = true; bars(); busy(''); suit = nails.length ? SUITS.read(c, nails, res.slim) : null; me();
  if (nails.length) say(`Found ${nails.length} nail${nails.length > 1 ? 's' : ''}${suit ? ', and lined up designs that suit your hand' : ''}. If a nail is off, tap Adjust.`, 8000);
  else { fix = true; adding = true; say(err ? 'The AI didn’t run on this device. Mark your nails yourself: drag from where a nail starts to its end.' : 'No nails showed up. Photograph the back of your hand in brighter light, or mark them yourself: drag from where a nail starts to its end.', 0); fixUI(); sync(); reframe() }
}
let suit = null;
async function copyFrom(blob) {
  busy('Opening the picture'); const c = await decode(blob); if (!c) return; let r = { nails: [] }, err;
  try { busy('Copying the design', prog < 1 ? 'The first time takes longer, because the AI has to download.' : '', prog); await warm(); await nap(40); r = await HAND.find(c) } catch (e) { err = e; console.error(e) }
  if (err?.net) { busy('The internet dropped during the download'); $('lp').parentNode.hidden = true; $('again').hidden = false; $('again').onclick = () => copyFrom(blob); return }
  await nap(20); PLATE.pose(r.nails); const d = LIFT.copy(c, r.nails); busy('');
  if (d) return offer([d], 'The same design, on your hand. You can still change its shape, length and finish.');
  const p = LIFT.colours(c), ok = p.length ? WORDS.sets({ ok: 1, cols: p.slice(0, 2).map(h => [h]) }, 8) : []; ok.length ? offer(ok, `No nails in this picture, so here are its colors: ${[...new Set(p.map(DESIGNS.hue))].join(', ')}.`) : say('Nothing to copy in this picture. Try a clearer one.', 6000)
}
const nap = ms => new Promise(r => setTimeout(r, ms));
function start(c, N) { photo = c; nails = N; own = {}; sel = -1; hist = []; $('undo').disabled = true; fix = adding = false; Object.assign(V, { whole: false, free: false }); $('zoom').setAttribute('aria-pressed', false); light = { x: -.3, y: -.5 }; readLight(); LT = null; anim = null; fixUI(); sync(); dirty(); fresh() }
const touch = matchMedia('(pointer:coarse)').matches; let stream;
$('shoot').onclick = async () => { if (LIVE.on) await unlive(false);
  warm().catch(() => { }); if (touch || !navigator.mediaDevices?.getUserMedia) return $('cam').click();
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } }); $('vid').srcObject = stream; $('live').showModal(); await $('vid').play() } catch { say('The camera isn’t available here. Choose a photo from your device.', 6000); $('file').click() }
};
/* ---- live camera ---- */
const canLive = !!navigator.mediaDevices?.getUserMedia && !window.claude && !/Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance|Snapchat|; wv\)/i.test(navigator.userAgent), bars = () => { const l = LIVE.on; $('bar').hidden = fix || l; $('fixbar').hidden = !fix || l; $('livebar').hidden = !l; $('bar').classList.toggle('real', real || !canLive); $('shoott').textContent = real ? 'Retake' : canLive ? 'Take a photo' : 'Photo'; $('go').hidden = !canLive || real; $('go2').hidden = !canLive || !real || l; for (const i of ['undo', 'zoom', 'save']) $(i).hidden = l };
async function goLive() {
  if (LIVE.on) return; const eye = $('eye'); let st; warm().catch(() => { });
  try { st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } } }) } catch (e) { return say(e?.name == 'NotAllowedError' ? 'Allow the site to use your camera, then try again.' : 'The live camera isn’t available here. Take a photo instead.', 7000) }
  const off = () => { st.getTracks().forEach(t => t.stop()); eye.srcObject = null };
  try { busy('Starting the camera', prog < 1 ? 'The first time takes longer, because the AI has to download. The video stays on your device.' : 'The video stays on your device.', prog); eye.srcObject = st; await eye.play(); await warm(); await HAND.video(true) }
  catch (e) { console.error(e); off(); if (e?.net) { busy('The internet dropped during the download'); $('lp').parentNode.hidden = true; $('again').hidden = false; $('again').onclick = goLive } else { busy(''); say('The live camera didn’t start. Take a photo instead.', 7000) } return }
  busy(''); stream = st; sel = -1; fix = adding = false; anim = null; const r = cv.getBoundingClientRect(), p = Math.min(1.75, devicePixelRatio || 1); cv.width = Math.round(r.width * p); cv.height = Math.round(r.height * p); let tip = '';
  LIVE.start(eye, (G, N, env, slot) => {
    const w = cv.width, h = cv.height, s = Math.max(w / G.width, h / G.height), x = (w - G.width * s) / 2, y = (h - G.height * s) / 2; cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingQuality = 'medium'; cx.drawImage(G, x, y, G.width * s, G.height * s); cx.setTransform(s, 0, 0, s, x, y);
    if (env) for (const n of N.sort((a, b) => a.y - b.y)) GLN.ok ? GLN.draw(cx, n, spell(forNail(des, n.f), n, N), n.f, env, s, 1.05, slot(n.f)) : NAIL.plain(cx, n, spell(forNail(des, n.f), n, N), n.f, env, s);
    const t = !LIVE.hand ? 'Point the camera at the back of your hand, fingers apart.' : !N.length ? 'Come a little closer, and keep your nails in view.' : ''; if (t != tip) { tip = t; say(t, 0) }
  }); bars(); sync(); say('Point the camera at the back of your hand, fingers apart.', 0)
}
async function unlive(shot) {
  if (!LIVE.on) return; const eye = $('eye'); let c = null; if (shot && eye.videoWidth) { c = canvas(eye.videoWidth, eye.videoHeight); c.getContext('2d').drawImage(eye, 0, 0) }
  LIVE.stop(); stream?.getTracks().forEach(t => t.stop()); stream = null; eye.srcObject = null; say(''); cv.width = 1; bars(); if (c) busy('Finding your nails'); await nap(60); await HAND.video(false).catch(() => { }); if (c) await look(c); else { V.free = false; need = 1; dirty() }
}
$('go').onclick = $('go2').onclick = goLive; $('grab').onclick = () => unlive(true); $('off').onclick = () => unlive(false); document.addEventListener('visibilitychange', () => { if (document.hidden) unlive(false) });
const stop = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; $('vid').srcObject = null; if ($('live').open) $('live').close() };
$('noc').onclick = stop; $('live').addEventListener('close', () => stream && !LIVE.on && stop());
$('snap').onclick = () => { const v = $('vid'); if (!v.videoWidth) return; const c = canvas(v.videoWidth, v.videoHeight); c.getContext('2d').drawImage(v, 0, 0); stop(); c.toBlob(use, 'image/jpeg', .95) };
$('pick').onclick = () => { warm().catch(() => { }); $('file').click() };
for (const [i, go] of [['cam', use], ['file', use], ['ref', copyFrom]]) $(i).onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) go(f) }; $('lift').onclick = () => { warm().catch(() => { }); $('ref').click() };
$('stage').ondragover = e => e.preventDefault(); $('stage').ondrop = e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) use(f) };
const bf = v => () => { hide = v; $('before').classList.toggle('go', v); tick() }; $('before').onpointerdown = bf(true); for (const k of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) $('before').addEventListener(k, bf(false)); $('before').onkeydown = e => { if (e.key == ' ' || e.key == 'Enter') bf(true)() }; $('before').onkeyup = bf(false); $('before').oncontextmenu = e => e.preventDefault();
$('zoom').onclick = () => { V.whole = !V.whole; if (V.whole) sel = -1; $('zoom').setAttribute('aria-pressed', V.whole); $('zoom').setAttribute('aria-label', V.whole ? 'Zoom in on the nails' : 'Show the whole hand'); sync(); reframe() };
$('undo').disabled = true; $('undo').onclick = () => { const h = hist.pop(); if (!h) return; const was = JSON.stringify(nails.map(n => [n.x, n.y, n.a, n.W, n.L])); [des, own, nails] = JSON.parse(h); if (!nails[sel]) sel = -1; if (was != JSON.stringify(nails.map(n => [n.x, n.y, n.a, n.W, n.L]))) readLight(); $('undo').disabled = !hist.length; sync(); need = 1; reframe() };
/* ---- saving: straight to the device inside Claude; elsewhere a finished picture to share, download, or hold and save ---- */
let dl = null, file; window.claude?.use?.('downloads').then(d => dl = d).catch(() => { });
const UA = navigator.userAgent, ios = /iP(hone|ad|od)/.test(UA) || navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1, inapp = /Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance|Snapchat|; wv\)/i.test(UA);
$('save').onclick = () => {
  const k = Math.min(2, Math.max(1, 1500 / photo.width)), c = canvas(photo.width * k, photo.height * k), g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(clean, 0, 0); hand(g, k, wear, 1.6);
  c.toBlob(async b => {
    if (!b) return say('The picture wasn’t saved.'); if (dl) { try { await dl.save({ filename: 'mankirek.jpg', data: b }) } catch { say('The picture wasn’t saved.') } return }
    file = new File([b], 'mankirek.jpg', { type: 'image/jpeg' }); const can = !window.claude && !!navigator.canShare?.({ files: [file] }), down = !window.claude && !inapp && !(ios && can);
    $('share').hidden = !can; $('dl').hidden = !down; $('dl').classList.toggle('go', !can); if (down) { if ($('dl').href) URL.revokeObjectURL($('dl').href); $('dl').href = URL.createObjectURL(b) }
    $('outp').textContent = ios && can ? 'Tap Share to save it to Photos or send it.' : down ? '' : 'Press and hold the picture to save it.'; $('outp').hidden = !$('outp').textContent;
    const r = new FileReader; r.onload = () => { $('outi').src = r.result; $('out').showModal() }; r.readAsDataURL(b)
  }, 'image/jpeg', .94)
};
$('share').onclick = async () => { try { await navigator.share({ files: [file] }) } catch (e) { if (e.name != 'AbortError') { $('share').hidden = true; $('outp').hidden = false; $('outp').textContent = 'Press and hold the picture to save it.' } } };
$('outx').onclick = () => $('out').close(); $('aboutx').onclick = () => $('about').close(); $('logo').onclick = $('info').onclick = () => { $('about').showModal(); $('about').scrollTop = 0 };
for (const i of ['out', 'about']) $(i).addEventListener('click', e => { if (e.target == $(i)) { const r = $(i).getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) $(i).close() } });

/* ---- small pictures: every design is shown on the hand in the photo ---- */
const jobs = []; let busyQ; const run = () => { busyQ = 0; const t = performance.now(); while (jobs.length && performance.now() - t < 10) { const j = jobs.shift(); if (j.isConnected && j.job) { const f = j.job; j.job = null; f(j) } } if (jobs.length) busyQ = requestAnimationFrame(run) };
const later = (c, f) => { c.make = c.job = f; seen.unobserve(c); seen.observe(c) }, seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.target.job && !jobs.includes(e.target)) { jobs.push(e.target); busyQ ||= requestAnimationFrame(run) } }), { rootMargin: '260px' });
const far = new IntersectionObserver(es => es.forEach(e => { const c = e.target; if (!e.isIntersecting && !c.job && c.width > 1 && c.offsetParent) { c.width = c.height = 1; later(c, c.make) } }), { rootMargin: '2600px' });
const P2 = () => Math.min(2, Math.max(1.5, devicePixelRatio || 1)), base = {};
/* the part of the hand a card shows: close enough that a nail is about a quarter of its width */
function crop(w, h) {
  const k = 'c' + [w, h, stamp]; if (base.ck == k) return base.c; const L = nails.map((n, i) => [n, i]).filter(q => q[0].f || nails.length < 4), W = L.map(q => q[0].W).sort((a, b) => a - b)[L.length >> 1] || photo.width / 6; let s = w * .235 / W; const c = canvas(w, h), g = c.getContext('2d');
  s = Math.max(s, w / photo.width, h / photo.height); const pair = L.filter(([n]) => n.f == 2 || n.f == 3), big = pair.length == 2 ? pair : [...L].sort((a, b) => b[0].W - a[0].W).slice(0, 3), m = big.length ? [0, 1].map(j => big.reduce((t, [n]) => t + (j ? n.y + Math.sin(n.a) * n.L * .6 : n.x + Math.cos(n.a) * n.L * .6), 0) / big.length) : [photo.width / 2, photo.height / 2], x = clamp(w / 2 - m[0] * s, w - photo.width * s, 0), y = clamp(h / 2 - m[1] * s, h - photo.height * s, 0);
  g.imageSmoothingQuality = 'high'; const half = s < .5 ? canvas(clean.width / 2, clean.height / 2) : null; if (half) { const q = half.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(clean, 0, 0, half.width, half.height) } g.setTransform(s, 0, 0, s, x, y); g.drawImage(half || clean, 0, 0, clean.width, clean.height); base.ck = k; return base.c = { c, s, x, y }
}
function cardPic(c, d) { const p = P2(), w = Math.round(c.clientWidth * p), h = Math.round(c.clientHeight * p); if (!w) return; c.width = w; c.height = h; const b = crop(w, h), g = c.getContext('2d'); g.drawImage(b.c, 0, 0); g.setTransform(b.s, 0, 0, b.s, b.x, b.y); hand(g, b.s, n => spell(forNail(d, n.f), n), 1.25, n => { const x = n.x * b.s + b.x, y = n.y * b.s + b.y, r = n.W * b.s * 3.4; return x > -r && y > -r && x < w + r && y < h + r }) }
/* one finger, turned upright, for the shape, finish and art choices */
function star() { return nails.map((n, i) => [n, i]).filter(([n]) => { const t = n.W * 3; return [n.x + Math.cos(n.a) * t, n.y + Math.sin(n.a) * t].every((v, i) => v > 0 && v < (i ? photo.height : photo.width)) }).sort((a, b) => b[0].W * (b[0].f == 0 ? .6 : 1) * (1 - Math.abs(b[0].phi || 0)) - a[0].W * (a[0].f == 0 ? .6 : 1) * (1 - Math.abs(a[0].phi || 0)))[0] || [nails[0], 0] }
function fingerPic(c, d) {
  const p = P2(), w = Math.round(c.clientWidth * p), h = Math.round(c.clientHeight * p); if (!w || !nails.length) return; c.width = w; c.height = h; const g = c.getContext('2d'), n = sel >= 0 ? nails[sel] : star()[0], s = w * .43 / n.W, r = -Math.PI / 2 - n.a, k = 'f' + [w, h, stamp, nails.indexOf(n)]; const place = q => { q.setTransform(1, 0, 0, 1, 0, 0); q.translate(w / 2, h * .84); q.rotate(r); q.scale(s, s); q.translate(-n.x, -n.y) };
  if (base.fk != k) { const b = canvas(w, h), q = b.getContext('2d'); q.fillStyle = `rgb(${env.skin.map(v => v * .5 | 0)})`; q.fillRect(0, 0, w, h); q.imageSmoothingQuality = 'high'; place(q); q.drawImage(clean, 0, 0); base.fk = k; base.f = b } g.drawImage(base.f, 0, 0); place(g); g.imageSmoothingQuality = 'high'; const e = envOf(n), nn = n; if (GLN.ok) GLN.draw(g, nn, d, 3, { ...e, light: turned(e.light, r) }, s, 1.25); else NAIL.plain(g, nn, d, 3, env, s)
}
/* the finger was turned, so turn the light back: the shine falls where it would on an upright finger */
const turned = (l, r) => { const x = -.34, y = -.52, c = Math.cos(-r), s = Math.sin(-r); return { x: x * c - y * s, y: x * s + y * c } };

/* ---- panel ---- */
const TABS = { feed: 'Designs', shape: 'Shape', color: 'Color', finish: 'Finish', art: 'Art', fav: 'Saved' }; let tab = 'feed';
$('tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button role="tab" id="t-${k}">${v}</button>`).join('');
$('tabs').onclick = e => { const k = e.target.id?.slice(2); if (!TABS[k]) return; tab = k; sync(); if (innerWidth < 900) scrollTo(0, 0); else $('panel').scrollTop = 0 };
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg>', key = d => JSON.stringify([d.shape, d.len, d.c, d.finish, d.art, d.seed, d.pat, d.sheer, d.swap, d.acc, d.txt, d.metal, d.pic]);
/* designs saved by earlier versions still open; a name saved in Arabic is made again in English */
const old = d => ({ pat: d.accent ? 'two' : 'all', sheer: 0, ...d, n: /[\u0600-\u06ff]/.test(d.n) ? undefined : d.n, art: ARTS[d.art] ? d.art : 'none' }); let favs = []; try { favs = JSON.parse(localStorage.nailFavs || '[]').map(old) } catch { }
function card(d) {
  const w = document.createElement('article'); w.className = 'd'; w.innerHTML = `<button class="pic"><canvas></canvas><b>${esc(title(d))}</b><span>${esc(sub(d))}</span></button><button class="fav" aria-label="Save this design" aria-pressed="${favs.some(f => key(f) == key(d))}">${HEART}</button>`; w.k = key(d); w.d = d; later(w.querySelector('canvas'), c => cardPic(c, d)); far.observe(w.querySelector('canvas')); w.querySelector('.pic').style.textAlign = 'start';
  w.children[0].onclick = () => { sel = -1; set({ txt: des.txt, n: undefined, metal: undefined, swap: 0, acc: 0, sheer: 0, pat: 'all', ...d }); if (V.free || V.whole) { V.whole = false; $('zoom').setAttribute('aria-pressed', false); reframe() } };
  w.children[1].onclick = e => { const i = favs.findIndex(f => key(f) == w.k); i < 0 ? favs.unshift(d) : favs.splice(i, 1); if (d.pic) i < 0 ? LIFT.keep(d.pic) : LIFT.drop(d.pic); try { localStorage.nailFavs = JSON.stringify(favs) } catch { } e.currentTarget.setAttribute('aria-pressed', i < 0); if (tab == 'fav') sync() }; return w
}
let mood = 'all', next = Date.now() % 1e6 | 0; const wished = [];
const more = (n = 8) => { const fr = document.createDocumentFragment(); while (n--) { const s = next++; fr.append(card(mood == 'me' && suit && WORDS.sets(suit.q, 1, s * 7)[0] || make(s, mood == 'me' ? 'all' : mood))) } $('feed').append(fr) };
function pickMood(m) { mood = m; for (const b of $('moods').children) b.setAttribute('aria-pressed', b.dataset.m == m); $('why').hidden = m != 'me'; $('feed').textContent = ''; more(); sync() }
function me() { const b = $('moods').firstChild; b.hidden = !suit; $('why').textContent = suit?.say || ''; if (suit) pickMood('me'); else if (mood == 'me') pickMood('all'); $('moods').scrollLeft = 0 }
function fresh() { const f = $('feed'); if (!f.children.length) more(); else for (const w of f.children) later(w.querySelector('canvas'), c => cardPic(c, w.d)); for (const id of ['shapes', 'fins', 'arts']) for (const b of $(id).children) b.s = ''; sync() }
/* keep filling while the end of the list is near */
setInterval(() => { if (tab == 'feed' && photo && $('end').getBoundingClientRect().top < innerHeight + 900 && jobs.length < 10) more(6) }, 350);
$('moods').innerHTML = Object.entries({ me: 'Suits you', ...MOODS }).map(([k, v]) => `<button class="pill" data-m="${k}" aria-pressed="${k == 'all'}"${k == 'me' ? ' hidden' : ''}>${v}</button>`).join('');
$('moods').onclick = e => { const m = e.target.dataset.m; if (m) pickMood(m) };
const chips = (id, o, cur, f) => { $(id).innerHTML = Object.entries(o).map(([k, v]) => `<button class="pill" data-k="${k}">${v}</button>`).join(''); $(id).onclick = e => { const k = e.target.dataset.k; if (k) f(k) }; $(id).show = () => { for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.k == cur()) } };
chips('rooms', ROOMN, () => room, async k => { room = k; sync(); await GLN.useRoom(k); dirty(); fresh() }); chips('pats', PATS, () => des.pat, k => { sel = -1; set({ pat: k }); reframe() });
const grid = (id, obj, lab, p) => { $(id).innerHTML = Object.keys(obj).map(k => `<button data-k="${k}"><canvas></canvas>${lab(obj[k])}</button>`).join(''); $(id).onclick = e => { const b = e.target.closest('button'); if (b) set({ [p]: b.dataset.k, ...(p == 'art' && b.dataset.k != 'none' ? { seed: Math.random() * 99991 | 0 } : {}) }) } };
grid('shapes', SHAPES, v => v.name, 'shape'); grid('fins', FIN, v => v, 'finish'); grid('arts', Object.fromEntries(Object.entries(ARTS).filter(([k]) => k != 'pic')), v => v[0], 'art');
$('sw').innerHTML = COLORS.map(c => `<button data-c="${c}" style="background-color:${c}" aria-label="${DESIGNS.hue(c)}"></button>`).join('');
const color = (c, q) => { const a = [...cur().c]; a[slot] = c; set({ c: a }, q) };
$('sw').onclick = e => e.target.dataset.c && color(e.target.dataset.c);
$('slots').onclick = e => { const b = e.target.closest('button'); if (b) { slot = +b.dataset.i; sync() } };
let live = false; for (const [i, f] of [['len', v => ({ len: +v })], ['sheer', v => ({ sheer: +v })]]) { $(i).oninput = e => { if (!live) { push(); live = true } set(f(e.target.value), true); lenOut() }; $(i).onchange = () => { live = false; sync(); if (!V.free) reframe() } }
$('any').oninput = e => { if (!live) { push(); live = true } color(e.target.value, true) }; $('any').onchange = () => { live = false; sync() };
const lenOut = () => { const v = cur().len; $('leno').textContent = v < .05 ? 'Natural' : v < .2 ? 'Short' : v < .42 ? 'Medium' : v < .7 ? 'Long' : 'Extra long' };
$('reseed').onclick = () => set({ seed: Math.random() * 99991 | 0 }); $('txt').oninput = e => { set({ txt: e.target.value.trim() || undefined }, true) };
$('all').onclick = () => { sel = -1; sync(); reframe() };
const lazy = (id, p, mk) => { for (const b of $(id).children) { const d = mk(b.dataset.k), s = JSON.stringify([d, stamp, sel]); b.setAttribute('aria-pressed', cur()[p] == b.dataset.k); if (b.s != s) { b.s = s; later(b.firstChild, c => fingerPic(c, d)) } } };
function sync() {
  const d = cur(); for (const k in TABS) { $('t-' + k).setAttribute('aria-selected', k == tab); $('p-' + k).hidden = k != tab }
  const per = ['shape', 'color', 'finish', 'art'].includes(tab); $('who').hidden = !per && sel < 0; $('whot').textContent = sel >= 0 ? 'Changing one nail' : 'Tap a nail in the picture to change only that one.'; $('all').hidden = sel < 0;
  $('len').value = d.len; $('sheer').value = d.sheer || 0; lenOut(); $('any').value = d.c[slot]; $('rooms').show(); $('pats').show(); $('pats').hidden = d.art == 'none' || sel >= 0; $('reseed').hidden = d.art == 'none';
  const two = !['none', 'lines', 'foil', 'stars', 'moon', 'arabesque', 'letter', 'eye', 'cuff', 'goldfrench', 'gems', 'crown', 'pearls', 'drops', 'tortoise'].includes(d.art) || d.swap || d.pat == 'tones', three = ['glitfade', 'glitfrench', 'daisies', 'butterfly', 'hearts', 'dots', 'swirl', 'leopard', 'plaid', 'blobs', 'flames', 'gems'].includes(d.art) || d.acc; $('slots').innerHTML = ['Nail color', 'Art color', 'Extra color'].map((t, i) => `<button data-i="${i}" aria-pressed="${i == slot}"${(i == 1 && !two) || (i == 2 && !three) ? ' style="opacity:.42"' : ''}><i style="background:${esc(d.c[i])}"></i>${t}</button>`).join('');
  for (const b of $('sw').children) b.setAttribute('aria-pressed', b.dataset.c == d.c[slot]);
  if (photo && nails.length) { if (tab == 'shape') lazy('shapes', 'shape', k => ({ ...d, shape: k, art: 'none', len: clamp(d.len, .25, .5) })); if (tab == 'finish') lazy('fins', 'finish', k => ({ ...d, finish: k, art: 'none', shape: 'almond', len: .3 })); if (tab == 'art') lazy('arts', 'art', k => ({ ...d, art: k, len: clamp(d.len, .2, .4), seed: 7 })) }
  $('txt').hidden = d.art != 'letter'; if (document.activeElement != $('txt')) $('txt').value = d.txt || ''; const K = key(des); for (const id of ['feed', 'favs']) for (const c of $(id).children) c.firstChild.setAttribute('aria-pressed', c.k == K);
  if (tab == 'fav') { const have = [...$('favs').children].map(c => c.k).join(), want = favs.map(key).join(); if (have != want) $('favs').replaceChildren(...favs.map(card)); $('nofav').hidden = favs.length > 0 } if (fix) fixUI()
}
/* ---- a design from a few words: found on the phone, or drawn up by Claude where it is there ---- */
let sample = null; window.claude?.use?.('sample').then(q => { if (!(sample = q)) return; $('askt').textContent = 'Describe it, and the AI designs it'; $('wish').placeholder = 'soft summer wedding'; $('wishgo').textContent = 'Design' }).catch(() => { });
const offer = (ok, t = 'The first idea is on your hand. The rest are below.') => { if (tab != 'feed') { tab = 'feed'; sync() }  $('feed').prepend(...ok.map(card)); sel = -1; set({ acc: 0, swap: 0, sheer: 0, pat: 'all', n: undefined, metal: undefined, ...ok[0] }); if (V.free || V.whole) { V.whole = false; $('zoom').setAttribute('aria-pressed', false); reframe() } say(t, 6000) };
async function ask() {
  const w = $('wish').value.trim(); if (!w || $('wishgo').disabled) return; $('wish').blur();
  if (!sample) { const ok = WORDS.find(w); return ok.length ? offer(ok) : say('No match for that. Try a color, a shape or a drawing, like burgundy, French, pearls or short.', 7000) }
  const t = $('wishgo').textContent; $('wishgo').disabled = true; $('wishgo').textContent = 'Thinking';
  try {
      const v = await sample.json(`You are a nail artist in a high-end salon. A client describes, in her own words, the manicure she wants: ${JSON.stringify(w)}
Give 6 clearly different sets that fit and that a salon would really paint. Reply with a JSON array only. Each item: {"name": short English name in sentence case, max 4 words, "shape": one of ${Object.keys(SHAPES)}, "len": 0 to 1 (0.05 short, 0.3 medium, 0.6 long), "c": [base, drawing, extra] as #rrggbb polish shades, drawing must contrast with base, "finish": one of ${Object.keys(FIN)}, "art": one of ${Object.keys(ARTS)}, "pat": "all", "two" or "one" for how many fingers carry the drawing, "swap": true if the plain fingers should wear the drawing colour, "sheer": 0 to 0.6 where higher shows the natural nail}`);
      const ok = (Array.isArray(v) ? v : []).filter(d => SHAPES[d.shape] && FIN[d.finish] && ARTS[d.art] && Array.isArray(d.c) && d.c.length > 2 && d.c.slice(0, 3).every(c => /^#[0-9a-f]{6}$/i.test(c))).map(d => ({ n: String(d.name || '').slice(0, 40), shape: d.shape, len: clamp(+d.len || .2, 0, 1), c: d.c.slice(0, 3), finish: d.finish, art: d.art, pat: PATS[d.pat] ? d.pat : 'all', swap: d.swap === true, sheer: clamp(+d.sheer || 0, 0, .6), seed: Math.random() * 99991 | 0 }));
    if (!ok.length) throw 0; offer(ok)
  } catch (e) { const ok = e?.code == 'rate_limited' ? [] : WORDS.find(w); ok.length ? offer(ok) : say(e?.code == 'rate_limited' ? 'It’s busy right now. Try again in a moment.' : 'That didn’t work this time. Try describing it in other words.') }
  $('wishgo').disabled = false; $('wishgo').textContent = t
}
$('wishgo').onclick = ask; $('wish').onkeydown = e => { if (e.key == 'Enter') { e.preventDefault(); ask() } };

/* ---- start on the sample hand ---- */
const im = new Image; im.onload = async () => {
  const c = canvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); if (!real) { photo = clean = c; hide = true; paint(); hide = false }
  await GLN.ready('window').catch(() => { }); if (real) { readLight(); dirty(); fresh() } else start(c, DEMO.map(n => ({ ...n }))); say($('msg').textContent, 7000)
}; im.src = 'hand.jpg' + VER; GLN.onback = () => { dirty(); fresh() };
LIFT.open().then(() => { if (favs.some(d => d.pic)) { $('favs').textContent = ''; sync() } }).catch(() => { });
for (const s of ['L', '\u062d']) document.fonts?.load('700 40px "Aref Ruqaa"', s).catch(() => { });
window.claude?.hot?.snapshot?.(() => ({ des, mood, room })); window.claude?.hot?.ready?.(d => { if (d?.des) { des = old(d.des); if (photo) { sync(); dirty() } } });
/* on its own address the site keeps itself on the phone: opens at once next time, and without internet */
if (WEB && navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(() => { });
window.__t = { goLive, unlive, copyFrom, suit: () => suit, size: () => [photo.width, photo.height], use, st: () => ({ nails, env, light, V: { ...V }, des }), set: d => { sel = -1; set(d) }, start };
}
