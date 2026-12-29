// Marking rules. Pure functions: no storage, no clock, no network.
//
// Every answer comes out as one of:
//   right  full marks, exact match after tidying
//   close  full marks, small spelling slip. Shown to the quizmaster so it can be undone
//   check  no marks yet. Plausible, but a person should decide
//   part   some of a list was right
//   wrong / blank

// No prototype on lookup tables: a team is free to answer "constructor".
const table = (o) => Object.assign(Object.create(null), o);

const NUMBER_WORDS = table(Object.fromEntries(
  ('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen ' +
   'fifteen sixteen seventeen eighteen nineteen twenty').split(' ').map((w, i) => [w, String(i)])
));
Object.assign(NUMBER_WORDS, {
  thirty: '30', forty: '40', fifty: '50', sixty: '60', seventy: '70', eighty: '80', ninety: '90',
  first: '1st', second: '2nd', third: '3rd', fourth: '4th', fifth: '5th', sixth: '6th',
  seventh: '7th', eighth: '8th', ninth: '9th', tenth: '10th',
});

// "twenty two" and "twenty-two" are 22. Runs before single words are swapped.
const UNITS = 'one|two|three|four|five|six|seven|eight|nine';
const TENS = 'twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety';
const joinTens = (t) => t.replace(new RegExp(`\\b(${TENS})[ -]?(${UNITS})\\b`, 'g'), (_, a, b) => String(Number(NUMBER_WORDS[a]) + Number(NUMBER_WORDS[b])));

export function norm(s) {
  let t = String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  t = t.replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/œ/g, 'oe').replace(/ł/g, 'l');
  t = t.replace(/&/g, ' and ').replace(/['’‘`.]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const words = joinTens(t).split(' ').filter(Boolean).map((w) => NUMBER_WORDS[w] ?? w);
  if (words.length > 1 && ['the', 'a', 'an'].includes(words[0])) words.shift();
  return words.join(' ');
}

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

// How many slips are forgiven outright. Short words get none, because one
// letter is the difference between Monet and Manet, or Iran and Iraq.
const forgiven = (len) => (len <= 5 ? 0 : len <= 9 ? 1 : 2);

const sameWord = (a, b) => a === b || (Math.min(a.length, b.length) >= 6 && distance(a, b) <= 1);

const RANK = { right: 3, close: 2, check: 1, wrong: 0 };

export function markText(answer, accepted, strict = false) {
  const given = norm(answer);
  if (!given) return 'blank';
  let best = 'wrong';
  const raise = (s) => { if (RANK[s] > RANK[best]) best = s; };
  for (const raw of accepted) {
    const want = norm(raw);
    if (!want) continue;
    if (given === want || squash(given) === squash(want)) return 'right';
    if (digits(given) !== digits(want)) continue; // Apollo 11 is never a typo of Apollo 13
    const g = squash(given), w = squash(want);
    const d = distance(g, w);
    if (!strict && d <= forgiven(w.length) && g[0] === w[0]) raise('close');
    else if (w.length >= 3 && d <= forgiven(w.length) + 1 && d < w.length / 2) raise('check');
    const gt = given.split(' '), wt = want.split(' ');
    const inGiven = (t) => gt.some((x) => sameWord(x, t));
    const inWant = (t) => wt.some((x) => sameWord(x, t));
    // "River Thames" for "Thames", or a scattergun "Paris or Rome"
    if (w.length >= 3 && wt.every(inGiven)) raise('check');
    // "Shakespeare" for "William Shakespeare"
    if (wt.length > 1 && gt.every(inWant) && sameWord(gt.at(-1), wt.at(-1)) && gt.at(-1).length >= 3) raise('check');
  }
  return best;
}

const SCALE = table({ k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, bn: 1e9, b: 1e9, billion: 1e9, trillion: 1e12, tn: 1e12 });

// `target` is the right answer. A bare "m" only means million when the answer is
// that sort of size; otherwise "828 m" is a height.
export function parseNumber(s, target = 0) {
  if (typeof s === 'number') return Number.isFinite(s) ? s : null;
  let t = joinTens(String(s ?? '').toLowerCase().trim());
  t = t.replace(/\b[a-z]+\b/g, (w) => (/^\d+$/.test(NUMBER_WORDS[w] ?? '') ? NUMBER_WORDS[w] : w));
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
