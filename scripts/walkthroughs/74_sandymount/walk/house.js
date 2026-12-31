/* 74 Sandymount Street. Plan coordinates in metres: x 0 = next door, 5 = gable; y 0 = street, 8.3 = back wall; z up. */
const T3 = THREE, V = (x, y, z) => new T3.Vector3(x, z, -y);
const W = 5, D = 8.3, EXT = 12.2, F1 = 2.8, F2 = 5.5, LOW = 2.23, MID = 4.15;
const roofU = y => 5.9 + ((y < MID ? y : D - y) + .3) * .7;
/* The plan was first drawn 5 m wide; the map says each house is 4.13 m. X() squeezes old x positions to the real width. raw() skips it. */
const KNOT = [[-20, -19.82], [-.3, -.12], [0, 0], [.93, .8], [1, .88], [1.12, .98], [1.8, 1.56], [1.92, 1.66], [2.1, 1.83], [3.4, 2.15], [4.5, 3.25], [5, 3.75], [5.3, 4.03], [30, 28.73]];
const X = x => { let i = 1; while (i < KNOT.length - 1 && x > KNOT[i][0]) i++; const [a, b] = KNOT[i - 1], [c, d] = KNOT[i]; return b + (x - a) * (d - b) / (c - a); };
let WARP = true, SH = 0; const raw = (dx, fn) => { const w = WARP, s = SH; WARP = false; SH = dx; fn(); WARP = w; SH = s; }, fit = x => WARP ? X(x) : x + SH;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/* ---------- textures ---------- */
const MATS = {}, scene = new T3.Scene();
function mat(name, color, opt = {}) {
  const { size = [1, 1], px = 256, draw, photo, nor, ns = 1, rough = .88, metal = 0, bump, ...rest } = opt;
  const m = new T3.MeshStandardMaterial({ color: draw ? 0xffffff : color, roughness: rough, metalness: metal, envMapIntensity: .3, ...rest });
  if (photo) m.map = tload(photo, 1); if (nor) { m.normalMap = tload(nor, 0); m.normalScale.set(ns, ns); }
  if (draw) {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * size[1] / size[0]);
    const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); draw(g, c.width, c.height);
    const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; m.map = t; if (bump) { m.bumpMap = t; m.bumpScale = bump; }
  }
  m.userData.size = size; MATS[name] = m;
}
const pg = PGEN(T3), tload = (k, srgb) => pg.tex(k, !srgb);
const speck = (n, a, dark = 1) => (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 * dark ? `rgba(0,0,0,${a * rnd()})` : `rgba(255,255,255,${a * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };
const bricks = cols => (g, w, h) => { const bw = w / 4, bh = h / 8; for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(c * bw + (r % 2) * bw / 2 + 1.5, r * bh + 1.5, bw - 3, bh - 3); } speck(5000, .13)(g, w, h); };
const tiles = (n, cols, line) => (g, w, h) => { const s = w / n; g.fillStyle = line; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); } speck(3500, .09)(g, w, h); };
const planks = (n, cols, gap, knots) => (g, w, h) => { const s = h / n; for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(0, i * s, w, s); g.strokeStyle = 'rgba(90,50,10,.13)'; for (let k = 0; k < 6; k++) { const y = i * s + rnd() * s; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 4, w * .66, y - 4, w, y); g.stroke(); } if (knots) { g.fillStyle = 'rgba(80,35,10,.5)'; g.beginPath(); g.ellipse(rnd() * w, i * s + s / 2, 5, 3, 0, 0, 7); g.fill(); } g.fillStyle = gap; g.fillRect(0, i * s, w, 1.5); if (!knots) g.fillRect(rnd() * w, i * s, 1.5, s); } };
const ph = (n, c, k, s, o = {}) => mat(n, c, { photo: k, nor: k, size: [s, s], ...o }), nr = (n, c, k, s, o = {}) => mat(n, c, { nor: k, size: [s, s], ...o });
ph('brick', 0xffe6dc, 'brick', 1.4, { ns: 1.3 }); ph('brickold', 0xd9b8ac, 'brick', 1.4, { ns: 1.6 }); ph('brickpink', 0xffd9cc, 'brick', 2.4); nr('whitebrick', 0xe9e8e2, 'brick', 1.4, { ns: 1.1 });
for (const [n, c] of [['cream', 0xeadfbf], ['yellow', 0xeee3a8], ['offwhite', 0xece6d8], ['white', 0xf3f1ea], ['ceil', 0xf4f1e8], ['render', 0xe9dfc5], ['paleyellow', 0xefe3b0], ['paleblue', 0xc5d2d8], ['sage', 0xc9d0bd]]) ph(n, c, 'plaster', 1.6, { ns: .5 });
ph('gloss', 0xffffff, 'paint', .5, { rough: .5, ns: .6 });
mat('shell', '#e9e8e3', { size: [.44, .44], px: 512, bump: 3, draw(g, w, h) {
  const fan = (x, y, r) => { for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.02 + .96 * i / 12), ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r; g.lineCap = 'round'; g.strokeStyle = 'rgba(120,118,110,.5)'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + 2, y + 2); g.quadraticCurveTo(x + (ex - x) * .5 + 6, y + (ey - y) * .6, ex + 2, ey + 3); g.stroke(); g.strokeStyle = '#faf9f5'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (ex - x) * .5 + 4, y + (ey - y) * .6, ex, ey); g.stroke(); } };
  for (let r = -1; r < 5; r++) for (let c = -1; c < 4; c++) fan(c * w / 3 + (r % 2 ? w / 6 : 0), (r + 1) * h / 4, w / 5); } });
ph('stone', 0xfff4e4, 'stone', 1.2, { rough: .6 }); ph('darktile', 0x5b5f64, 'darktile', 1.2, { rough: .5 });
ph('greytile', 0xffffff, 'gtile', .45, { rough: .22, envMapIntensity: .6 });
ph('laminate', 0xffe2bd, 'laminate', 1.7, { rough: .5 }); ph('pine', 0xffdcc0, 'pine', 1.3, { rough: .6 });
ph('boards', 0xfbf8ee, 'boards', 1.2, { rough: .6 });
ph('tongue', 0xfbf8ee, 'tongue', .9, { rough: .55 });
ph('carpet', 0x9b7a62, 'carpet', .6, { ns: 1.4, rough: 1 }); ph('concrete', 0xdad6cd, 'conc', 1.2); ph('paving', 0xe9e4da, 'paving', 1.8); ph('tarmac', 0xcfcfd2, 'tarmac', 3); ph('grass', 0xdcebb4, 'grass', 2, { rough: 1 }); ph('hedge', 0xb9cf62, 'grass', .7, { ns: 2, rough: 1 });
ph('check', 0xffffff, 'check', .45, { rough: .7 });
ph('slate', 0xb9bfc8, 'slate', 3, { ns: 1.4, rough: .7 });
mat('floral', '#1d1f24', { size: [.7, .7], draw(g, w, h) { for (let i = 0; i < 22; i++) { const x = rnd() * w, y = rnd() * h; for (let p = 0; p < 6; p++) { g.fillStyle = 'rgba(150,155,170,.45)'; g.beginPath(); g.ellipse(x + 9 * Math.cos(p), y + 9 * Math.sin(p), 8, 4, p, 0, 7); g.fill(); } } } });
mat('firetile', '#e3d3b2', { size: [.15, .3], px: 128, draw(g, w, h) { for (let i = 0; i < 26; i++) { g.fillStyle = ['#8d6a4a', '#a3785c', '#77804f'][i % 3]; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 13, 6, rnd() * 3, 0, 7); g.fill(); } g.fillStyle = '#c9b996'; g.fillRect(0, 0, w, 2); g.fillRect(0, h / 2, w, 2); } });
mat('curtain', '#8b7a68', { size: [.4, .4], side: 2, draw(g, w, h) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 3 ? '#d8cba9' : '#6a5148'; g.fillRect(i * w / 4 + 5, j * h / 4 + 5, w / 4 - 10, h / 4 - 10); g.strokeStyle = '#594640'; g.strokeRect(i * w / 4 + 13, j * h / 4 + 13, w / 4 - 26, h / 4 - 26); } } });
mat('rug', '#d8cdb8', { size: [1.3, 1.3], px: 512, draw(g, w) { for (let r = 1; r < 6; r++) for (let i = 0; i < r * 7; i++) { const a = i / (r * 7) * 6.283 + r * .2, d = r * w * .1; g.fillStyle = '#b8323a'; g.beginPath(); g.ellipse(w / 2 + d * Math.cos(a), w / 2 + d * Math.sin(a), 20, 9, a, 0, 7); g.fill(); } } });
mat('plaid', '#151a2c', { size: [.5, .5], draw(g, w, h) { g.strokeStyle = 'rgba(200,205,220,.6)'; g.lineWidth = 1.5; for (const p of [.1, .18, .5, .82]) { g.beginPath(); g.moveTo(p * w, 0); g.lineTo(p * w, h); g.moveTo(0, p * h); g.lineTo(w, p * h); g.stroke(); } } });
mat('blind', '#cfc6b4', { size: [.25, .25], side: 2, draw(g, w, h) { for (let i = 0; i < 10; i++) { g.fillStyle = '#918775'; g.fillRect(0, i * h / 10, w, h / 32); } } });
mat('bin', '#24418c', { size: [.55, .95], draw(g, w, h) { g.fillStyle = '#f0f0ee'; g.font = `bold ${h * .32}px sans-serif`; g.textAlign = 'center'; g.fillText('20', w / 2, h * .45); } });
ph('leather', 0x2b2829, 'leather', .4, { rough: .62, ns: .6, envMapIntensity: .4 }); for (const [n, c, s] of [['redsofa', 0x9e2c29, .3], ['duvet', 0xefe8dc, .3], ['curtaingrey', 0xa09da6, .3], ['curtaindark', 0x57434c, .3]]) mat(n, c, { photo: 'linen', nor: 'linen', size: [s * .5, s * .5], rough: 1 });
mat('steel', 0xb4b9bd, { rough: .35, metal: .7 }); mat('chrome', 0xdfe2e4, { rough: .15, metal: .9 }); mat('mirror', 0xf2f5f5, { rough: .06, metal: .95, envMapIntensity: 1 }); mat('bath', 0xfafafa, { rough: .2 }); mat('screen', 0x101216, { rough: .15 }); ph('red', 0xa82326, 'paint', .5, { rough: .4, envMapIntensity: .6 }); mat('darkglass', 0x1e262b, { rough: .08, envMapIntensity: 1.4 }); mat('worktop', 0xcfd0cd, { rough: .4 });
for (const [n, c] of Object.entries({ black: 0x2c2c30, iron: 0x323237, green: 0x1f7a45, bluebin: 0x24418c, grey: 0x8a8d90, leaf: 0x4f7430, leaf2: 0x6b8c3a, yellowbox: 0xe8b324, paper: 0xeeeeea, lead: 0x5b5f63 })) mat(n, c);
for (const [n, c, q] of [['wood', 0xd08c50, .6], ['orange', 0xe0924e, .45], ['mahog', 0x7a4030, .4], ['shelf', 0xf6c884, .65], ['trunk', 0x7a5c42, 1]]) { ph(n, c, 'grain', .7, { rough: q }); MATS[n].userData.grain = 1; }
for (const [n, c] of [['kerb', 0xc6c2b8], ['pinkish', 0xe2a08c], ['stoneLt', 0xe4dfd2]]) ph(n, c, 'conc', .8); ph('gate', 0x487a5e, 'tongue', .9, { rough: .6 });
mat('lampglow', 0xffe2ad, { emissive: 0xffcf87, emissiveIntensity: 1.2 }); mat('laptop', 0x4fb9d8, { emissive: 0x2a8fb0, emissiveIntensity: .8 });
mat('glass', 0xbfd8e4, { transparent: true, opacity: .22, side: 2, depthWrite: false }); mat('dimglass', 0x8b9aa3, { transparent: true, opacity: .55, side: 2, depthWrite: false }); 
/* ---------- geometry builder ---------- */
let buf = new Map(), xf = null; const solids = [], O = [];
function poly(m, pts) {
  if (!MATS[m]) throw Error('material ' + m);
  const q = pts.map(p => { const a = xf ? p.clone().applyMatrix4(xf) : p.clone(); a.x = fit(a.x); return a; }), src = xf ? pts : q;
  const nor = g => { const n = new T3.Vector3(); for (let i = 0; i < g.length; i++) { const a = g[i], b = g[(i + 1) % g.length]; n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); } return n.normalize(); }, n = nor(src), nn = nor(q), s = MATS[m].userData.size;
  if (!buf.has(m)) buf.set(m, { p: [], n: [], t: [] }); const b = buf.get(m), ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
  let turn = 0, off = 0; if (MATS[m].userData.grain) { const e = k => { const l = src.map(p => p[k]); return Math.max(...l) - Math.min(...l); }; turn = az >= .75 ? e('y') > e('x') : e('z') > Math.max(e('x'), e('y')); off = (src[0].x * 3.7 + src[0].y * 2.3 + src[0].z * 1.9) % 1; }
  const uv = p => az >= .75 ? [p.x, p.y] : ax > ay ? [p.y, p.z] : [p.x, az > .3 ? p.z * 1.2 : p.z];
  for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1]) { b.p.push(q[k].x, q[k].z, -q[k].y); b.n.push(nn.x, nn.z, -nn.y); const t = uv(src[k]); if (turn) t.reverse(); b.t.push(t[0] / s[0] + off, t[1] / s[1] + off * 1.7); }
}
const v = (x, y, z) => new T3.Vector3(x, y, z);
function facing(m, pts, dir) { const n = new T3.Vector3().crossVectors(pts[1].clone().sub(pts[0]), pts[2].clone().sub(pts[0])); poly(m, n.dot(dir) < 0 ? pts.reverse() : pts); }
function box(m, x0, x1, y0, y1, z0, z1, o = {}) {
  const f = (k, ...p) => { const mm = o[k] === undefined ? m : o[k]; if (mm) poly(mm, p.map(a => v(...a))); };
  f('px', [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]); f('nx', [x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]);
  f('py', [x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]); f('ny', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
  f('t', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); f('b', [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]);
  if (o.solid) solid(x0, x1, y0, y1, z0, z1);
}
const solid = (x0, x1, y0, y1, z0, z1) => solids.push([fit(x0), fit(x1), y0, y1, z0, z1]), planW = [];
const S = { solid: 1 };
function at(x, y, z, deg, fn) { const old = xf; xf = new T3.Matrix4().makeTranslation(x, y, z).multiply(new T3.Matrix4().makeRotationZ(deg * Math.PI / 180)); fn(); xf = old; }
function cells(u0, u1, w0, w1, holes) {
  const cut = (a, b, k) => [...new Set([a, b, ...holes.flatMap(h => [h[k], h[k + 1]])])].filter(t => t >= a && t <= b).sort((p, q) => p - q);
  const U = cut(u0, u1, 0), Z = cut(w0, w1, 2), out = [];
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) { const u = (U[i] + U[i + 1]) / 2, z = (Z[j] + Z[j + 1]) / 2; if (!holes.some(h => u > h[0] && u < h[1] && z > h[2] && z < h[3])) out.push([U[i], U[i + 1], Z[j], Z[j + 1]]); }
  return out;
}
const opening = (ax, a0, a1, u0, u1, z0, z1) => O.push({ ax, a0, a1, h: [u0, u1, z0, z1] });
function wall(ax, a0, a1, u0, u1, z0, z1, faces = {}) {
  const hs = O.filter(o => o.ax === ax && o.a0 < a1 && o.a1 > a0).map(o => o.h);
  for (const [p, q, r, s] of cells(u0, u1, z0, z1, hs)) planW.push(ax === 'x' ? [fit(a0), fit(a1), p, q, r, s] : [fit(p), fit(q), a0, a1, r, s]);
  for (const [p, q, r, s] of cells(u0, u1, z0, z1, hs)) ax === 'x' ? box('white', a0, a1, p, q, r, s, { solid: 1, ...faces }) : box('white', p, q, a0, a1, r, s, { solid: 1, ...faces });
}
function panel(ax, c, dir, u0, u1, z0, z1, m, top) {
  const hs = O.filter(o => o.ax === ax && c >= o.a0 - .02 && c <= o.a1 + .02).map(o => o.h), k = c + dir * .004, zt = top ? 12 : z1, cl = [];
  for (const [p, q, r, s] of cells(u0, u1, z0, zt, hs)) if (top && p < MID && q > MID) cl.push([p, MID, r, s], [MID, q, r, s]); else cl.push([p, q, r, s]);
  for (const [p, q, r, s] of cl) {
    const P = (u, z) => ax === 'x' ? v(k, u, z) : v(u, k, z); let g = [[p, r], [q, r], [q, s], [p, s]];
    if (top) { const f = ([u, z]) => top(u) - z, out = []; g.forEach((a, n) => { const b = g[(n + 1) % 4], fa = f(a), fb = f(b); if (fa >= 0) out.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); g = out; }
    if (g.length > 2) facing(m, g.map(a => P(...a)), ax === 'x' ? v(dir, 0, 0) : v(0, dir, 0));
  }
}
const flat = (m, x0, x1, y0, y1, z, up = 1, holes = []) => { for (const [a, b, c, d] of cells(x0, x1, y0, y1, holes)) facing(m, [v(a, c, z), v(b, c, z), v(b, d, z), v(a, d, z)], v(0, 0, up)); };
function room(x0, x1, y0, y1, z0, z1, o) {
  const w = k => o[k] || o.wall, side = [['x', x0, 1, y0, y1, 'x0'], ['x', x1, -1, y0, y1, 'x1'], ['y', y0, 1, x0, x1, 'y0'], ['y', y1, -1, x0, x1, 'y1']];
  for (const [ax, c, d, a, b, k] of side) {
    if ((o.skip || []).includes(k)) continue;
    panel(ax, c, d, a, b, z0, z1, w(k), o.roof ? (ax === 'x' ? roofU : () => roofU(c)) : null);
    if (o.skirt === false) continue;
    const hs = O.filter(q => q.ax === ax && c >= q.a0 - .02 && c <= q.a1 + .02).map(q => q.h), t = [c, c + d * .02].sort((p, q) => p - q);
    for (const [p, q] of cells(a, b, z0, z0 + .13, hs)) ax === 'x' ? box('gloss', t[0], t[1], p, q, z0, z0 + .13) : box('gloss', p, q, t[0], t[1], z0, z0 + .13);
    if (o.cove && !o.roof) { const t2 = [c, c + d * .06].sort((p, q) => p - q); ax === 'x' ? box('gloss', t2[0], t2[1], a, b, z1 - .06, z1) : box('gloss', a, b, t2[0], t2[1], z1 - .06, z1); }
  }
  if (o.floor) flat(o.floor, x0, x1, y0, y1, z0 + .004, 1, o.holes); if (o.ceil) flat(o.ceil, x0, x1, y0, y1, z1 - .003, -1, o.choles);
}
function trim(ax, c, d, u0, u1, z0, z1, m = 'gloss') { const w = .09, t = [c, c + d * .03].sort((a, b) => a - b), f = (a, b, e, g) => ax === 'x' ? box(m, t[0], t[1], a, b, e, g) : box(m, a, b, t[0], t[1], e, g); f(u0 - w, u0, z0, z1 + w); f(u1, u1 + w, z0, z1 + w); f(u0, u1, z1, z1 + w); }
function sash(ax, c, u0, u1, z0, z1, m = 'gloss', gl = 'glass') {
  const f = (a, b, e, g, mm = m, th = .035) => ax === 'x' ? box(mm, c - th, c + th, a, b, e, g) : box(mm, a, b, c - th, c + th, e, g), w = .055, zm = (z0 + z1) / 2;
  f(u0, u0 + w, z0, z1); f(u1 - w, u1, z0, z1); f(u0, u1, z0, z0 + w); f(u0, u1, z1 - w, z1); f(u0, u1, zm - .03, zm + .03); f(u0 + w, u1 - w, z0 + w, z1 - w, gl, .004);
  ax === 'x' ? solid(c - .05, c + .05, u0, u1, z0, z1) : solid(u0, u1, c - .05, c + .05, z0, z1);
}
function capture(fn) { const old = buf; buf = new Map(); raw(0, fn); const g = flush(); buf = old; return g; }
function flush() {
  const g = new T3.Group();
  for (const [m, b] of buf) { const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(b.p, 3)); geo.setAttribute('normal', new T3.Float32BufferAttribute(b.n, 3)); geo.setAttribute('uv', new T3.Float32BufferAttribute(b.t, 2)); const me = new T3.Mesh(geo, MATS[m]); me.castShadow = !MATS[m].transparent; me.receiveShadow = true; if (MATS[m].transparent) me.renderOrder = 2; g.add(me); }
  return g;
}
/*STREET*/
/* ---------- openings (before walls) ---------- */
opening('y', -.3, 0, .03, .97, 0, 2.45); opening('y', -.3, 0, 2.05, 4.15, 0, 2.2);
opening('y', -.3, 0, .9, 1.8, 3.45, 4.85); opening('y', -.3, 0, 3.2, 4.1, 3.45, 4.85);
opening('x', 1, 1.12, 2.7, 3.5, 0, 2); opening('x', 1, 1.12, 4, 4.8, 0, 2); opening('x', 1, 1.12, 7.42, 8.08, 0, 1.4);
opening('y', 8.3, 8.6, 1.15, 1.85, 0, 1.95); opening('y', 8.3, 8.6, 2.6, 4.4, 0, 2); opening('y', 8.3, 8.6, 0, 1.8, 2.03, 4.5); opening('y', 8.3, 8.6, 3, 4, 3.6, 4.8);
opening('x', 1.9, 2.1, 8.8, 9.5, 0, 1.9); opening('x', 1.9, 2.1, 11.45, 11.9, .95, 1.85); opening('x', 1.9, 2.1, 8.75, 9.65, 2.73, 4.2); opening('x', 1.9, 2.1, 10.42, 11.18, 3.32, 4.25);
opening('x', 4.5, 4.7, 9.4, 10.4, .95, 1.85); opening('y', 11, 11.2, 3.45, 4.2, 0, 1.9); opening('y', 12.21, 12.5, 3.45, 4.2, 0, 1.9);
opening('y', 3.84, 3.96, .15, .9, F1, F1 + 2); opening('x', 1.8, 1.92, 6, 6.8, F1, F1 + 2); opening('y', 9.8, 9.92, .5, 1.25, LOW, LOW + 2);
opening('y', 4, 4.12, .95, 1.65, F2, F2 + 1.95); opening('x', 1.8, 1.92, 4.6, 5.4, F2, F2 + 1.95); opening('x', 1.8, 1.92, 2, 3.3, F2, F2 + 1.7);
/* ---------- shell ---------- */
wall('y', -.3, 0, -.3, 5.3, -.2, 6.05, { ny: 'brick' }); wall('y', 8.3, 8.6, -.3, 5.3, -.2, 6.05, { py: 'brick' });
wall('x', -.3, 0, 0, 8.3, -.2, 5.9, { nx: 'brick' }); wall('x', 5, 5.3, 0, 8.3, -.2, 5.9, { px: 'brick' });
panel('x', 5.3, 1, -.3, 8.6, 5.9, 0, 'brick', roofU);
wall('x', 1, 1.12, 0, 7.5, 0, 2.6); wall('x', 1, 1.12, 7.5, 8.3, 0, 2.03); wall('y', 3.84, 3.96, 1.12, 5, 0, 2.6);
wall('x', -.3, 0, 8.6, 12.5, -.2, 4.58, { nx: 'brick', py: 'brick' }); wall('y', 12.2, 12.5, 0, 1.9, -.2, 4.58, { py: 'brick' }); wall('x', 1.9, 2.1, 8.6, 12.5, -.2, 4.58, { px: 'brick', py: 'brick' });
wall('x', 4.5, 4.7, 8.6, 11.2, -.2, 2.1, { px: 'brick' }); wall('y', 11, 11.2, 2.1, 4.5, -.2, 2.1, { py: 'brick' });
wall('x', 3, 3.2, 11.2, 12.5, -.2, 2.1, { nx: 'brick', px: 'brick', py: 'brick' }); wall('x', 4.5, 4.7, 11.2, 12.5, -.2, 2.1, { px: 'brick', nx: 'brick', py: 'brick' }); wall('y', 12.22, 12.5, 3.2, 4.5, -.2, 2.1, { py: 'brick', ny: 'brick' });
box('slate', 2.95, 4.75, 11.1, 12.55, 2.1, 2.2, { b: 'pine' });
wall('y', 3.84, 3.96, 0, 5, F1, 5.3); wall('x', 1.8, 1.92, 3.96, 8.3, F1, 5.3); wall('y', 9.8, 9.92, 0, 1.9, LOW, 4.58);
/* slabs */
const slab = (x0, x1, y0, y1, z0, z1, t, b, holes = []) => { for (const [p, q, r, s] of cells(x0, x1, y0, y1, holes)) box('white', p, q, r, s, z0, z1, { t, b, solid: 1 }); };
slab(-.3, 5.3, -.3, 8.6, -.25, 0, 'concrete', null); slab(-.3, 4.7, 8.6, 11.2, -.25, 0, 'concrete', null); slab(-.3, 2.1, 11.2, 12.5, -.25, 0, 'concrete', null); slab(3, 4.7, 11.2, 12.5, -.25, 0, 'concrete', null); slab(2.1, 3, 11.2, 12.5, -.4, -.1, 'concrete', null);
slab(0, 5, 0, 8.3, 2.6, F1, 'carpet', 'ceil', [[0, .95, 5.5, 8.3], [.95, 1.8, 7.5, 8.3]]);
slab(0, 1.8, 8.3, 8.6, 2.03, LOW, 'carpet', 'ceil'); slab(.95, 1.8, 7.5, 8.3, 2.03, LOW, 'carpet', 'ceil'); slab(0, 1.9, 8.6, 12.2, 2.03, LOW, 'carpet', 'ceil');
slab(0, 5, 0, 8.3, 5.3, F2, 'carpet', 'ceil', [[0, .93, 5.6, 8.3], [.93, 1.8, 6.5, 8.3]]);
flat('ceil', 0, 1.9, 8.3, 12.2, 4.58, -1);
/* attic partitions follow the roof */
const attW = (a0, a1) => { panel('x', a0, -1, 0, 8.3, F2, 0, 'offwhite', roofU); panel('x', a1, 1, 0, 8.3, F2, 0, 'pine', roofU); for (const [p, q, r, s] of cells(0, 8.3, F2, 9, [[4.6, 5.4, F2, F2 + 1.95], [2, 3.3, F2, F2 + 1.7]])) { solid(a0, a1, p, q, r, s); planW.push([fit(a0), fit(a1), p, q, r, s]); } };
attW(1.8, 1.92); wall('y', 4, 4.12, 0, 1.8, F2, 8.79); wall('y', 1.5, 1.6, 0, 1.8, F2, roofU(1.5)); wall('y', .7, .8, 1.92, 5, F2, roofU(.7)); wall('y', 7.5, 7.6, 1.92, 5, F2, roofU(7.6));
box('white', 1.8, 1.92, 4.58, 4.6, F2, F2 + 1.95); box('white', 1.8, 1.92, 5.4, 5.42, F2, F2 + 1.95); box('white', 1.8, 1.92, 4.6, 5.4, F2 + 1.95, F2 + 1.97);
/* roof with roof windows [x0,x1,y0,y1] */
const RW = [[3, 3.7, 1.9, 2.6], [3.1, 4, 5.8, 6.7], [.6, 1.2, 6.5, 7.2]];
for (const [y0, y1] of [[-.5, MID], [MID, 8.8]]) for (const [m, dz, up, x0, x1] of [['slate', .28, 1, -.3, 5.35], ['boards', 0, -1, 0, 5]]) for (const [a, b, c, d] of cells(x0, x1, y0, y1, RW)) facing(m, [[a, c], [b, c], [b, d], [a, d]].map(([x, y]) => v(x, y, roofU(y) + dz)), v(0, 0, up));
for (const [a, b, c, d] of RW) { const p = (x, y, k) => v(x, y, roofU(y) + k * .3); for (const [q, r] of [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]]) facing('orange', [p(...q, 0), p(...r, 0), p(...r, 1), p(...q, 1)], v((a + b) / 2 - (q[0] + r[0]) / 2, (c + d) / 2 - (q[1] + r[1]) / 2, 0)); poly('glass', [p(a, c, .9), p(b, c, .9), p(b, d, .9), p(a, d, .9)]);
  const w = .06; for (const [e, f, g, h] of [[a - w, b + w, c - w, c], [a - w, b + w, d, d + w], [a - w, a, c, d], [b, b + w, c, d]]) facing('orange', [v(e, g, roofU(g) - .012), v(f, g, roofU(g) - .012), v(f, h, roofU(h) - .012), v(e, h, roofU(h) - .012)], v(0, 0, -1)); }
for (const s of [[-.5, MID], [MID, 8.8]]) facing('gloss', [v(5.35, s[0], roofU(s[0]) - .06), v(5.35, s[1], roofU(s[1]) - .06), v(5.35, s[1], roofU(s[1]) + .28), v(5.35, s[0], roofU(s[0]) + .28)], v(1, 0, 0));
box('black', -.3, 5.35, -.6, -.48, 5.66, 5.8); box('black', -.3, 5.35, 8.78, 8.9, 5.66, 5.8); box('black', -.36, -.27, -.42, -.32, -.1, 5.7);
const stack = x => { box('brick', x - .3, x + .3, 3.35, 4.95, 8.3, 10.2); box('brick', x - .36, x + .36, 3.29, 5.01, 9.95, 10.08); for (let i = 0; i < 4; i++) box('pinkish', x - .11, x + .11, 3.5 + i * .37, 3.72 + i * .37, 10.2, 10.55); }; raw(0, () => stack(-.32));
/* back extension roof, dining glass roof */
facing('slate', [v(-.35, 8.6, 4.6), v(.9, 8.6, 5.45), v(.9, 12.6, 5.45), v(-.35, 12.6, 4.6)], v(0, 0, 1)); facing('slate', [v(2.2, 8.6, 4.6), v(.9, 8.6, 5.45), v(.9, 12.6, 5.45), v(2.2, 12.6, 4.6)], v(0, 0, 1)); facing('brick', [v(-.3, 12.5, 4.58), v(2.1, 12.5, 4.58), v(.9, 12.5, 5.43)], v(0, 1, 0));
poly('glass', [v(2.1, 8.6, 2.68), v(4.75, 8.6, 2.12), v(4.75, 11.2, 2.12), v(2.1, 11.2, 2.68)]); poly('glass', [v(2.1, 11.1, 2.1), v(4.7, 11.1, 2.1), v(2.1, 11.1, 2.68)]);
for (let i = 0; i < 5; i++) { const y = 8.62 + i * .62; facing('gloss', [v(2.1, y, 2.67), v(4.75, y, 2.11), v(4.75, y + .05, 2.11), v(2.1, y + .05, 2.67)], v(0, 0, -1)); facing('gloss', [v(2.1, y, 2.7), v(4.75, y, 2.14), v(4.75, y + .05, 2.14), v(2.1, y + .05, 2.7)], v(0, 0, 1)); }
/* front elevation: arch, brick details, bay */
for (const [yy, d, m] of [[-.3, -1, 'brick'], [0, 1, 'shell']]) for (let i = 0; i < 12; i++) { const a = Math.PI * i / 12, b = Math.PI * (i + 1) / 12, x0 = .5 - .47 * Math.cos(a), x1 = .5 - .47 * Math.cos(b), z0 = 2.05 + .4 * Math.sin(a), z1 = 2.05 + .4 * Math.sin(b); facing(m, [v(x0, yy + d * .005, z0), v(x1, yy + d * .005, z1), v(x1, yy + d * .005, 2.45), v(x0, yy + d * .005, 2.45)], v(0, d, 0)); if (d < 0) facing('white', [v(x0, -.3, z0), v(x1, -.3, z1), v(x1, 0, z1), v(x0, 0, z0)], v(.5 - x0, 0, -1)); }
box('gloss', .03, .97, -.19, -.11, 2.05, 2.11); box('dimglass', .03, .97, -.155, -.145, 2.11, 2.45);
raw(0, () => { for (let i = 0; i < 27; i++) box('brick', -.09 + i * .155, -.01 + i * .155, -.39, -.3, 5.38, 5.52); });
box('brick', -.3, 5.3, -.4, -.3, 5.52, 5.62); box('brick', -.3, 5.3, -.34, -.3, 4.72, 4.79);
for (const x of [.9, 3.2]) { box('stoneLt', x - .08, x + .98, -.4, -.28, 3.35, 3.45); for (let i = 0; i < 9; i++) { const a = -40 + i * 10; at(x + .45 + Math.sin(a * Math.PI / 180) * .78, 0, 4.25 + Math.cos(a * Math.PI / 180) * .78, 0, () => box('brick', -.05, .05, -.37, -.3, -.09, .09)); } sash('y', -.15, x, x + .9, 3.45, 4.85); box('gloss', x - .03, x + .93, -.02, .12, 3.4, 3.44); }
const bayside = (x, y, ang, L, a, b) => at(x, y, 0, ang, () => { for (const [p, q, r, s] of cells(0, L, -.2, 2.45, [[a, b, .7, 2.1]])) box('brick', p, q, 0, .2, r, s, { py: 'cream', px: 'white', nx: 'white', t: 'white', b: 'white' }); const w = .05; for (const [p, q, r, s] of [[a, a + w, .7, 2.1], [b - w, b, .7, 2.1], [a, b, .7, .75], [a, b, 2.05, 2.1], [a, b, 1.4, 1.46]]) box('gloss', p, q, .07, .13, r, s); box('glass', a, b, .098, .102, .7, 2.1); box('gloss', a - .08, b + .08, -.03, .02, 2.1, 2.32); box('stoneLt', a - .06, b + .06, -.06, .02, .6, .7); box('curtaindark', .02, L - .02, .24, .27, .3, 2.18); });
raw(0, () => {
bayside(1.45, -.3, -52.4, .82, .17, .65); bayside(1.95, -.95, 0, .9, .12, .78); bayside(2.85, -.95, 52.4, .82, .17, .65);
solid(1.45, 3.35, -.95, -.72, -.2, 2.5); solid(1.35, 1.75, -.95, -.3, -.2, 2.5); solid(3.05, 3.45, -.95, -.3, -.2, 2.5); solid(1.7, 3.1, -.95, -.3, -.25, 0);
facing('laminate', [v(1.45, -.3, .003), v(3.35, -.3, .003), v(2.85, -.95, .003), v(1.95, -.95, .003)], v(0, 0, 1)); facing('ceil', [v(1.45, -.3, 2.2), v(3.35, -.3, 2.2), v(2.85, -.95, 2.2), v(1.95, -.95, 2.2)], v(0, 0, -1));
facing('slate', [v(1.35, -.3, 2.78), v(3.45, -.3, 2.78), v(2.858, -1.05, 2.43), v(1.87, -1.05, 2.43)], v(0, 0, 1)); facing('slate', [v(1.35, -.3, 2.78), v(1.87, -1.05, 2.43), v(1.33, -.3, 2.43)], v(-1, 0, .5)); facing('slate', [v(3.45, -.3, 2.78), v(2.858, -1.05, 2.43), v(3.47, -.3, 2.43)], v(1, 0, .5)); });
sash('y', 8.45, 3, 4, 3.6, 4.8); sash('x', 2, 8.75, 9.65, 2.73, 4.2); sash('x', 2, 11.45, 11.9, .95, 1.85); sash('x', 2, 10.42, 11.18, 3.32, 4.25, 'gloss', 'dimglass');
/* ---------- rooms ---------- */
room(0, 1, 0, 5.5, 0, 2.6, { wall: 'shell', floor: 'darktile', skip: ['y1'] }); room(0, 1, 5.5, 8.3, 0, 2.6, { wall: 'shell', skip: ['y0', 'y1', 'x1'], skirt: false }); panel('x', 1, -1, 5.5, 7.5, 0, 2.6, 'shell'); panel('x', 1, -1, 7.5, 8.3, 0, 2.03, 'shell');
room(1.12, 5, 0, 3.84, 0, 2.6, { wall: 'cream', floor: 'laminate', cove: 1 }); room(1.12, 5, 3.96, 8.3, 0, 2.6, { wall: 'cream', floor: 'stone' });
room(0, 1.9, 8.6, 12.2, 0, 2.03, { wall: 'yellow', floor: 'darktile' }); room(2.1, 4.5, 8.6, 11, 0, 2.1, { wall: 'offwhite', floor: 'stone' }); flat('darktile', 3.2, 4.5, 11.2, 12.22, .004); flat('stone', 2.6, 4.4, 8.3, 8.6, .004); flat('darktile', 1.15, 1.85, 8.3, 8.6, .004); flat('stone', 1, 1.12, 4, 4.8, .004); flat('laminate', 1, 1.12, 2.7, 3.5, .004); flat('stone', 1.9, 2.1, 8.8, 9.5, .004); flat('darktile', 3.45, 4.2, 11, 11.2, .004); flat('darktile', .03, .97, -.3, 0, .004);
room(0, 1.8, 3.96, 8.3, F1, 5.3, { wall: 'shell', skirt: false }); panel('x', 0, 1, 5.5, 8.3, 2.5, F1, 'shell'); room(0, 1.9, 8.6, 9.8, LOW, 4.58, { wall: 'shell' }); room(0, 1.9, 9.92, 12.2, LOW, 4.58, { wall: 'greytile', floor: 'darktile' });
room(0, 5, 0, 3.84, F1, 5.3, { wall: 'cream', floor: 'laminate', cove: 1 }); room(1.92, 5, 3.96, 8.3, F1, 5.3, { wall: 'offwhite', floor: 'carpet', cove: 1 });
room(0, 1.8, 4.12, 8.3, F2, 0, { wall: 'offwhite', roof: 1, skip: ['x1'], skirt: false }); room(0, 1.8, 1.6, 4, F2, 0, { wall: 'offwhite', floor: 'darktile', roof: 1, skip: ['x1'], skirt: false }); room(1.92, 5, .8, 7.5, F2, 0, { wall: 'pine', floor: 'laminate', roof: 1, skip: ['x0'], skirt: false });
/* attic alcove, boxed out into the toilet */
box('offwhite', 1.34, 1.38, 1.96, 3.34, F2, F2 + 1.74, { solid: 1, px: 'pine' }); box('offwhite', 1.38, 1.91, 1.96, 2, F2, F2 + 1.74, { solid: 1, py: 'pine' }); box('offwhite', 1.38, 1.91, 3.3, 3.34, F2, F2 + 1.74, { solid: 1, ny: 'pine' }); box('offwhite', 1.38, 1.91, 2, 3.3, F2 + 1.7, F2 + 1.74, { solid: 1, b: 'white' }); flat('laminate', 1.38, 1.92, 2, 3.3, F2 + .009); trim('x', 1.92, 1, 2, 3.3, F2, F2 + 1.7, 'wood');
panel('x', 0, 1, 5.6, 8.3, 5.2, 5.6, 'shell');
for (const [ax, c, d, a, b, z, h] of [['x', 1, -1, 2.7, 3.5, 0, 2], ['x', 1.12, 1, 2.7, 3.5, 0, 2], ['x', 1, -1, 4, 4.8, 0, 2], ['x', 1.12, 1, 4.06, 4.8, 0, 2], ['y', 8.3, -1, 1.21, 1.85, 0, 1.95], ['y', 8.6, 1, 1.15, 1.8, 0, 1.95], ['y', 8.3, -1, 2.6, 4.4, 0, 2], ['x', 1.9, -1, 8.8, 9.5, 0, 1.85], ['x', 2.1, 1, 8.8, 9.5, 0, 1.9], ['y', 3.96, 1, .15, .9, F1, 2], ['y', 3.84, -1, .15, .9, F1, 2], ['x', 1.8, -1, 6, 6.8, F1, 2], ['x', 1.92, 1, 6, 6.8, F1, 2], ['y', 9.8, -1, .5, 1.25, LOW, 2], ['y', 4.12, 1, .95, 1.65, F2, 1.95], ['x', 1.8, -1, 4.6, 5.4, F2, 1.95], ['x', 1.92, 1, 4.6, 5.4, F2, 1.95]]) trim(ax, c, d, a, b, z, z + h);
/* ---------- stairs ---------- */
const nosed = (x0, x1, y0, y1, z0, z1) => box('carpet', x0, x1, y0, y1, z0, z1, { solid: 1, nx: 'white', px: 'white', b: 'white' });
for (let i = 0; i < 11; i++) box('carpet', 0, 1, 5.5 + i * 2.8 / 11, 5.5 + (i + 1) * 2.8 / 11, i < 5 ? 0 : (i + 1) * LOW / 12 - .2, (i + 1) * LOW / 12, { solid: 1, nx: 'white', px: 'white', b: 'shelf', py: 'shelf' });
nosed(.95, 1.8, 7.9, 8.3, LOW, LOW + .19); nosed(.95, 1.8, 7.5, 7.9, LOW, LOW + .38);
const R = (F2 - F1) / 14, TR = 2.4 / 9, TURN = F1 + 10 * R;
for (let i = 0; i < 9; i++) { const t = F1 + (i + 1) * R, y = 5 + i * TR; nosed(0, .9, y, y + TR, Math.max(F1, t - .4), t); for (const q of [.06, .2]) box('gloss', .9, .93, y + q, y + q + .025, t, t + .85); }
nosed(0, 1.8, 7.4, 8.3, TURN - .18, TURN); for (let i = 0; i < 3; i++) nosed(.95, 1.8, 7.1 - i * .3, 7.4 - i * .3, TURN + (i + 1) * R - .3, TURN + (i + 1) * R);
poly('mahog', [v(.94, 5, F1 + 1.02), v(.94, 7.4, TURN + .85), v(.94, 7.4, TURN + .92), v(.94, 5, F1 + 1.1)]); poly('mahog', [v(.89, 5, F1 + 1.1), v(.89, 7.4, TURN + .92), v(.89, 7.4, TURN + .85), v(.89, 5, F1 + 1.02)]); poly('mahog', [v(.89, 5, F1 + 1.1), v(.94, 5, F1 + 1.1), v(.94, 7.4, TURN + .92), v(.89, 7.4, TURN + .92)]);
const rail = (ax, c, a, b, z, h = .9) => { const n = Math.round((b - a) / .13); for (let i = 0; i <= n; i++) { const u = a + (b - a - .025) * i / n; ax === 'x' ? box('gloss', c, c + .025, u, u + .025, z, z + h) : box('gloss', u, u + .025, c, c + .025, z, z + h); } ax === 'x' ? box('mahog', c - .015, c + .04, a, b, z + h, z + h + .05) : box('mahog', a, b, c - .015, c + .04, z + h, z + h + .05); };
rail('x', .95, 5.5, 7.5, F1); rail('x', .95, 7.55, 8.2, LOW, 1.2); solid(.93, .98, 5.05, 7.4, F1, 5.3); solid(.93, .98, 7.4, 8.2, 1.8, 3.5); rail('x', .92, 5.6, 6.5, F2); rail('y', 5.58, 0, .92, F2); solid(.9, .96, 5.6, 7.38, 4.75, 6.4); solid(0, .93, 5.55, 5.6, F2, 6.4);
/* ---------- furniture ---------- */
const legs = (m, x0, x1, y0, y1, z0, z1, w = .05) => { for (const x of [x0, x1 - w]) for (const y of [y0, y1 - w]) box(m, x, x + w, y, y + w, z0, z1); };
function fireplace(y, m, tl) { box('cream', 4.6, 5, y, y + 1.4, 0, 2.6, S); box(m, 4.5, 4.6, y + .1, y + .3, 0, 1.12); box(m, 4.5, 4.6, y + 1.1, y + 1.3, 0, 1.12); box(m, 4.5, 4.6, y + .3, y + 1.1, .92, 1.12); box(m, 4.38, 4.6, y + .02, y + 1.38, 1.14, 1.19); for (const q of [.12, 1.16]) { box(m, 4.44, 4.52, y + q, y + q + .12, .9, 1.14); box(m, 4.47, 4.52, y + q + .01, y + q + .11, .8, .9); } box(tl, 4.57, 4.6, y + .3, y + .45, 0, .92); box(tl, 4.57, 4.6, y + .95, y + 1.1, 0, .92); box('black', 4.565, 4.6, y + .45, y + .95, 0, .92); box('iron', 4.45, 4.6, y + .5, y + .9, .08, .24); box('darktile', 4.2, 4.6, y + .1, y + 1.3, 0, .03); solid(4.42, 4.6, y, y + 1.4, 0, 1.2); }
fireplace(1.2, 'wood', 'greytile'); fireplace(5.4, 'black', 'firetile');
box('shelf', 4.56, 4.6, 5.65, 6.55, 1.35, 2.15); box('mirror', 4.555, 4.56, 5.75, 6.45, 1.45, 2.05); box('paper', 4.43, 4.5, 5.55, 5.62, 1.19, 1.32);
/* dark bedroom */
const books = (x, y, z, n, ax, dep) => { const cols = ['red', 'bluebin', 'black', 'green', 'paper', 'yellowbox', 'mahog', 'grey']; let u = 0; for (let i = 0; i < n; i++) { const w = .02 + rnd() * .03, h = .17 + rnd() * .07, m = cols[Math.floor(rnd() * 8)]; ax === 'y' ? box(m, x, x + dep, y + u, y + u + w, z, z + h) : box(m, x + u, x + u + w, y, y + dep, z, z + h); u += w + .002; } };
function bed(x0, x1, y0, y1, z, head, cover, frame) { box(frame, x0, x1, y0, y1, z + .22, z + .3); box('duvet', x0 + .03, x1 - .03, y0 + .03, y1 - .03, z + .3, z + .48); legs(frame, x0, x1, y0, y1, z, z + .25); solid(x0, x1, y0, y1, z, z + .55); const h = head === 'x1'; if (h) { box(cover, x0 + .02, x1 - .55, y0, y1, z + .42, z + .54); box('green', x1 - .6, x1 - .54, y0 - .003, y1 + .003, z + .42, z + .545); for (const q of [.06, .72]) box('duvet', x1 - .45, x1 - .08, y0 + q, y0 + q + .6, z + .48, z + .62); } else { box(cover, x0, x1, y0 + .02, y1 - .5, z + .42, z + .54); box('paper', x0 + .15, x1 - .15, y1 - .42, y1 - .08, z + .48, z + .62); } }
bed(1.2, 2.6, .5, 2.4, 0, 'y1', 'curtaindark', 'mahog'); den(); boiler(); atticLights(); box('mahog', 1.2, 2.6, 2.4, 2.45, 0, 1); box('wood', 3.1, 4.3, 3.3, 3.82, 0, 1.9, S); box('mahog', 3.69, 3.71, 3.29, 3.3, .05, 1.85);
/* living room */
at(.55, 0, 0, 0, () => {
box('redsofa', 2.25, 4.15, 4.02, 4.75, .2, .45); box('redsofa', 2.25, 4.15, 4, 4.2, .42, .92); box('black', 3.19, 3.2, 4.2, 4.753, .2, .452); for (const x of [2.17, 4.15]) { box('mahog', x, x + .08, 4, 4.78, .55, .62); legs('mahog', x, x + .08, 4, 4.78, 0, .55, .08); } }); solid(2.72, 4.78, 3.97, 4.78, 0, .9);
at(0, .2, 0, 0, () => {
box('leather', 1.14, 1.98, 4.95, 6.75, .06, .42); box('leather', 1.14, 1.4, 4.95, 6.75, .42, .86); box('leather', 1.14, 1.98, 4.95, 5.15, .4, .62); box('leather', 1.14, 1.98, 6.55, 6.75, .4, .62); box('iron', 1.4, 1.985, 5.845, 5.855, .2, .425); }); solid(1.12, 1.98, 5.15, 6.95, 0, .86);
raw(0, () => box('rug', 1.76, 2.9, 5.0, 6.3, 0, .015)); at(.2, 0, 0, 0, () => { box('wood', 3.3, 3.85, 5.3, 6.4, .38, .43); box('wood', 3.35, 3.8, 5.35, 6.35, .14, .17); legs('wood', 3.3, 3.85, 5.3, 6.4, 0, .4);  box('yellowbox', 3.4, 3.62, 5.5, 5.8, .43, .49); for (const [x, y, m] of [[3.68, 5.55, 'red'], [3.7, 5.75, 'paper'], [3.42, 6.0, 'black']]) box(m, x, x + .08, y, y + .08, .43, .53); box('paper', 3.6, 3.74, 6.1, 6.24, .43, .62); box('lampglow', 3.63, 3.71, 6.13, 6.21, .62, .66); }); solid(3.5, 4.05, 5.3, 6.4, 0, .43);
panel('y', 8.294, -1, 2.45, 4.6, 2.1, 2.54, 'floral'); raw(0, () => { for (const x of [1.74, 3.16]) for (let i = 0; i < 5; i++) box('curtain', x + i * .045, x + i * .045 + .04, 8.17 + (i % 2) * .03, 8.21 + (i % 2) * .03, .03, 2.25); });
box('mahog', 2, 4.7, 8.17, 8.2, 2.25, 2.28);
underStairs(); trim('x', 1.12, 1, 7.42, 8.08, 0, 1.4); box('gloss', 1.12, 1.2, 4.3, 4.5, 2.13, 2.38);
box('cream', 1.12, 1.83, 7.47, 7.5, 2.0, 2.62); box('cream', 1.8, 1.83, 7.47, 8.3, 2.0, 2.62); trim('y', 8.6, 1, 0, 1.8, LOW, 4.5);
box('gloss', 1.12, 1.18, 3.96, 7.47, 2.54, 2.6); box('gloss', 4.94, 5, 3.96, 8.3, 2.54, 2.6); box('gloss', 1.12, 5, 3.96, 4.02, 2.54, 2.6); box('gloss', 1.83, 5, 8.24, 8.3, 2.54, 2.6);
/* kitchen: sink side on the right, wall cupboards on the left */
const unit = (x0, x1, y0, y1, f) => { box('gloss', x0, x1, y0, y1, .1, .86); box('iron', x0 + .04, x1 - .04, y0, y1, 0, .1); const n = Math.max(1, Math.round((y1 - y0) / .5)); for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / n, fx = f > 0 ? x1 : x0; box('grey', fx - .002, fx + .002, y, y + .006, .12, .84); box('steel', fx - (f < 0 ? .03 : 0), fx + (f > 0 ? .03 : 0), y + .07, y + .085, .55, .75); } };
unit(0, .55, 10.2, 11.6, 1); box('worktop', 0, .58, 9.4, 11.6, .86, .9); unit(1.36, 1.9, 9.65, 11, -1); box('worktop', 1.33, 1.9, 9.62, 11.6, .86, .9); box('worktop', 0, 1.9, 11.6, 12.2, .86, .9); box('gloss', 0, .62, 11.62, 12.2, .1, .86); box('gloss', 1.24, 1.9, 11.62, 12.2, .1, .86); solid(0, .56, 9.4, 12.2, 0, .9); solid(1.36, 1.9, 9.62, 12.2, 0, .9); solid(.5, 1.4, 11.62, 12.2, 0, .9);
box('steel', .64, 1.22, 11.6, 12.2, .12, .84); box('black', .68, 1.18, 11.59, 11.6, .2, .64); box('steel', .7, 1.16, 11.56, 11.58, .66, .68); box('black', .66, 1.2, 11.68, 12.15, .9, .915); box('steel', .66, 1.2, 12.185, 12.2, .92, 1.5); box('steel', .62, 1.24, 11.8, 12.2, 1.5, 1.56); box('steel', .8, 1.06, 12, 12.2, 1.56, 2.03);
box('bath', 1.36, 1.9, 11, 11.58, .02, .85); for (const r of [.19, .14]) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; box(r > .15 ? 'steel' : 'darkglass', 1.345, 1.362, 11.29 + r * Math.cos(a) - .035, 11.29 + r * Math.cos(a) + .035, .42 + r * Math.sin(a) - .035, .42 + r * Math.sin(a) + .035); }
panel('x', 1.892, -1, 9.6, 12.2, .9, 1.5, 'greytile'); box('steel', 1.42, 1.82, 9.95, 10.75, .9, .91); box('grey', 1.47, 1.77, 10, 10.4, .911, .913); box('chrome', 1.8, 1.83, 10.18, 10.21, .9, 1.15); box('chrome', 1.65, 1.83, 10.18, 10.21, 1.12, 1.15); box('paper', 1.5, 1.8, 10.8, 10.95, .9, 1.02);
box('gloss', 0, .32, 9.9, 11.6, 1.35, 1.95); for (let i = 0; i < 4; i++) { box('grey', .319, .323, 9.9 + i * .425, 9.906 + i * .425, 1.36, 1.94); box('steel', .32, .345, 9.96 + i * .425, 9.975 + i * .425, 1.4, 1.58); } solid(0, .32, 9.9, 11.6, 1.35, 1.95);
box('chrome', .12, .28, 9.55, 9.71, .9, 1.12); box('black', .28, .32, 9.6, 9.66, .95, 1.1); legs('wood', .15, .45, 9.65, 9.95, 0, .6, .035); box('wood', .13, .47, 9.63, 9.97, .58, .62); for (const [y, h] of [[11.52, .25], [11.75, .32]]) { box('mahog', 1.7, 1.82, y, y + .12, .9, 1.02); for (let i = 0; i < 9; i++) box(i % 2 ? 'leaf' : 'leaf2', 1.7 + rnd() * .1, 1.76 + rnd() * .1, y - .06 + rnd() * .12, y + .02 + rnd() * .12, 1.02 + rnd() * h * .5, 1.08 + rnd() * h); }
/* dining room */
waspWindow();
raw(0, () => { box('wood', 2.42, 3.2, 9.35, 10.05, .7, .74); legs('wood', 2.45, 3.17, 9.38, 10.02, 0, .7, .06); solid(2.42, 3.2, 9.35, 10.05, 0, .74); for (const x of [2.45, 2.83]) { box('wood', x, x + .34, 10.1, 10.44, .42, .45); legs('wood', x, x + .34, 10.1, 10.44, 0, .42, .035); box('wood', x, x + .34, 10.41, 10.44, .6, .9); solid(x, x + .34, 10.1, 10.44, 0, .8); } });
for (let i = 0; i < 40; i++) { const x = 4.05 + rnd() * .35, y = 11.3 + rnd() * .3; } for (let i = 0; i < 45; i++) { const x = 3.22 + rnd() * .16, y = 11.3 + rnd() * .75, s = .05 + rnd() * .07; box('black', x, x + s, y, y + s, rnd() * .22, .1 + rnd() * .22); }
/* window seat */
box('gloss', 1.45, 1.9, 8.65, 9.75, LOW, LOW + .43, { t: 'pine', nx: 'tongue' }); solid(1.45, 1.9, 8.62, 9.78, LOW, LOW + .45); box('redsofa', 1.47, 1.88, 8.68, 9.72, LOW + .43, LOW + .5); box('steel', 1.43, 1.45, 9.17, 9.23, LOW + .25, LOW + .28); trim('x', 1.9, -1, 8.75, 9.65, LOW + .5, 4.2);
/* bathroom: bath across the far wall as you walk in, toilet on the left, sink on the right */
raw(0, () => { const z = LOW, x1 = 1.65, y0 = 11.48, y1 = 12.2, a = .08, b = 1.57, c = 11.56, d = 12.12; for (const q of cells(0, x1, y0, y1, [[a, b, c, d]])) box('bath', ...q, z + .5, z + .56); box('bath', 0, x1, y0, y0 + .02, z, z + .5); box('paper', a, b, c, d, z + .12, z + .16);
  for (const q of [[a - .005, a, c, d], [b, b + .005, c, d], [a, b, c - .005, c], [a, b, d, d + .005]]) box('bath', ...q, z + .14, z + .5); solid(0, x1, y0, y1, z, z + .56);
  box('chrome', 1.59, 1.65, 11.81, 11.87, z + .6, z + .68); box('chrome', 1.62, 1.64, 11.83, 11.85, z + .68, z + 1.95); box('chrome', 1.45, 1.61, 11.77, 11.91, z + 1.92, z + 1.96); box('chrome', 0, x1, y0 + .01, y0 + .03, z + 2, z + 2.02); for (let i = 0; i < 8; i++) box('paper', 1.18 + i * .055, 1.23 + i * .055, y0 + (i % 2) * .03, y0 + .02 + (i % 2) * .03, z + .35, z + 2); });
{ const z = LOW; box('bath', 1.45, 1.9, 10.55, 11.05, z + .72, z + .86); box('bath', 1.68, 1.85, 10.72, 10.88, z, z + .72); box('chrome', 1.8, 1.84, 10.78, 10.82, z + .86, z + .98); solid(1.45, 1.9, 10.55, 11.05, z, z + .86); }
const loo = (at0, f) => at0(() => { box('bath', -.18, .18, .18, .6, .1, .42); box('bath', -.1, .1, .2, .5, 0, .1); box('gloss', -.19, .19, .16, .62, .42, .45); box('bath', -.2, .2, 0, .18, .4, .8); box('chrome', -.03, .03, .07, .11, .8, .82); });
loo(f => at(0, 11, LOW, -90, f)); solid(0, .62, 10.8, 11.2, LOW, LOW + .8); loo(f => at(.9, 1.6, F2, 0, f)); solid(.7, 1.1, 1.6, 2.2, F2, F2 + .8); box('bath', 0, .3, 3, 3.4, F2 + .72, F2 + .84); box('chrome', .03, .06, 3.18, 3.22, F2 + .84, F2 + .94); solid(0, .3, 3, 3.4, F2, F2 + .84);
/* bedroom 1: no photos, kept plain */
bed(3.55, 4.95, 6.2, 8.2, F1, 'y1', 'curtaingrey', 'shelf'); raw(0, () => box('shelf', 1.68, 2.1, 7.2, 8.25, F1, F1 + 1.85, S)); box('shelf', 3.4, 4.5, 4, 4.5, F1 + .7, F1 + .74); legs('shelf', 3.4, 4.5, 4, 4.5, F1, F1 + .7); solid(3.4, 4.5, 4, 4.5, F1, F1 + .74); box('cream', 4.6, 5, 4.6, 5.9, F1, 5.3, S);
/* my room */
{ const z = F1; raw(-1.25, () => { bed(3, 4.96, 2.42, 3.78, z, 'x1', 'plaid', 'iron');
  const scroll = (x, h) => { for (let i = 0; i < 16; i++) { const a = i / 16, y = 2.42 + 1.36 * a, k = h + .18 * Math.sin(Math.PI * a); box('iron', x, x + .03, y, y + .088, z + k, z + k + .035); } for (const y of [2.42, 3.75]) box('iron', x, x + .035, y, y + .035, z, z + h + .04); for (const [c, r] of [[2.85, .12], [3.35, .12]]) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; box('iron', x + .005, x + .025, c + r * Math.cos(a) - .02, c + r * Math.cos(a) + .02, z + h - .12 + r * Math.sin(a) - .02, z + h - .12 + r * Math.sin(a) + .02); } box('iron', x, x + .02, 2.42, 3.78, z + .5, z + .52); }; scroll(4.955, .85); scroll(2.97, .5); });
  box('cream', 4.6, 5, 1.1, 2.35, z, 5.3, S);
  const shelves = (x0, x1, y0, y1, bk) => { legs('shelf', x0, x1, y0, y1, z, z + 1.75, .035); for (let i = 0; i < 5; i++) { const h = z + .12 + i * .4; box('shelf', x0, x1, y0, y1, h, h + .02); if (bk.includes(i)) books(x0 + .04, y0 + .05, h + .02, 9 + i, 'y', .16); } solid(x0, x1, y0, y1, z, z + 1.75); };
  shelves(4.7, 4.98, .15, .98, [2, 3]); shelves(.02, .3, 2.72, 3.58, [2, 3, 4]); for (const [y, m, q] of [[.25, 'paper', 1], [.4, 'mahog', 1], [.6, 'pinkish', 1], [.3, 'black', 0], [.6, 'grey', 0]]) box(m, 4.76, 4.9, y, y + .1, z + (q ? 1.74 : .54), z + (q ? 1.92 : .62));
  box('shelf', .02, .42, 1.4, 2.6, z + .42, z + .46); box('shelf', .02, .42, 1.4, 2.6, z + .04, z + .08); box('shelf', .02, .42, 1.4, 1.43, z, z + .42); box('shelf', .02, .42, 2.57, 2.6, z, z + .42); box('black', .06, .4, 1.6, 2.1, z + .08, z + .2); solid(0, .42, 1.4, 2.6, z, z + .46); box('black', .14, .18, 1.52, 2.48, z + .52, z + 1.1); box('screen', .18, .182, 1.54, 2.46, z + .54, z + 1.08); box('black', .08, .26, 1.8, 2.2, z + .46, z + .53);
  box('grey', .02, .66, .08, 1.28, z + .71, z + .75); legs('black', .02, .66, .08, 1.28, z, z + .71); solid(.02, .66, .08, 1.28, z, z + .75); box('paper', .4, .48, .9, .98, z + .75, z + .85); box('black', .08, .5, .15, .35, z, z + .45); box('black', .1, .13, .4, .95, z + .85, z + 1.18); box('black', .08, .2, .6, .75, z + .75, z + .86);
  box('black', .85, 1.35, .5, 1, z + .44, z + .52); box('black', 1.3, 1.37, .52, .98, z + .52, z + 1.1); box('iron', 1.08, 1.12, .73, .77, z + .06, z + .44); box('iron', .85, 1.35, .72, .78, z + .03, z + .07); box('iron', 1.07, 1.13, .5, 1, z + .03, z + .07); solid(.85, 1.37, .5, 1, z, z + .9);
  box('blind', 3.2, 4.1, .015, .025, z + .95, z + 2.12); box('gloss', 3.18, 4.12, .005, .05, z + 2.12, z + 2.17); box('blind', .9, 1.8, .015, .025, z + 1.7, z + 2.12); raw(0, () => { for (const x of [1.86, 2.88]) for (let i = 0; i < 4; i++) box('curtaingrey', x + i * .05, x + i * .05 + .045, .05 + (i % 2) * .03, .08 + (i % 2) * .03, z + .1, z + 2.22); }); }
/* attic bedroom */
{ const z = F2; raw(-.95, () => { box('duvet', 2.7, 3.95, 6.85, 7.48, z + .7, z + .74); for (let i = 0; i < 18; i++) box('duvet', 2.72 + i * .068, 2.77 + i * .068, 6.88 + (i % 2) * .02, 6.9 + (i % 2) * .02, z, z + .7); solid(2.7, 3.95, 6.85, 7.5, z, z + .74); box('paper', 2.8, 3.02, 7.05, 7.3, z + .74, z + .8); box('gloss', 2.88, 2.9, 7.2, 7.22, z + .8, z + 1.08); box('lampglow', 2.86, 2.95, 7.08, 7.18, z + 1.04, z + 1.12); box('black', 3.35, 3.68, 7, 7.22, z + .74, z + .76); box('laptop', 3.36, 3.67, 7.22, 7.23, z + .76, z + .97); box('black', 3.85, 3.92, 7.1, 7.17, z + .74, z + .83);
  box('black', 3.05, 3.55, 6.1, 6.6, z + .42, z + .5); box('black', 3.07, 3.53, 6.06, 6.12, z + .5, z + 1.05); box('iron', 3.28, 3.32, 6.33, 6.37, z, z + .42); solid(3.05, 3.55, 6.06, 6.6, z, z + .9); });
  facing('curtaindark', [v(3.1, 6.3, roofU(6.3) + .1), v(4, 6.3, roofU(6.3) + .1), v(4, 5.8, roofU(5.8) + .1), v(3.1, 5.8, roofU(5.8) + .1)], v(0, 0, -1)); at(8.5, 3.7, 0, 180, () => bed(3.55, 4.95, .85, 2.85, z, 'y1', 'pinkish', 'iron')); }
/* ---------- outside ---------- */
scene.add(flush()); raw(0, street); ENV.add(flush()); plant();
/* ---------- doors: [hinge x, y, z, width, height, closed, open, style, centre x, y] ---------- */
const doors = [];
function door(x, y, z, w, h, c, o, st) {
  const g = capture(() => { const f = (m, a, b, r, s, t = .02) => box(m, a, b, -t, t, r, s);
    if (st === 'glazed') { const m = 'orange'; f(m, 0, .09, 0, h); f(m, w - .09, w, 0, h); f(m, .09, w - .09, 0, .2); f(m, .09, w - .09, h - .12, h); for (const q of [.35]) f(m, w / 2 - .012, w / 2 + .012, .2, h - .12); for (let i = 1; i < 5; i++) f(m, .09, w - .09, .2 + i * (h - .32) / 5 - .012, .2 + i * (h - .32) / 5 + .012); f('glass', .09, w - .09, .2, h - .12, .003); f('yellowbox', w - .07, w - .02, 1, 1.04, .05); }
    else if (st === 'front') { const s = (a, b, r, t) => box('orange', a, b, -.022, .022, r, t, { ny: 'red' }); s(0, .12, 0, h); s(w - .12, w, 0, h); s(.12, w - .12, 0, .85); s(.12, w - .12, h - .14, h); f('dimglass', .12, w - .12, .85, h - .14, .004); box('red', .2, .37, -.032, -.02, .2, .7); box('red', .43, .6, -.032, -.02, .2, .7); f('steel', w - .09, w - .05, 1.05, 1.09, .05); }
    else if (st === 'plank') { f('gate', 0, w, .02, h); for (const q of [.25, 1.5]) f('iron', .03, w - .1, q, q + .07, .03); f('iron', w - .1, w - .06, .95, 1.05, .05); }
    else { f('gloss', 0, w, .01, h); for (const [a, b] of [[.12, .8], [.95, h - .13]]) for (const [p, q] of [[.1, w / 2 - .04], [w / 2 + .04, w - .1]]) { f('worktop', p, q, a, b, .0215); f('gloss', p + .018, q - .018, a + .018, b - .018, .023); } f('chrome', w - .085, w - .045, .98, 1.02, .06); } });
  const p = new T3.Group(); p.add(g); p.position.copy(V(X(x), y, z)); const r = c * Math.PI / 180; p.rotation.y = r; scene.add(p); doors.push({ p, a: r, c: r, o: o * Math.PI / 180, x: X(x) + Math.cos(r) * w / 2, y: y + Math.sin(r) * w / 2, z });
}
door(.03, -.15, 0, .82, 2.05, 0, 88, 'front'); door(1.06, 3.5, 0, .8, 2, -90, -3, 'panel'); door(1.06, 4, 0, .8, 2, 90, 3, 'panel'); door(1.15, 8.5, 0, .6, 1.95, 0, 86, 'panel'); door(2.6, 8.45, 0, .595, 2, 0, 86, 'glazed'); door(4.4, 8.45, 0, .595, 2, 180, 94, 'glazed');
door(3.45, 11.1, 0, .75, 1.9, 0, 86, 'plank'); door(3.45, 12.4, 0, .75, 1.9, 0, 86, 'plank'); door(.5, 9.86, LOW, .64, 2, 0, 86, 'panel'); door(1.1, 7.43, 0, .64, 1.38, 90, -8, 'plank'); door(1.86, 6, F1, .8, 2, 90, 4, 'panel'); door(.9, 3.9, F1, .64, 2, 180, 266, 'panel'); door(1.86, 4.6, F2, .8, 1.95, 90, 4, 'panel'); door(1.65, 4.06, F2, .61, 1.95, 180, 266, 'panel');
/* ---------- places: name, x0,x1,y0,y1,z0,z1, then start x,y,z,heading(deg, 0 = towards garden) ---------- */
const PLACES = [['Street', -60, 14, -40, -.3, -1, 60, .45, -5.2, -.2, 0], ['Hall', 0, .9, -.3, 5.5, 0, 2.6, .44, .5, 0, 0], ['Dark bedroom', .95, 3.8, -1, 3.85, 0, 2.6, 2.2, 3, 0, 150], ['Living room', .95, 3.8, 3.9, 8.4, 0, 2.6, 1.85, 7.6, 0, 158], ['Kitchen', 0, 1.7, 8.4, 12.2, 0, 2.03, .82, 8.95, 0, 0], ['Dining room', 1.7, 3.4, 8.4, 11.1, 0, 2.7, 2.1, 10.7, 0, 160], ['Coal store', 2.1, 3.3, 11.1, 12.4, 0, 2.2, 2.6, 11.7, 0, 0], ['Garden', -60, 14, 12.4, 40, -1, 60, 2.4, 16.9, -.12, 178], ['Side garden', 4.03, 14, -.3, 12.5, -1, 60, 5.4, 7.5, -.12, 180], ['Under the stairs', 0, .97, 6.7, 8.3, 0, .65, .42, 7.8, 0, -20], ['Stairs', 0, .9, 5.5, 8.3, 0, 2.7, .44, 5.3, 0, 0], ['Window seat', 0, 1.7, 8.3, 9.85, 2, 4.6, .5, 9.2, LOW, 100], ['Bathroom', 0, 1.7, 9.85, 12.2, 2, 4.6, .95, 10.2, LOW, -8], ['Landing', 0, 1.6, 3.9, 8.3, 2.2, 4.6, 1.2, 7.2, F1, 180], ['Bedroom 1', 1.6, 3.8, 3.9, 8.3, 2.7, 5.3, 2.05, 5, F1, 20], ['My room', 0, 3.8, 0, 3.9, 2.7, 5.3, 1.1, 3.2, F1, 135], ['Attic stairs', 0, 1.6, 4.05, 8.3, 4.6, 9, 1.2, 5.8, F2, 180], ['Attic alcove', X(1.38), 1.62, 2, 3.3, 5.4, 7.3, 2, 2.65, F2, 90], ['Toilet', 0, 1.6, 1.5, 4.05, 5.4, 9, 1.05, 3.6, F2, 195], ['Attic bedroom', 1.6, 3.8, .7, 7.6, 5.4, 9, 2.4, 4.4, F2, 180]];
const placeAt = (x, y, z) => { for (const p of PLACES) if (p[0] !== 'Street' && p[0] !== 'Garden' && x >= p[1] && x < p[2] && y >= p[3] && y < p[4] && z >= p[5] - .15 && z < p[6] - .5) return p[0]; return y < 0 ? 'Street' : 'Garden'; };
const LAMPS = [[.5, 2.2, 2], [3, 1.9, 1.95, 0xb8622a], [2.9, 6.3, 1.95], [.95, 10, 1.6], [3.6, 9.2, 1.9], [.9, 9.2, 4.2], [1.1, 11, 4.2], [1.35, 5.2, 4.75], [3.2, 6, 4.7], [2.8, 1.9, 4.7], [1.2, 5, 7.6], [3.2, 4.2, 7.9], [2.2, 6.95, 6.75], [.9, 2.8, 7.2], [.45, 7.9, 1.42, 0xb87a42]].map(l => [X(l[0]), l[1], l[2], l[3] || 0xffd9a8]);
/* ---------- walking ---------- */
const me = { x: .45, y: -5.2, z: -.2, eye: 1.62, yaw: 0, pitch: 0, lift: 0 }, RAD = .17;
function collide(p) { const tall = p.z < .3 && p.x < 1.3 && p.y > 6.7 && p.y < 8.2 ? 1.05 : 1.45; /* duck for the cupboard */ for (let k = 0; k < 3; k++) for (const s of solids) { if (s[5] <= p.z + .3 || s[4] >= p.z + tall) continue; const cx = Math.max(s[0], Math.min(p.x, s[1])), cy = Math.max(s[2], Math.min(p.y, s[3])), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy); if (d >= RAD) continue; if (d > 1e-6) { p.x = cx + dx / d * RAD; p.y = cy + dy / d * RAD; } else { const o = [p.x - s[0], s[1] - p.x, p.y - s[2], s[3] - p.y], i = o.indexOf(Math.min(...o)); if (i === 0) p.x = s[0] - RAD; else if (i === 1) p.x = s[1] + RAD; else if (i === 2) p.y = s[2] - RAD; else p.y = s[3] + RAD; } } }
function ground(p) { let g = -.2; for (const s of solids) if (p.x > s[0] - .03 && p.x < s[1] + .03 && p.y > s[2] - .03 && p.y < s[3] + .03 && s[5] <= p.z + .31 && s[5] > g) g = s[5]; return g; }
function headroom(p) { let c = p.y > 0 && p.y < D && p.x > 0 && p.x < X(W) && p.z > 3.4 ? roofU(p.y) : 99; for (const s of solids) if (p.x > s[0] && p.x < s[1] && p.y > s[2] && p.y < s[3] && s[4] > p.z + 1.2 && s[4] < c) c = s[4]; return c - p.z; }
function walk(p, dx, dy) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .06)); for (let i = 0; i < n; i++) { p.x += dx / n; p.y += dy / n; collide(p); p.z = Math.max(ground(p), p.z - .12); } }
