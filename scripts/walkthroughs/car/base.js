/* ---------- the basics. Forward is -z, the driver sits at +x, up is y, metres ---------- */
const T3 = THREE, PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new T3.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mixf = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, gau = (x, s) => Math.exp(-x * x / (s * s));
const AX = { f: -1.049, r: 1.285, y: .297, R: .297, x: .70 }, PLATE = 'JRZ 6201';
