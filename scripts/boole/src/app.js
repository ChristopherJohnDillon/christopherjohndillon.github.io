// HTTP and live updates, written against web standards so Node and Cloudflare share it.
import { Engine } from '../web/engine/engine.js';
import { QuizError } from '../web/engine/questions.js';
import { makeStore, makeMedia, sniff } from './storage.js';

// Sign-in uses bearer tokens, not cookies, so opening the API to other origins
// gives them nothing they couldn't already ask for. It lets the pages live on
// one site and the API on another.
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-max-age': '86400' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...CORS } });
const STATUS = { auth: 401, team: 401, denied: 403, missing: 404, slow: 429, closed: 409 };

export function createApp({ sql, setupCode, publicUrl, hashRounds, maxUpload = 25e6, now = Date.now, sockets = () => [], wake = () => {}, log = console.error }) {
  const store = makeStore(sql), media = makeMedia(sql);
  const engine = new Engine({ store, setupCode, publicUrl, hashRounds, now });
  const lastSent = new WeakMap(); // socket -> last view, so unchanged screens stay quiet
  const dirty = new Set();
  let queued = false, stopped = false;

  engine.connected = (gid) => new Set([...sockets()].filter((s) => s.meta?.gid === gid && s.meta.tid).map((s) => s.meta.tid));
  engine.onChange = (gid) => {
    dirty.add(gid);
    if (!queued) { queued = true; setTimeout(flush, 40); } // a burst of answers becomes one update
  };

  function flush() {
    queued = false;
    if (stopped) return;
    const gids = [...dirty];
    dirty.clear();
    try {
      for (const gid of gids) {
        const views = engine.views(gid);
        for (const s of sockets()) if (s.meta?.gid === gid) push(s, views);
      }
      wake(engine.tick());
    } catch (e) { log(e); }
  }

  function push(s, views) {
    const m = s.meta;
    let view = { gone: true };
    if (views && !(m.role === 'host' && !store.get('u:' + m.uid))) view = m.role === 'team' ? views.team(m.tid) : views[m.role]();
    const { now: t, ...rest } = view;
    const text = JSON.stringify(rest);
    if (lastSent.get(s.key) === text) return;
    lastSent.set(s.key, text);
    s.send(JSON.stringify({ view }));
  }

  // First message on a socket says who's listening. Returns what to remember about it.
  async function subscribe(s, message) {
    try {
      const { role, code, id, token } = JSON.parse(message).sub ?? {};
      let meta;
      if (role === 'team') { const t = engine.teamFrom(token); meta = t && { role, gid: t.gid, tid: t.id }; }
      else if (role === 'host') { const u = await engine.userFrom(token); meta = u && store.get('g:' + id) && { role, gid: id, uid: u.id }; }
      else if (role === 'screen') { const g = engine.gameByCode(code); meta = g && { role, gid: g.id }; }
      if (!meta) { s.send(JSON.stringify({ view: { gone: true } })); return null; }
      s.meta = meta;
      push(s, engine.views(meta.gid));
      if (role === 'team') engine.onChange(meta.gid);
      return meta;
    } catch (e) { log(e); return null; }
  }

  async function upload(req) {
    const user = await engine.userFrom((req.headers.get('authorization') ?? '').replace(/^Bearer /, ''));
    if (!user) return json({ error: 'Sign in to carry on.', code: 'auth' }, 401);
    const tooBig = () => json({ error: `That file is over ${Math.round(maxUpload / 1e6)} MB. Trim it and try again.` }, 413);
    if (Number(req.headers.get('content-length')) > maxUpload) { await req.body?.pipeTo(new WritableStream()).catch(() => {}); return tooBig(); } // read it, or the browser never sees the reply
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (bytes.length > maxUpload) return tooBig();
    const mime = sniff(bytes);
    if (!mime) return json({ error: 'That file type won’t play in browsers. Use JPG, PNG, GIF, WebP, MP3, M4A, WAV, OGG, MP4 or WebM.' }, 415);
    const id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
    media.sweep(now());
    media.put(id, mime, bytes, now());
    return json({ src: 'm:' + id, kind: mime.split('/')[0] });
  }

  function download(req, id) {
    const info = media.info(id);
    if (!info) return new Response('Not found', { status: 404, headers: CORS });
    const headers = { ...CORS, 'content-type': info.mime, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'" };
    // Safari won't play audio or video from a server that ignores ranges.
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
    if (m && (m[1] || m[2])) {
      const start = m[1] ? Number(m[1]) : Math.max(0, info.size - Number(m[2]));
      const end = m[1] && m[2] ? Math.min(Number(m[2]), info.size - 1) : info.size - 1;
      if (start > end) return new Response(null, { status: 416, headers: { ...headers, 'content-range': `bytes */${info.size}` } });
      return new Response(media.stream(id, start, end), { status: 206, headers: { ...headers, 'content-range': `bytes ${start}-${end}/${info.size}`, 'content-length': String(end - start + 1) } });
    }
    return new Response(media.stream(id, 0, info.size - 1), { headers: { ...headers, 'content-length': String(info.size) } });
  }

  // Returns null for anything that isn't the API's, so the caller can serve pages.
  async function handle(req, ip = '') {
    const path = new URL(req.url).pathname;
    const file = /^\/media\/([a-f0-9]{32})$/.exec(path);
    if (file && req.method === 'GET') return download(req, file[1]);
    if (path === '/config.js') return new Response('window.QUIZ_CONFIG = { api: "." };\n', { headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' } });
    if (!path.startsWith('/api/')) return null;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (req.method !== 'POST') return json({ error: 'Not found' }, 404);
    try {
      if (path === '/api/media') return await upload(req);
      if (path !== '/api/call') return json({ error: 'Not found' }, 404);
      const text = await req.text();
      if (text.length > 3e6) return json({ error: 'That’s too much at once.' }, 413);
      let body;
      try { body = JSON.parse(text); } catch { return json({ error: 'That request didn’t make sense.' }, 400); }
      const token = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '');
      return json({ ok: await engine.call(String(body?.action), body?.data, token, ip) });
    } catch (e) {
      if (e instanceof QuizError) return json({ error: e.message, code: e.code }, STATUS[e.code] ?? 400);
      log(e);
      return json({ error: 'Something broke on the server. Try that again.' }, 500);
    }
  }

  return { handle, subscribe, engine, stop: () => { stopped = true; } };
}
