/* The endless design maker: every whole number is a set a salon could really paint. */
const DESIGNS = (() => {
  const { rng, mixc, rgb, SHAPES, ARTS } = NAIL;
  const NUDE = ['#edd3c8', '#e8c6b8', '#f1ddd3', '#dfb5a5', '#d3a08e', '#c08a76'], MILK = ['#f7f0ea', '#f3e8e2', '#fbf7f3'], PINK = ['#f2c4cb', '#eeb0bb', '#f7d5da', '#e58f9f', '#d96c84'], RED = ['#a50f26', '#8e0f24', '#c3132b', '#74091c', '#b81d34'], WINE = ['#4c0a18', '#5b0f22', '#3a0813', '#651228'],
    DARK = ['#0b0b0d', '#14182b', '#0f2e26', '#2a0f1c', '#2b1a14', '#1c1c21'], GREEN = ['#10332a', '#1d4d3a', '#46604a', '#7f9478', '#2e5d57'], BLUE = ['#142349', '#27488f', '#7ea3cf', '#bcd3ea', '#2b6f8f'], BROWN = ['#4a2c1f', '#6f4531', '#8d5f45', '#b48463', '#3a221a'], WARM = ['#e2683c', '#f08a5d', '#c9481f', '#e5a13c', '#f2c14e', '#ff7f6b'], LILAC = ['#cbb3e0', '#a886c9', '#7a58a6', '#e2d4ee'], METAL = ['#e8bd62', '#d9a08f', '#d3d5da'], W = '#ffffff', K = '#0b0b0d';
  const DEEP = [...WINE, ...DARK, GREEN[0], BLUE[0], BROWN[0]], any = (...a) => a.flat();
  /* moods, weight, recipe(r = dice, one = pick) */
  const R = [
    ['soft bride', 3, (r, o) => ({ c: [o(NUDE), W, METAL[1]], sheer: .25 + r() * .35 })],
    ['soft bride', 3, (r, o) => ({ c: [o(NUDE.slice(0, 4)), o([W, W, MILK[0]]), METAL[1]], sheer: .35, art: 'french' })],
    ['soft bold', 3, (r, o) => ({ c: [o(NUDE.slice(0, 4)), o(any(RED, DARK, PINK[4], GREEN[1], BROWN[1], W)), METAL[0]], sheer: .35, art: 'micro' })],
    ['soft bride shine', 3, (r, o) => ({ c: [o(any(MILK, PINK[2], NUDE[2], LILAC[3])), W, METAL[2]], finish: 'pearl' })],
    ['soft bride', 2, (r, o) => ({ c: [o(NUDE.slice(0, 4)), MILK[2], METAL[1]], art: 'ombre', sheer: .15 })],
    ['soft cute summer', 2, (r, o) => { const p = o([[PINK[2], PINK[4]], [MILK[1], WARM[1]], [LILAC[3], LILAC[1]], [NUDE[2], PINK[3]], [BLUE[3], BLUE[2]]]); return { c: [...p, METAL[1]], art: 'aura' } }],
    ['soft bride shine', 2, (r, o) => ({ c: [o(any(NUDE.slice(0, 3), MILK)), W, o(METAL)], art: o(['lines', 'cuff']), pat: o(['two', 'one', 'all']) })],
    ['soft winter', 3, (r, o) => ({ c: [o(NUDE.slice(0, 3)), o(any(GREEN.slice(0, 3), WINE[0], BROWN[1], W)), METAL[0]], art: 'vine', pat: 'one', swap: 1, sheer: .2 })],
    ['soft summer cute', 3, (r, o) => ({ c: [o(any(NUDE.slice(0, 3), MILK)), o([W, PINK[4], LILAC[1], WARM[4], BLUE[2]]), o([PINK[3], W, WARM[1]])], art: 'daisies', pat: o(['two', 'one']), swap: r() < .4 })],
    ['soft shine bride', 2, (r, o) => ({ c: [o(any(NUDE.slice(0, 4), MILK)), W, o(METAL)], art: o(['glitfade', 'glitfrench']), pat: o(['all', 'two', 'one']), sheer: .2 })],
    ['bride', 2, (r, o) => ({ c: [o(MILK), W, METAL[2]], art: o(['pearls', 'crown', 'gems']), pat: o(['one', 'two']), sheer: r() * .25 })],
    ['bride', 2, (r, o) => ({ c: [o(NUDE.slice(0, 3)), W, METAL[2]], art: o(['lace', 'vine', 'bow', 'bloom']), pat: 'one', swap: r() < .5, sheer: .2 })],
    ['bold shine', 3, (r, o) => ({ c: [o(RED), W, METAL[0]] })],
    ['winter shine bold', 3, (r, o) => ({ c: [o(DEEP), W, METAL[0]] })],
    ['winter shine east', 3, (r, o) => ({ c: [o(DEEP), METAL[0], METAL[0]], art: 'foil', pat: o(['two', 'one', 'all']) })],
    ['shine winter bold', 3, (r, o) => ({ c: [o(any(WINE, GREEN.slice(0, 2), BLUE.slice(0, 2), LILAC[2], BROWN[1], '#5d6470')), W, METAL[2]], finish: 'cateye' })],
    ['winter bold', 2, (r, o) => ({ c: [o(any(DEEP, BROWN, GREEN[2], NUDE[4])), W, METAL[0]], finish: 'matte' })],
    ['bold shine', 3, (r, o) => ({ c: [o(any(METAL, METAL[2], '#c7a0ae', '#9fb4cf', '#b7a4cf')), W, W], finish: 'chrome' })],
    ['bold winter', 2, (r, o) => ({ c: [o(['#dcb088', '#e9cdb0', '#c99565']), '#6b3f22', '#140d0a'], art: 'leopard', pat: o(['two', 'one']), swap: 1 })],
    ['winter bold', 2, (r, o) => ({ c: ['#c98238', o(['#2a1710', '#4a2c1f', K]), METAL[0]], art: 'tortoise', pat: o(['two', 'one']), swap: 1 })],
    ['bold', 1, (r, o) => ({ c: [W, K, RED[2]], art: o(['zebra', 'cow', 'checker']), pat: o(['two', 'one']), swap: 1 })],
    ['bold', 1, (r, o) => ({ c: [K, RED[2], WARM[4]], art: 'flames', pat: o(['all', 'two']) })],
    ['bold summer', 2, (r, o) => ({ c: [o(NUDE.slice(0, 3)), o(any(RED, DARK, WARM, BLUE[1], PINK[4])), METAL[0]], art: o(['vfrench', 'sidefrench']), sheer: .3 })],
    ['bold summer cute', 2, (r, o) => { const p = o([[MILK[0], WARM[1], PINK[3]], [NUDE[2], BROWN[1], BROWN[3]], [PINK[2], RED[2], WARM[4]], [MILK[1], GREEN[3], GREEN[1]], [BLUE[3], BLUE[1], W], [LILAC[3], LILAC[2], W]]); return { c: p, art: o(['swirl', 'swirl', 'blobs']), pat: o(['two', 'all']), swap: r() < .5 } }],
    ['shine', 3, (r, o) => ({ c: [o(any(METAL, METAL, '#7a0d22', '#14493b', '#22264f', '#6d5a86', '#2a2a30')), W, METAL[2]], finish: 'glitter', pat: 'all' })],
    ['shine winter', 2, (r, o) => ({ c: [o(any(DEEP, RED)), W, o(METAL)], acc: 'glitter' })],
    ['shine cute', 1, (r, o) => ({ c: [o([W, '#f0d7e6', '#d5dbf2']), W, W], finish: 'holo' })],
    ['shine east bold', 2, (r, o) => ({ c: [o(any(DEEP, RED.slice(0, 2))), W, o(METAL)], art: o(['crown', 'gems']), pat: o(['one', 'two']) })],
    ['shine east bold', 2, (r, o) => ({ c: [o(any(DEEP, RED[1])), METAL[0], METAL[0]], art: o(['goldfrench', 'cuff', 'lines', 'halfmoon']), pat: o(['all', 'two']) })],
    ['shine east winter', 2, (r, o) => ({ c: [o([BLUE[0], K, WINE[0], '#2a1f4a', GREEN[0]]), METAL[0], METAL[0]], art: o(['stars', 'moon']), pat: o(['two', 'one']) })],
    ['shine soft', 2, (r, o) => ({ c: [o(any(NUDE, PINK, BROWN[3], LILAC[0])), W, METAL[1]], finish: 'shimmer' })],
    ['cute', 3, (r, o) => ({ c: [o(any(PINK[2], MILK[0], NUDE[2])), o([RED[2], PINK[4], W]), PINK[3]], art: o(['hearts', 'heart']), pat: o(['two', 'one']), swap: r() < .6 })],
    ['cute summer', 2, (r, o) => ({ c: [o([W, PINK[2], MILK[0]]), RED[2], W], art: 'cherry', pat: 'two', swap: r() < .5 })],
    ['cute bride', 2, (r, o) => ({ c: [o(any(PINK[2], MILK[0], NUDE[1])), o([W, PINK[4], K, RED[1]]), W], art: 'bow', pat: o(['one', 'two']) })],
    ['cute', 1, (r, o) => ({ c: [o([PINK[0], W, BLUE[3], LILAC[3]]), o([W, K, RED[2]]), PINK[4]], art: 'dots', pat: o(['two', 'one', 'all']) })],
    ['cute summer', 1, (r, o) => ({ c: [o([BLUE[3], '#a9cbe8', PINK[2]]), W, W], art: 'clouds', pat: o(['two', 'all']) })],
    ['cute summer', 2, (r, o) => ({ c: [o(any(NUDE[2], PINK[2], LILAC[3], MILK[0])), o([BLUE[1], LILAC[1], WARM[1], PINK[4]]), PINK[3]], art: 'butterfly', pat: 'one', swap: r() < .4 })],
    ['summer cute', 3, (r, o) => ({ c: [o(['#f0567a', '#ff8a5c', '#35a9a6', '#f2b632', '#e5486f', '#7bbf6a', '#5aa3e8']), W, W], finish: 'jelly' })],
    ['summer', 2, (r, o) => { const p = o([['#ff9a76', '#ffd98a'], ['#f27a9b', '#ffc27a'], ['#5fc0c9', '#d8f3ee'], ['#8f7be0', '#f5a9c8']]); return { c: [...p, W], art: 'ombre' } }],
    ['summer', 2, (r, o) => ({ c: [o(['#f0567a', '#35a9a6', '#5aa3e8', NUDE[1]]), W, W], art: 'drops', finish: r() < .5 ? 'jelly' : 'gloss', pat: o(['two', 'one']) })],
    ['summer east', 2, (r, o) => ({ c: [o([W, NUDE[2], BLUE[3]]), BLUE[1], METAL[0]], art: 'eye', pat: 'one', swap: 1 })],
    ['summer soft', 1, (r, o) => { const p = o([['#f7d9d2', '#c9563f'], ['#f3e3f0', '#8a5aa8'], ['#e4efe4', '#3f7355'], ['#f6e7d4', '#8d5f45'], ['#dcebf7', '#2f5f9e'], ['#f8d3dc', '#a50f26']]); return { c: [...p, W], pat: 'tones' } }],
    ['winter', 2, (r, o) => ({ c: [o([RED[1], GREEN[0], MILK[0], BROWN[2]]), o([W, K, GREEN[1]]), METAL[0]], art: 'plaid', pat: o(['two', 'one']) })],
    ['winter', 1, (r, o) => ({ c: [o([BLUE[0], BLUE[2], RED[1], '#a9c3dd']), W, W], art: 'snow', pat: o(['two', 'one']), acc: r() < .5 ? 'glitter' : 0 })],
    ['winter soft bride', 3, (r, o) => { const p = o([[MILK[0], '#a9a3a0'], [NUDE[2], W], ['#1c1c21', '#8f8f96'], [GREEN[1], '#a7c3b4'], [PINK[2], W], [BROWN[3], '#5a3a28']]); return { c: [...p, METAL[0]], art: 'marble', pat: o(['two', 'one', 'all']) } }],
    ['winter', 2, (r, o) => ({ c: [o(NUDE.slice(0, 3)), o(any(RED, WINE)), METAL[0]], art: 'bloom', pat: 'one', swap: 1 })],
    ['east', 3, (r, o) => ({ c: [o(any(WINE, GREEN[0], BLUE[0], K, '#17646b')), METAL[0], METAL[0]], art: 'arabesque', pat: o(['two', 'one']) })],
    ['east', 2, (r, o) => ({ c: [o(any(WINE, GREEN[0], BLUE[0], NUDE[1])), METAL[0], METAL[0]], art: 'letter', pat: o(['one', 'all']) })]
  ];
  const MOODS = { all: 'All', soft: 'Soft', bride: 'Bridal', shine: 'Party', bold: 'Bold', winter: 'Winter', summer: 'Summer', cute: 'Cute', east: 'Arabesque' };
  const FORM = { soft: ['oval', 'almond', 'squoval', 'round', 'oval', 'almond'], bride: ['almond', 'oval', 'coffin', 'almond'], shine: ['almond', 'coffin', 'oval', 'almond', 'square'], bold: ['almond', 'coffin', 'stiletto', 'square', 'oval', 'lipstick', 'flare'], winter: ['oval', 'almond', 'squoval', 'square', 'round'], summer: ['almond', 'oval', 'squoval', 'square', 'coffin'], cute: ['oval', 'round', 'squoval', 'almond'], east: ['almond', 'oval', 'coffin'] };
  function make(seed, mood = 'all') {
    const r = rng(seed * 7919 + 13), one = a => a[r() * a.length | 0], L = mood == 'all' ? R : R.filter(x => x[0].split(' ').includes(mood)), sum = L.reduce((s, x) => s + x[1], 0); let t = r() * sum, x = L[0]; for (x of L) if ((t -= x[1]) <= 0) break;
    const k = mood == 'all' ? one(x[0].split(' ')) : mood, d = x[2](r, one), sh = one(FORM[k]);
    /* nudge every shade a little, so no two bottles are quite the same */
    d.c = d.c.map((c, i) => i < 2 && c != W && c != K ? mixc(c, one([...NUDE, ...PINK, ...BROWN, W, K]), r() * .07) : c);
    return { shape: sh, len: +({ soft: .04 + r() * .3, bride: .15 + r() * .3, cute: .04 + r() * .28, bold: .18 + r() * .5, shine: .15 + r() * .42 }[k] ?? .06 + r() * .36).toFixed(2), finish: 'gloss', art: 'none', pat: 'all', sheer: 0, seed: seed % 99991, ...d }
  }
  /* which finger wears what: real sets mix a feature nail with quiet ones */
  function forNail(d, f) {
    if (d.pat == 'tones') return { ...d, art: 'none', c: [mixc(d.c[0], d.c[1], [.1, 0, .33, .66, 1][f]), d.c[1], d.c[2]] };
    const on = { two: [2, 3], one: [3] }[d.pat]; if (d.art != 'none' && (!on || on.includes(f))) return d; if (d.art == 'none' && !d.acc) return d;
    const q = { ...d, art: 'none', sheer: d.swap ? 0 : d.sheer, c: d.swap ? [d.c[1], d.c[0], d.c[2]] : d.c, finish: d.finish }; return d.acc && f == (d.art == 'none' || !on ? 3 : on.length == 1 ? 2 : 1) ? { ...q, finish: d.acc, sheer: 0, c: [d.c[2], d.c[1], d.c[2]] } : q
  }
  const HUES = [['#ffffff', 'white'], ['#f6ede6', 'milky white'], ['#ebcfc3', 'nude'], ['#eecac5', 'pinkish nude'], ['#d6a593', 'deep nude'], ['#e6cfae', 'champagne'], ['#c08a76', 'caramel'], ['#b8875a', 'caramel'], ['#f4c9cf', 'pale pink'], ['#e58f9f', 'pink'], ['#d9708a', 'pink'], ['#c18588', 'dusty rose'], ['#b08a9e', 'mauve'], ['#d6336c', 'fuchsia'], ['#a80f52', 'deep fuchsia'], ['#c0152d', 'red'], ['#8e0f24', 'deep red'], ['#4c0a18', 'burgundy'], ['#5e1226', 'burgundy'], ['#a8502f', 'terracotta'], ['#0b0b0d', 'black'], ['#242228', 'black'], ['#4a4a52', 'charcoal'], ['#14182b', 'midnight blue'], ['#0f2e26', 'deep emerald'], ['#2b1a14', 'espresso'], ['#8b8b92', 'gray'], ['#c6c6cc', 'light gray'], ['#d3d5da', 'silver'], ['#a8978a', 'taupe'], ['#e8bd62', 'gold'], ['#d9a08f', 'rose gold'], ['#10332a', 'deep emerald'], ['#0f5c46', 'emerald'], ['#1d4d3a', 'dark green'], ['#7bbf6a', 'green'], ['#4a6350', 'olive'], ['#6b6f45', 'olive'], ['#9dbd9a', 'sage'], ['#bfe0c6', 'mint'], ['#d2e4b8', 'pistachio'], ['#9ad82b', 'lime green'], ['#142349', 'navy'], ['#27488f', 'royal blue'], ['#1f45b0', 'royal blue'], ['#3c78d8', 'blue'], ['#7ea3cf', 'soft blue'], ['#2b6f8f', 'petrol blue'], ['#b2cdea', 'sky blue'], ['#9eaae2', 'periwinkle'], ['#2f9a98', 'turquoise'], ['#63c5c4', 'turquoise'], ['#17757c', 'teal'], ['#d3c0e6', 'lilac'], ['#a886c9', 'violet'], ['#6d45a0', 'purple'], ['#43235f', 'deep purple'], ['#4a1a3c', 'plum'], ['#4a2c1f', 'brown'], ['#6f4531', 'brown'], ['#a87a5c', 'tan'], ['#c9a98a', 'tan'], ['#e2683c', 'orange'], ['#f08a5d', 'soft orange'], ['#f7b08f', 'peach'], ['#c9972b', 'mustard'], ['#f2c14e', 'yellow'], ['#f6eab2', 'butter yellow'], ['#ff7265', 'coral'], ['#2b1a24', 'aubergine'], ['#2e5d57', 'dark teal'], ['#2a1f4a', 'deep purple'], ['#ffd98a', 'soft yellow'], ['#ffc27a', 'apricot'], ['#f7d774', 'yellow'], ['#d8f3ee', 'pale mint'], ['#f3e3f0', 'pale lilac'], ['#dcebf7', 'pale blue'], ['#e4efe4', 'pale green'], ['#f3e5d0', 'cream'], ['#5aa3e8', 'blue'], ['#8d5f45', 'brown'], ['#34343b', 'charcoal'], ['#f4dcdf', 'pale pink']].map(([h, n]) => [lab(h), n]);
  function lab(h) { const [r, g, b] = rgb(h).map(v => (v / 255) ** 2.2), X = Math.cbrt((r * .4124 + g * .3576 + b * .1805) / .95), Y = Math.cbrt(r * .2126 + g * .7152 + b * .0722), Z = Math.cbrt((r * .0193 + g * .1192 + b * .9505) / 1.09); return [116 * Y, 500 * (X - Y), 200 * (Y - Z)] }
  const hue = h => { const a = lab(h); let b = 1e9, n = ''; for (const [l, t] of HUES) { const d = (l[0] - a[0]) ** 2 * .7 + (l[1] - a[1]) ** 2 + (l[2] - a[2]) ** 2; if (d < b) { b = d; n = t } } return n };
  /* a name that says what you see: "Little pink flowers on nude", "Gold lines on matte black", "Silver chrome" */
  const LOOK = { gloss: h => h, matte: h => 'matte ' + h, jelly: h => h + ' jelly', shimmer: h => h + ' shimmer', glitter: h => metal(h) + ' glitter', chrome: h => metal(h) + ' chrome', cateye: h => h + ' cat eye', pearl: h => 'pearly ' + h, holo: h => 'holo ' + h };
  const INK = { french: '% French', micro: '% micro French', vfrench: '% V French', sidefrench: '% side French', vine: '% leaves', daisies: 'little % flowers', bloom: 'big % rose', butterfly: '% butterflies', hearts: '% hearts', heart: 'one % heart', bow: '% bow', dots: '% dots', swirl: '% swirls', lace: '% lace', snow: '% snowflakes', flames: '% flames' }, USUAL = ['french', 'micro', 'vfrench', 'sidefrench', 'snow'];
  /* the same shade has another name once it is metal */
  const metal = h => ({ 'deep nude': 'rose gold', nude: 'rose gold', 'pinkish nude': 'rose gold', 'dusty rose': 'rose gold', peach: 'rose gold', caramel: 'bronze', tan: 'bronze', terracotta: 'copper', gray: 'silver', 'light gray': 'silver', yellow: 'gold', mustard: 'gold' })[h] || h, up = s => s[0].toUpperCase() + s.slice(1);
  function title(d) {
    if (d.n) return d.n; const t = plain(d), m = d.metal && ({ '#e8bd62': '', '#d3d5da': 'Silver', '#d9a08f': 'Rose gold' }[d.metal] ?? 'Copper');
    return !m ? t : t.startsWith('Gold ') ? m + t.slice(4) : ['stars', 'moon', 'halfmoon', 'arabesque'].includes(d.art) ? `${m} ${t[0].toLowerCase()}${t.slice(1)}` : t
  }
  function plain(d) {
    const h = hue(d.c[0]), base = LOOK[d.finish](h), a = ARTS[d.art][0], k = hue(d.c[1]);
    if (d.art == 'none') return up(d.pat == 'tones' ? 'shades of ' + k : d.finish != 'gloss' ? base : (d.sheer ? 'sheer ' : 'glossy ') + h);
    if (d.art == 'pic' || d.art == 'tortoise') return a; if (d.art == 'ombre') return up((k == h ? h : `${h} to ${k}`) + ' ombre'); if (d.art == 'aura') return up(k + ' aura'); if (d.art == 'marble') return up(base + ' marble');
    return up(INK[d.art] && k != h && !(USUAL.includes(d.art) && k.endsWith('white')) ? INK[d.art].replace('%', k) : a) + ' on ' + base
  }
  const sub = d => `${SHAPES[d.shape].name}, ${d.len < .12 ? 'short' : d.len < .35 ? 'medium' : 'long'}`;
  return { make, forNail, title, sub, hue, MOODS }
})();
