/* Live camera: the polish follows her hand. MediaPipe gives the joints in every frame; the nail networks keep checking, a finger at a time, where each nail really sits. */
const LIVE = (() => {
  const { clamp, mix } = NAIL, F = [[2, 3, 4], [6, 7, 8], [10, 11, 12], [14, 15, 16], [18, 19, 20]], SHARE = [.27, .22, .23, .22, .19];
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  let on = false, v, G = cv(1, 1), small = cv(1, 1), S, J, lost = 0, busy = 0, env, envAt = 0, n = 0, rate = 0, last = 0, round = 0, jt = 0, cost = { joints: 0, paint: 0 };
  const clear = () => { S = F.map(() => ({ rel: null, vis: 0, at: -1e9, slot: { v: 0 }, seen: 0 })); J = null; round++ };
  /* steady hands: small shakes are smoothed away, real moves are followed at once */
  function steady(p, t) { const dt = clamp((t - jt) / 1000, .008, 1); jt = t; if (!J) return J = p.map(q => [...q]); const m = Math.hypot(p[9][0] - p[0][0], p[9][1] - p[0][1]) || 1; p.forEach((q, i) => { const o = J[i], v = Math.hypot(q[0] - o[0], q[1] - o[1]) / m / dt, a = 1 - Math.exp(-dt * (7 + v * 260)); o[0] += (q[0] - o[0]) * a; o[1] += (q[1] - o[1]) * a }); return J }
  /* a finger's own frame: its tip, the way it points, its last bone, and the size of the hand */
  function frame(p, f) { const [a, d, t] = F[f], D = (i, j) => Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]), H = (D(0, 5) + D(0, 17) + D(5, 17)) / 3, s = D(t, d), b = s > H * .07 ? d : a, l = D(t, b) || 1, u = [(p[t][0] - p[b][0]) / l, (p[t][1] - p[b][1]) / l]; return { T: p[t], u, q: [-u[1], u[0]], s, H, ang: Math.atan2(u[1], u[0]), D: clamp(s, H * SHARE[f] * 1.05, H * .5) } }
  function place(f, at) {
    const k = S[f], r = k.rel, e = at || frame(J, f), { T, u, q, s, H, D } = e; if (!r) return null; const c = clamp(s / (r.s * H), .55, 1.15), L = r.l * H * c;
    return { f, x: T[0] + u[0] * r.al * H * c + q[0] * r.ac * H, y: T[1] + u[1] * r.al * H * c + q[1] * r.ac * H, a: e.ang + r.da, W: r.w * H * 1.05, L: L * 1.02, phi: r.phi, psi: clamp(.2 + Math.acos(clamp(c, .5, 1)) * .8, .12, .9), t: r.t, soft: 1 }
  }
  function learn(f, e, N, phi) {
    const k = S[f], dx = N.x - e.T[0], dy = N.y - e.T[1], r = { al: (dx * e.u[0] + dy * e.u[1]) / e.H, ac: (dx * e.q[0] + dy * e.q[1]) / e.H, da: Math.atan2(Math.sin(N.a - e.ang), Math.cos(N.a - e.ang)), w: N.W / e.H, l: N.L / e.H, s: e.s / e.H, phi, t: N.t }, o = k.rel;
    if (o && k.seen > 2) { const jump = Math.abs(r.w / o.w - 1) + Math.abs(r.l / o.l * o.s / r.s - 1); const a = jump > .5 ? .12 : .4, c = r.s / o.s; /* a longer look at the bone is a truer one */ for (const z of ['al', 'l']) o[z] = mix(o[z], r[z] / c, a); for (const z of ['ac', 'da', 'w', 'phi']) o[z] = mix(o[z], r[z], a); if (r.s > o.s) { const g = r.s / o.s, h = 1 + (g - 1) * .3; o.s *= h; o.al *= h; o.l *= h } }
    else { k.rel = r; k.slot.b = 0; k.slot.v++ } k.seen++
  }
  /* look closely at one finger. The networks need a moment, so they work on a copy of the frame they were given */
  async function check(P) {
    const w = G.width, h = G.height, now = performance.now(), id = round; let f = -1, b = 1e9; F.forEach(([, , t], i) => { const q = P.p[t], k = S[i]; if (!k.busy && q[0] > 0 && q[1] > 0 && q[0] < w && q[1] < h && k.at < b) { b = k.at; f = i } }); if (f < 0 || now - b < 250) return; const k = S[f]; k.at = now; k.busy = true; busy++;
    try {
      const e = frame(P.p.map(q => [...q]), f), r = Math.round(clamp(e.D * 3.6, 64, 460)), ox = Math.round(e.T[0] - r / 2), oy = Math.round(e.T[1] - r / 2), c = cv(r, r); c.getContext('2d').drawImage(G, -ox, -oy); const loc = { ...e, T: [e.T[0] - ox, e.T[1] - oy] };
      let N = await HAND.refine(c, loc.T[0] - .06 * e.D * e.u[0], loc.T[1] - .06 * e.D * e.u[1], e.ang, e.D); if (N) { const m = await HAND.refine(c, N.x + Math.cos(N.a) * N.L / 2, N.y + Math.sin(N.a) * N.L / 2, N.a, clamp(N.L / .68, e.D * .65, e.D * 1.5)); if (m) N = m }
      if (id != round) return; const ok = N && N.cf > 1.8 && N.W > e.D * .22 && N.W < e.D * 1.05 && Math.abs(Math.atan2(Math.sin(N.a - e.ang), Math.cos(N.a - e.ang))) < .7; k.vis = mix(k.vis, ok ? 1 : 0, ok ? .75 : .45);
      if (ok) { const T = await HAND.trace(c, N); if (id != round) return; const Q = T || N; const all = S.map((s, i) => s.rel && i != f ? { f: i, W: s.rel.w, L: s.rel.l, a: 0, x: i, y: 0 } : null).filter(Boolean), me = { f, W: Q.W / e.H, L: Q.L / e.H, a: 0, x: f, y: 0 }; PLATE.pose([...all, me]); learn(f, loc, Q, clamp(me.phi || 0, -.5, .5)); const g = c.getContext('2d', { willReadFrequently: true }), n = { ...Q, L: S[f].rel.l * e.H * clamp(e.s / (S[f].rel.s * e.H), .55, 1.15) }; k.tpl = norm(patch({ d: g.getImageData(0, 0, r, r).data, w: r, h: r, z: 1 }, n, K)) }
    } catch (x) { console.error(x) } finally { k.busy = false; busy-- }
  }
  /* What the skin around a nail looked like when the networks last placed it. Finding that same patch in the next frame keeps the polish glued on, to a fraction of a pixel. */
  const K = 28, R = 8, SPAN = 2.4, eye = cv(1, 1); let I;
  function look() { const z = Math.min(1, 520 / Math.max(G.width, G.height)), w = Math.round(G.width * z), h = Math.round(G.height * z); if (eye.width != w || eye.height != h) { eye.width = w; eye.height = h } const g = eye.getContext('2d', { willReadFrequently: true }); g.drawImage(G, 0, 0, w, h); I = { d: g.getImageData(0, 0, w, h).data, w, h, z: w / G.width } }
  /* m x m grey samples around the middle of nail n, one cell = SPAN / K nail widths */
  function patch(im, n, m) {
    const o = new Float32Array(m * m), c = SPAN / K * n.W, u = [Math.cos(n.a), Math.sin(n.a)], q = [-u[1], u[0]], x0 = n.x + u[0] * n.L / 2, y0 = n.y + u[1] * n.L / 2, { d, w, h, z } = im;
    for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < m; i++, k++) { const a = (i + .5 - m / 2) * c, b = (j + .5 - m / 2) * c, x = clamp((x0 + q[0] * a + u[0] * b) * z - .5, 0, w - 1.01), y = clamp((y0 + q[1] * a + u[1] * b) * z - .5, 0, h - 1.01), X = x | 0, Y = y | 0, s = x - X, t = y - Y, p = (Y * w + X) * 4, r = p + w * 4, L = e => d[e] * .3 + d[e + 1] * .59 + d[e + 2] * .11; o[k] = (L(p) * (1 - s) + L(p + 4) * s) * (1 - t) + (L(r) * (1 - s) + L(r + 4) * s) * t } return o
  }
  function norm(a) { let m = 0, v = 0; for (const x of a) m += x; m /= a.length; for (const x of a) v += (x - m) ** 2; v = Math.sqrt(v) + 1e-3; return a.map(x => (x - m) / v) }
  function glue(n) {
    const T = S[n.f].tpl; if (!T || !I) return n; const M = K + 2 * R, P = patch(I, n, M), N = K * K, memo = new Map, score = (ox, oy) => { const k = oy * 99 + ox; if (memo.has(k)) return memo.get(k); if (Math.abs(ox) > R || Math.abs(oy) > R) return -1; let s = 0, m = 0, v = 0; for (let j = 0, t = 0; j < K; j++) { let p = (j + R + oy) * M + R + ox; for (let i = 0; i < K; i++, p++, t++) { const x = P[p]; s += x * T[t]; m += x; v += x * x } } const c = s / (Math.sqrt(Math.max(1e-3, v - m * m / N))) - (ox * ox + oy * oy) * .0006; memo.set(k, c); return c };
    let bx = 0, by = 0, b = score(0, 0); for (let y = -R; y <= R; y += 2) for (let x = -R; x <= R; x += 2) { const c = score(x, y); if (c > b) { b = c; bx = x; by = y } } for (let go = true; go;) { go = false; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = score(bx + x, by + y); if (c > b) { b = c; bx += x; by += y; go = true } } }
    n.fit = b; if (b < .55) return n; const sub = (l, r) => { const d = l + r - 2 * b; return d < -1e-6 ? clamp((l - r) / d * .5, -.5, .5) : 0 }, X = bx + (Math.abs(bx) < R ? sub(score(bx - 1, by), score(bx + 1, by)) : 0), Y = by + (Math.abs(by) < R ? sub(score(bx, by - 1), score(bx, by + 1)) : 0), c = SPAN / K * n.W, u = [Math.cos(n.a), Math.sin(n.a)];
    n.x += (-u[1] * X + u[0] * Y) * c; n.y += (u[0] * X + u[1] * Y) * c; return n
  }
  /* the light in the room, a few times a second */
  function light() {
    const w = 120, h = Math.max(1, Math.round(120 * G.height / G.width)); if (small.width != w || small.height != h) small = cv(w, h); const g = small.getContext('2d', { willReadFrequently: true }); g.drawImage(G, 0, 0, w, h); const D = g.getImageData(0, 0, w, h).data, z = w / G.width, sk = [0, 0, 0], a = [0, 0, 0]; let m = 0, gx = 0, gy = 0;
    const px = (x, y) => { x = clamp(x * z | 0, 0, w - 1); y = clamp(y * z | 0, 0, h - 1); const i = (y * w + x) * 4; return [D[i], D[i + 1], D[i + 2]] }, lm = p => p[0] * .3 + p[1] * .59 + p[2] * .11;
    for (const N of nails()) for (const b of [-.4, -.8]) { const u = [Math.cos(N.a), Math.sin(N.a)], q = [-u[1], u[0]], at = s => px(N.x + (u[0] * b + q[0] * s) * N.W, N.y + (u[1] * b + q[1] * s) * N.W), c = at(0), l = lm(at(-.35)), r = lm(at(.35)); for (let i = 0; i < 3; i++) sk[i] += c[i]; m++; gx += q[0] * (r - l) / (r + l + 20); gy += q[1] * (r - l) / (r + l + 20) }
    if (!m) return; for (let i = 0; i < D.length; i += 12) { a[0] += D[i]; a[1] += D[i + 1]; a[2] += D[i + 2] } const s = sk.map(v => v / m), M = (a[0] + a[1] + a[2]) / 3 || 1, sm = (s[0] + s[1] + s[2]) / 3 || 1, t = a.map((v, i) => clamp(Math.pow(s[i] / sm / [1.2, .97, .83][i], .65) * Math.pow(v / M, .14), .74, 1.22)), g0 = lm(t), k = clamp(.6 + .62 * lm(s) / 255, .58, 1.06), e = Math.hypot(gx, gy) / m, ln = e > .01 ? [gx / Math.hypot(gx, gy) * .6, gy / Math.hypot(gx, gy) * .6] : [-.3, -.5], T = clamp(e * 9, 0, 1);
    const next = { skin: s, k, t: t.map(v => v / g0), hc: t.map(v => Math.pow(v / g0, .6)), grain: .012, soft: 1, bed: s.map((v, i) => clamp(v * [1.1, 1.02, 1.04][i] + 6, 0, 252)), light: { x: mix(-.3, ln[0], T), y: mix(-.5, ln[1], T) }, bedOk: false }; if (!env) { env = next; return }
    const q = (o, p, a) => o.map((v, i) => mix(v, p[i], a)); env = { ...next, skin: q(env.skin, next.skin, .3), k: mix(env.k, next.k, .3), t: q(env.t, next.t, .3), hc: q(env.hc, next.hc, .3), bed: q(env.bed, next.bed, .3), light: { x: mix(env.light.x, next.light.x, .15), y: mix(env.light.y, next.light.y, .15) } }
  }
  /* Up close the palm is out of the picture, and the hand finder wants to see one: show it the frame inside a grey margin instead */
  const PAD = [[1, .5], [.62, .5], [.5, .74]], pad = cv(1, 1); let mode = 0, miss = 0;
  async function find(w, h) {
    const [f, y] = PAD[mode]; let P; if (f == 1) P = await HAND.joints(G); else { const M = Math.max(w, h), z = Math.min(1, 860 / M), m = Math.round(M * z), k = f * z, ox = (m - w * k) / 2, oy = m * y - h * k / 2; if (pad.width != m) pad.width = pad.height = m; const g = pad.getContext('2d'); g.fillStyle = '#8a8480'; g.fillRect(0, 0, m, m); g.drawImage(G, ox, oy, w * k, h * k); P = await HAND.joints(pad); if (P) P.p = P.p.map(q => [(q[0] - ox) / k, (q[1] - oy) / k]) }
    if (P) miss = 0; else if (++miss > 2) { miss = 0; mode = (mode + 1) % PAD.length } return P
  }
  const nails = () => J ? S.map((k, f) => k.vis > .35 && k.rel ? glue(place(f)) : null).filter(Boolean) : [];
  async function loop(paint) {
    while (on) {
      const t = performance.now(); if (v.readyState >= 2 && v.videoWidth) {
        const k = Math.min(1, 960 / Math.max(v.videoWidth, v.videoHeight)), w = v.videoWidth * k | 0, h = v.videoHeight * k | 0; if (G.width != w || G.height != h) { G.width = w; G.height = h; clear() } G.getContext('2d').drawImage(v, 0, 0, w, h);
        const t1 = performance.now(); let P = null; try { P = await find(w, h) } catch (e) { console.error(e) } if (!on) break; const t2 = performance.now(); cost.joints = cost.joints * .8 + (t2 - t1) * .2;
        if (P) { if (lost > 6) clear(); lost = 0; steady(P.p, t); look(); if (busy < 2) check(P) } else if (++lost > 6 && J) clear();
        if (P && t - envAt > 350) { envAt = t; light(); GLN.frame(small, w, h) }
        const t3 = performance.now(); paint(G, P || lost < 4 ? nails() : [], env, i => S[i].slot); cost.paint = cost.paint * .8 + (performance.now() - t3) * .2; n++; rate = rate * .9 + (last ? 1000 / (t - last) : 0) * .1; last = t
      }
      await new Promise(r => requestAnimationFrame(r))
    }
  }
  return {
    start(video, paint) { v = video; mode = miss = 0; clear(); env = null; lost = 0; n = 0; last = 0; on = true; loop(paint) }, stop() { on = false; clear() }, get on() { return on }, get rate() { return rate }, get cost() { return cost }, get hand() { return !!J && lost < 4 }, get seen() { return S ? S.filter(k => k.vis > .35 && k.rel).length : 0 }, get frames() { return n }
  }
})();
