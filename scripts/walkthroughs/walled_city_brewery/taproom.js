/* ---------- The Taproom ---------- */
const W = 7.8, L = 15.9, EV = 3.15, SL = .57, CX = W / 2, roofT = x => EV + (CX - Math.abs(x - CX)) * SL, FR = [1.35, 4.95, 8.55, 12.15];
/* openings as [along0, along1, z0, z1, reveal] */
const PASS = [6.45, 8.05, 0, 2.5, 'bark'], LOO = [5.25, 6.1, 0, 2.05, 'bark'], STREET = [9.2, 10.76, 0, 2.5, 'block'], BIGWIN = [[5.45, 6.1], [6.5, 7.15], [7.55, 8.2]].map(w => [...w, .25, 2.55, 'bark']), HIWIN = [3.27, 4.55, 1.8, 2.66, 'frame'], TB = -8.8, roofH = (x, y) => Math.min(roofT(x), EV + (L - y) * SL);
layer('tap', 34, () => {
  wall('x', -.3, 0, 0, L, 0, EV, [PASS, LOO], { hi: 'block', rev: 'block' });
  wall('x', W, W + .5, 0, L, 0, EV, [STREET, ...BIGWIN], { lo: 'block', rev: 'block' });
  wall('y', L, L + .3, 0, W, 0, EV, [HIWIN], { lo: 'block' });
  layer('roof', 30, () => { facing('osb', [v(0, 0, EV), v(W, 0, EV), v(CX, 0, roofT(CX))], v(0, 1, 0)); });
  /* bar wall: dark board with two doors and three windows through to the brewery */
  const WIN = [[1.37, 2.62, 1.36, 2.1], [3.2, 4.52, 1.36, 2.1], [5.05, 6.33, 1.36, 2.1]], DR = [[.06, 1.16, 0, 2.12], [6.62, 7.74, 0, 2.12]];
  wall('y', -.2, 0, 0, W, 0, EV, [...WIN, ...DR], { hi: 'osb', rev: 'bark' });
  for (const [a, b, c, d] of [...WIN, ...DR]) { const t = .09; box('bark', a - t, b + t, 0, .035, d, d + t); box('bark', a - t, a, 0, .035, c, d); box('bark', b, b + t, 0, .035, c, d); if (c) box('bark', a - t, b + t, 0, .05, c - t, c); }
  for (const [a, b, , d] of DR) { box('doorgrey', a + .03, b - .03, -.1, -.05, .02, d - .03, { solid: 1 }); box('frame', a + .22, b - .22, -.05, -.045, .25, d - .3); box('conduit', a + .1, a + .13, -.05, .02, .95, 1.3); }
  /* behind the glass */
  box('brewdark', 0, W, TB - .1, TB, 0, 2.7, { ny: null }); flat('tiledark', 0, W, TB, -.2, .005); flat('linercross', 0, W, TB, -.2, 2.7, -1); facing('block', [v(0, TB, 0), v(0, -.2, 0), v(0, -.2, 2.7), v(0, TB, 2.7)], v(1, 0, 0)); facing('block', [v(W, TB, 0), v(W, -.2, 0), v(W, -.2, 2.7), v(W, TB, 2.7)], v(-1, 0, 0)); for (const [x, y] of [[1.5, -4.9], [3.4, -4.9], [5.3, -4.9], [1.5, -7.2], [3.4, -7.2]]) { tube('steel', x, y, .55, 2.15, .72, 24); tube('steel', x, y, 2.15, 2.5, .72, 24, { r1: .14 }); tube('steel', x, y, .25, .55, .16, 14, { r1: .72 }); } for (const x of [2.2, 5.6]) for (const y of [-3.6, -6.2]) light('point', x, y, 2.55, [1, .86, .66], 40, { r: .1 }); for (const y of [-8.1, -7.05, -6.0]) { box('frame', W - .03, W, y, y + .65, .25, 2.55); box('darkpane', W - .04, W - .03, y + .05, y + .6, .3, 2.5); }
  for (const x of [1.6, 2.9, 4.2, 5.5]) { tube('steel', x, -2.1, .45, 1.95, .5, 20); tube('steel', x, -2.1, 1.95, 2.2, .5, 20, { r1: .12 }); tube('steel', x, -2.1, .2, .45, .12, 12, { r1: .5 }); }
  /* floor: pale tiles, a dark strip under the shelf, black hexagons at the gin end */
  flat('tile', 0, 6.85, 0, 8.75, 0); flat('tiledark', 6.85, W, 0, 8.75, 0); flat('hex', 0, W, 8.75, 12.9, 0); flat('tile', 0, W, 12.9, L, 0); flat('tile', -.3, 0, 6.45, 8.05, 0); flat('tile', W, W + .5, 9.2, 10.76, 0);
  solids.push({ b: [-.3, W + .5, TB - .2, L + .3, -.2, 0], g: 'tap' });
  /* counter */
  box('redtile', 1.5, 6.2, 1.85, 2.45, .17, 1.2, { b: 'black' }); box('black', 1.56, 6.14, 1.9, 2.36, 0, .17); box('tealglow', 1.6, 6.1, 2.372, 2.376, .1, .125); solid(1.5, 6.2, 1.85, 2.45, 0, 1.2);
  box('redtile', 1.22, 6.55, .05, .62, 0, 1.0, S); box('redtile', 1.22, 6.55, .0, .05, 1.0, 1.25);
  box('black', 2.35, 2.7, 2.02, 2.3, 1.2, 1.24); box('bark', 1.38, 1.42, 2.1, 2.3, 1.5, 2.06); box('bark', 1.32, 6.35, 2.18, 2.22, 1.93, 1.97);
  for (const x of [1.45, 6.28]) box('bark', x, x + .05, .03, 2.2, 1.97, 2.02); for (let i = 0; i < 34; i++) if (rnd() < .82) put('glass', 1.62 + i * .136, 2.2 + (i % 2 ? .05 : -.05), 1.93, { rx: PI, pz: -.1 });
  for (const z of [1.62, 1.77, 1.92]) tube('black', 1.4, 2.315, z - .05, z + .05, .035, 10);
  box('steel', 2.6, 5.25, .34, .4, 1.13, 1.2); for (let i = 0; i < 16; i++) { const x = 2.68 + i * .165; box('steel', x - .014, x + .014, .32, .48, 1.2, 1.23); box('steel', x - .01, x + .01, .46, .48, 1.12, 1.2); tube('black', x, .38, 1.23, 1.42, .013, 7, { r1: .02 }); }
  box('black', 5.35, 5.75, 1.95, 2.25, 1.2, 1.23); at(5.55, 2.1, 1.22, 0, () => { box('black', -.17, .17, -.03, .01, .02, .28); box('till', -.155, .155, -.034, -.031, .035, .265); });
  box('black', 6.9, 7.7, .95, 1.3, 0, .05, S); for (const z of [.5, .95, 1.4]) box('blackiron', 6.9, 7.5, .95, 1.3, z, z + .03); for (const [x, y] of [[6.9, .95], [7.47, .95], [6.9, 1.27], [7.47, 1.27]]) box('blackiron', x, x + .03, y, y + .03, 0, 1.43); solid(6.9, 7.5, .95, 1.3, 0, 1.43); box('blind', 6.98, 7.42, 1, 1.25, 1.43, 1.53);
  tube('bark', 6.95, 2.95, 1.02, 1.08, .42, 18); box('black', 6.9, 7, 2.9, 3, .03, 1.02, S); box('black', 6.7, 7.2, 2.7, 3.2, 0, .03);
  /* long shelf on the window wall */
  box('bark', W - .46, W, 3.5, 8.9, 1.02, 1.09, S); box('darkwood', W - .03, W, 3.5, 8.9, 1.09, 1.3); for (const y of [3.9, 5.2, 6.5, 7.8]) { box('blackiron', W - .4, W, y, y + .04, .98, 1.02); beam('blackiron', v(W - .38, y + .02, .99), v(W - .02, y + .02, .62), .035, .035); }
  /* window and doors */
  const fx = W + .3; for (const [a, b] of BIGWIN) { for (const y of [a, b - .06]) box('frame', fx - .03, fx + .03, y, y + .06, .25, 2.55); for (const z of [.25, 1.02, 1.85, 2.49]) box('frame', fx - .03, fx + .03, a, b, z, z + .06); facing('glass', [v(fx, a, .25), v(fx, b, .25), v(fx, b, 2.55), v(fx, a, 2.55)], v(-1, 0, 0)); solid(fx - .05, fx + .05, a, b, 0, 2.6); }
  const screenDoor = (x, y0, y1, dy0, dy1) => { const f = (a, b, c, d) => box('frame', x - .035, x + .035, a, b, c, d); f(y0, y0 + .06, 0, 2.5); f(y1 - .06, y1, 0, 2.5); f(y0, y1, 2.44, 2.5); f(y0, y1, 2.12, 2.18); f(dy0 - .06, dy0, 0, 2.5); f(dy1, dy1 + .06, 0, 2.5); for (const [a, b] of [[y0 + .06, dy0 - .06], [dy1 + .06, y1 - .06]]) { facing('glass', [v(x, a, .03), v(x, b, .03), v(x, b, 2.12), v(x, a, 2.12)], v(1, 0, 0)); solid(x - .04, x + .04, a, b, 0, 2.5); } facing('glass', [v(x, y0, 2.18), v(x, y1, 2.18), v(x, y1, 2.44), v(x, y0, 2.44)], v(1, 0, 0)); };
  screenDoor(-.15, 6.45, 8.05, 6.75, 7.7); screenDoor(W + .42, 9.2, 10.76, 9.5, 10.45);
  for (const [a, b] of [[6.36, 6.45], [8.05, 8.14]]) box('bark', 0, .03, a, b, 0, 2.59); box('bark', 0, .03, 6.36, 8.14, 2.5, 2.59);
  box('doorgrey', -.08, -.03, 5.27, 6.08, .01, 2.03, { solid: 1 }); for (const z of [.55, .95, 1.35]) box('frost' in MATS ? 'brewdark' : 'white', -.03, -.027, 5.58, 5.76, z, z + .17); for (const [a, b] of [[5.17, 5.25], [6.1, 6.18]]) box('bark', 0, .03, a, b, 0, 2.13); box('bark', 0, .03, 5.17, 6.18, 2.05, 2.13); sign('toilets', 'x+', .012, 5.68, 2.18, 1.25, .245);
  const hx = L + .16; for (const [a, b, c, d] of [[3.27, 4.55, 1.8, 1.87], [3.27, 4.55, 2.59, 2.66], [3.27, 3.34, 1.8, 2.66], [4.48, 4.55, 1.8, 2.66]]) box('frame', a, b, hx - .16, hx + .03, c, d);
  facing('glass', [v(3.27, hx, 1.8), v(4.55, hx, 1.8), v(4.55, hx, 2.66), v(3.27, hx, 2.66)], v(0, -1, 0));
  /* red steel rail round the top of the walls, and the columns */
  const rail = (x0, x1, y0, y1) => box('steelred', x0, x1, y0, y1, 2.78, 2.89); rail(0, .05, 0, L); rail(W - .05, W, 0, L); rail(0, W, L - .05, L);
  const col = (x, y, z1) => { const s = x < CX ? 1 : -1, a = s > 0 ? x : x - .2, b = a + .2; box('steelred', a, a + .016, y - .09, y + .09, 0, z1); box('steelred', b - .016, b, y - .09, y + .09, 0, z1); box('steelred', a + .016, b - .016, y - .008, y + .008, 0, z1); solid(a, b, y - .09, y + .09, 0, z1); };
  for (const y of FR) { col(.01, y, 3.05); col(W - .01, y, 3.05); } for (const x of [1.75, 6.05]) { box('steelred', x - .09, x + .09, L - .12, L - .02, 0, 3.15, S); }
  /* art panel, notices, alarm */
  box('panelred', .02, .05, 9.25, 11.69, .08, 2.83, { solid: 1 }); box('white', .01, .035, 8.78, 9.16, 1.5, 2.03); sign('doc', 'x+', .038, 8.97, 1.53, .34, .47); box('panelred', .01, .05, 8.18, 8.28, 1.2, 1.29); box('white', .005, .012, 8.3, 8.45, 1.26, 1.48); box('panelred', W - .05, W - .01, 8.98, 9.08, 1.2, 1.29); tube('panelred', W - .16, 11.55, .04, .5, .08, 12);
  /* gin end: counter with a darker upper shelf, pictures, television */
  box('darkwood', .15, W - .15, L - .42, L - .02, .98, 1.05); box('darkwood', .15, W - .15, L - .4, L - .36, .78, .98); box('bark', .5, W - .5, L - .95, L - .4, .72, .78, S); for (let i = 0; i < 9; i++) box('black', .4 + i * .87, .48 + i * .87, L - .85, L - .45, 0, .72); box('black', .15, W - .15, L - .1, L - .02, 0, .98, S);
  for (const [n, x] of [['photo1', 2.68], ['photo2', 5.38]]) { box('black', x - .36, x + .36, L - .04, L - .01, 1.28, 2.29); sign(n, 'y-', x, L - .044, 1.29, .7, .98); }
  at(.2, 14.2, 2.05, 0, () => { box('black', -.06, 0, -.62, .62, -.05, .67, {}); });
  box('darkwood', .12, .5, 12.75, 14.9, 1.48, 1.52); box('darkwood', .12, .5, 12.75, 14.9, .9, .94); box('darkwood', .12, .5, 12.75, 14.9, .4, .44); for (const y of [12.75, 13.45, 14.15, 14.86]) box('darkwood', .12, .5, y, y + .04, 0, 1.66); solid(.1, .52, 12.7, 14.95, 0, 1.6);
  for (let i = 0; i < 24; i++) put('jar', .31, 12.9 + (i % 8) * .26, [.44, .94, 1.52][Math.floor(i / 8)], { s: .85 + rnd() * .5, c: pick([0xc98a3a, 0x8a2a20, 0x5b6a30, 0xd2b070, 0x33261c, 0xb54a24]) });
  for (let i = 0; i < 9; i++) put('still', .95 + i * .74, L - .22, 1.05, { s: .95, r: rr(-.2, .2), pz: .2 });
  /* steel screens on their sliding track, and the truss above */
  for (const [n, x] of [['lattice1', 1.1], ['lattice2', W - 1.1]]) { sign(n, 'y-', x, 12.0, .05, 2.12, 2.72, 'signsteel'); const a = x - 1.06, b = x + 1.06; for (const q of [[a, a + .07, .03, 2.8], [b - .07, b, .03, 2.8]]) box('blackiron', q[0], q[1], 11.985, 12.03, q[2], q[3]); box('blackiron', a, b, 11.985, 12.03, 2.72, 2.8); box('blackiron', a, b, 11.985, 12.03, .03, .1); solid(a, b, 11.97, 12.04, 0, 2.8); }
  box('galv', .05, W - .05, 11.97, 12.05, 2.82, 2.9);
});
layer('roof', 30, () => {
  for (const s of [[0, CX], [CX, W]]) { const n = 3, M = L - CX; for (let i = 0; i < n; i++) { const a = i * M / n, b = (i + 1) * M / n; facing('liner', [v(s[0], a, roofT(s[0])), v(s[1], a, roofT(s[1])), v(s[1], b, roofT(s[1])), v(s[0], b, roofT(s[0]))], v(0, 0, -1)); } facing('liner', [v(s[0] ? W : 0, M, EV), v(CX, M, roofT(CX)), v(s[0] ? W : 0, L, EV)], v(0, 0, -1)); }
  facing('linercross', [v(0, L, EV), v(W, L, EV), v(CX, L - CX, roofT(CX))], v(0, -.5, -1)); for (const x of [1.75, 6.05]) beam('steelred', v(CX + Math.sign(x - CX) * .06, FR[3] + .1, roofT(CX) - .32), v(x, L - .15, EV - .02), .12, .2, .016); for (const d of [1.35, 2.65]) box('galv', d * 1.02, W - d * 1.02, L - d - .03, L - d + .03, EV + d * SL - .17, EV + d * SL - .03);
  const P = (x, dz) => v(x, 0, roofT(x) - dz); for (const y of FR) { for (const s of [-1, 1]) { const a = P(CX + s * 3.72, .2), b = P(CX + s * .03, .2); a.y = b.y = y; beam('steelred', a, b, .15, .24, .016); const h = P(CX + s * 3.7, .38); h.y = y; const g = P(CX + s * 3.05, .3); g.y = y; beam('steelred', h, g, .12, .1); } box('steelred', CX - .1, CX + .1, y - .1, y + .1, roofT(CX) - .52, roofT(CX) - .08); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = P(CX + s * 3.66, .1 + (i >> 1) * .2); tube('galv', p.x, y - .1 - (i % 2) * 0, p.z - .012, p.z + .012, .014, 6); } }
  beam('steelred', v(.2, FR[3], 2.98), v(W - .2, FR[3], 2.98), .15, .2, .016); beam('steelred', v(CX, FR[3], 3.05), v(CX, FR[3], roofT(CX) - .3), .14, .14); beam('steelred', v(.1, L - .1, 3.0), v(W - .1, L - .1, 3.0), .1, .16);
  /* purlins, ridge, trunking, conduit */
  for (const x of [.08, 1.45, 2.75, W - 2.75, W - 1.45, W - .08]) { const z = roofT(x) - .08; const e = L - (CX - Math.abs(x - CX)) - .1; box('galv', x - .025, x + .025, 0, e, z - .08, z + .07); box('galv', x - .025, x + .05, 0, e, z - .08, z - .07); }
  box('steelred', CX - .07, CX + .07, 0, L - CX + .1, roofT(CX) - .3, roofT(CX) - .14); box('black', CX + .1, CX + .2, .5, L - CX, roofT(CX) - .28, roofT(CX) - .18); box('conduit', CX - .012, CX + .012, .3, L - CX, roofT(CX) - .36, roofT(CX) - .335);
  for (const y of [3.1, 7.1, 10.3]) for (const s of [-1, 1]) { const a = v(CX + s * .1, y, roofT(CX) - .32), b = v(CX + s * 2.7, y, roofT(CX + 2.7) - .12); beam('conduit', a, b, .022, .022); beam('conduit', b, v(CX + s * 3.84, y, EV - .05), .022, .022); }
  /* air conditioning cassettes on their rails */
  for (const y of [5.95, 10.75]) { const z = 3.62; box('galv', CX - .42, CX + .42, y - .42, y + .42, z, z + .3); box('white', CX - .48, CX + .48, y - .48, y + .48, z - .07, z, { b: 'linercross' }); box('brewdark', CX - .24, CX + .24, y - .24, y + .24, z - .075, z - .07); for (const q of [-.36, .36]) box('galv', CX - 1.75, CX + 1.75, y + q - .02, y + q + .02, z + .32, z + .36); }
  for (const [x, y, s] of [[.35, 1.3, 1], [W - .35, 1.3, -1], [.35, 11.75, 1], [W - .35, 11.75, -1]]) at(x, y, 2.72, s * (y < 5 ? 30 : 150), () => box('black', -.14, .14, -.12, .12, 0, .42));
  /* chandeliers: two steel discs, bottles on both, one bulb */
  for (const y of [3.15, 6.75, 10.35, 14.0]) for (const x of [1.95, W - 1.95]) { const z = 2.62; ring('blackiron', x, y, z + .4, z + .44, .28, .46, 22); tube('blackiron', x, y, z, z + .03, .37, 22); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; box('blackiron', x + Math.cos(a) * .335 - .008, x + Math.cos(a) * .335 + .008, y + Math.sin(a) * .335 - .008, y + Math.sin(a) * .335 + .008, z + .03, z + .4); }
    const top = roofH(x, y) - .12; beam('blackiron', v(x, y, z + .86), v(x, y, top), .012, .012); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; beam('conduit', v(x + Math.cos(a) * .4, y + Math.sin(a) * .4, z + .44), v(x, y, z + .88), .012, .012); }
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + .1; put('gin', x + Math.cos(a) * .375, y + Math.sin(a) * .375, z + .44, { r: rnd() * 6 }); } for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; put('gin', x + Math.cos(a) * .27, y + Math.sin(a) * .27, z + .03, { r: rnd() * 6 }); } put('bulb', x, y, z + .2); glow(x, y, z + .2, 0xffc780, .95); light('point', x, y, z + .2, [1, .74, .44], 46, { r: .05 }); }
  /* THE TAPROOM */
  sign('taproom', 'y+', CX, .016, 3.1, 4.55, .745, 'signlit'); sign('brew', 'y+', CX, .016, 2.83, 1.5, .19, 'signlit'); for (const s of [-1, 1]) box('white', CX + s * 1.5 - .62, CX + s * 1.5 + .62, .012, .02, 2.91, 2.925);
  box('white', CX - 1.33, CX + 1.33, .06, .16, 4.18, 4.28); box('white', CX - .17, CX + .17, .02, .1, 4.36, 4.56);
});
layer('tap', 34, () => { for (const [n, x] of [['board1', 6.03], ['board2', CX], ['board3', 1.84]]) sign(n, 'y+', x, .02, 2.27, 1.36, .5, 'sign'); });
/* wall lamps, all shining down the blocks */
layer('tap', 30, () => { for (const [s, ys] of [[1, [2.35, 3.35, 4.35, 5.05, 8.72, 11.85, 13.9]], [-1, [2.35, 3.35, 4.35, 5.1, 8.75, 11.4, 13.9]]]) for (const y of ys) { const x = s > 0 ? .11 : W - .11; tube('black', x, y, 2.36, 2.55, .055, 12, { b: 'lampwhite', r1: .047 }); box('conduit', x - s * .1 - .008, x - s * .1 + .008 , y - .008, y + .008, 2.45, 3.1); glow(x, y, 2.35, 0xffd9a0, .42); light('spot', x, y, 2.34, [1, .8, .54], 62, { ang: 104, blend: .7, r: .035 }); } });
/* exit signs: that green light on the roof */
layer('tap', 24, () => { for (const [x, y, d] of [[.16, 7.25, 'x+'], [W - .16, 9.98, 'x-']]) { sign('exit', d, x + (d === 'x+' ? .03 : -.03), y, 2.62, .34, .19, 'exit'); sign('exit', d === 'x+' ? 'x-' : 'x+', x + (d === 'x+' ? -.03 : .03), y, 2.62, .34, .19, 'exit'); box('white', x - .03, x + .03, y - .17, y + .17, 2.81, 2.83); box('conduit', x - .008, x + .008, y - .008, y + .008, 2.83, 3.2); light('point', x + (d === 'x+' ? .12 : -.12), y, 2.76, [.05, 1, .6], 7, { r: .08 }); glow(x, y, 2.71, 0x19d08a, .8); } });
/*W<*//* neon on the passage wall, with the two woven hearts */
const NEON = /*NEON*/[]; KIND.neonDillon = [[merged(NEON.filter(s => s.length > 1).map(s => pipe(s.map(p => new T3.Vector3((p[0] - 2.44) * .17, (p[1] - .6) * .2 * 1.25, 0)), .0062, Math.max(8, s.length * 3), 6))), 'neonwhite']];
layer('tap', 30, () => { put('neonDillon', .035, 3.35, 1.72, { r: PI / 2, pz: 0 }); glow(.1, 3.35, 1.74, 0xfff0d8, 1.25); glow(.1, 3.1, 1.74, 0xfff0d8, .8); glow(.1, 3.6, 1.74, 0xfff0d8, .8); light('area', .09, 3.35, 1.74, [1, .93, .8], 26, { dir: [1, 0, 0], sx: .85, sy: .2 }); light('area', .09, 3.35, 1.74, [1, .93, .8], 10, { dir: [-1, 0, 0], sx: .85, sy: .2 });
  box('conduit', .01, .022, 3.345, 3.355, .3, 1.66); for (const y of [2.6, 4.12]) { box('linen', .012, .018, y - .006, y + .006, 1.68, 2.02); put('wicker', .05, y, 1.5, { r: PI / 2, pz: .1 }); put('wicker', .04, y, 1.72, { r: PI / 2, s: .5 }); } });/*>W*/
