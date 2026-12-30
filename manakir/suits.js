/* What flatters this hand? Reads the depth and warmth of her skin, and the proportions of her nails and fingers, from her own photo. */
const SUITS = (() => {
  const med = a => { a = [...a].sort((x, y) => x - y); return a[a.length >> 1] };
  const lab = c => { const [r, g, b] = c.map(v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92 }), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((r * .4124 + g * .3576 + b * .1805) / .9505), y = f(r * .2126 + g * .7152 + b * .0722), z = f((r * .0193 + g * .1192 + b * .9505) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)] };
  const SKIN = ['fair', 'medium', 'tan', 'deep'];
  /* families by depth, then cool / neutral / warm */
  const PAL = [
    [[['#5b0f22', '#8e0f24', '#e58f9f', '#142349', '#cbb3e0', '#a80f52'], 'burgundy, pink and navy'], [['#a50f26', '#dfb5a5', '#5b0f22', '#f2c4cb', '#2e5d57', '#f7f0ea'], 'red, nude and burgundy'], [['#ff7f6b', '#c3132b', '#f7b79a', '#1d4d3a', '#c08a76', '#e8bd62'], 'coral, peach and dark green']],
    [[['#a80f52', '#5b0f22', '#d96c84', '#142349', '#7a58a6', '#dfb5a5'], 'fuchsia, burgundy and navy'], [['#8e0f24', '#0f5c46', '#d3a08e', '#4c0a18', '#e8bd62', '#f1ddd3'], 'burgundy, emerald and nude'], [['#b5532f', '#0f5c46', '#b48463', '#8e0f24', '#5a6440', '#d3a08e'], 'burgundy, emerald and caramel']],
    [[['#f7f0ea', '#d6336c', '#4c0a18', '#27488f', '#7a58a6', '#d3d5da'], 'milky white, fuchsia and royal blue'], [['#f7f0ea', '#d6336c', '#4c0a18', '#e8bd62', '#0f5c46', '#a87a5c'], 'milky white, fuchsia and gold'], [['#e2683c', '#f7f0ea', '#e8bd62', '#8e0f24', '#0f5c46', '#a87a5c'], 'orange, gold and emerald']],
    [[['#ffffff', '#d6336c', '#3c78d8', '#cbb3e0', '#d3d5da', '#a50f26'], 'white, fuchsia and blue'], [['#ffffff', '#d6336c', '#e8bd62', '#a50f26', '#cbb3e0', '#1d4d3a'], 'white, fuchsia and gold'], [['#ffffff', '#e2683c', '#e8bd62', '#f2c14e', '#a50f26', '#b9774c'], 'white, orange and gold']]
  ];
  function read(photo, nails, slim) {
    const L = nails.filter(n => n.f && !n.loose), N = L.length ? L : nails; if (!N.length) return null; const D = photo.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, photo.width, photo.height), px = [];
    for (const n of N) for (let b = -.4; b > -2.1; b -= .14) for (const a of [-.22, 0, .22]) { const x = n.x + (Math.cos(n.a) * b - Math.sin(n.a) * a) * n.W | 0, y = n.y + (Math.sin(n.a) * b + Math.cos(n.a) * a) * n.W | 0; if (x < 0 || y < 0 || x >= D.width || y >= D.height) continue; const i = (y * D.width + x) * 4, c = [D.data[i], D.data[i + 1], D.data[i + 2]]; if (c[0] > c[2]) px.push(c) }
    if (px.length < 12) return null; px.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); const lit = px.slice(px.length * .5 | 0, px.length * .92 | 0), [l, a, b] = lab([0, 1, 2].map(i => lit.reduce((s, c) => s + c[i], 0) / lit.length));
    const ita = Math.atan2(l - 50, Math.max(b, 4)) * 180 / Math.PI, hue = Math.atan2(b, a) * 180 / Math.PI, d = ita > 40 ? 0 : ita > 17 ? 1 : ita > -12 ? 2 : 3, w = hue > 63 ? 2 : hue < 48 ? 0 : 1, bare = N.filter(n => !n.polished && n.t), r = bare.length ? med(bare.map(n => n.L / n.W)) : 1.3;
    const wide = r < 1.18, long = r > 1.5 || slim > 8, short = slim && slim < 5.9, [cols, names] = PAL[d][w];
    const shapes = wide || short ? ['almond', 'oval', 'almond'] : long ? ['square', 'coffin', 'squoval', 'almond'] : ['almond', 'oval', 'squoval'], len = wide || short ? [.14, .36] : long ? [.05, .45] : [.08, .38];
    const hand = wide ? ' and slightly wide nails' : long ? ' and long fingers' : short ? ' and petite fingers' : '', sh = wide || short ? 'Almond and oval make the hand look longer' : long ? 'Square and coffin suit you' : 'Almond and oval suit you';
    return { q: { ok: 1, cols: [cols], shapes, len }, say: `You have ${SKIN[d]} skin${w == 2 ? ' with a warm undertone' : ''}${hand}. ${sh}. For color, try ${names}.`, d, w, r, slim, ita, hue }
  }
  return { read }
})();
