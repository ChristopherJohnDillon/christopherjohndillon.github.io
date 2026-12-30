// Marking rules. Pure functions: no storage, no clock, no network.
//
// Every answer comes out as one of:
//   right  full marks, exact match after tidying
//   close  full marks, small spelling slip. Shown to the quizmaster so it can be undone
//   check  no marks yet. Plausible, but a person should decide
//   part   some of a list was right
//   wrong / blank

import { norm, plain, sound, joinNumbers, table, KNOWN } from './words.js';
export { norm };

const squash = (s) => s.replace(/ /g, '');
const digits = (s) => (s.match(/\d+/g) || []).join(',');

// Edit distance where swapping two neighbouring letters counts as one slip.
export function distance(a, b) {
  if (a === b) return 0;
  const h = a.length, w = b.length;
  if (!h || !w) return h || w;
  let prev2 = [], prev = Array.from({ length: w + 1 }, (_, i) => i);
  for (let i = 1; i <= h; i++) {
    const row = [i];
    for (let j = 1; j <= w; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], prev2[j - 2] + 1);
      }
    }
    prev2 = prev; prev = row;
  }
  return prev[w];
}

// How many slips are forgiven in one word. Short words get none, because one
// letter is the difference between Monet and Manet, or Iran and Iraq.
const forgiven = (len) => (len <= 5 ? 0 : len <= 9 ? 1 : 2);

const RANK = { right: 3, close: 2, check: 1, wrong: 0 };
const worse = (a, b) => (RANK[a] < RANK[b] ? a : b);

function compareWord(g, w) {
  if (g === w) return 'right';
  if (/\d/.test(g + w)) return 'wrong'; // numbers are never typos of each other
  const alike = sound(g) === sound(w);
  if (KNOWN.has(g) && KNOWN.has(w) && alike) return 'check'; // Marie or Mary
  if (KNOWN.has(g) && !alike) return distance(g, w) <= 2 ? 'check' : 'wrong';
  if (alike) return 'close';
  const d = distance(g, w), ok = forgiven(w.length);
  if (d <= ok && g[0] === w[0]) return 'close';
  if (w.length >= 3 && d <= ok + 1 && d < w.length / 2) return 'check';
  const [short, long] = g.length < w.length ? [g, w] : [w, g];
  return short.length >= 3 && long.startsWith(short) ? 'check' : 'wrong'; // Leo for Leonardo
}

function compare(given, want, strict) {
  const bare = (s) => s.replace(/^an? (?=.)/, '');
  if (given === want || squash(given) === squash(want) || bare(given) === want || given === bare(want)) return 'right';
  const gt = given.split(' '), wt = want.split(' ');
  // Apollo 13 isn't Apollo 11. But "Elizabeth" for "Elizabeth II" is one to ask about.
  if (digits(given) !== digits(want)) return !digits(given) && squash(given) === squash(want.replace(/\d+/g, '')) ? 'check' : 'wrong';
  let best = 'wrong';
  if (gt.length === wt.length) {
    const words = gt.map((g, i) => compareWord(g, wt[i]));
    best = words.reduce(worse);
    // On its own, a short word that only sounds right isn't enough (Cook, Coke), nor is a stray s (Alien, Aliens).
    if (best === 'close' && wt.length === 1 && (want.length < 5 || given + 's' === want || want + 's' === given)) best = 'check';
  }
  if (best === 'close') return strict ? 'check' : 'close';
  if (best === 'check') return best;
  const g = squash(given), w = squash(want);
  if (w.length >= 8 && distance(g, w) <= 2) return 'check';
  const has = (list, t) => list.some((x) => RANK[compareWord(x, t)] >= 2);
  if (w.length >= 3 && wt.every((t) => has(gt, t))) return 'check'; // "River Thames" for "Thames", or "Paris or Rome"
  if (gt.some((t) => t.length >= 4) && gt.every((t) => has(wt, t))) return 'check'; // "Shakespeare" for "William Shakespeare"
  if (g.length >= 5 && (w.endsWith(g) || w.startsWith(g))) return 'check'; // "Di Caprio"
  return 'wrong';
}

export function markText(answer, accepted, strict = false) {
  const given = norm(answer);
  if (!given) return 'blank';
  let best = 'wrong';
  for (const raw of accepted) {
    const want = norm(raw);
    if (!want) continue;
    const got = compare(given, want, strict);
    if (got === 'right') return got;
    if (RANK[got] > RANK[best]) best = got;
  }
  return best;
}

const SCALE = table({ hundred: 100, k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, bn: 1e9, b: 1e9, billion: 1e9, trillion: 1e12, tn: 1e12 });

// `target` is the right answer. A bare "m" only means million when the answer is
// that sort of size; otherwise "828 m" is a height.
export function parseNumber(s, target = 0) {
  if (typeof s === 'number') return Number.isFinite(s) ? s : null;
  let t = plain(s).trim();
  if (/^(none|nil|nought|naught)$/.test(t)) return 0;
  t = t.replace(/\ba half\b/g, 'half').replace(/^half$/, '0.5').replace(/(^|\s)(\d+)\s*\/\s*(\d+)(?=\s|$)/g, (m, a, n, k) => (Number(k) ? `${a}${n / k}` : m));
  t = joinNumbers(t.split(/[\s-]+(?=[a-z])|\s+/).filter(Boolean)).join(' ').replace(/(\d+) and half\b/g, '$1.5');
  t = t.replace(/(\d)[, ](?=\d{3}(\D|$))/g, '$1').replace(/(\d),(?=\d)/g, '$1.');
  const all = [...t.matchAll(/(minus\s+|[-−])?(\d+(?:\.\d+)?|\.\d+)\s*([a-z]+)?/g)];
  if (all.length !== 1) return null;
  const [, sign, num, unit] = all[0];
  return Number(num) * (sign ? -1 : 1) * (unit && unit.length <= 2 && Math.abs(target) < 1e5 ? 1 : SCALE[unit] ?? 1);
}

export const isBlank = (q, a) => {
  if (a === null || a === undefined || a === '') return true;
  if (q.type === 'list') return !Array.isArray(a) || a.every((x) => !norm(x));
  if (q.type === 'order') return !Array.isArray(a) || a.length === 0;
  if (q.type === 'text' || q.type === 'number') return !norm(a);
  return false;
};

export const maxPoints = (q) => (q.type === 'list' ? q.points * q.count : q.points);

// Marks one answer on its own. "Nearest wins" needs the whole room, so the
// engine finishes those off. `perm` is the shuffled order teams were shown.
export function mark(q, a, perm) {
  if (isBlank(q, a)) return { st: 'blank', pts: 0 };
  const full = maxPoints(q);
  if (q.type === 'choice') return a === q.correct ? { st: 'right', pts: full } : { st: 'wrong', pts: 0 };
  if (q.type === 'text') {
    const st = markText(a, q.accept, q.strict);
    return { st, pts: st === 'right' || st === 'close' ? full : 0 };
  }
  if (q.type === 'number') {
    const n = parseNumber(a, q.value);
    if (n === null) return { st: 'check', pts: 0 };
    if (q.mode === 'nearest') return { st: 'wrong', pts: 0, off: Math.abs(n - q.value) };
    const ok = Math.abs(n - q.value) <= (q.tolerance || 0) + 1e-9;
    return ok ? { st: 'right', pts: full } : { st: 'wrong', pts: 0 };
  }
  if (q.type === 'order') {
    const ok = a.length === q.items.length && a.every((shown, i) => perm[shown] === i);
    return ok ? { st: 'right', pts: full } : { st: 'wrong', pts: 0 };
  }
  if (q.type === 'list') {
    const used = new Set();
    let hits = 0, unsure = 0, slips = 0;
    const given = a.slice(0, q.count).filter((x) => norm(x));
    const verdicts = given.map((x) => q.items.map((variants) => markText(x, variants, q.strict)));
    // Firm matches claim their item before doubtful ones get a look in.
    for (const want of ['right', 'close', 'check']) {
      verdicts.forEach((v, gi) => {
        if (v.done) return;
        const i = v.findIndex((s, k) => s === want && !used.has(k));
        if (i < 0) return;
        used.add(i); v.done = true;
        if (want === 'check') unsure++; else hits++;
        if (want === 'close') slips++;
      });
    }
    const pts = hits * q.points;
    if (unsure) return { st: 'check', pts };
    if (!hits) return { st: 'wrong', pts: 0 };
    if (hits < q.count) return { st: 'part', pts };
    return { st: slips ? 'close' : 'right', pts };
  }
  return { st: 'check', pts: 0 };
}

// What a team's answer looks like to a person.
export function showAnswer(q, a, perm) {
  if (isBlank(q, a)) return '';
  if (q.type === 'choice') return q.options[a] ?? '';
  if (q.type === 'order') return a.map((i) => q.items[perm[i]]).join(', ');
  if (q.type === 'list') return a.filter((x) => norm(x)).join(', ');
  return String(a);
}

// The right answer, as read out.
export function rightAnswer(q) {
  if (q.type === 'choice') return q.options[q.correct];
  if (q.type === 'text') return q.accept[0];
  if (q.type === 'number') return `${q.value.toLocaleString('en-GB', { useGrouping: Math.abs(q.value) >= 10000, maximumFractionDigits: 6 })}${q.unit ? ' ' + q.unit : ''}`;
  if (q.type === 'order') return q.items.join(', ');
  return q.items.map((v) => v[0]).join(', ');
}

// Teams that wrote the same thing are marked together, so one tap settles all of them.
export function groupKey(q, a) {
  if (isBlank(q, a)) return '';
  if (q.type === 'choice') return String(a);
  if (q.type === 'number') { const n = parseNumber(a, q.value); return n === null ? 'x' + norm(a) : 'n' + n; }
  if (q.type === 'list') return a.map(norm).filter(Boolean).sort().join('|');
  if (q.type === 'order') return a.join('-');
  return norm(a);
}
