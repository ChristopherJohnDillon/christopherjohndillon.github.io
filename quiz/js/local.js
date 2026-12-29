// Try-it mode: the same engine, kept in this browser's own storage. Every tab
// shares it, so the quizmaster, big screen and phone views all stay in step.
import { Engine } from '../engine/engine.js';
import { ApiError } from './api.js';

const PRE = 'boole.db.';
const store = {
  get: (k) => JSON.parse(localStorage.getItem(PRE + k)),
  put: (k, v) => {
    try { localStorage.setItem(PRE + k, JSON.stringify(v)); } catch { throw new ApiError('This browser’s storage is full. Delete some old quizzes.'); }
  },
  del: (k) => localStorage.removeItem(PRE + k),
  list: (p) => Object.keys(localStorage).filter((k) => k.startsWith(PRE + p)).sort().map((k) => [k.slice(PRE.length), JSON.parse(localStorage.getItem(k))]),
};

const files = {
  async db() {
    return (this.open ??= new Promise((ok, no) => {
      const r = indexedDB.open('boole-media', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('files');
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    }));
  },
  async run(mode, fn) {
    const db = await this.db();
    return new Promise((ok, no) => { const r = fn(db.transaction('files', mode).objectStore('files')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  },
};

export function start() {
  const engine = new Engine({ store, mode: 'demo', hashRounds: 50_000 });
  const listeners = new Set(), urls = new Map();
  const channel = new BroadcastChannel('boole');
  const refresh = (gid) => listeners.forEach((l) => l(gid));
  engine.onChange = (gid) => { channel.postMessage(gid); setTimeout(() => refresh(gid), 0); };
  channel.onmessage = (e) => refresh(e.data);
  const locked = (fn) => navigator.locks.request('boole', fn);
  setInterval(() => { if (Object.keys(localStorage).some((k) => k.startsWith(PRE + 'd:'))) locked(() => { engine.tick(); }); }, 500);

  return {
    call: (action, data, token) => locked(async () => JSON.parse(JSON.stringify((await engine.call(action, data, token ?? '')) ?? null))),
    follow(sub, onView) {
      let gid = null, on = true, last = '';
      const show = async () => {
        let v = null;
        if (sub.role === 'team') { const t = engine.teamFrom(sub.token); gid = t?.gid; v = t && engine.views(t.gid)?.team(t.id); }
        else if (sub.role === 'screen') { const g = engine.gameByCode(sub.code); gid = g?.id; v = g && engine.views(g.id).screen(); }
        else { gid = sub.id; v = (await engine.userFrom(sub.token)) && engine.views(sub.id)?.host(); }
        if (!on) return;
        const { now, ...rest } = v ?? {}, text = JSON.stringify(rest);
        if (text !== last) { last = text; onView(v ? JSON.parse(JSON.stringify(v)) : { gone: true }); }
      };
      const l = (id) => { if (!gid || id === gid) show(); };
      listeners.add(l); show();
      return () => { on = false; listeners.delete(l); };
    },
    async upload(file) {
      const kind = file.type.split('/')[0];
      if (!['image', 'audio', 'video'].includes(kind) || file.type.includes('svg')) throw new ApiError('Use a picture, sound or video file.');
      if (file.size > 25e6) throw new ApiError('Try-it mode takes files up to 25 MB.');
      const id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
      await files.run('readwrite', (s) => s.put(file, id));
      return { src: 'm:' + id, kind };
    },
    async mediaUrl(src) {
      const id = src.slice(2);
      if (!urls.has(id)) { const f = await files.run('readonly', (s) => s.get(id)); if (!f) return null; urls.set(id, URL.createObjectURL(f)); }
      return urls.get(id);
    },
  };
}
