/* Takes her old nails out of the picture, so a shorter or slimmer shape has nothing peeking out behind it. */
const PLATE = (() => {
  const { clamp, ss, hash } = NAIL;
  /* half-widths of nail n at height v (0 cuticle, 1 tip), in nail widths */
  const sides = (n, v) => { if (n.t && v < .88) { const t = n.t; let i = 0; while (i < t.length - 2 && t[i + 1][0] < v) i++; const a = t[i], b = t[i + 1], k = clamp((v - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] }
    const c = v < .3 ? Math.sqrt(Math.max(0, 1 - (1 - v / .3) ** 2)) : v > .62 ? Math.sqrt(Math.max(0, 1 - ((v - .62) / .38) ** 2.4)) : 1, e = n.t ? n.t[n.t.length - 1] : null; return e && v >= .88 ? [e[1] * Math.sqrt(Math.max(0, 1 - ((v - .88) / .12) ** 2)), e[2] * Math.sqrt(Math.max(0, 1 - ((v - .88) / .12) ** 2))] : [-.5 * c, .5 * c] };
  function clean(photo, nails, grain = .015) {
    const out = document.createElement('canvas'); out.width = photo.width; out.height = photo.height; const G = out.getContext('2d'); G.drawImage(photo, 0, 0);
    for (const n of nails) {
      const u = [Math.cos(n.a), Math.sin(n.a)], q = [-u[1], u[0]], H = Math.max(n.L, n.W) * .5 + n.W * .8, cx = n.x + u[0] * n.L / 2, cy = n.y + u[1] * n.L / 2, N = 132, k = N / (2 * H), pad = .055;
      const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.setTransform(k, 0, 0, k, N / 2 - cx * k, N / 2 - cy * k); g.drawImage(photo, 0, 0); const I = g.getImageData(0, 0, N, N), D = I.data;
      const bad = new Uint8Array(N * N), fill = new Float32Array(N * N), inside = (m, X, Y, p) => { const U = [Math.cos(m.a), Math.sin(m.a)], dx = X - m.x, dy = Y - m.y, al = (dx * U[0] + dy * U[1]) / m.L, ac = (dx * -U[1] + dy * U[0]) / m.W, e = p * m.W / m.L; if (al < -e || al > 1 + e * 1.9) return 0; const s = sides(m, clamp(al, .02, .985)); return ac > s[0] - p && ac < s[1] + p ? 1 : 0 };
      for (let j = 0, i = 0; j < N; j++) for (let x = 0; x < N; x++, i++) { const X = cx + (x + .5 - N / 2) / k, Y = cy + (j + .5 - N / 2) / k; if (X < 0 || Y < 0 || X >= photo.width || Y >= photo.height) { bad[i] = 1; continue } for (const m of nails) if (inside(m, X, Y, pad)) { bad[i] = 1; if (m == n) { const al = ((X - n.x) * u[0] + (Y - n.y) * u[1]) / n.L; fill[i] = n.polished ? 1 : ss(.5, .68, al) } } }
      /* pull the surroundings in from coarse to fine, then relax so the skin tone runs through evenly */
      const L = [{ w: N, c: Float32Array.from({ length: N * N * 4 }, (_, i) => bad[i >> 2] ? 0 : i % 4 == 3 ? 1 : D[i]) }]; while (L[L.length - 1].w > 2) { const a = L[L.length - 1], w = Math.ceil(a.w / 2), b = new Float32Array(w * w * 4); for (let y = 0; y < a.w; y++) for (let x = 0; x < a.w; x++) for (let z = 0; z < 4; z++) b[((y >> 1) * w + (x >> 1)) * 4 + z] += a.c[(y * a.w + x) * 4 + z]; L.push({ w, c: b }) }
      for (const a of L) for (let i = 0; i < a.c.length; i += 4) { const w = a.c[i + 3]; if (w > 0) { a.c[i] /= w; a.c[i + 1] /= w; a.c[i + 2] /= w; a.c[i + 3] = 1 } }
      for (let l = L.length - 2; l >= 0; l--) { const a = L[l], b = L[l + 1]; for (let y = 0; y < a.w; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * 4; if (a.c[i + 3]) continue; const fx = clamp((x + .5) / 2 - .5, 0, b.w - 1.001), fy = clamp((y + .5) / 2 - .5, 0, b.w - 1.001), X = fx | 0, Y = fy | 0, s = fx - X, t = fy - Y; for (let z = 0; z < 3; z++) { const v = (p, r) => b.c[(Math.min(b.w - 1, r) * b.w + Math.min(b.w - 1, p)) * 4 + z]; a.c[i + z] = (v(X, Y) * (1 - s) + v(X + 1, Y) * s) * (1 - t) + (v(X, Y + 1) * (1 - s) + v(X + 1, Y + 1) * s) * t } } }
      const F = L[0].c; for (let it = 0; it < 70; it++) for (let y = 1; y < N - 1; y++) for (let x = 1 + ((y + it) & 1); x < N - 1; x += 2) { const i = y * N + x; if (!bad[i]) continue; const e = i * 4; for (let z = 0; z < 3; z++) F[e + z] += 1.6 * ((F[e - 4 + z] + F[e + 4 + z] + F[e - N * 4 + z] + F[e + N * 4 + z]) / 4 - F[e + z]) }
      for (let i = 0; i < N * N; i++) { let a = fill[i]; if (a) { const x = i % N, y = i / N | 0; let m = 0, w = 0; for (let v = -1; v <= 1; v++) for (let h = -1; h <= 1; h++) { const z = (y + v) * N + x + h; if (z >= 0 && z < N * N) { m += fill[z]; w++ } } a = Math.min(a, m / w) } for (let z = 0; z < 3; z++) D[i * 4 + z] = F[i * 4 + z]; D[i * 4 + 3] = a * 255 }
      g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(I, 0, 0);
      /* give the patch the same fine grain as the rest of the photo */
      const s = Math.max(1, Math.round(2 * H)), P = document.createElement('canvas'); P.width = P.height = s; const p = P.getContext('2d', { willReadFrequently: true }); p.imageSmoothingQuality = 'high'; p.drawImage(c, 0, 0, s, s); const J = p.getImageData(0, 0, s, s), E = J.data; for (let i = 0, j = 0; i < E.length; i += 4, j++) if (E[i + 3]) { const v = (hash(j % s >> 1, j / s >> 1, 3) + hash(j, 1, 9) - 1) * grain * 255; E[i] += v; E[i + 1] += v; E[i + 2] += v } p.putImageData(J, 0, 0); G.drawImage(P, cx - H, cy - H, 2 * H, 2 * H)
    }
    return out
  }
  /* How each finger is turned. Outer fingers roll away from the middle; a nail that looks too narrow is seen from the side. */
  const TH = .98, seen = p => (Math.sin(Math.min(p + TH, Math.PI / 2)) - Math.sin(p - TH)) / (2 * Math.sin(TH));
  function pose(nails) {
    if (!nails.length) return nails; const K = [1.18, 1, 1.05, 1, .82], R = nails.map(n => n.W / K[n.f]).sort((a, b) => a - b), ref = R[R.length >> 1], by = f => nails.find(n => n.f == f), A = by(1) || by(2), B = by(4) || by(3); let side = 1; if (A && B && A != B) { const q = [-Math.sin(A.a), Math.cos(A.a)]; side = Math.sign((B.x - A.x) * q[0] + (B.y - A.y) * q[1]) || 1 }
    nails.forEach((n, i) => {
      const j = hash(n.x | 0, n.y | 0, 5) - .5, j2 = hash(n.y | 0, n.x | 0, 8) - .5, s = n.f == 0 ? -side : side, r = n.W / (ref * K[n.f]); let phi = side * [-.3, -.17, -.04, .07, .19][n.f] + j * .12; if (n.loose) phi = j * .24; else if (r < .9) { let p = .02; while (p < .6 && seen(p) > r) p += .02; phi = (Math.sign(n.f == 2 ? j : phi) || s) * Math.max(Math.abs(phi), p) } n.phi = phi;
      const a = n.L / n.W; n.psi = Math.abs(phi) > .42 ? .14 : a < 1.02 ? Math.min(.8, Math.acos(clamp(a / 1.14, .6, 1))) : .2 + j2 * .16
    }); return nails
  }
  return { clean, pose, sides }
})();
