// Two tables in one SQLite database: documents, and uploaded media in chunks.
// `sql(query, ...params)` returns an array of rows. Node and Cloudflare each supply one.

const CHUNK = 1024 * 1024; // Cloudflare caps a row at 2 MB

export function makeStore(sql) {
  sql('CREATE TABLE IF NOT EXISTS docs (k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID');
  return {
    get: (k) => { const [r] = sql('SELECT v FROM docs WHERE k = ?', k); return r ? JSON.parse(r.v) : null; },
    put: (k, v) => { sql('INSERT INTO docs (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v', k, JSON.stringify(v)); },
    del: (k) => { sql('DELETE FROM docs WHERE k = ?', k); },
    list: (prefix) => sql('SELECT k, v FROM docs WHERE k >= ? AND k < ? ORDER BY k', prefix, prefix + '\uffff').map((r) => [r.k, JSON.parse(r.v)]),
  };
}

export function makeMedia(sql) {
  sql('CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, mime TEXT NOT NULL, size INTEGER NOT NULL, made INTEGER NOT NULL) WITHOUT ROWID');
  sql('CREATE TABLE IF NOT EXISTS chunks (id TEXT, n INTEGER, data BLOB NOT NULL, PRIMARY KEY (id, n))');
  const drop = (id) => { sql('DELETE FROM chunks WHERE id = ?', id); sql('DELETE FROM media WHERE id = ?', id); };
  return {
    put(id, mime, bytes, now) {
      for (let n = 0; n * CHUNK < bytes.length; n++) sql('INSERT INTO chunks (id, n, data) VALUES (?, ?, ?)', id, n, bytes.slice(n * CHUNK, (n + 1) * CHUNK));
      sql('INSERT INTO media (id, mime, size, made) VALUES (?, ?, ?, ?)', id, mime, bytes.length, now);
    },
    info: (id) => sql('SELECT mime, size FROM media WHERE id = ?', id)[0] ?? null,
    // Bytes from start to end inclusive, read a chunk at a time.
    stream(id, start, end) {
      let n = Math.floor(start / CHUNK);
      return new ReadableStream({
        pull(c) {
          if (n * CHUNK > end) return c.close();
          const [row] = sql('SELECT data FROM chunks WHERE id = ? AND n = ?', id, n);
          if (!row) return c.close();
          const data = new Uint8Array(row.data), at = n * CHUNK;
          n++;
          c.enqueue(data.slice(Math.max(0, start - at), Math.min(data.length, end - at + 1)));
        },
      });
    },
    // Remove uploads older than a day that nothing points to any more.
    sweep(now) {
      const used = new Set();
      for (const p of ['q:', 'g:']) for (const r of sql('SELECT v FROM docs WHERE k >= ? AND k < ?', p, p + '\uffff')) for (const m of r.v.matchAll(/"m:([a-f0-9]{32})"/g)) used.add(m[1]);
      for (const r of sql('SELECT id FROM media WHERE made < ?', now - 864e5)) if (!used.has(r.id)) drop(r.id);
    },
  };
}

// Go by what the file is, not what it claims to be. Anything else (SVG and HTML included) is refused.
export function sniff(b) {
  const text = (i, n) => String.fromCharCode(...b.slice(i, i + n));
  if (b[0] === 0x89 && text(1, 3) === 'PNG') return 'image/png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (text(0, 4) === 'GIF8') return 'image/gif';
  if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') return 'image/webp';
  if (text(0, 4) === 'RIFF' && text(8, 4) === 'WAVE') return 'audio/wav';
  if (text(0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe6) === 0xe2)) return 'audio/mpeg';
  if (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) return 'audio/aac';
  if (text(0, 4) === 'OggS') return 'audio/ogg';
  if (text(0, 4) === 'fLaC') return 'audio/flac';
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'video/webm';
  if (text(4, 4) === 'ftyp') {
    const brand = text(8, 4);
    if (brand.startsWith('M4A')) return 'audio/mp4';
    if (brand === 'avif') return 'image/avif';
    if (/^(hei|hev|mif|msf)/.test(brand)) return null;
    return brand === 'qt  ' ? 'video/quicktime' : 'video/mp4';
  }
  return null;
}
