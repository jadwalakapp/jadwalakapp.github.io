/* Runs the two nail networks (64x64 picture in, nail mask out). The page loads it, and so does each of its workers. */
const RUN = (() => {
  const open = N => N.map(l => { const s = atob(l.d), a = new Float32Array(s.length); for (let i = 0; i < a.length; i++) a[i] = (s.charCodeAt(i) << 24 >> 24) * l.s; return { k: l.k, i: l.i, o: l.o, w: a, b: l.b } }), W = {};
  function conv(x, n, l, relu = true) {
    const { k, i: I, o: O, w, b } = l, p = k >> 1, y = new Float32Array(n * n * O);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const q = (r * n + c) * O; for (let o = 0; o < O; o++) y[q + o] = b[o];
      for (let kr = 0; kr < k; kr++) { const rr = r + kr - p; if (rr < 0 || rr >= n) continue; for (let kc = 0; kc < k; kc++) { const cc = c + kc - p; if (cc < 0 || cc >= n) continue; let s = (rr * n + cc) * I, z = (kr * k + kc) * I * O, i = 0; for (; i + 3 < I; i += 4, s += 4, z += 4 * O) { const a = x[s], b = x[s + 1], c = x[s + 2], d = x[s + 3], z1 = z + O, z2 = z1 + O, z3 = z2 + O; for (let o = 0; o < O; o++) y[q + o] += a * w[z + o] + b * w[z1 + o] + c * w[z2 + o] + d * w[z3 + o] } for (; i < I; i++, s++, z += O) { const v = x[s]; for (let o = 0; o < O; o++) y[q + o] += v * w[z + o] } } }
      if (relu) for (let o = 0; o < O; o++) if (y[q + o] < 0) y[q + o] *= .1
    } return y
  }
  const pool = (x, n, d) => { const m = n / 2, y = new Float32Array(m * m * d); for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) for (let k = 0; k < d; k++) { const a = (r * 2 * n + c * 2) * d + k; y[(r * m + c) * d + k] = Math.max(x[a], x[a + d], x[a + n * d], x[a + n * d + d]) } return y };
  const upcat = (x, n, d, z, e) => { const m = n * 2, D = d + e, y = new Float32Array(m * m * D); for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) { const q = (r * m + c) * D, a = ((r >> 1) * n + (c >> 1)) * d; for (let k = 0; k < d; k++) y[q + k] = x[a + k]; const b = (r * m + c) * e; for (let k = 0; k < e; k++) y[q + d + k] = z[b + k] } return y };
  /* one number: does the nail in this picture point up? */
  function up(x) { const w = W.up ||= open(UP.slice(0, 4)), d = UP[4]; let n = 64, y = x; for (const l of w) { y = pool(conv(y, n, l), n, l.o); n /= 2 } let s = d.b; const q = W.upd ||= open([{ ...d, k: 1, i: 1, o: 1, b: [0] }])[0].w; for (let i = 0; i < y.length; i++) s += y[i] * q[i]; return Float32Array.of(s) }
  return function net(x, which) {
    if (which == 'up') return up(x);
    const w = W[which] ||= open(which == 'edge' ? EDGE : NET), a = conv(x, 64, w[0]), b = conv(pool(a, 64, 12), 32, w[1]), c = conv(conv(pool(b, 32, 16), 16, w[2]), 16, w[3]), d = conv(conv(pool(c, 16, 32), 8, w[4]), 8, w[5]);
    const e = conv(upcat(d, 8, 40, c, 32), 16, w[6]), f = conv(upcat(e, 16, 32, b, 16), 32, w[7]), g = conv(upcat(f, 32, 20, a, 12), 64, w[8]); return conv(g, 64, w[9], false)
  }
})();
if (typeof importScripts === 'function') { importScripts('net.js' + self.location.search); onmessage = e => { const z = RUN(e.data.x, e.data.w); postMessage({ i: e.data.i, z }, [z.buffer]) } }
