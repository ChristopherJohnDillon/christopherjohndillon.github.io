// Practice teams, for rehearsing a quiz before anyone turns up.
export const BOT_NAMES = ['Quizzy Rascal', 'The Quizzard of Oz', 'Les Quizerables', 'Agatha Quiztie', 'Universally Challenged', 'Bottom of the League'];

const DUD = ['Not a clue', 'Belgium', 'Is it a badger?', 'Phil Collins', '1066', 'We were at the bar'];
const roll = () => Math.random();
const any = (a) => a[Math.floor(roll() * a.length)];

function typo(s) {
  if (s.length < 5) return s;
  const i = 1 + Math.floor(roll() * (s.length - 3));
  return s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2);
}

// `skill` runs from 0 to 1. Good teams still mistype; bad teams still get lucky.
export function practiceAnswer(q, skill, perm) {
  const knows = roll() < skill;
  if (q.type === 'choice') return knows ? q.correct : Math.floor(roll() * q.options.length);
  if (q.type === 'text') {
    if (!knows) return roll() < 0.25 ? '' : any(DUD);
    const a = any(q.accept), words = a.split(' ');
    if (roll() < 0.2) return typo(a);
    return words.length > 1 && roll() < 0.25 ? words.at(-1) : a;
  }
  if (q.type === 'number') {
    if (knows && q.mode !== 'nearest') return String(q.value);
    return String(Math.round(q.value * (1 + (roll() - 0.5) * (1.4 - skill))));
  }
  if (q.type === 'list') return q.items.slice().sort(() => roll() - 0.5).slice(0, q.count).map((v) => (roll() < skill ? any(v) : any(DUD)));
  const right = q.items.map((_, i) => perm.indexOf(i));
  if (!knows) right.sort(() => roll() - 0.5);
  return right;
}
