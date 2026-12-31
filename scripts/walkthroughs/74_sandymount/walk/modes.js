/* ---------- fun modes: a plague of wasps in the attic bedroom, and a hedge that won ---------- */
const FUN = (() => {
  const R = Math.random, waspAt = [[1.75, 3.65, 1.1, 7.3, F2 + .25, y => Math.min(8.6, roofU(y) - .2), 270], [.1, 1.75, 1.0, 2.5, F2 + .25, y => roofU(y) - .15, 60]];
  let wasps = null, hedge = null, list = [], ac = null, gain = null, on = false, t = 0;
  const o = new T3.Object3D(), up = p => p.z + (p.lift || 0) > 1.9 && p.z + (p.lift || 0) < 9;
  /* one wasp, nose along +z, colours held on the points */
  function shape() {
    const p = [], n = [], c = [], add = (g, col) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const a = g.attributes.position, b = g.attributes.normal; for (let i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); n.push(b.getX(i), b.getY(i), b.getZ(i)); const k = col(a.getZ(i - i % 3), i); c.push(...k); } }, Y = [1, .62, .02], B = [.02, .018, .012], W = [.75, .8, .85];
    const ab = new T3.SphereGeometry(1, 9, 12); ab.rotateX(Math.PI / 2); ab.scale(.0045, .0045, .0105); ab.translate(0, -.001, -.012); add(ab, z => Math.floor((z + .03) / .0032) % 2 ? Y : B);
    const th = new T3.SphereGeometry(.0042, 8, 6); th.translate(0, 0, .002); add(th, () => B); const hd = new T3.SphereGeometry(.0034, 8, 6); hd.translate(0, 0, .0085); add(hd, (z, i) => i % 9 < 3 ? Y : B); const st = new T3.ConeGeometry(.0008, .005, 5); st.rotateX(-Math.PI / 2); st.translate(0, -.001, -.0245); add(st, () => B);
    for (const s of [-1, 1]) { const w = new T3.CircleGeometry(1, 8); w.rotateX(-Math.PI / 2); w.scale(.0085, 1, .0032); w.translate(.0095, 0, 0); w.rotateZ(.5); w.rotateY(.45); if (s < 0) { const a = w.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); } w.translate(0, .003, .001); add(w, () => W); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); return g;
  }
  function makeWasps() {
    wasps = new T3.Group(); for (const r of waspAt) for (let i = 0; i < r[6]; i++) list.push({ r, near: i % 4 === 0, c: [r[0] + R() * (r[1] - r[0]), r[2] + R() * (r[3] - r[2]), R()], a: [0, 1, 2, 3, 4, 5].map(() => R() * 6.28), f: [0, 1, 2, 3, 4, 5].map(() => .7 + R() * 2.6), s: 1.5 + R() * .7, q: [0, 0, 0] });
    const m = new T3.InstancedMesh(shape(), new T3.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: .45, envMapIntensity: .6 }), list.length); m.instanceMatrix.setUsage(T3.DynamicDrawUsage); m.frustumCulled = false; wasps.add(m); wasps.userData.m = m;
    /* the paper nest, hung from the attic slopes */
    const nm = new T3.MeshStandardMaterial({ color: 0xb7a88c, roughness: 1, envMapIntensity: .3 }), nest = (x, y, z, s) => { for (let i = 0; i < 9; i++) { const k = Math.sin((i + .8) / 9.6 * Math.PI), e = new T3.Mesh(new T3.TorusGeometry(.13 * k * s, .034 * s, 8, 22), nm); e.rotation.x = Math.PI / 2; e.position.copy(V(x, y, z - i * .034 * s)); wasps.add(e); } const h = new T3.Mesh(new T3.SphereGeometry(.03 * s, 10, 8), new T3.MeshBasicMaterial({ color: 0x0c0906 })); h.position.copy(V(x, y, z - .31 * s)); wasps.add(h); }; nest(2.5, 5.7, roofU(5.7) - .02, 1.5); nest(3.35, 6.6, roofU(6.6) - .02, .9); nest(2.4, 1.7, roofU(1.7) - .02, 1.1); scene.add(wasps);
  }
  /* the hedge: about 26,000 leaves, front and back */
  function makeHedge() {
    const lm = leafMesh.material, N = [15000, 12000], n = N[0] + N[1], m = new T3.InstancedMesh(leafMesh.geometry, lm, n), k = new T3.Color(), cols = [...GREEN, ...DARK, ...LIME]; const lump = (x, y) => .5 + .25 * Math.sin(x * 2.3 + y) + .25 * Math.sin(x * 1.1 - y * 1.7 + 2);
    for (let i = 0; i < n; i++) { let x, y, z; if (i < N[0]) { x = -.45 + R() * 4.7; const top = 3.3 + 1.5 * lump(x, 0), d = R(); z = -.15 + R() * (top + .15); y = -.34 - d * (2.5 + .5 * lump(x, z)) * (z > 3 ? .6 : 1); } else { x = -.05 + R() * 6.5; y = 12.65 + R() * 5.1; z = -.2 + R() * (2.3 + .9 * lump(x, y)); }
      o.position.copy(V(x, y, z)); o.rotation.set(R() * 6, R() * 6, R() * 6); o.scale.setScalar(.26 + R() * .2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, k.setHex(cols[i % cols.length]).multiplyScalar(.7 + R() * .4)); }
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; hedge = m; ENV.add(m);
  }
  function hum() { try { ac = new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.gain.value = 0; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(gain); gain.connect(ac.destination); for (const f of [148, 171, 187, 214]) { const s = ac.createOscillator(), w = ac.createOscillator(), d = ac.createGain(), v = ac.createGain(); s.type = 'sawtooth'; s.frequency.value = f; w.frequency.value = .4 + R() * 2; d.gain.value = 9; v.gain.value = .22; w.connect(d); d.connect(s.frequency); s.connect(v); v.connect(lp); s.start(); w.start(); } } catch (e) { ac = null; } }
  return {
    setWasps(v) { on = v; if (v && !wasps) { makeWasps(); hum(); } if (ac) v ? ac.resume() : ac.suspend(); if (wasps) wasps.visible = v; },
    setHedge(v) { if (v && !hedge) makeHedge(); if (hedge) hedge.visible = v; },
    get wasps() { return on; }, get hedge() { return !!hedge && hedge.visible; },
    /* returns a number that changes while there is something moving to draw */
    step(dt, P, mode) {
      if (!on) return 0; const h = P.z + P.lift, see = mode === 'cut' || mode === 'walk' && up(P), eye = h + (P.eye || 1.6); wasps.visible = see;
      if (gain) { const near = mode === 'walk' && waspAt.some(r => P.x > r[0] - .2 && P.x < r[1] + .2 && P.y > r[2] - .2 && P.y < r[3] + .2 && eye > r[4] - .3 && eye < 9 && (r[4] > 5) === (eye > 5.4)); gain.gain.setTargetAtTime(near ? .11 : mode === 'walk' && up(P) ? .03 : 0, ac.currentTime, .25); }
      if (!see) return 0; t += dt; const m = wasps.userData.m;
      list.forEach((w, i) => { const [x0, x1, y0, y1, z0, top] = w.r, inR = P.x > x0 - .3 && P.x < x1 + .3 && P.y > y0 - .3 && P.y < y1 + .3 && eye > z0 && eye < top(P.y) + .4, a = w.a, f = w.f, q = w.q, chase = w.near && inR && mode === 'walk';
        const e = chase ? .55 : .5, cx = chase ? P.x : w.c[0], cy = chase ? P.y : w.c[1], cz = chase ? eye - .05 : z0 + w.c[2] * (top(w.c[1]) - z0);
        let x = cx + e * (Math.sin(t * f[0] + a[0]) + .35 * Math.sin(t * f[1] * 3.1 + a[1])), y = cy + e * (Math.cos(t * f[2] + a[2]) + .35 * Math.sin(t * f[3] * 2.7 + a[3])), z = cz + .3 * (Math.sin(t * f[4] + a[4]) + .4 * Math.sin(t * f[5] * 3.7 + a[5]));
        if (chase) { const dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy) || .01; if (d < .28) { x = P.x + dx / d * .28; y = P.y + dy / d * .28; } }
        x = Math.min(x1, Math.max(x0, x)); y = Math.min(y1, Math.max(y0, y)); z = Math.min(top(y), Math.max(z0, z)); const g = Math.min(1, dt * 5); if (!w.go) { w.go = 1; q[0] = x; q[1] = y; q[2] = z; } const vx = (x - q[0]) * g, vy = (y - q[1]) * g, vz = (z - q[2]) * g; q[0] += vx; q[1] += vy; q[2] += vz;
        o.position.set(q[0], q[2], -q[1]); if (vx * vx + vy * vy > 1e-9) w.h = Math.atan2(vx, -vy); o.rotation.set(-.25, w.h || 0, .5 * Math.sin(t * 60 + i), 'YXZ'); o.scale.setScalar(w.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.instanceMatrix.needsUpdate = true; return t;
    } };
})();
