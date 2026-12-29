// Cloudflare: one Worker in front, one Durable Object holding the whole quiz.
import { DurableObject } from 'cloudflare:workers';
import { createApp } from './app.js';

export default {
  fetch(req, env) {
    return env.QUIZ.get(env.QUIZ.idFromName('main')).fetch(req);
  },
};

export class Quiz extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const wrap = (ws) => ({ key: ws, meta: ws.deserializeAttachment(), send: (t) => { try { ws.send(t); } catch { /* closing */ } } });
    this.app = createApp({
      sql: (q, ...args) => ctx.storage.sql.exec(q, ...args).toArray(),
      setupCode: String(env.SETUP_CODE ?? '').trim(),
      publicUrl: env.PUBLIC_URL ?? '',
      sockets: () => ctx.getWebSockets().map(wrap),
      wake: (at) => { if (at) ctx.storage.setAlarm(at + 20); },
    });
    this.wrap = wrap;
    // Heartbeats are answered without waking the object, which keeps it inside the free tier.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req) {
    if (new URL(req.url).pathname === '/api/live') {
      if (req.headers.get('upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }
    return (await this.app.handle(req, req.headers.get('cf-connecting-ip') ?? '')) ?? new Response('Not found', { status: 404 });
  }

  async webSocketMessage(ws, message) {
    if (typeof message !== 'string' || message.length > 2000) return;
    const meta = await this.app.subscribe(this.wrap(ws), message);
    if (meta) ws.serializeAttachment(meta);
  }
  webSocketClose(ws) { this.#left(ws); }
  webSocketError(ws) { this.#left(ws); }
  #left(ws) { const m = ws.deserializeAttachment(); if (m?.tid) this.app.engine.onChange(m.gid); }

  async alarm() { const at = this.app.engine.tick(); if (at) await this.ctx.storage.setAlarm(at + 20); }
}
