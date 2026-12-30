/* Unpacks the AI files on phones too old to do it themselves (iPhone before iOS 16.4). Plain RFC 1951/1952 inflate. */
function GUNZIP(src) {
  let p = 10; const flg = src[3]; if (flg & 4) p += 2 + src[p] + src[p + 1] * 256; if (flg & 8) while (src[p++]); if (flg & 16) while (src[p++]); if (flg & 2) p += 2;
  const n = src.length, out = new Uint8Array(src[n - 4] + src[n - 3] * 256 + src[n - 2] * 65536 + src[n - 1] * 16777216); let o = 0, hold = 0, bits = 0;
  const need = k => { while (bits < k) { hold |= src[p++] << bits; bits += 8 } }, take = k => { if (!k) return 0; need(k); const v = hold & (1 << k) - 1; hold >>>= k; bits -= k; return v };
  /* tables: 9-bit fast lookup, then a canonical walk for longer codes */
  const table = len => {
    const cnt = new Uint16Array(16), off = new Uint16Array(16), sym = new Uint16Array(len.length), fast = new Uint16Array(512); for (const l of len) cnt[l]++; cnt[0] = 0; for (let i = 1; i < 16; i++) off[i] = off[i - 1] + cnt[i - 1]; len.forEach((l, i) => { if (l) sym[off[l]++] = i });
    let code = 0, k = 0; for (let l = 1; l < 10; l++, code <<= 1) for (let i = 0; i < cnt[l]; i++, k++, code++) { let r = 0; for (let b = 0; b < l; b++) if (code >> b & 1) r |= 1 << l - 1 - b; for (; r < 512; r += 1 << l) fast[r] = l << 9 | k } return { cnt, sym, fast }
  };
  const read = t => { while (bits < 15 && p < n) { hold |= src[p++] << bits; bits += 8 } const f = t.fast[hold & 511]; if (f) { const l = f >> 9; hold >>>= l; bits -= l; return t.sym[f & 511] } let code = 0, first = 0, idx = 0; for (let l = 1; l < 16; l++) { code |= hold >>> l - 1 & 1; const c = t.cnt[l]; if (code - c < first) { hold >>>= l; bits -= l; return t.sym[idx + code - first] } idx += c; first += c; first <<= 1; code <<= 1 } throw Error('bad data') };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], ORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  let FL, FD; for (let end = 0; !end;) {
    end = take(1); const type = take(2);
    if (!type) { const drop = bits & 7; hold >>>= drop; bits -= drop; const l = take(16); take(16); let k = l; while (k && bits) { out[o++] = take(8); k-- } out.set(src.subarray(p, p + k), o); o += k; p += k; continue }
    let L, D; if (type == 1) { L = FL ||= table(Uint8Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = FD ||= table(new Uint8Array(30).fill(5)) }
    else { const nl = take(5) + 257, nd = take(5) + 1, nc = take(4) + 4, cl = new Uint8Array(19); for (let i = 0; i < nc; i++) cl[ORD[i]] = take(3); const C = table(cl), len = new Uint8Array(nl + nd); for (let i = 0; i < nl + nd;) { const s = read(C); if (s < 16) len[i++] = s; else { const v = s == 16 ? len[i - 1] : 0; let r = s == 16 ? 3 + take(2) : s == 17 ? 3 + take(3) : 11 + take(7); while (r--) len[i++] = v } } L = table(len.slice(0, nl)); D = table(len.slice(nl)) }
    for (; ;) { const s = read(L); if (s < 256) out[o++] = s; else if (s == 256) break; else { const l = LB[s - 257] + take(LX[s - 257]), ds = read(D), d = DB[ds] + take(DX[ds]); for (let i = 0; i < l; i++, o++) out[o] = out[o - d] } }
  }
  return out
}
