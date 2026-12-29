#!/usr/bin/env node
// Self-hosting: Node, one SQLite file, one dependency (ws).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { mkdirSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { WebSocketServer } from 'ws';
import { createApp } from './app.js';

const { DatabaseSync } = await import('node:sqlite');
const WEB = fileURLToPath(new URL('../web/', import.meta.url));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };

export function serve({ port = 8080, host = '0.0.0.0', file = 'data/boole.db', setupCode, publicUrl, trustProxy = false, maxUpload = 100e6, hashRounds = 600_000, quiet = false } = {}) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 3000;');
  const prepared = new Map();
  const sql = (q, ...args) => {
    if (!prepared.has(q)) prepared.set(q, db.prepare(q));
    const st = prepared.get(q);
    return /^SELECT/.test(q) ? st.all(...args) : (st.run(...args), []);
  };

  const live = new Set();
  let timer;
  const wake = (at) => { clearTimeout(timer); if (at) timer = setTimeout(() => wake(app.engine.tick()), Math.max(20, at - Date.now() + 20)); };
  const app = createApp({ sql, setupCode, publicUrl, maxUpload, hashRounds, sockets: () => live, wake });
  wake(app.engine.tick());

  const ipOf = (req) => (trustProxy && req.headers['x-forwarded-for']?.split(',').at(-1).trim()) || req.socket.remoteAddress || '';

  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://quiz.local');
      const request = new Request(url, { method: req.method, headers: Object.entries(req.headers).filter(([, v]) => typeof v === 'string'), ...(req.method === 'POST' ? { body: limited(req, maxUpload + 1e4), duplex: 'half' } : {}) });
      const out = (await app.handle(request, ipOf(req))) ?? (await page(url.pathname, req));
      res.writeHead(out.status, Object.fromEntries(out.headers));
      if (!out.body || req.method === 'HEAD') return res.end();
      Readable.fromWeb(out.body).on('error', () => res.destroy()).pipe(res);
    } catch (e) {
      if (!res.headersSent) res.writeHead(e.code === 'TOO_BIG' ? 413 : 500);
      res.end();
    }
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: 4000 });
  server.on('upgrade', (req, socket, head) => {
    if (new URL(req.url, 'http://x').pathname !== '/api/live') return socket.destroy();
    wss.handleUpgrade(req, socket, head, (ws) => {
      const s = { key: ws, meta: null, send: (t) => ws.readyState === 1 && ws.send(t) };
      let alive = true;
      const beat = setInterval(() => { if (!alive) return ws.terminate(); alive = false; ws.ping(); }, 30_000);
      ws.on('pong', () => { alive = true; });
      ws.on('message', (m) => {
        alive = true;
        const text = String(m);
        if (text === 'ping') return ws.send('pong');
        live.add(s);
        app.subscribe(s, text);
      });
      ws.on('error', () => {});
      ws.on('close', () => { clearInterval(beat); live.delete(s); if (s.meta?.tid) app.engine.onChange(s.meta.gid); });
    });
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, host, () => {
      const at = server.address().port;
      if (!publicUrl) app.engine.publicUrl = `http://${lanAddress()}:${at}/`;
      if (!quiet) console.log(`Quiz running at http://localhost:${at}/  (phones on the same Wi-Fi: ${app.engine.publicUrl})`);
      resolve({ port: at, app, close: () => new Promise((r) => { app.stop(); clearTimeout(timer); wss.clients.forEach((c) => c.terminate()); server.close(() => { db.close(); r(); }); server.closeAllConnections(); }) });
    });
  });
}

function limited(stream, max) {
  let n = 0;
  return Readable.toWeb(stream).pipeThrough(new TransformStream({
    transform(chunk, c) {
      n += chunk.length;
      if (n > max * 2) c.error(Object.assign(new Error('Too big'), { code: 'TOO_BIG' })); else c.enqueue(chunk);
    },
  }));
}

async function page(pathname, req) {
  let path;
  try { path = normalize(join(WEB, decodeURIComponent(pathname))); } catch { return new Response('Not found', { status: 404 }); }
  if (path.includes('\0') || !(path + sep).startsWith(WEB)) return new Response('Not found', { status: 404 });
  if (path.endsWith(sep)) path += 'index.html';
  const info = await stat(path).catch(() => null);
  if (!info?.isFile()) return new Response('Not found', { status: 404 });
  const etag = `"${createHash('sha1').update(`${path}${info.mtimeMs}${info.size}`).digest('hex').slice(0, 16)}"`;
  const headers = { 'content-type': MIME[extname(path)] ?? 'application/octet-stream', etag, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'SAMEORIGIN', 'accept-ranges': 'bytes' };
  if (req.headers['if-none-match'] === etag) return new Response(null, { status: 304, headers });
  const data = await readFile(path);
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  if (m && Number(m[1]) < data.length) {
    const start = Number(m[1]), end = Math.min(m[2] ? Number(m[2]) : Infinity, data.length - 1);
    return new Response(data.subarray(start, end + 1), { status: 206, headers: { ...headers, 'content-range': `bytes ${start}-${end}/${data.length}` } });
  }
  return new Response(data, { headers });
}

function lanAddress() {
  const all = Object.values(networkInterfaces()).flat().filter((a) => a.family === 'IPv4' && !a.internal).map((a) => a.address);
  return all.find((a) => a.startsWith('192.168.')) ?? all.find((a) => a.startsWith('10.')) ?? all[0] ?? 'localhost';
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href || process.env.BOOLE_RUN) {
  const e = process.env;
  let setupCode = (e.SETUP_CODE ?? '').trim();
  const generated = !setupCode;
  if (generated) setupCode = randomBytes(5).toString('hex');
  const { app } = await serve({ port: Number(e.PORT) || 8080, host: e.HOST || '0.0.0.0', file: e.DB_FILE || 'data/boole.db', setupCode, publicUrl: e.PUBLIC_URL || '', trustProxy: e.TRUST_PROXY === '1', maxUpload: (Number(e.MAX_UPLOAD_MB) || 100) * 1e6 });
  if (!app.engine.users().length) console.log(generated ? `First run. Your setup code is: ${setupCode}` : 'First run. Use your SETUP_CODE to create the admin login.');
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(0));
}
