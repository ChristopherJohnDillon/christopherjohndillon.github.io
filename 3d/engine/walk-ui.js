/* Shared walkthrough controls, used by every house. Keys: WASD move, arrows turn the camera, E / Q raise and lower it, R resets height, Shift hurries, G switches walls on and off, H hides the buttons. */
const WalkUI = {
  help: 'WASD to walk, arrows or drag to look, Shift to hurry, R for normal height, H to hide the buttons',
  liftButtons: '<div class="lift"><button data-lift="1" aria-label="Raise the camera">Up<kbd>E</kbd></button><button data-lift="-1" aria-label="Lower the camera">Down<kbd>Q</kbd></button><button data-ghost aria-pressed="true">Through walls<kbd>G</kbd></button></div>',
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
  /* drag to look or orbit, pinch or scroll to zoom. o: canvas, walking(), walk = {yaw, pitch}, orbit() = {a, p, z}, low() = lowest angle, zoom = [near, far], moved() */
  look(o) { const pt = new Map(), C = (v, a, b) => Math.max(a, Math.min(b, v)), c = o.canvas, zoom = k => { const O = o.orbit(); O.z = C(O.z * k, ...o.zoom); o.moved(); }; let pinch = 0;
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; });
    c.addEventListener('pointermove', e => { const q = pt.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY;
      if (o.walking()) { o.dragged && Math.abs(dx) + Math.abs(dy) > 1 && o.dragged(); o.walk.yaw += dx * .0052; o.walk.pitch = C(o.walk.pitch + dy * .0045, -1.45, 1.45); }
      else if (pt.size > 1) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; }
      else { const O = o.orbit(); O.a -= dx * .006; O.p = C(O.p + dy * .005, o.low(), 1.5); } o.moved(); });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, e => { pt.delete(e.pointerId); pinch = 0; });
    c.addEventListener('wheel', e => { e.preventDefault(); if (!o.walking()) zoom(Math.exp(e.deltaY * .001)); }, { passive: false }); },
  /* hides every button so the picture fills the screen. The eye stays, faintly; the thumb pad still works where it was, unseen until touched */
  bare() { const home = document.getElementById('side') || document.getElementById('top'); if (!home || document.getElementById('bare')) return; const b = document.createElement('button'), tip = document.createElement('p'), R = document.documentElement; b.id = 'bare'; tip.id = 'baretip'; tip.textContent = 'Drag to look. Your thumb still walks, bottom left. Tap the eye for the buttons.'; document.body.append(tip);
    const set = on => { R.classList.toggle('bare', on); b.setAttribute('aria-label', on ? 'Show the buttons' : 'Hide the buttons'); b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>' + (on ? '' : '<path d="M4 20 20 4"/>') + '</svg><span>Hide</span>'; clearTimeout(b.t); tip.classList.toggle('on', on); if (on) b.t = setTimeout(() => tip.classList.remove('on'), 3800); };
    b.addEventListener('click', () => { set(!R.classList.contains('bare')); b.blur(); }); addEventListener('keydown', e => { if (e.code === 'KeyH' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) set(!R.classList.contains('bare')); }); set(false); home.append(b); },
  /* picture quality: start sharp, and draw fewer pixels if the phone struggles. Call tick(ms since last frame) after each drawn frame */
  quality(size, touch = matchMedia('(pointer: coarse)').matches) { let slow = 0; const q = { dpr: Math.min(devicePixelRatio || 1, touch ? 1.6 : 2), rest() { slow = 0; }, tick(gap) { slow = gap > 25 && gap < 200 ? slow + 1 : Math.max(0, slow - 1); if (slow > 42 && q.dpr > .85) { q.dpr *= .84; slow = 0; size(); } } }; return q; },
};
WalkUI.bare();
