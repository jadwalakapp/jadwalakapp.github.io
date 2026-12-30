/* Copies a real manicure out of a picture: takes the paint off each nail in it, flattens it, and lays it on her own nails.
   A picture without nails, like a dress, gives its colours instead. Everything happens on the phone. */
const LIFT = (() => {
  const { clamp, mix, ss, rgb, hex, SHAPES } = NAIL, W = 112, TH = .98, SN = Math.sin(TH), sets = new Map;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }, med = a => { const b = Float32Array.from(a).sort(); return b[b.length >> 1] || 0 }, pct = (a, p) => { const b = Float32Array.from(a).sort(); return b[Math.min(b.length - 1, b.length * p | 0)] || 0 };
  const lin = v => Math.pow(v / 255, 2.2), un = v => 255 * Math.pow(clamp(v, 0, 1), 1 / 2.2), lum = (r, g, b) => r * .3 + g * .59 + b * .11;
  /* left and right edge at height v, from the outline the finder traced */
  const edge = (n, v) => { const p = n.prof; if (!p) return PLATE.sides(n, v); const k = clamp(v, 0, 1) * (p.length - 1), i = Math.min(p.length - 2, k | 0), t = k - i; return [mix(p[i][0], p[i + 1][0], t), mix(p[i][1], p[i + 1][1], t)] };

  /* the light in that picture, read from the skin next to its nails, so a colour shot in a warm room comes out as it is in the bottle */
  function lamp(I, nails) {
    const sk = [0, 0, 0]; let n = 0; for (const N of nails) for (const b of [-.35, -.65, -.95]) { const x = N.x + Math.cos(N.a) * b * N.W | 0, y = N.y + Math.sin(N.a) * b * N.W | 0; if (x < 0 || y < 0 || x >= I.width || y >= I.height) continue; const i = (y * I.width + x) * 4; for (let c = 0; c < 3; c++) sk[c] += I.data[i + c]; n++ }
    if (!n) return [1, 1, 1]; const s = sk.map(v => v / n), m = (s[0] + s[1] + s[2]) / 3 || 1, t = s.map((v, i) => clamp(Math.pow(v / m / [1.2, .97, .83][i], .3), .88, 1.1)), g = lum(...t), k = clamp(.8 + .3 * lum(...s) / 255, .82, 1.02); return t.map(v => v / g * k * k)
  }
  /* one nail, unrolled: W across, H from cuticle to tip, true paint colour (linear) */
  function peel(src, n, E) {
    const H = Math.round(clamp(W * n.L / n.W, 80, 320)), k = Math.min(1, 150 / n.W), m = n.W * .7, u = [Math.cos(n.a), Math.sin(n.a)], q = [-u[1], u[0]], w = Math.ceil((n.W + 2 * m) * k), h = Math.ceil((n.L + 2 * m) * k), c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.setTransform(q[0] * k, u[0] * k, q[1] * k, u[1] * k, w / 2 - (q[0] * n.x + q[1] * n.y) * k, m * k - (u[0] * n.x + u[1] * n.y) * k); g.drawImage(src, 0, 0); const D = g.getImageData(0, 0, w, h).data, T = new Float32Array(W * H * 3);
    for (let j = 0; j < H; j++) { const v = .03 + (j + .5) / H * .94, [l, r] = edge(n, v), mid = (l + r) / 2, hf = Math.max(.03, (r - l) / 2 * .93), y = clamp((m + v * n.L) * k - .5, 0, h - 1.01), Y = y | 0, ty = y - Y;
      for (let i = 0; i < W; i++) { const x = clamp(w / 2 + (mid + hf * Math.sin(((i + .5) / W * 2 - 1) * TH) / SN) * n.W * k - .5, 0, w - 1.01), X = x | 0, tx = x - X, a = (Y * w + X) * 4, b = a + w * 4; for (let z = 0; z < 3; z++) T[(j * W + i) * 3 + z] = lin((D[a + z] * (1 - tx) + D[a + 4 + z] * tx) * (1 - ty) + (D[b + z] * (1 - tx) + D[b + 4 + z] * tx) * ty) / E[z] } }
    return { T, H, n }
  }
  /* a nail is round, so its sides fall into shade: measure that across all rows and take it out */
  function flatten(p) {
    const { T, H } = p, P = new Float32Array(W), row = new Float32Array(W), col = Array.from({ length: W }, () => []);
    for (let j = 2; j < H - 2; j += 2) { for (let i = 0; i < W; i++) { const a = (j * W + i) * 3; row[i] = lum(T[a], T[a + 1], T[a + 2]) } const m = med(row) + .004; for (let i = 0; i < W; i++) col[i].push(row[i] / m) } for (let i = 0; i < W; i++) P[i] = clamp(med(col[i]), .3, 2);
    /* only a smooth curve can be shade; anything else is the design */
    const B = i => { const s = (i + .5) / W * 2 - 1; return [1, s, s * s, s ** 4] }, A = Array.from({ length: 4 }, () => new Float64Array(5)); for (let i = 0; i < W; i++) { const b = B(i); for (let r = 0; r < 4; r++) { for (let c = 0; c < 4; c++) A[r][c] += b[r] * b[c]; A[r][4] += b[r] * P[i] } }
    for (let r = 0; r < 4; r++) { const d = A[r][r] || 1e-9; for (let c = r; c < 5; c++) A[r][c] /= d; for (let q = 0; q < 4; q++) if (q != r) { const f = A[q][r]; for (let c = r; c < 5; c++) A[q][c] -= f * A[r][c] } }
    let er = 0; const F = i => { const b = B(i); return b[0] * A[0][4] + b[1] * A[1][4] + b[2] * A[2][4] + b[3] * A[3][4] }; for (let i = 0; i < W; i++) er += Math.abs(F(i) - P[i]) / W; const top = Math.max(...Array.from({ length: W }, (_, i) => F(i))), g = ss(.16, .05, er) * .85;
    for (let i = 0; i < W; i++) { const f = Math.pow(clamp(F(i) / Math.min(1.25, top), .55, 1.15), g); for (let j = 0; j < H; j++) for (let z = 0; z < 3; z++) T[(j * W + i) * 3 + z] /= f }
  }
  /* bright patches that could be the lamp's reflection */
  function glints(p) {
    const { T, H } = p, N = W * H, Y = new Float32Array(N), S = new Float32Array(N), GX = 9, GY = Math.max(6, Math.round(H / 14)), by = new Float32Array(GX * GY), bs = new Float32Array(GX * GY);
    for (let i = 0; i < N; i++) { const r = un(T[i * 3]) / 255, g = un(T[i * 3 + 1]) / 255, b = un(T[i * 3 + 2]) / 255, M = Math.max(r, g, b); Y[i] = lum(r, g, b); S[i] = M ? (M - Math.min(r, g, b)) / M : 0 }
    for (let b = 0; b < GY; b++) for (let a = 0; a < GX; a++) { const y = [], s = []; for (let j = Math.max(0, (b - .7) * H / GY | 0); j < Math.min(H, (b + 1.7) * H / GY); j += 2) for (let i = Math.max(0, (a - 1) * W / GX | 0); i < Math.min(W, (a + 2) * W / GX); i += 2) { y.push(Y[j * W + i]); s.push(S[j * W + i]) } by[b * GX + a] = pct(y, .35); bs[b * GX + a] = pct(s, .6) }
    const at = (A, i, j) => { const x = clamp((i + .5) / W * GX - .5, 0, GX - 1.001), y = clamp((j + .5) / H * GY - .5, 0, GY - 1.001), X = x | 0, Q = y | 0, s = x - X, t = y - Q; return (A[Q * GX + X] * (1 - s) + A[Q * GX + X + 1] * s) * (1 - t) + (A[(Q + 1) * GX + X] * (1 - s) + A[(Q + 1) * GX + X + 1] * s) * t };
    const M = new Uint8Array(N); let hf = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, b = at(by, i, j), s = at(bs, i, j); M[k] = Y[k] - b > .12 && Y[k] > .42 && S[k] < s * .86 + .035 ? 1 : 0; if (i && j) hf += Math.abs(Y[k] - (Y[k - 1] + Y[k - W]) / 2) } p.busy = hf / N; p.over = pct(Y, .97) - med(Y);
    for (let j = 0; j < H; j++) { let n = 0; for (let i = 0; i < W; i++) n += M[j * W + i]; if (n > W * .5) for (let q = Math.max(0, j - 1); q < Math.min(H, j + 2); q++) M.fill(0, q * W, q * W + W) }
    const seen = new Uint8Array(N), L = []; for (let s = 0; s < N; s++) if (M[s] && !seen[s]) { const st = [s], P = []; seen[s] = 1; let x0 = W, x1 = 0, y0 = H, y1 = 0, sx = 0; while (st.length) { const k = st.pop(), x = k % W, y = k / W | 0; P.push(k); sx += x; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Q = y + b, t = Q * W + X; if (X >= 0 && Q >= 0 && X < W && Q < H && M[t] && !seen[t]) { seen[t] = 1; st.push(t) } } } if (P.length > 24) L.push({ P, a: P.length / N, s: sx / P.length / W * 2 - 1, w: (x1 - x0 + 1) / W, h: (y1 - y0 + 1) / W, top: y1 > H * .95 }) }
    p.g = L.filter(o => o.a < .15 && o.w < .5 && !(o.top && o.w > .4)); p.Y = Y
  }
  /* The lamp shines on the same side of every nail; a painted flower does not repeat like that. Take out only what repeats, or one long streak. */
  function unshine(ps) {
    for (const p of ps) { const kill = p.busy > .045 ? [] : p.g.filter(o => { const long = o.h > o.w * 1.7 && o.h > .3, same = ps.filter(q => q != p && q.g.some(z => Math.abs(z.s - o.s) < .28 && z.h > z.w * .8)).length; return ps.length > 2 ? same >= (ps.length - 1) * .5 && (o.h > o.w * .8 || o.a < .03) : long }); if (!kill.length) continue; p.lit = true;
      const { T, H } = p, bad = new Uint8Array(W * H); for (const o of kill) for (const k of o.P) { const x = k % W, y = k / W | 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const X = x + a, Y = y + b; if (a * a + b * b < 11 && X >= 0 && Y >= 0 && X < W && Y < H) bad[Y * W + X] = 1 } }
      /* fill from what lies around it */
      let L = [{ w: W, h: H, c: new Float32Array(W * H * 4) }]; for (let i = 0; i < W * H; i++) if (!bad[i]) { for (let z = 0; z < 3; z++) L[0].c[i * 4 + z] = T[i * 3 + z]; L[0].c[i * 4 + 3] = 1 } while (L[L.length - 1].w > 2) { const a = L[L.length - 1], w = Math.ceil(a.w / 2), h = Math.ceil(a.h / 2), b = new Float32Array(w * h * 4); for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) for (let z = 0; z < 4; z++) b[((y >> 1) * w + (x >> 1)) * 4 + z] += a.c[(y * a.w + x) * 4 + z]; for (let i = 0; i < b.length; i += 4) if (b[i + 3]) { for (let z = 0; z < 3; z++) b[i + z] /= b[i + 3]; b[i + 3] = 1 } L.push({ w, h, c: b }) }
      for (let l = L.length - 2; l >= 0; l--) { const a = L[l], b = L[l + 1]; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * 4; if (a.c[i + 3]) continue; const fx = clamp((x + .5) / 2 - .5, 0, b.w - 1), fy = clamp((y + .5) / 2 - .5, 0, b.h - 1), X = fx | 0, Y = fy | 0, s = fx - X, t = fy - Y, V = (p, r, z) => b.c[(Math.min(b.h - 1, r) * b.w + Math.min(b.w - 1, p)) * 4 + z]; for (let z = 0; z < 3; z++) a.c[i + z] = (V(X, Y, z) * (1 - s) + V(X + 1, Y, z) * s) * (1 - t) + (V(X, Y + 1, z) * (1 - s) + V(X + 1, Y + 1, z) * s) * t } }
      for (let it = 0; it < 24; it++) for (let i = 0; i < W * H; i++) if (bad[i]) { const x = i % W, y = i / W | 0, c = L[0].c, e = i * 4; for (let z = 0; z < 3; z++) c[e + z] = ((x ? c[e - 4 + z] : c[e + z]) + (x < W - 1 ? c[e + 4 + z] : c[e + z]) + (y ? c[e - W * 4 + z] : c[e + z]) + (y < H - 1 ? c[e + W * 4 + z] : c[e + z])) / 4 }
      for (let i = 0; i < W * H; i++) if (bad[i]) for (let z = 0; z < 3; z++) T[i * 3 + z] = L[0].c[i * 4 + z]
    }
  }
  const tint = c => { const l = lum(...c) + 1; return [c[0] / l, c[1] / l, c[2] / l] }, far = (a, b) => { const x = tint(a), y = tint(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * .6 + Math.abs(lum(...a) - lum(...b)) / 255 * .5 };
  function even(ps) {
    for (const p of ps) { const px = []; for (let i = 0; i < W * p.H; i += 5) px.push([0, 1, 2].map(z => un(p.T[i * 3 + z]))); p.m = main(px, 3)[0].c } if (ps.length < 3) return;
    for (const p of ps) { const kin = ps.filter(q => { const a = tint(p.m), b = tint(q.m); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .22 && Math.abs(lum(...p.m) - lum(...q.m)) < 75 }); if (kin.length < 3) continue; p.to = [0, 1, 2].map(z => med(kin.map(q => lin(q.m[z])))) }
    for (const p of ps) if (p.to) { const f = p.to.map((v, z) => clamp(v / Math.max(.004, lin(p.m[z])), .55, 1.7)); for (let i = 0; i < p.T.length; i++) p.T[i] *= f[i % 3]; p.m = p.to.map(un) }
  }
  /* where one nail's tip shows the table behind it while its sisters agree, borrow the closest sister */
  function mend(ps) {
    if (ps.length < 3) return; const R = 12, prof = p => Array.from({ length: R }, (_, r) => { const c = [0, 0, 0]; let n = 0; for (let j = r * p.H / R | 0; j < (r + 1) * p.H / R; j += 2) for (let i = 8; i < W - 8; i += 4) { for (let z = 0; z < 3; z++) c[z] += un(p.T[(j * W + i) * 3 + z]); n++ } return c.map(v => v / n) });
    const Q = ps.map(prof), M = Array.from({ length: R }, (_, r) => [0, 1, 2].map(z => med(Q.map(q => q[r][z])))), low = Q.map(q => { let s = 0; for (let r = 1; r < 7; r++) s += far(q[r], M[r]) / 6; return s }), tip = Q.map(q => Math.max(far(q[R - 1], M[R - 1]), far(q[R - 2], M[R - 2])));
    const rough = ps.map(p => { let s = 0, n = 0; for (let j = p.H * .84 | 0; j < p.H - 1; j++) for (let i = 8; i < W - 8; i++) { const a = (j * W + i) * 3; s += Math.abs(un(p.T[a + 1]) - un(p.T[a + 4])) + Math.abs(un(p.T[a + 1]) - un(p.T[a + W * 3 + 1])); n++ } return s / n / 255 }), calm = med(rough); rough.forEach((v, i) => tip[i] += clamp((v - calm * 1.6 - .01) * 12, 0, .4));
    ps.forEach((p, i) => { if (low[i] > .16 || tip[i] < .17) return; const k = ps.map((_, q) => q).filter(q => q != i && low[q] < .16 && tip[q] < .17).sort((a, b) => low[a] + tip[a] - low[b] - tip[b]); if (k.length) { p.T = ps[k[0]].T.slice(); p.H = ps[k[0]].H; p.lent = true } })
  }
  /* main colours of a set of pixels, biggest first */
  function main(px, k = 4, wt) {
    if (!px.length) return []; let C = [px[0]]; while (C.length < k) { let b = -1, bp = null; for (let i = 0; i < px.length; i += Math.max(1, px.length / 700 | 0)) { const p = px[i], d = Math.min(...C.map(c => (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2)); if (d > b) { b = d; bp = p } } C.push(bp) }
    let S; for (let it = 0; it < 12; it++) { S = C.map(() => [0, 0, 0, 0]); px.forEach((p, i) => { let b = 1e9, j = 0; C.forEach((c, q) => { const d = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (d < b) { b = d; j = q } }); const w = wt ? wt[i] : 1, s = S[j]; s[0] += p[0] * w; s[1] += p[1] * w; s[2] += p[2] * w; s[3] += w }); C = S.map((s, i) => s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : C[i]) }
    const t = S.reduce((a, s) => a + s[3], 0) || 1; return C.map((c, i) => ({ c, s: S[i][3] / t })).sort((a, b) => b.s - a.s)
  }
  /* which shape is it filed to? compare the outline's tip with every shape we know */
  function shapeOf(ps) {
    const vote = {}, all = med(ps.map(p => p.n.L / p.n.W)); for (const { n } of ps) { if (!n.prof || !n.f && ps.length > 2) continue; const R = n.L / n.W, hw = v => { const [l, r] = edge(n, v); return (r - l) / 2 }, mx = Math.max(...[.4, .48, .56, .64].map(hw));
      for (const k in SHAPES) { if (k == 'lipstick' || SHAPES[k].min > (all - 1.36) * 1.6) continue; const e = NAIL.outline({ shape: k }, R, Math.min(1.25, R * .8)), at = v => { const [l, r] = e(v * R); return Math.sqrt(((r - l) / 2 / .5) ** 2 + .012) }; let er = 0; for (const [v, w] of [[.74, .6], [.82, .9], [.88, 1.2], [.92, 1.5], [.95, 1.5]]) er += w * Math.abs(at(v) - Math.min(1.04, hw(v) / mx)); vote[k] = (vote[k] || 0) + er + ({ flare: .2, stiletto: .08, coffin: .16, oval: all > 1.7 ? .08 : 0 }[k] || 0) } }
    const o = Object.entries(vote).sort((a, b) => a[1] - b[1]); shapeOf.log = o.map(([k, v]) => k + ' ' + v.toFixed(2)).join(', '); return o.length ? o[0][0] : 'oval'
  }
  /* c: the picture, nails: what HAND.find saw in it. Gives a design, or null when there is nothing worth copying */
  function copy(c, nails) {
    let L = nails.filter(n => n.W > 15 && n.L > n.W * .7 && Math.abs(n.phi || 0) < .5); if (!L.length) return null; const I = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height), E = lamp(I, L), pick = {};
    for (const n of L) { const s = n.W * (n.t ? 1 : .6) * (1 - Math.abs(n.phi || 0)); if (!pick[n.f] || pick[n.f].s < s) pick[n.f] = { n, s } } const ps = Object.values(pick).map(o => peel(c, o.n, E)); ps.forEach(flatten); ps.forEach(glints); unshine(ps); even(ps); mend(ps); if (ps.length > 2) { const t = ps.findIndex(p => !p.n.f); if (t >= 0 && !ps.some((q, i) => i != t && far(q.m, ps[t].m) < .2)) ps.splice(t, 1) }
    const id = Date.now().toString(36) + (Math.random() * 1296 | 0).toString(36), S = {}, px = []; for (const p of ps) { const t = cv(W, p.H), g = t.getContext('2d'), J = g.createImageData(W, p.H); for (let i = 0; i < W * p.H; i++) { const q = [0, 1, 2].map(z => un(Math.min(.93, p.T[i * 3 + z]))); J.data.set([q[0], q[1], q[2], 255], i * 4); if (i % 7 == 0) px.push(q) } g.putImageData(J, 0, 0); S[p.n.f] = t } sets.set(id, S);
    const m = main(px, 4).map(o => hex(o.c)), R = med(ps.map(p => p.n.L / p.n.W)), matte = ps.length > 1 && ps.every(p => p.over < .075 && p.busy < .03);
    return { shape: shapeOf(ps), len: +clamp((R - 1.12) / 1.9, .02, 1).toFixed(2), c: [m[0], m[1] || '#ffffff', m[2] || '#e8bd62'], finish: matte ? 'matte' : 'gloss', art: 'pic', pic: id, pat: 'all', swap: 0, acc: 0, sheer: 0, seed: 1, n: 'From your photo' }
  }
  const tex = (id, f) => { const S = sets.get(id); if (!S) return null; if (S[f]) return S[f]; const k = Object.keys(S).map(Number).sort((a, b) => Math.abs(a - f) - Math.abs(b - f)); return S[k[0]] };
  /* the colours of a picture without nails: what stands in the middle and has colour counts more than a wall behind it */
  function colours(c) {
    const N = 80, k = N / Math.max(c.width, c.height), t = cv(Math.max(1, c.width * k | 0), Math.max(1, c.height * k | 0)), g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, t.width, t.height); const D = g.getImageData(0, 0, t.width, t.height).data, px = [], wt = [];
    for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) { const i = (y * t.width + x) * 4, p = [D[i], D[i + 1], D[i + 2]], M = Math.max(...p), m = Math.min(...p), s = M ? (M - m) / M : 0, dx = (x + .5) / t.width - .5, dy = (y + .5) / t.height - .5, skin = p[0] > p[1] && p[1] > p[2] && p[0] - p[2] > 25 && p[0] - p[2] < 110 && s > .15 && s < .55 && M > 90; px.push(p); wt.push(Math.exp(-(dx * dx + dy * dy) * 5) * (.3 + s) * (skin ? .3 : 1)) }
    const o = []; for (const { c: q, s } of main(px, 7, wt)) if (s > .04 && o.every(z => Math.hypot(...z.map((v, i) => v - q[i])) > 46)) o.push(q); return o.slice(0, 3).map(hex)
  }
  /* saved designs keep their pictures in the browser, small */
  const KEY = 'nailPics'; const all = () => { try { return JSON.parse(localStorage[KEY] || '{}') } catch { return {} } };
  function keep(id) { const S = sets.get(id); if (!S) return; const a = all(); a[id] = Object.fromEntries(Object.entries(S).map(([f, c]) => [f, c.toDataURL('image/jpeg', .9)])); try { localStorage[KEY] = JSON.stringify(a) } catch { } }
  function drop(id) { const a = all(); delete a[id]; try { localStorage[KEY] = JSON.stringify(a) } catch { } }
  async function open() { for (const [id, S] of Object.entries(all())) { const o = {}; for (const [f, u] of Object.entries(S)) try { const i = new Image; i.src = u; await i.decode(); const c = cv(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); o[f] = c } catch { } if (Object.keys(o).length) sets.set(id, o) } }
  return { copy, tex, colours, keep, drop, open, has: id => sets.has(id), log: () => shapeOf.log }
})();
