import { html, h, render, useState, useEffect, useRef, useCallback, useMemo, useLayoutEffect } from '../vendor/preact-htm.js';
import qrcode from '../vendor/qrcode.js';
import { mediaUrl, follow, DEMO } from './api.js';
export { html, h, render, useState, useEffect, useRef, useCallback, useMemo, useLayoutEffect };

export const go = (path) => { location.hash = path; };
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const cx = (...a) => a.filter(Boolean).join(' ');

export function useRoute() {
  const [r, set] = useState(location.hash.slice(1) || '/');
  useEffect(() => { const f = () => { set(location.hash.slice(1) || '/'); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return r;
}

// Follows a game and keeps the clocks honest when a phone's own clock is off.
export function useGame(sub) {
  const [view, setView] = useState(null), [status, setStatus] = useState('live');
  const key = JSON.stringify(sub);
  useEffect(() => {
    if (!sub) return undefined;
    setView(null);
    return follow(sub, (v) => { if (v?.now) v.skew = v.now - Date.now(); setView(v); }, setStatus);
  }, [key]);
  return [view, status];
}

export function useCountdown(view) {
  const left = () => (view?.deadline ? Math.max(0, Math.ceil((view.deadline - Date.now() - (view.skew ?? 0)) / 1000)) : null);
  const [, tick] = useState(0);
  useEffect(() => { if (!view?.deadline) return undefined; const t = setInterval(() => tick((n) => n + 1), 250); return () => clearInterval(t); }, [view?.deadline]);
  return left();
}
export const clock = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s));

export function useAwake(on = true) {
  useEffect(() => {
    if (!on || !navigator.wakeLock) return undefined;
    let lock, off = false;
    const get = () => { if (!document.hidden) navigator.wakeLock.request('screen').then((l) => { if (off) l.release(); else lock = l; }, () => {}); };
    get(); document.addEventListener('visibilitychange', get);
    return () => { off = true; document.removeEventListener('visibilitychange', get); lock?.release(); };
  }, [on]);
}

// ---------------------------------------------------------------- messages

let say = () => {};
export const toast = (m, bad) => say({ m, bad, id: Math.random() });
export const oops = (e) => { if (e?.message) toast(e.message, true); };
export function Toasts() {
  const [t, set] = useState(null);
  say = set;
  useEffect(() => { if (!t) return undefined; const x = setTimeout(() => set(null), t.bad ? 6000 : 2600); return () => clearTimeout(x); }, [t?.id]);
  return html`<div class="toasts" role="status">${t && html`<button key=${t.id} class=${cx('toast', t.bad && 'bad')} onClick=${() => set(null)}>${t.m}</button>`}</div>`;
}

export function Dialog({ title, onClose, children, wide }) {
  const ref = useRef();
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.close(); }, []);
  return html`<dialog ref=${ref} class=${cx('dialog', wide && 'wide')} onCancel=${(e) => { e.preventDefault(); onClose(); }} aria-label=${title}>
    <header><h2>${title}</h2><button class="quiet" type="button" onClick=${onClose}>Close</button></header>
    <div class="dialog-body">${children}</div>
  </dialog>`;
}

export function Confirm({ title, body, action, onYes, onClose }) {
  return html`<${Dialog} title=${title} onClose=${onClose}><p>${body}</p>
    <div class="row end"><button class="btn" onClick=${onClose}>Keep it</button><button class="btn main" onClick=${() => { onClose(); onYes(); }}>${action}</button></div><//>`;
}

export function Field({ label, hint, children }) {
  return html`<label class="field"><span class="label">${label}</span>${children}${hint && html`<span class="hint">${hint}</span>`}</label>`;
}
export function Toggle({ on, onChange, children }) {
  return html`<label class="toggle"><input type="checkbox" checked=${on} onChange=${(e) => onChange(e.target.checked)} /><span>${children}</span></label>`;
}
export function Segments({ value, options, onChange, label }) {
  return html`<div class="segments" role="group" aria-label=${label}>${Object.entries(options).map(([k, v]) => html`<button type="button" key=${k} aria-pressed=${value === k} onClick=${() => onChange(k)}>${v}</button>`)}</div>`;
}

// --------------------------------------------------------------- the drawing

// Two beer mats, overlapping. Also a Venn diagram.
export const Mark = ({ size = 40 }) => html`<svg class="mark" width=${size * 1.5} height=${size} viewBox="0 0 60 40" aria-hidden="true">
  <path d="M30 5a18 18 0 0 1 0 30 18 18 0 0 1 0-30z" fill="var(--orange)" />
  <g fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="20" cy="20" r="18" /><circle cx="40" cy="20" r="18" /></g></svg>`;

export function QR({ text, label }) {
  const [n, d] = useMemo(() => {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const c = q.getModuleCount(); let path = '';
    for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) if (q.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`;
    return [c, path];
  }, [text]);
  return html`<svg class="qr" viewBox=${`-3 -3 ${n + 6} ${n + 6}`} role="img" aria-label=${label ?? 'QR code to join'} shape-rendering="crispEdges"><rect x="-3" y="-3" width=${n + 6} height=${n + 6} fill="#fff" /><path d=${d} fill="#071130" /></svg>`;
}

export function joinUrl(code, publicUrl) {
  const here = location.href.split('#')[0].replace(/index\.html$/, '');
  const base = publicUrl && /^(localhost|127\.|\[::1\])/.test(location.hostname) ? publicUrl : here;
  return `${base}#/j/${code}`;
}
export const pretty = (url) => url.replace(/^https?:\/\//, '').replace(/\/?#.*$/, '').replace(/\/$/, '');

export function useMedia(src) {
  const [url, set] = useState(null);
  useEffect(() => { let on = true; set(null); mediaUrl(src).then((u) => on && set(u), () => {}); return () => { on = false; }; }, [src]);
  return url;
}

export function Media({ media, clip, className }) {
  const url = useMedia(media?.src), ref = useRef(), first = useRef(true);
  const [blocked, setBlocked] = useState(false), [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = ref.current;
    if (!clip || !el?.play) return;
    if (clip.on) { el.currentTime = 0; el.play().then(() => setBlocked(false), () => setBlocked(true)); } else el.pause();
  }, [clip?.n]);
  if (!media || !url) return null;
  if (media.kind === 'image') return html`<img class=${cx('media', className)} src=${url} alt=${media.alt || 'Picture for this question'} />`;
  return html`<div class=${cx('media-play', className)}>
    ${media.kind === 'video' ? html`<video ref=${ref} class="media" src=${url} controls playsinline preload="auto"></video>` : html`<div class=${cx('bars', playing && 'on')} aria-hidden="true">${Array.from({ length: 9 }, (_, i) => html`<i key=${i}></i>`)}</div><audio ref=${ref} src=${url} controls preload="auto" onPlay=${() => setPlaying(true)} onPause=${() => setPlaying(false)} onEnded=${() => setPlaying(false)}></audio>`}
    ${blocked && html`<button class="btn main" onClick=${() => { ref.current.play(); setBlocked(false); }}>This browser blocked the sound. Press to play.</button>`}
  </div>`;
}

export const Timer = ({ view, big }) => {
  const left = useCountdown(view);
  const total = useRef(1);
  useEffect(() => { total.current = Math.max(1, left ?? 1); }, [view.deadline]);
  if (left === null) return null;
  const size = 2 * Math.PI * 45;
  return html`<div class=${cx('timer', big && 'big', left <= 10 && 'low')} role="timer" aria-label=${`${left} seconds left`}>
    <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" class="track" /><circle cx="50" cy="50" r="45" class="sand" stroke-dasharray=${size} stroke-dashoffset=${size * (1 - Math.min(1, left / total.current))} transform="rotate(-90 50 50)" /></svg>
    <b>${clock(left)}</b></div>`;
};

export const VERDICT = { right: 'Right', close: 'Right, spelling slip', check: 'Needs a look', part: 'Partly right', wrong: 'Wrong', blank: 'No answer', in: 'In' };
export { DEMO };
