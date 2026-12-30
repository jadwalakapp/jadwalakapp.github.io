/* Finds the nails. MediaPipe gives the finger joints; one small network spots each nail, a second traces its edge. */
const HAND = (() => {
  const { clamp, ss } = NAIL;
  /* Name MediaPipe asks for -> file here. Everything is gzipped; inside Claude it is wrapped in json as well, because only common file types are served there. */
  const WEB = 'web' in document.documentElement.dataset, simd = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 9, 1, 7, 0, 65, 0, 253, 15, 26, 11])) } catch { return true } })();
  const bin = `hands_solution_${simd ? 'simd_' : ''}wasm_bin.wasm`, files = { [bin]: simd ? 'run' : 'run-old', 'hand_landmark_full.tflite': 'joints', 'hands_solution_packed_assets.data': 'palm', 'hands.binarypb': 'graph' }, SIZE = WEB ? /*WEBSIZE*/7626000 : /*APPSIZE*/10170000, urls = {};
  const nap = ms => new Promise(r => setTimeout(r, ms));
  let H, last, ready;
  async function unzip(blob) { if (window.DecompressionStream) return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob(); await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'inflate.js' + (window.VER || ''); s.onload = ok; s.onerror = no; document.head.append(s) }); return new Blob([GUNZIP(new Uint8Array(await blob.arrayBuffer()))]) }
  /* a phone network drops now and then: try each file three times before giving up */
  async function get(name, on) {
    for (let k = 0; ; k++) { let got = 0; try {
      const r = await fetch(`ai/${name}.${WEB ? 'bin' : 'json'}`); if (!r.ok) throw Error(name + ' ' + r.status); const d = r.body.getReader(), part = []; for (; ;) { const { done, value } = await d.read(); if (done) break; part.push(value); got += value.length; on(value.length) }
      let b = new Blob(part); if (!WEB) { const t = atob(JSON.parse(await b.text())[0]), u = new Uint8Array(t.length); for (let i = 0; i < u.length; i++) u[i] = t.charCodeAt(i); b = new Blob([u]) } return await unzip(b)
    } catch (e) { on(-got); if (k > 1) { e.net = true; throw e } await nap(700 + k * 1500) } }
  }
  async function load(on = () => { }) {
    hire(); if (ready) return ready;
    return ready = (async () => {
      let got = 0; const add = n => on(clamp((got += n) / SIZE, 0, .97));
      await Promise.all(Object.entries(files).map(async ([f, n]) => { if (urls[f]) return; const b = await get(n, add); urls[f] = URL.createObjectURL(f == bin ? new Blob([b], { type: 'application/wasm' }) : b) }));
      H = new Hands({ locateFile: f => urls[f] || 'ai/' + f });
      H.setOptions({ staticImageMode: true, maxNumHands: 2, modelComplexity: 1, minDetectionConfidence: .4 }); H.onResults(r => last = r);
      await H.initialize(); on(1)
    })().catch(e => { ready = null; throw e })
  }
  /* ---- the networks run in a few workers side by side, or right here if workers are not allowed ---- */
  let team, id = 0; const wait = new Map;
  function hire() { if (team) return; team = []; try { for (let k = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 4) - 1)); k--;) { const w = new Worker('netrun.js' + (window.VER || '')); w.onmessage = e => { const j = wait.get(e.data.i); wait.delete(e.data.i); j?.res(e.data.z) }; w.onerror = () => { team = []; for (const [, j] of wait) j.res(RUN(j.x, j.w)); wait.clear() }; team.push(w) } } catch { team = [] } }
  const net = (x, w) => { hire(); if (!team.length) return Promise.resolve(RUN(x, w)); return new Promise(res => { const i = ++id; wait.set(i, { res, x, w }); team[i % team.length].postMessage({ i, x, w }) }) };
  const N = 64, cc = document.createElement('canvas'); cc.width = cc.height = N; const cx = cc.getContext('2d', { willReadFrequently: true });
  const big = document.createElement('canvas'); big.width = big.height = 256; const bx = big.getContext('2d');
  /* cut a square of half-size h around x,y, turned so angle a points up, and run a network on it */
  async function peek(src, x, y, a, h, which) {
    const k = 256 / (2 * h), u = [Math.cos(a), Math.sin(a)], q = [-u[1], u[0]];
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.fillStyle = '#777'; bx.fillRect(0, 0, 256, 256); bx.imageSmoothingQuality = 'high';
    bx.setTransform(q[0] * k, -u[0] * k, q[1] * k, -u[1] * k, 128 - (q[0] * x + q[1] * y) * k, 128 + (u[0] * x + u[1] * y) * k); bx.drawImage(src, 0, 0);
    cx.imageSmoothingQuality = 'high'; cx.drawImage(big, 0, 0, N, N);
    const d = cx.getImageData(0, 0, N, N).data, I = new Float32Array(N * N * 3), m = [0, 0, 0];
    for (let i = 0; i < N * N; i++) for (let c = 0; c < 3; c++) m[c] += I[i * 3 + c] = d[i * 4 + c] / 255;
    let v = 0; for (let i = 0; i < I.length; i++) { I[i] -= m[i % 3] / (N * N); v += I[i] ** 2 } v = Math.sqrt(v / I.length) + .05; for (let i = 0; i < I.length; i++) I[i] /= v;
    return { z: await net(I, which), u, q, px: 2 * h / N, d }
  }
  function blob(z, near) {
    const seen = new Uint8Array(N * N); let best = null;
    for (let s = 0; s < N * N; s++) {
      if (seen[s] || z[s] <= 0) continue; const st = [s], P = []; seen[s] = 1; let sx = 0, sy = 0, sz = 0;
      while (st.length) { const p = st.pop(), X = p % N, Y = p / N | 0; P.push([X, Y]); sx += X; sy += Y; sz += Math.min(8, z[p]); for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const A = X + e, B = Y + f, t = B * N + A; if (A >= 0 && B >= 0 && A < N && B < N && !seen[t] && z[t] > 0) { seen[t] = 1; st.push(t) } } }
      const n = P.length; if (n < 45) continue; const mx = sx / n, my = sy / n, dist = Math.hypot(mx - 31.5, my - 31.5), sc = dist - Math.min(n, 300) * .03; if (dist < near && (!best || sc < best.sc)) best = { P, mx, my, sc, n, cf: sz / n }
    }
    return best
  }
  /* guess: centre x,y, angle a, D = last finger joint length. Returns a nail or null */
  async function refine(src, x, y, a, D) {
    const { z, u, q, px } = await peek(src, x, y, a, .95 * D), best = blob(z, 21); if (!best) return null;
    let xx = 0, xy = 0, yy = 0; for (const [X, Y] of best.P) { const A = X - best.mx, B = Y - best.my; xx += A * A; xy += A * B; yy += B * B }
    const t = .5 * Math.atan2(2 * xy, xx - yy), e = Math.sqrt((xx - yy) ** 2 + 4 * xy * xy) / (xx + yy);  /* long axis, trusted only when the nail is clearly elongated */
    let off = t + Math.PI / 2; off = Math.atan2(Math.sin(off * 2), Math.cos(off * 2)) / 2; off = clamp(off, -.45, .45) * ss(.12, .5, e);
    const U = [Math.sin(off), -Math.cos(off)], Q = [-U[1], U[0]], al = [], ac = []; for (const [X, Y] of best.P) { al.push((X - best.mx) * U[0] + (Y - best.my) * U[1]); ac.push((X - best.mx) * Q[0] + (Y - best.my) * Q[1]) }
    al.sort((a, b) => a - b); ac.sort((a, b) => a - b); const pc = (r, p) => r[Math.round((r.length - 1) * p)];
    const L = (pc(al, .985) - pc(al, .015) + 1.6) * px, Wd = (pc(ac, .98) - pc(ac, .02) + 1.8) * px, mid = (pc(ac, .98) + pc(ac, .02)) / 2, b0 = pc(al, .015) - .8, A = a + off;
    const w = (X, Y) => [x + (q[0] * X - u[0] * Y) * px, y + (q[1] * X - u[1] * Y) * px], c = w(best.mx - 31.5 + U[0] * b0 + Q[0] * mid, best.my - 31.5 + U[1] * b0 + Q[1] * mid);
    return { x: c[0], y: c[1], a: A, W: Wd, L, n: best.n, cf: best.cf, sol: best.n * px * px / (Wd * L), edge: best.P.some(([X, Y]) => X < 1 || Y < 1 || X > N - 2 || Y > N - 2) }
  }
  /* a cuticle is always a smooth arc running into a straight side: fit that to each side, so a stray shine or crease can't dent it */
  function curve(T, j) {
    let best = null; const g = (v, c, p) => v < c ? Math.pow(1 - Math.pow(1 - v / c, p), .5) : 1;
    for (const c of [.14, .18, .23, .28, .34, .4, .47]) for (const p of [1.7, 2, 2.35, 2.8]) {
      let w = T.map(() => 1), A = 0, B = 0; for (let it = 0; it < 4; it++) { let a = 1e-6, b = 0, d = .02, e = 0, f = 0; T.forEach(([v, ...x], i) => { const G = g(v, c, p), H = Math.max(0, v - c), y = x[j - 1], q = w[i] * (.25 + v); a += q * G * G; b += q * G * H; d += q * H * H; e += q * G * y; f += q * H * y }); const D = a * d - b * b; A = (e * d - f * b) / D; B = (a * f - b * e) / D; w = T.map(([v, ...x]) => 1 / (1 + (Math.abs(x[j - 1] - A * g(v, c, p) - B * Math.max(0, v - c)) / .03) ** 2)) }
      const er = T.reduce((s, [v, ...x]) => s + Math.min(.09, Math.abs(x[j - 1] - A * g(v, c, p) - B * Math.max(0, v - c))) * (.25 + v), 0); if (!best || er < best.er) best = { er, c, p, A, B }
    }
    /* a side that is far off centre is a shadow or a reflection, not a nail */
    const s = j == 1 ? -1 : 1, A = best.A * s; if (A < .34 || A > .66) return false; const A1 = clamp(A, .43, .56), B1 = clamp(best.B * s, -.09, .07); for (const t of T) t[j] = s * (A1 * g(t[0], best.c, best.p) + B1 * Math.max(0, t[0] - best.c)); return true
  }
  /* second look from close up: follow the real edge, row by row, finer than a pixel */
  async function trace(src, n) {
    let { x, y, a, W: wd, L } = n, out = null;
    for (let pass = 0, wide = 0; pass < 2; pass++) {
      const X = x + Math.cos(a) * L / 2, Y = y + Math.sin(a) * L / 2, h = .72 * Math.max(L, wd * 1.15), { z, u, q, px, d } = await peek(src, X, Y, a, h, 'edge'), b = blob(z, 16); if (!b) return out; if (b.P.some(([p, r]) => p < 1 || r < 1 || p > N - 2 || r > N - 2)) { if (wide++ > 1) return out; x -= Math.cos(a) * L * .15; y -= Math.sin(a) * L * .15; L *= 1.3; wd *= 1.15; pass--; continue } /* it runs off the picture: step back */
      const mine = new Uint8Array(N * N); for (const [p, r] of b.P) mine[r * N + p] = 1; for (let i = 0; i < N * N; i++) if (z[i] > 0 && !mine[i]) z[i] = -1;
      const Z = (p, r) => { p = clamp(p, 0, N - 1.001); r = clamp(r, 0, N - 1.001); const i = p | 0, j = r | 0, s = p - i, t = r - j; return (z[j * N + i] * (1 - s) + z[j * N + i + 1] * s) * (1 - t) + (z[(j + 1) * N + i] * (1 - s) + z[(j + 1) * N + i + 1] * s) * t };
      const R = []; let mid = b.mx; for (let r = N - 1.5; r > .5; r -= .5) { let m = mid; if (Z(m, r) <= 0) { let f = null; for (let s = .5; s < 12 && f === null; s += .5) { if (Z(m + s, r) > 0) f = m + s; else if (Z(m - s, r) > 0) f = m - s } if (f === null) { if (R.length > 8) break; continue } m = f } const go = s => { let p = m, v = Z(p, r); while (p > 0 && p < N - 1) { const w = Z(p + s * .5, r); if (w <= 0) return p + s * .5 * v / (v - w); p += s * .5; v = w } return p }; const l = go(-1), g = go(1); R.push([31.5 - r, l - 31.5, g - 31.5]); mid = mid * .6 + (l + g) / 2 * .4 }
      if (R.length < 16) return out;
      /* lean of the middle line */
      const y0 = R[0][0] - .25, y1 = R[R.length - 1][0] + .25, len = y1 - y0, C = R.filter(r => r[0] > y0 + len * .2 && r[0] < y0 + len * .8), my = C.reduce((s, r) => s + r[0], 0) / C.length, mm = C.reduce((s, r) => s + (r[1] + r[2]) / 2, 0) / C.length, sl = C.reduce((s, r) => s + (r[0] - my) * ((r[1] + r[2]) / 2 - mm), 0) / C.reduce((s, r) => s + (r[0] - my) ** 2, 0), ws = C.map(r => r[2] - r[1]).sort((p, r) => p - r), w = ws[Math.floor(ws.length * .85)], c0 = mm;
      const at = (ac, al) => [X + (q[0] * ac + u[0] * al) * px, Y + (q[1] * ac + u[1] * al) * px], B = at(c0, y0); const lookup = v => { const r = y0 + v * len; let i = 0; while (i < R.length - 2 && R[i + 1][0] < r) i++; const s = R[i], t = R[i + 1], k = clamp((r - s[0]) / (t[0] - s[0]), 0, 1); return [s[1] + (t[1] - s[1]) * k, s[2] + (t[2] - s[2]) * k] };
      const T = []; for (let i = 0; i < 26; i++) { const v = (i / 25) ** 1.7 * .9; let l = 0, g = 0; for (const e of [-.015, 0, .015]) { const o = lookup(Math.max(.02, v + e)); l += o[0] / 3; g += o[1] / 3 } T.push([+v.toFixed(4), (l - c0) / w, (g - c0) / w]) } const prof = Array.from({ length: 41 }, (_, i) => lookup(clamp(i / 40, .012, .988)).map(v => +((v - c0) / w).toFixed(3))); if ([1, 2].some(j => !curve(T, j))) return out;
      x = B[0]; y = B[1]; wd = w * px; L = len * px; if (wd > L * 1.35 || wd < L * .3) return out; out = { ...n, x, y, a, W: wd, L, prof, t: T.map(t => t.map(v => +v.toFixed(4))), ...tone(d, b, z) };
      if (pass == 0) { const da = clamp(Math.atan(sl), -.25, .25); if (Math.abs(da) > .02) { const m = [x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2]; a += da; x = m[0] - Math.cos(a) * L / 2; y = m[1] - Math.sin(a) * L / 2 } }
    }
    return out
  }
  /* is she already wearing colour? compare the nail with the skin right around it */
  function tone(d, b, z) {
    const S = [0, 0, 0, 0], K = [0, 0, 0, 0]; for (let i = 0; i < N * N; i++) { const X = i % N, Y = i / N | 0, t = z[i] > 1.5 ? S : z[i] < -2.5 && Y > b.my && Math.abs(X - b.mx) < 24 ? K : null; if (t) { for (let c = 0; c < 3; c++) t[c] += (d[i * 4 + c] / 255) ** 2.2; t[3]++ } } if (!S[3] || !K[3]) return { polished: false };
    let v1 = 0, v2 = 0, vn = 0; for (let i = 0; i < N * N; i++) if (z[i] > 2.2) { const l = Math.log(d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11 + 6); v1 += l; v2 += l * l; vn++ } const busy = vn > 60 ? Math.sqrt(Math.max(0, v2 / vn - (v1 / vn) ** 2)) : 0;
    const r = [0, 1, 2].map(c => Math.log((S[c] / S[3] + .004) / (K[c] / K[3] + .004))), m = (r[0] + r[1] + r[2]) / 3, ch = Math.hypot(...r.map(v => v - m)); return { polished: ch > .62 || m < -.75 || m > 1.25 || busy > .3, busy: +busy.toFixed(3) }
  }
  async function sweep(src, out) {
    const w = src.width, h = src.height, M = Math.max(w, h), c = [], small = document.createElement('canvas'), k = Math.min(1, 480 / M); small.width = w * k; small.height = h * k; const g = small.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, small.width, small.height); const I = g.getImageData(0, 0, small.width, small.height), at = (x, y) => { x = x * k | 0; y = y * k | 0; if (x < 0 || y < 0 || x >= I.width || y >= I.height) return null; const i = (y * I.width + x) * 4; return [I.data[i], I.data[i + 1], I.data[i + 2]] };
    const base = out.length ? out.reduce((a, n) => a + n.L, 0) / out.length / .66 : 0;
    const skinny = c => c && c[0] > 50 && c[0] > c[2] * 1.05, raw = [];
    for (const D of base ? [base] : [M * .2, M * .3, M * .13]) { if (raw.filter((n, i) => n.cf > 3.4 && raw.slice(0, i).every(z => Math.hypot(z.mx - n.mx, z.my - n.my) > n.W * .7)).length > 3) break; const G = []; for (let y = D * .4; y < h; y += D * .75) for (let x = D * .4; x < w; x += D * .75) if ([[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]].filter(o => skinny(at(x + o[0] * D, y + o[1] * D))).length > 1) G.push(refine(src, x, y, -Math.PI / 2, D));
      for (const n of await Promise.all(G)) if (n && n.cf > 2) raw.push({ ...n, mx: n.x + Math.cos(n.a) * n.L / 2, my: n.y + Math.sin(n.a) * n.L / 2 }) }
    raw.sort((a, b) => b.cf * b.sol - a.cf * a.sol); const pick = [];
    for (const n of raw) if (pick.length < 14 && pick.every(z => Math.hypot(z.mx - n.mx, z.my - n.my) > Math.max(z.W, n.W) * .6) && out.every(z => Math.hypot(z.x + Math.cos(z.a) * z.L / 2 - n.mx, z.y + Math.sin(z.a) * z.L / 2 - n.my) > z.W * .75)) pick.push(n);
    for (const n of await Promise.all(pick.map(p => settle(src, p, at)))) if (n) c.push(n);
    c.sort((a, b) => b.cf * b.sol - a.cf * a.sol);
    const ok = []; for (const n of c) { const m = z => [z.x + Math.cos(z.a) * z.L / 2, z.y + Math.sin(z.a) * z.L / 2], p = m(n); if ([...out, ...ok].every(z => { const q = m(z); return Math.hypot(p[0] - q[0], p[1] - q[1]) > Math.max(z.W, n.W) * .75 })) ok.push(n) }
    const ref = [...out, ...ok.slice(0, 3)].map(n => n.W * n.L).sort((a, b) => a - b), md = ref[ref.length >> 1], top = ok.slice(0, 3).reduce((a, n) => a + n.cf * n.sol, 0) / Math.max(1, Math.min(3, ok.length));
    ok.filter(n => n.cf * n.sol > top * .66 && n.W * n.L > md * .3 && n.W * n.L < md * 2.6).slice(0, 10 - out.length).sort((a, b) => a.x - b.x).forEach(n => out.push({ x: n.x, y: n.y, a: n.a, W: n.W, L: Math.min(n.L, n.W * 2.6), f: out.length % 5, cf: n.cf, loose: true }))
  }
  /* which way does it point? look at it at four turns */
  async function aim(src, n) {
    const x = n.x + Math.cos(n.a) * n.L / 2, y = n.y + Math.sin(n.a) * n.L / 2, h = 1.35 * Math.max(n.L, n.W), s = (await Promise.all([0, 1, 2, 3].map(i => peek(src, x, y, n.a + i * Math.PI / 2, h, 'up')))).map(o => o.z[0]), k = n.L > n.W * 1.16 ? [0, 2] : [0, 1, 2, 3]; let b = k[0]; for (const i of k) if (s[i] > s[b]) b = i;
    return { turn: b * Math.PI / 2, up: s[b] - Math.max(...k.filter(i => i != b).map(i => s[i])) }
  }
  /* look again, centred, at several turns; then point the nail away from the finger it sits on */
  async function settle(src, n, at) {
    const X = n.x + Math.cos(n.a) * n.L / 2, Y = n.y + Math.sin(n.a) * n.L / 2, D = Math.max(n.L, n.W) / .68; let best = null;
    for (const m of await Promise.all([0, 1, 2, 3].map(i => refine(src, X, Y, i * Math.PI / 4 - Math.PI / 2, D)))) { if (!m || m.edge || m.sol < .62 || m.sol > .97) continue; const r = m.L / m.W; if (r < .8 || r > 2.8) continue; m.q = m.cf * m.sol + Math.min(r, 1.4); if (!best || m.q > best.q) best = m }
    if (!best || best.cf < 3) return null;
    const u = [Math.cos(best.a), Math.sin(best.a)], cx = best.x + u[0] * best.L / 2, cy = best.y + u[1] * best.L / 2, P = (al, ac) => at(cx + u[0] * al - u[1] * ac, cy + u[1] * al + u[0] * ac);
    const skin = c => c && c[0] > 50 && c[0] > c[2] * 1.08 && c[0] >= c[1] ? 1 : 0; let s = 0; for (const d of [.75, 1, 1.3, 1.7]) for (const t of [0, 1, 2, 3, 4, 5, 6, 7]) s += skin(P(Math.cos(t * Math.PI / 4) * best.L * d, Math.sin(t * Math.PI / 4) * best.L * d)); if (s < 6) return null;
    const v = await aim(src, best); if (v.turn) { const m = await refine(src, cx, cy, best.a + v.turn, D); if (m && !m.edge) return { ...m, up: v.up } } best.up = v.up;
    return best
  }
  /* Nails of one hand are a family. One far smaller than its sisters is a drawing on the nail, or a shine, and not the nail: look again at the size it should be. */
  const REL = [1.25, 1, 1.05, 1, .8], md = a => { a = [...a].sort((p, q) => p - q); return a[a.length >> 1] };
  async function family(src, N) {
    return Promise.all(N.map(async n => {
      if (n.loose || n.j == null) return n; const S = N.filter(z => z != n && z.hi == n.hi && z.j != null && z.cf && z.f); if (S.length < 2) return n;
      const W = md(S.map(z => z.W / REL[z.f])) * REL[n.f], r = md(S.map(z => z.L / z.W)); if (n.cf && n.W > W * .64 && n.L > W * r * .58) return n;
      const cx = n.x + Math.cos(n.a) * n.L / 2, cy = n.y + Math.sin(n.a) * n.L / 2, near = n.cf && Math.hypot(cx - n.jx, cy - n.jy) < n.D * .3, da = Math.atan2(Math.sin(n.a - n.j), Math.cos(n.a - n.j)), a = n.cf && Math.abs(da) < .3 ? n.a : n.j, L = W * r;
      const X = near ? cx : n.jx, Y = near ? cy : n.jy, g = { ...n, a, W, L, x: X - Math.cos(a) * L / 2, y: Y - Math.sin(a) * L / 2, t: undefined, cf: 2 }, t = await trace(src, g);
      if (t && t.W > W * .7 && t.W < W * 1.4 && t.L > L * .62 && t.L < L * 1.5) return t; return n.cf ? { ...g, polished: true } : n
    }))
  }
  async function find(src) {
    const w = src.width, h = src.height, c = document.createElement('canvas'), g = c.getContext('2d'); let L = [], hd = [];
    /* close-up photos: shrink the hand inside a margin so the palm finder can see it */
    for (const [f, o, r] of [[1, .5, 0], [.6, .5, 0], [.45, .8, 0], [.6, .5, Math.PI], [.6, .5, Math.PI / 2], [.6, .5, -Math.PI / 2]]) {
      const S = Math.min(1, 1100 / Math.max(w, h)); let cw = w * S, ch = h * S; if (f < 1) cw = ch = Math.max(cw, ch); c.width = cw; c.height = ch;
      g.fillStyle = '#8a8480'; g.fillRect(0, 0, c.width, c.height); const k = f * S; g.setTransform(Math.cos(r) * k, Math.sin(r) * k, -Math.sin(r) * k, Math.cos(r) * k, cw / 2, f < 1 ? ch * o : ch / 2); g.drawImage(src, -w / 2, -h / 2); const M = g.getTransform().inverse(); g.setTransform(1, 0, 0, 1, 0, 0);
      last = null; H.reset(); await H.send({ image: c });
      hd = last?.multiHandedness || []; L = (last?.multiHandLandmarks || []).map(l => l.map(p => { const X = p.x * c.width, Y = p.y * c.height; return [M.a * X + M.c * Y + M.e + w / 2, M.b * X + M.d * Y + M.f + h / 2] })); if (L.length) break
    }
    const out = [], got = await Promise.all(L.flatMap((p, hi) => [[2, 3, 4], [6, 7, 8], [10, 11, 12], [14, 15, 16], [18, 19, 20]].map(async ([a, d, t], f) => {
      const mid = Math.hypot(p[9][0] - p[0][0], p[9][1] - p[0][1]);
      let ux = p[t][0] - p[d][0], uy = p[t][1] - p[d][1]; const D0 = Math.hypot(ux, uy), D = clamp(D0, mid * [.27, .22, .23, .22, .19][f], mid * .42); ux /= D0; uy /= D0; const ang = Math.atan2(uy, ux);
      if (p[t][0] < -D * .3 || p[t][1] < -D * .3 || p[t][0] > w + D * .3 || p[t][1] > h + D * .3) return;
      let n = await refine(src, p[t][0] - .06 * D * ux, p[t][1] - .06 * D * uy, ang, D);
      if (n) { const s = n, m = await refine(src, s.x + Math.cos(s.a) * s.L / 2, s.y + Math.sin(s.a) * s.L / 2, s.a, clamp(s.L / .68, D * .65, D * 1.5)); if (m) n = m; if (n.W < D * .2 || n.W > D * 1.05 || n.L < D * .22) n = null }
      if (n && n.cf < 1.6) n = null;
      if (!n) { /* back of the hand, but the nail edge is too faint to trace: place it from the finger's proportions */
        const back = ((p[5][0] - p[0][0]) * (p[17][1] - p[0][1]) - (p[5][1] - p[0][1]) * (p[17][0] - p[0][0]) > 0) == (hd[hi]?.label == 'Right');
        if (!back || D0 < mid * .2 || f == 0) return; n = { x: p[t][0] - .38 * D * ux, y: p[t][1] - .38 * D * uy, a: ang, W: D * .5, L: D * .62 }
      }
      return { ...n, f, hi, j: ang, jx: p[t][0] - .06 * D * ux, jy: p[t][1] - .06 * D * uy, D }
    })));
    for (const n of got) { if (!n || out.some(z => Math.hypot(z.x - n.x, z.y - n.y) < Math.min(z.W, n.W) * .6)) continue; n.L = clamp(n.L, n.W * .85, n.W * 2.6); out.push({ ...n, cf: n.cf || 0 }) }
    /* close-ups and curled hands: sweep the photo for nails the joints did not lead to */
    if (out.length < 4) await sweep(src, out);
    const all = await family(src, await Promise.all(out.map(async n => (n.cf && await trace(src, n)) || { ...n, polished: !!n.cf })));
    /* finger length against nail width, from fingers that lie straight */
    const slim = md(L.flatMap((p, hi) => [[5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]].flatMap((k, i) => { const n = all.find(n => n.hi == hi && n.f == i + 1 && n.cf), d = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]), s = d(k[0], k[1]) + d(k[1], k[2]) + d(k[2], k[3]), t = d(k[0], k[3]); return n && t > s * .95 ? [t / n.W] : [] })));
    return { slim, nails: all.map(({ hi, j, jx, jy, D, n: _, sol, edge, ...n }) => ({ ...n, h: hi })), hands: L.length }
  }
  /* live video: the same hand is followed from frame to frame instead of searched for each time */
  const video = async on => { H.setOptions({ staticImageMode: !on, maxNumHands: on ? 1 : 2, minDetectionConfidence: on ? .5 : .4, minTrackingConfidence: .5 }); H.reset(); await H.initialize() };
  const joints = async c => { last = null; await H.send({ image: c }); const p = last?.multiHandLandmarks?.[0]; return p ? { p: p.map(q => [q.x * c.width, q.y * c.height]), right: last.multiHandedness?.[0]?.label == 'Right' } : null };
  return { load, find, refine, trace, video, joints }
})();
