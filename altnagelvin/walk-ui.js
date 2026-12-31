/* Shared walkthrough controls, used by every house. Keys: WASD move, arrows turn the camera, E / Q raise and lower it, R resets height, Shift hurries, G switches walls on and off. */
const WalkUI = {
  help: 'WASD to walk, arrows or drag to look, Shift to hurry, R for normal height',
  liftButtons: '<div class="lift"><button data-lift="1" aria-label="Raise the camera">Up<kbd>E</kbd></button><button data-lift="-1" aria-label="Lower the camera">Down<kbd>Q</kbd></button><button data-ghost aria-pressed="true">Through walls<kbd>G</kbd></button></div>',
  liftCss: '.lift{display:grid;gap:8px;pointer-events:auto}#hud>div:first-child{display:flex;align-items:flex-end;gap:10px}.lift button{white-space:nowrap}.lift [data-ghost][aria-pressed=true]{background:#ff4f00;color:#0a1f44}.lift kbd{font:inherit;opacity:.7;margin-left:7px}@media(pointer:fine){.lift{grid-auto-flow:column}}@media(pointer:coarse){.lift kbd{display:none}}@media(max-width:900px) and (pointer:fine){#keys{display:none}}',
  controls({ joy, knob, active, start, onInput = () => {} }) {
    let ghost = true; const flip = () => { ghost = !ghost; for (const b of document.querySelectorAll('[data-ghost]')) b.setAttribute('aria-pressed', ghost); onInput(); };
    const map = { KeyW: 'f', KeyS: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', ArrowUp: 'pu', ArrowDown: 'pd', KeyE: 'up', KeyQ: 'dn', KeyR: 'reset', ShiftLeft: 'run', ShiftRight: 'run' };
    const k = {}, j = { x: 0, y: 0 }, clear = () => { for (const n in k) delete k[n]; };
    addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.code === 'KeyG' && active() && !e.repeat) flip(); if (!map[e.code]) return; if (!active()) { if (start && /^Key[WASD]$/.test(e.code)) start(); else return; } e.preventDefault(); k[map[e.code]] = 1; onInput(); });
    addEventListener('keyup', e => { delete k[map[e.code]]; }); addEventListener('blur', clear);
    const move = e => { const r = joy.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / 44, y = (e.clientY - r.top - r.height / 2) / 44, l = Math.max(1, Math.hypot(x, y)); j.x = x / l; j.y = y / l; knob.style.transform = `translate(${j.x * 34}px,${j.y * 34}px)`; };
    joy.addEventListener('pointerdown', e => { joy.setPointerCapture(e.pointerId); onInput(); move(e); }); joy.addEventListener('pointermove', e => joy.hasPointerCapture(e.pointerId) && move(e));
    for (const n of ['pointerup', 'pointercancel']) joy.addEventListener(n, () => { j.x = j.y = 0; knob.style.transform = ''; });
    for (const b of document.querySelectorAll('[data-lift]')) { const n = b.dataset.lift > 0 ? 'up' : 'dn'; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); k[n] = 1; onInput(); }); for (const q of ['pointerup', 'pointercancel']) b.addEventListener(q, () => delete k[n]); }
    for (const b of document.querySelectorAll('[data-ghost]')) b.addEventListener('click', () => { flip(); b.blur(); });
    /* turns the camera, changes height, and returns how the person wants to walk */
    return { get ghost() { return ghost; }, step(dt, P, lo, hi) {
      const t = (k.tl | 0) - (k.tr | 0), p = (k.pu | 0) - (k.pd | 0), u = (k.up | 0) - (k.dn | 0), was = P.lift || 0;
      P.yaw += t * 1.9 * dt; P.pitch = Math.max(-1.45, Math.min(1.45, P.pitch + p * 1.3 * dt));
      let h = k.reset ? was * Math.exp(-dt * 9) : was + u * (Math.abs(was) > 2 ? 5 : 1.4) * (k.run ? 2 : 1) * dt; if (k.reset && Math.abs(h) < .01) h = 0;
      P.lift = Math.max(lo, Math.min(hi, h));
      return { f: (k.f | 0) - (k.b | 0) - j.y, s: (k.r | 0) - (k.l | 0) + j.x * .8, run: !!k.run, turned: !!(t || p) || P.lift !== was };
    } };
  },
};
