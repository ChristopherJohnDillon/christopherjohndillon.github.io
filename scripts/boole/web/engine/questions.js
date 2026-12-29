// The shape of questions and quizzes, and what counts as a valid one.

export class QuizError extends Error {
  constructor(message, code = 'bad') { super(message); this.code = code; }
}
const fail = (m) => { throw new QuizError(m); };
const str = (v, max) => String(v ?? '').trim().slice(0, max);
const lines = (v, max = 200) => (Array.isArray(v) ? v : []).map((x) => str(x, max)).filter(Boolean);

export const TYPES = { choice: 'Multiple choice', text: 'Written answer', number: 'Number', list: 'Name several', order: 'Put in order' };

export function cleanMedia(m) {
  if (!m || !m.src) return null;
  const src = String(m.src);
  if (!/^(m:[a-f0-9]{32}|demo\/[\w.-]+)$/.test(src)) fail('That media link isn’t one of your uploads.');
  const kind = ['image', 'audio', 'video'].includes(m.kind) ? m.kind : 'image';
  return { src, kind, alt: str(m.alt, 200), name: str(m.name, 120), phones: m.phones ?? kind === 'image' };
}

export function cleanQuestion(q) {
  const type = q.type in TYPES ? q.type : fail('Pick a question type.');
  const out = {
    type,
    text: str(q.text, 1000) || fail('Write the question first.'),
    category: str(q.category, 40),
    points: Math.min(100, Math.max(0, Number(q.points ?? 1) || 0)),
    fact: str(q.fact, 500),
    media: cleanMedia(q.media),
  };
  if (type === 'choice') {
    const raw = Array.isArray(q.options) ? q.options : [];
    const kept = raw.map((x, i) => [str(x, 200), i]).filter(([x]) => x);
    if (kept.length < 2) fail('Multiple choice needs at least two options.');
    if (kept.length > 8) fail('Eight options is the most that fits on a phone.');
    out.options = kept.map(([x]) => x);
    out.correct = kept.findIndex(([, i]) => i === Number(q.correct));
    if (out.correct < 0) fail('Mark which option is right.');
  } else if (type === 'text') {
    out.accept = lines(q.accept);
    if (!out.accept.length) fail('Add the answer.');
    out.strict = !!q.strict;
  } else if (type === 'number') {
    if (q.value === '' || q.value === null || !Number.isFinite(Number(q.value))) fail('Add the answer as a number.');
    out.value = Number(q.value);
    out.mode = q.mode === 'nearest' ? 'nearest' : 'exact';
    out.tolerance = Math.max(0, Number(q.tolerance) || 0);
    out.unit = str(q.unit, 20);
  } else if (type === 'list') {
    out.items = (Array.isArray(q.items) ? q.items : [])
      .map((v) => lines(Array.isArray(v) ? v : String(v).split('/'))).filter((v) => v.length);
    if (out.items.length < 2) fail('Add at least two answers teams could give.');
    out.count = Math.min(out.items.length, 20, Math.max(1, Math.round(Number(q.count)) || out.items.length));
    out.strict = !!q.strict;
  } else {
    out.items = lines(q.items);
    if (out.items.length < 3 || out.items.length > 8) fail('Putting things in order needs three to eight items.');
  }
  return out;
}

export function cleanQuiz(z) {
  const seen = new Set();
  const roundId = (x) => {
    const ok = typeof x === 'string' && /^[a-z0-9]{4,40}$/.test(x) && !seen.has(x);
    const rid = ok ? x : 'r' + Math.random().toString(36).slice(2, 12).padEnd(6, '0');
    seen.add(rid);
    return rid;
  };
  return {
    title: str(z.title, 80) || fail('Give the quiz a name.'),
    joker: !!z.joker,
    rounds: (Array.isArray(z.rounds) ? z.rounds : []).slice(0, 40).map((r) => (r.side ? { ...r, show: 'all', lock: 'round', seconds: 0, tiebreak: false } : r)).map((r) => ({
      id: roundId(r.id),
      title: str(r.title, 80) || 'Untitled round',
      intro: str(r.intro, 400),
      show: r.show === 'all' ? 'all' : 'step',
      lock: r.lock === 'question' ? 'question' : 'round',
      seconds: Math.min(3600, Math.max(0, Math.round(Number(r.seconds) || 0))),
      tiebreak: !!r.tiebreak,
      side: !!r.side, // stays open on phones all night, alongside the other rounds
      auto: r.auto !== false, // a side round that opens as soon as teams join
      questions: lines(r.questions, 40).slice(0, 60),
    })),
  };
}

// A small CSV reader (quotes, commas and newlines inside quotes) for bulk import.
export function parseCSV(text) {
  const rows = [[]]; let cell = '', quoted = false;
  const t = String(text).replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quoted) {
      if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === ',') { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell.replace(/\r$/, '')); cell = ''; rows.push([]); }
    else cell += c;
  }
  rows.at(-1).push(cell.replace(/\r$/, ''));
  return rows.filter((r) => r.some((x) => x.trim()));
}

// Columns: type, question, answer, options, points, category, fact
export function questionsFromCSV(text) {
  const [head, ...rows] = parseCSV(text);
  const col = Object.fromEntries((head || []).map((h, i) => [h.trim().toLowerCase(), i]));
  if (!('question' in col) || !('answer' in col)) fail('The first row needs column names, including “question” and “answer”.');
  return rows.map((r, n) => {
    const get = (k) => (k in col ? (r[col[k]] ?? '').trim() : '');
    const bits = (s) => s.split('|').map((x) => x.trim()).filter(Boolean);
    const options = bits(get('options')), answer = get('answer');
    let type = get('type').toLowerCase();
    if (!type) type = options.length ? 'choice' : 'text';
    const q = { type, text: get('question'), category: get('category'), fact: get('fact'), points: get('points') === '' ? 1 : Number(get('points')) };
    if (type === 'choice') {
      q.options = options;
      q.correct = options.findIndex((o) => o.toLowerCase() === answer.toLowerCase());
    } else if (type === 'text') q.accept = bits(answer);
    else if (type === 'number') {
      const [v, tol] = answer.split(/±|\+-/);
      q.value = v.replace(/,/g, '').trim(); q.tolerance = tol; q.mode = /nearest/i.test(get('options')) ? 'nearest' : 'exact';
    } else if (type === 'list') { q.items = bits(answer); q.count = Number(get('options')) || 0; } else q.items = bits(answer);
    try { return cleanQuestion(q); } catch (e) { return fail(`Row ${n + 2}: ${e.message}`); }
  });
}

export const toCSV = (rows) => rows.map((r) => r.map((c) => {
  let s = String(c ?? '');
  if (/^[=+\-@\t]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s; // stop spreadsheets running a team name as a formula
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(',')).join('\r\n');
