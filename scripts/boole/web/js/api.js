// One way in to the quiz, whether it lives on a server or in this browser.
const config = window.QUIZ_CONFIG ?? {};
export const DEMO = !config.api;
const base = DEMO ? null : new URL(config.api.endsWith('/') ? config.api : config.api + '/', document.baseURI);

export class ApiError extends Error { constructor(m, code) { super(m); this.code = code; } }

const remember = (k) => ({
  get: () => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
});
export const staffKey = remember('boole.staff');
export const teamKey = remember('boole.team');

let local;
const demo = () => (local ??= import('./local.js').then((m) => m.start()));

export async function call(action, data = {}, token = staffKey.get()) {
  if (DEMO) return (await demo()).call(action, data, token);
  let r;
  try {
    r = await fetch(new URL('api/call', base), { method: 'POST', headers: { 'content-type': 'text/plain', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, data }) });
  } catch { throw new ApiError('Can’t reach the quiz. Check your connection.', 'offline'); }
  const body = await r.json().catch(() => ({ error: 'The quiz server sent something odd. Try again.', code: 'offline' }));
  if (body.error) throw new ApiError(body.error, body.code);
  return body.ok;
}

export async function upload(file) {
  if (DEMO) return (await demo()).upload(file);
  let r;
  try {
    r = await fetch(new URL('api/media', base), { method: 'POST', headers: { authorization: 'Bearer ' + staffKey.get() }, body: file });
  } catch { throw new ApiError('The upload didn’t get through. Check your connection and try again.', 'offline'); }
  const body = await r.json().catch(() => ({ error: 'That file is too big for this server.' }));
  if (body.error) throw new ApiError(body.error, body.code);
  return body;
}

export async function mediaUrl(src) {
  if (!src) return null;
  if (!src.startsWith('m:')) return new URL(src, document.baseURI).href;
  return DEMO ? (await demo()).mediaUrl(src) : new URL('media/' + src.slice(2), base).href;
}

// Follows one screen's view of a game. Sockets do the work; if one can't be
// opened (some guest Wi-Fi blocks them) it falls back to asking every few seconds.
export function follow(sub, onView, onStatus = () => {}) {
  if (DEMO) {
    let stop = () => {}, off = false;
    demo().then((d) => { if (!off) stop = d.follow(sub, onView); });
    onStatus('live');
    return () => { off = true; stop(); };
  }
  let ws, retry, beat, poll, tries = 0, closed = false, heard = 0;
  const ask = async () => {
    try {
      const v = sub.role === 'team' ? await call('state', {}, sub.token) : sub.role === 'screen' ? await call('screen', { code: sub.code }, null) : await call('game.view', { id: sub.id }, sub.token);
      onView(v); onStatus('live');
    } catch (e) {
      if (e.code === 'offline') onStatus('offline');
      else if (['team', 'missing', 'auth'].includes(e.code)) onView({ gone: true });
    }
  };
  const open = () => {
    if (closed) return;
    clearTimeout(retry);
    const url = new URL('api/live', base);
    url.protocol = url.protocol.replace('http', 'ws');
    const me = (ws = new WebSocket(url));
    me.onopen = () => me.send(JSON.stringify({ sub }));
    me.onmessage = (m) => {
      heard = Date.now();
      if (m.data === 'pong') return;
      tries = 0; clearInterval(poll); poll = null; onStatus('live');
      onView(JSON.parse(m.data).view);
    };
    me.onclose = () => {
      if (closed || me !== ws) return;
      tries++;
      if (tries > 1) onStatus('offline');
      if (tries > 1 && !poll) { ask(); poll = setInterval(ask, 4000); }
      retry = setTimeout(open, Math.min(15000, 500 * 2 ** tries) * (0.7 + Math.random() * 0.6));
    };
  };
  const restart = () => { const old = ws; ws = null; old?.close(); open(); };
  beat = setInterval(() => {
    if (ws?.readyState !== 1) return;
    if (Date.now() - heard > 55_000) restart(); else ws.send('ping');
  }, 20_000);
  // Phones freeze sockets when they sleep, so catch up the moment one wakes.
  const wake = () => { if (!document.hidden) { ask(); if (ws?.readyState !== 1 || Date.now() - heard > 30_000) restart(); } };
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('online', restart);
  heard = Date.now();
  open();
  return () => { closed = true; clearTimeout(retry); clearInterval(beat); clearInterval(poll); document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', restart); ws?.close(); };
}
