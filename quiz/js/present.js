// One laptop, plugged into the projector. The room sees the big screen; the
// quizmaster drives it from a bar that never shows an answer and hides itself.
import { html, useState, useEffect, useRef, useGame, Dialog, QR, joinUrl, oops, cx, plural, go, DEMO } from './ui.js';
import { call, staffKey } from './api.js';
import { Screen } from './screen.js';
import { Decide } from './run.js';

export function Present({ id }) {
  const [view] = useGame({ role: 'host', id, token: staffKey.get() });
  const [awake, setAwake] = useState(true), [busy, setBusy] = useState(false), [ask, setAsk] = useState(null), [full, setFull] = useState(false), [info, setInfo] = useState(null);
  const bar = useRef(), keys = useRef();
  const act = async (op, more) => { try { await call('game.act', { id, op, ...more }); } catch (e) { oops(e); } };
  const next = async () => { if (busy || !view?.next) return; setBusy(true); await act('next', { label: view.next }); setBusy(false); };
  const fullScreen = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  const media = view?.phase === 'reveal' ? view.reveal?.media : view?.phase === 'question' && view.round.show !== 'all' ? view.questions.at(-1)?.media : null;
  const clip = media && media.kind !== 'image';

  keys.current = (e) => {
    if (e.target.closest?.('input,textarea,select,dialog') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, onButton = e.target.closest?.('button');
    if (['ArrowRight', 'PageDown'].includes(k) || ([' ', 'Enter'].includes(k) && !onButton)) next();
    else if (['ArrowLeft', 'PageUp'].includes(k)) { if (view?.canBack) act('back'); }
    else if (k === 'p' && clip) act('clip', { on: true });
    else if (k === 'f') fullScreen();
    else return;
    e.preventDefault();
  };
  useEffect(() => { call('info', {}, null).then(setInfo, () => {}); }, []);
  useEffect(() => {
    let t;
    const stir = () => { setAwake(true); clearTimeout(t); t = setTimeout(() => { if (!bar.current?.matches(':hover,:focus-within')) setAwake(false); }, 3500); };
    const key = (e) => keys.current(e), f = () => setFull(!!document.fullscreenElement);
    stir();
    for (const n of ['pointermove', 'pointerdown', 'focusin']) addEventListener(n, stir);
    addEventListener('keydown', key); document.addEventListener('fullscreenchange', f);
    return () => { clearTimeout(t); for (const n of ['pointermove', 'pointerdown', 'focusin']) removeEventListener(n, stir); removeEventListener('keydown', key); document.removeEventListener('fullscreenchange', f); };
  }, []);

  if (!view) return html`<main class="screen"><p class="boot">Warming up…</p></main>`;
  if (view.gone) { go('/desk'); return null; }
  const { phase } = view, open = phase === 'question' && !view.shut;
  const checks = view.toCheck + view.sides.filter((s) => s.i !== view.at).reduce((n, s) => n + s.toCheck, 0);
  const small = (label, f) => html`<button class="btn small" onClick=${f}>${label}</button>`;
  const controls = html`<div ref=${bar} class=${cx('drive', !awake && 'away')} role="toolbar" aria-label="Quizmaster controls">
    <div class="row">
      ${small('Leave', () => go('/desk'))}
      ${!DEMO && small(full ? 'Exit full screen' : 'Full screen', fullScreen)}
      ${phase === 'lobby' && !view.teams.some((t) => t.bot) && small('Add practice teams', () => act('practice'))}
      ${phase === 'lobby' && !DEMO && small('Control it from my phone', () => setAsk('phone'))}
      ${clip && html`${small('Play the clip', () => act('clip', { on: true }))}${small('Stop', () => act('clip', { on: false }))}`}
      ${open && (view.deadline ? small('Stop the clock', () => act('timer', { seconds: 0 })) : html`${small('30 seconds', () => act('timer', { seconds: 30 }))}${small('1 minute', () => act('timer', { seconds: 60 }))}`)}
      ${phase === 'scores' && (view.deadline ? small('End the break', () => act('timer', { seconds: 0 })) : small('10 minute break', () => act('timer', { seconds: 600 })))}
      ${view.sides.map((s) => (s.st === 'waiting' ? small(`Open ${s.title}`, () => act('side', { round: s.id, to: 'open' }))
    : s.st === 'open' && phase !== 'lobby' && !s.deadline ? small(`Close ${s.title} in 2 minutes`, () => act('side', { round: s.id, to: 'open', seconds: 120 }))
      : s.st === 'closed' && phase === 'scores' ? small(`Go through ${s.title}`, () => act('side', { round: s.id, to: 'mark' })) : null))}
      ${checks > 0 && small(`${checks} to check`, () => setAsk('check'))}
      ${(phase === 'marking' || phase === 'reveal') && small('Skip to the scores', () => act('scores'))}
    </div>
    <div class="row nowrap">${view.canBack && html`<button class="btn" onClick=${() => act('back')}>Back</button>`}
      ${view.next && html`<button class="btn main" disabled=${busy} onClick=${next}>${view.next}</button>`}</div>
  </div>`;
  const phone = joinUrl(view.code, info?.publicUrl).replace(/#.*$/, `#/run/${id}`);
  return html`<div class=${cx('present', !awake && 'idle')}><${Screen} code=${view.code} bar=${controls} />
    ${ask === 'phone' && html`<${Dialog} title="Control it from your phone" onClose=${() => setAsk(null)}><div class="qr-card"><${QR} text=${phone} label="QR code for the private controls" /><p>Scan this and sign in. You get the answers and the marking privately, and the projector follows along.</p></div><p class="fine">Not for teams. It won’t open without your login.</p><//>`}
    ${ask === 'check' && html`<${Dialog} title=${`${plural(checks, 'answer')} to check`} onClose=${() => setAsk(null)}><p>Checking shows the right answers, so it’s best done where the room can’t see.</p>
      ${!DEMO && html`<div class="qr-card"><${QR} text=${phone} label="QR code for the private controls" /><p>Scan with your own phone and sign in.</p></div>`}
      <div class="row">${phase === 'marking' && html`<button class="btn" onClick=${() => setAsk('here')}>Show them on this screen</button>`}<button class="btn" onClick=${() => { window.open(`#/run/${id}`, 'boole-run'); setAsk(null); }}>Open private controls in a new window</button></div><//>`}
    ${ask === 'here' && html`<${Dialog} title="Your ruling" wide onClose=${() => setAsk(null)}>${view.sheet && view.toCheck ? html`<${Decide} view=${view} act=${act} />` : html`<p>All settled.</p>`}<//>`}</div>`;
}
