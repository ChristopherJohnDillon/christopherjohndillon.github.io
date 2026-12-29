import test from 'node:test';
import assert from 'node:assert/strict';
import { markText, parseNumber, mark, norm } from '../web/engine/marking.js';

const cases = [
  // [given, accepted, expected]
  ['Jupiter', ['Jupiter'], 'right'], ['jupiter ', ['Jupiter'], 'right'], ['the beatles', ['Beatles'], 'right'],
  ['Beatles', ['The Beatles'], 'right'], ['fur elise', ['Für Elise'], 'right'], ['Simon & Garfunkel', ['Simon and Garfunkel'], 'right'],
  ['USA', ['U.S.A.'], 'right'], ['Seven', ['7'], 'right'], ['Catch twenty two', ['Catch-22'], 'right'], ['spider man', ['Spider-Man'], 'right'], ['oreilly', ['O’Reilly'], 'right'],
  ['Shakespere', ['Shakespeare'], 'close'], ['Tungstne', ['Tungsten'], 'close'], ['Botswanna', ['Botswana'], 'close'],
  // Classic traps: these must never score by themselves.
  ['Manet', ['Monet'], 'check'], ['Iraq', ['Iran'], 'check'], ['Austria', ['Australia'], 'check'], ['Slovenia', ['Slovakia'], 'check'],
  ['Zambia', ['Gambia'], 'check'], ['Nigeria', ['Niger'], 'wrong'], ['Henry 7', ['Henry 8'], 'wrong'], ['Apollo 13', ['Apollo 11'], 'wrong'],
  ['Mars', ['Jupiter'], 'wrong'], ['', ['Jupiter'], 'blank'], ['???', ['Jupiter'], 'blank'],
  ['Shakespeare', ['William Shakespeare'], 'check'], ['William', ['William Shakespeare'], 'wrong'],
  ['River Thames', ['Thames'], 'check'], ['Paris or Rome', ['Paris'], 'check'],
  ['constructor', ['Jupiter'], 'wrong'], ['__proto__', ['Jupiter'], 'wrong'],
  ['東京', ['東京'], 'right'], ['Киев', ['Киев'], 'right'],
];
for (const [given, accepted, want] of cases) test(`“${given}” for “${accepted}” is ${want}`, () => assert.equal(markText(given, accepted), want));

test('strict spelling turns slips into a check', () => assert.equal(markText('Shakespere', ['Shakespeare'], true), 'check'));

test('numbers as people type them', () => {
  for (const [s, n, target] of [['88', 88], ['1,969', 1969], ['1 000 000', 1e6], ['£3.5m', 3.5e6, 3e6], ['3.5 million', 3.5e6, 3e6], ['828m', 828, 828], ['-4', -4], ['minus 4', -4], ['twelve', 12], ['Eighty-eight', 88], ['eighty eight', 88], ['330 metres', 330], ['3,5', 3.5], ['12%', 12], ['10 or 12', null], ['dunno', null], ['5 constructor', 5]]) assert.equal(parseNumber(s, target), n, s);
});

test('lists count each item once and take the firm matches first', () => {
  const q = { type: 'list', points: 1, count: 3, items: [['Helium'], ['Neon'], ['Argon'], ['Krypton']] };
  assert.deepEqual(mark(q, ['helium', 'Helium', 'neon']), { st: 'part', pts: 2 });
  assert.deepEqual(mark(q, ['helium', 'neon', 'argon']), { st: 'right', pts: 3 });
  assert.deepEqual(mark(q, ['helum', 'neon', 'argon']), { st: 'close', pts: 3 });
  assert.equal(mark(q, ['', '', '']).st, 'blank');
});

test('order is marked against what the team was shown', () => {
  const q = { type: 'order', points: 2, items: ['a', 'b', 'c'] }, perm = [2, 0, 1]; // shown c, a, b
  assert.equal(mark(q, [1, 2, 0], perm).st, 'right');
  assert.equal(mark(q, [0, 1, 2], perm).st, 'wrong');
  assert.equal(mark(q, [1, 2], perm).st, 'wrong');
});

test('norm keeps “The The” from vanishing', () => assert.equal(norm('The The'), 'the'));
