// Runs whole quiz nights against the real server over HTTP and WebSockets.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { serve } from '../src/node.js';

let srv, base, admin, clock = 0;
const realNow = Date.now;
before(async () => {
  srv = await serve({ port: 0, host: '127.0.0.1', file: ':memory:', setupCode: 'test-setup-code', hashRounds: 1000, quiet: true, maxUpload: 3e6 });
  srv.app.engine.now = () => realNow() + clock;
  base = `http://127.0.0.1:${srv.port}`;
});
after(() => srv.close());

async function raw(action, data, token) {
  const r = await fetch(base + '/api/call', { method: 'POST', headers: token ? { authorization: 'Bearer ' + token } : {}, body: JSON.stringify({ action, data }) });
  return { status: r.status, ...(await r.json()) };
}
async function call(action, data, token) {
  const r = await raw(action, data, token);
  if (r.error) throw new Error(r.error);
  return r.ok;
}
const act = (id, op, more) => call('game.act', { id, op, ...more }, admin);
const host = (id) => call('game.view', { id }, admin);

test('setup needs the code, happens once, and then you sign in', async () => {
  assert.equal((await call('info')).needsSetup, true);
  assert.match((await raw('setup', { name: 'Chris', password: 'password1', code: 'nope' })).error, /setup code/);
  await call('setup', { name: 'Chris', password: 'password1', code: 'test-setup-code' });
  assert.match((await raw('setup', { name: 'Eve', password: 'password1', code: 'test-setup-code' })).error, /already/);
  assert.equal((await raw('login', { name: 'chris', password: 'wrong' })).status, 400);
  admin = (await call('login', { name: 'chris', password: 'password1' })).token;
});

test('nothing private works without signing in', async () => {
  for (const a of ['q.list', 'quiz.list', 'game.list', 'users.list', 'game.create', 'quiz.export']) assert.equal((await raw(a, {})).status, 401, a);
  assert.equal((await raw('constructor', {})).status, 404);
  assert.equal((await fetch(base + '/api/media', { method: 'POST', body: 'x' })).status, 401);
});

test('a quizmaster can run quizzes but not manage people', async () => {
  await call('users.add', { name: 'Quizmaster', password: 'password2' }, admin);
  const { token } = await call('login', { name: 'Quizmaster', password: 'password2' });
  assert.ok(Array.isArray(await call('quiz.list', {}, token)));
  assert.equal((await raw('users.list', {}, token)).status, 403);
  assert.equal((await raw('users.add', { name: 'x', password: 'password3', role: 'admin' }, token)).status, 403);
});

test('repeated wrong passwords are slowed down', async () => {
  for (let i = 0; i < 8; i++) await raw('login', { name: 'nobody', password: 'x' });
  assert.equal((await raw('login', { name: 'nobody', password: 'x' })).status, 429);
});

const q = (o) => call('q.save', { q: o }, admin);

test('a full night: joining, locking, marking, joker, tie-break, podium', async () => {
  const q1 = await q({ type: 'text', text: 'Shortest day?', accept: ['Jupiter'], fact: 'SECRETFACT' });
  const q2 = await q({ type: 'choice', text: 'Boole city?', options: ['Dublin', 'Cork'], correct: 1 });
  const q3 = await q({ type: 'text', text: 'Painter?', accept: ['Monet'], points: 2 });
  const q4 = await q({ type: 'order', text: 'Order', items: ['one', 'two', 'three'] });
  const tb = await q({ type: 'number', text: 'Tower?', value: 330, mode: 'nearest' });
  const quiz = await call('quiz.save', { quiz: { title: 'Test', joker: true, rounds: [
    { title: 'R1', show: 'step', lock: 'round', questions: [q1.id, q2.id] },
    { title: 'R2', show: 'step', lock: 'question', seconds: 20, questions: [q3.id, q4.id] },
    { title: 'TB', lock: 'question', tiebreak: true, questions: [tb.id] },
  ] } }, admin);
  const { id, code } = await call('game.create', { quiz: quiz.id }, admin);

  const A = (await call('join', { code: code.toLowerCase(), name: 'Alphas' })).token;
  const B = (await call('join', { code, name: 'Betas' })).token;
  const C = (await call('join', { code, name: 'constructor' })).token;
  assert.match((await raw('join', { code, name: 'the ALPHAS' })).error, /Another team/);
  const state = (t) => call('state', {}, t);

  // Rejoin from a second phone
  const pin = (await state(A)).me.pin;
  assert.match((await raw('rejoin', { code, name: 'Alphas', pin: 'xxxx' })).error, /PIN/);
  assert.equal((await call('rejoin', { code, name: 'alphas', pin })).token, A);

  // Joker on round 2
  const r2 = (await state(B)).me.joker.can.find((r) => r.title === 'R2');
  await call('joker', { round: r2.id }, B);

  assert.match((await raw('answer', { q: q1.id, a: 'x' }, A)).error, /closed/);
  await act(id, 'next'); // intro
  await act(id, 'next'); // question 1
  const leak = JSON.stringify([await state(A), await call('screen', { code })]);
  for (const secret of ['Jupiter', 'SECRETFACT', 'Boole city', '"correct"', '"accept"', '"Monet"']) assert.ok(!leak.includes(secret), `leaked ${secret}`);

  await call('answer', { q: q1.id, a: 'Jupiter' }, A);
  await call('answer', { q: q1.id, a: 'Jupitre' }, B);
  await call('answer', { q: q1.id, a: 'constructor' }, C);
  assert.match((await raw('answer', { q: q2.id, a: 1 }, A)).error, /closed/, 'cannot answer ahead');
  await act(id, 'next', { label: 'Show question 2' });
  await act(id, 'next', { label: 'Show question 2' }); // double tap does nothing
  assert.equal((await host(id)).phase, 'question');
  await call('answer', { q: q2.id, a: 1 }, A);
  await call('answer', { q: q2.id, a: 0 }, B);
  await call('answer', { q: q1.id, a: 'jupiter' }, B); // still editable
  await act(id, 'next'); // close
  assert.match((await raw('answer', { q: q1.id, a: 'Mars' }, A)).error, /closed/);
  assert.ok(!JSON.stringify(await state(A)).includes('Jupiter"') || (await state(A)).me.answers[q1.id] === 'Jupiter');
  await act(id, 'next'); // reveal 1
  assert.equal((await state(A)).me.mark.pts, 1);
  assert.equal((await state(A)).reveal.right, 'Jupiter');
  await act(id, 'next'); await act(id, 'next'); // reveal 2, scores
  let v = await state(A);
  assert.deepEqual(v.table.map((t) => [t.name, t.total]), [['Alphas', 2], ['Betas', 1], ['constructor', 0]]);

  // Round 2: question lock and the clock
  await act(id, 'next');
  assert.match((await raw('joker', { round: null }, B)).error ?? 'ok', /ok/); // may still change before it starts
  await call('joker', { round: r2.id }, B);
  await act(id, 'next');
  assert.match((await raw('joker', { round: null }, B)).error, /played/);
  await call('answer', { q: q3.id, a: 'Manet' }, A);
  await call('answer', { q: q3.id, a: 'Monet' }, B);
  clock += 20_500; // clock has run out, but the answer was in flight
  await call('answer', { q: q3.id, a: 'manet' }, C);
  clock += 2_000;
  assert.match((await raw('answer', { q: q3.id, a: 'Monet' }, C)).error, /closed/);
  srv.app.engine.tick();
  assert.equal((await host(id)).shut, true);
  await act(id, 'next');
  v = await state(A);
  const shown = v.questions.find((x) => x.id === q4.id).items;
  assert.notDeepEqual(shown, ['one', 'two', 'three'], 'shuffled');
  await call('answer', { q: q4.id, a: ['one', 'two', 'three'].map((x) => shown.indexOf(x)) }, A);
  await act(id, 'next'); await act(id, 'next'); // lock, close
  let h = await host(id);
  assert.equal(h.phase, 'marking');
  assert.equal(h.toCheck, 1);
  const manet = h.sheet.questions[0].groups.find((g) => g.st === 'check');
  assert.equal(manet.teams.length, 2, 'same answer is one decision');
  await act(id, 'override', { q: q3.id, key: 'a:' + manet.key, pts: 0 });
  h = await host(id);
  assert.equal(h.toCheck, 0);
  // Alphas 2 + 0 + 1 = 3, Betas 1 + (2 doubled) = 5. Give Alphas two points to force a tie.
  await act(id, 'adjust', { team: h.teams.find((t) => t.name === 'Alphas').id, pts: 2, why: 'Best name' });
  await act(id, 'scores');
  h = await host(id);
  assert.deepEqual(h.standings.map((t) => [t.name, t.total, t.rank]), [['Alphas', 5, 1], ['Betas', 5, 1], ['constructor', 0, 3]]);
  assert.equal(h.next, 'Start the tie-break');
  await act(id, 'next'); await act(id, 'next');
  await call('answer', { q: tb.id, a: '300' }, A);
  await call('answer', { q: tb.id, a: '331 m' }, B);
  await act(id, 'next'); await act(id, 'next'); await act(id, 'next'); await act(id, 'next'); // lock, close, reveal, result
  v = await state(A);
  assert.equal(v.phase, 'final');
  assert.ok(v.table.every((t) => t.hidden), 'podium is hidden until revealed');
  await act(id, 'next'); await act(id, 'next'); await act(id, 'next');
  v = await state(A);
  assert.deepEqual(v.table.map((t) => t.name), ['Betas', 'Alphas', 'constructor']);
  const csv = await call('game.csv', { id }, admin);
  assert.match(csv.scores, /^Rank,Team,R1,R2,Adjustments,Total/);
  assert.match(csv.answers, /by hand/);
  await act(id, 'next');
  assert.equal((await host(id)).next, null);
});

test('with no tie, the tie-break is skipped', async () => {
  const quiz = await call('quiz.sample', {}, admin);
  const { id, code } = await call('game.create', { quiz: quiz.id }, admin);
  const { token } = await call('join', { code, name: 'Solo' });
  let seen = 0;
  for (let i = 0; i < 120; i++) {
    const h = await host(id);
    if (h.phase === 'final') break;
    if (h.phase === 'question' && !seen++) await call('answer', { q: (await call('state', {}, token)).questions[0].id, a: 'Jupiter' }, token);
    await act(id, 'next', { label: h.next });
  }
  const h = await host(id);
  assert.equal(h.phase, 'final');
  assert.equal(h.standings[0].total, 1);
  assert.equal(h.standings[0].perRound.length, 5); // four rounds and the dingbats
});

test('practice teams get through the sample quiz with believable scores', async () => {
  const quiz = await call('quiz.sample', {}, admin);
  const { id } = await call('game.create', { quiz: quiz.id }, admin);
  await act(id, 'practice');
  for (let i = 0; i < 120; i++) { const h = await host(id); if (h.phase === 'final' && h.done) break; await act(id, 'next', { label: h.next }); }
  const totals = (await host(id)).standings.map((s) => s.total);
  assert.equal(totals.length, 6);
  assert.ok(Math.max(...totals) > 8 && Math.min(...totals) < Math.max(...totals), String(totals));
});

test('live updates reach phones, and only their own answers', async () => {
  const quiz = await call('quiz.sample', {}, admin);
  const { id, code } = await call('game.create', { quiz: quiz.id }, admin);
  const A = (await call('join', { code, name: 'Alphas' })).token, B = (await call('join', { code, name: 'Betas' })).token;
  const listen = (sub) => new Promise((resolve) => {
    const ws = new WebSocket(base.replace('http', 'ws') + '/api/live'), got = [];
    ws.on('open', () => ws.send(JSON.stringify({ sub })));
    ws.on('message', (m) => { got.push(JSON.parse(m).view); if (got.length === 1) resolve({ ws, got }); });
  });
  const a = await listen({ role: 'team', token: A }), b = await listen({ role: 'team', token: B }), h = await listen({ role: 'host', id, token: admin }), s = await listen({ role: 'screen', code });
  const bad = await listen({ role: 'host', id, token: 'forged' });
  assert.deepEqual(bad.got[0], { gone: true });
  await act(id, 'next'); await act(id, 'next');
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(a.got.at(-1).phase, 'question');
  const before = b.got.length;
  await call('answer', { q: a.got.at(-1).questions[0].id, a: 'Saturn' }, A);
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(Object.values(a.got.at(-1).me.answers)[0], 'Saturn');
  assert.equal(b.got.length, before, 'other teams hear nothing');
  assert.ok(!JSON.stringify(s.got).includes('Saturn'));
  assert.ok(JSON.stringify(h.got.at(-1)).includes('Saturn'));
  for (const x of [a, b, h, s, bad]) x.ws.close();
});

test('uploads: real media only, served with ranges', async () => {
  const send = (body) => fetch(base + '/api/media', { method: 'POST', headers: { authorization: 'Bearer ' + admin }, body });
  assert.equal((await send('<svg onload=alert(1)>')).status, 415);
  assert.equal((await send(new Uint8Array(3.1e6))).status, 413);
  const png = new Uint8Array(2.5e6).map((_, i) => i % 251); png.set([0x89, 0x50, 0x4e, 0x47]);
  const { src, kind } = await (await send(png)).json();
  assert.equal(kind, 'image');
  const url = base + '/media/' + src.slice(2);
  assert.deepEqual(new Uint8Array(await (await fetch(url)).arrayBuffer()), png);
  const part = await fetch(url, { headers: { range: 'bytes=1048570-1048585' } });
  assert.equal(part.status, 206);
  assert.deepEqual(new Uint8Array(await part.arrayBuffer()), png.slice(1048570, 1048586));
});

test('pages are served, and nothing outside the web folder', async () => {
  assert.equal((await fetch(base + '/config.js')).status, 200);
  for (const p of ['/../package.json', '/%2e%2e/package.json', '/..%2fpackage.json']) assert.equal((await fetch(base + p)).status, 404, p);
});

test('CSV import', async () => {
  const csv = 'type,question,answer,options,points\n,"Capital of France, please?",Paris,,2\n,Pick one,Cork,Dublin|Cork,\nnumber,Keys?,88,,\nlist,Two colours,red|blue|green,2,\n';
  assert.equal((await call('q.csv', { csv }, admin)).added.length, 4);
  assert.match((await raw('q.csv', { csv: 'question,answer,options\nBad,X,A|B' }, admin)).error, /Row 2/);
});

test('60 teams answering at once', async () => {
  const quiz = await call('quiz.sample', {}, admin);
  const { id, code } = await call('game.create', { quiz: quiz.id }, admin);
  const tokens = [];
  for (let i = 0; i < 60; i++) tokens.push((await call('join', { code, name: 'Team ' + i })).token);
  await act(id, 'next'); await act(id, 'next');
  const qid = (await call('state', {}, tokens[0])).questions[0].id;
  const t = performance.now();
  await Promise.all(tokens.map((k) => call('answer', { q: qid, a: 'Jupiter' }, k)));
  const ms = performance.now() - t;
  await act(id, 'close');
  assert.equal((await host(id)).sheet.questions[0].groups.find((g) => g.st === 'right').teams.length, 60);
  assert.ok(ms < 3000, `${ms} ms`);
  console.log(`# 60 answers in ${Math.round(ms)} ms`);
});

test('an all-night round stays open beside the others until it is closed', async () => {
  const main = await q({ type: 'text', text: 'Main?', accept: ['Yes'] }), two = await q({ type: 'text', text: 'Second?', accept: ['Yes'] });
  const d1 = await q({ type: 'text', text: 'Ding one', accept: ['Tricycle'], media: { src: 'demo/ding-5.png', kind: 'image', phones: false } });
  const d2 = await q({ type: 'text', text: 'Ding two', accept: ['Man overboard'] });
  const tb = await q({ type: 'number', text: 'TB', value: 5, mode: 'nearest' });
  const quiz = await call('quiz.save', { quiz: { title: 'Side', joker: true, rounds: [
    { title: 'Dingbats', side: true, questions: [d1.id, d2.id] }, { title: 'TB', tiebreak: true, lock: 'question', questions: [tb.id] },
    { title: 'One', questions: [main.id] }, { title: 'Two', questions: [two.id] },
  ] } }, admin);
  const { id, code } = await call('game.create', { quiz: quiz.id }, admin);
  const A = (await call('join', { code, name: 'A team' })).token, B = (await call('join', { code, name: 'B team' })).token;
  let v = await call('state', {}, A);
  assert.equal(v.of, 2);
  assert.equal(v.sides[0].questions.length, 2, 'open from the lobby');
  assert.ok(v.sides[0].questions[0].media, 'pictures always reach phones in an all-night round');
  assert.ok(!JSON.stringify(v).includes('Tricycle'));
  assert.ok(!v.me.joker.can.some((r) => r.title === 'Dingbats'));
  await call('answer', { q: d1.id, a: 'tricycle' }, A);
  await act(id, 'next'); await act(id, 'next'); // round one, question one
  await call('answer', { q: main.id, a: 'Yes' }, B);
  await call('answer', { q: d2.id, a: 'overboard' }, A); // both open at once
  await act(id, 'next'); await act(id, 'scores');
  assert.deepEqual((await host(id)).standings.map((t) => t.total), [1, 0], 'not counted yet');
  assert.equal((await host(id)).next, 'Start round 2');

  // Close it on a clock, mid-round, and mark it early
  await act(id, 'next'); await act(id, 'next');
  const rid = (await host(id)).sides[0].id;
  await act(id, 'side', { round: rid, to: 'open', seconds: 60 });
  clock += 63_000; srv.app.engine.tick();
  let h = await host(id);
  assert.equal(h.phase, 'question', 'the main round carries on');
  assert.equal(h.sides[0].st, 'closed');
  assert.equal(h.sides[0].toCheck, 1);
  assert.match((await raw('answer', { q: d1.id, a: 'x' }, A)).error, /closed/);
  const sheet = await call('game.sheet', { id, round: h.sides[0].i }, admin);
  await act(id, 'override', { q: d2.id, key: 'a:' + sheet.questions[1].groups.find((g) => g.st === 'check').key, pts: 0 });
  await act(id, 'close'); await act(id, 'scores');

  // It has to be gone through before the result, and can push things into a tie-break
  h = await host(id);
  assert.equal(h.next, 'Mark Dingbats');
  await act(id, 'next');
  v = await call('state', {}, A);
  assert.equal(v.round.title, 'Dingbats');
  await act(id, 'back'); assert.equal((await host(id)).next, 'Mark Dingbats');
  await act(id, 'next'); await act(id, 'next');
  assert.equal((await call('state', {}, A)).reveal.right, 'Tricycle');
  await act(id, 'next'); await act(id, 'next');
  h = await host(id);
  assert.deepEqual(h.standings.map((t) => t.total), [1, 1]);
  assert.equal(h.next, 'Start the tie-break');
  assert.match((await call('game.csv', { id }, admin)).scores, /Dingbats/);
});

test('an all-night round left open is closed before the result', async () => {
  const quiz = await call('quiz.sample', {}, admin);
  const { id } = await call('game.create', { quiz: quiz.id }, admin);
  await act(id, 'practice');
  const labels = [];
  for (let i = 0; i < 150; i++) { const h = await host(id); if (h.phase === 'final') break; labels.push(h.next); await act(id, 'next', { label: h.next }); }
  assert.ok(labels.indexOf('Close Dingbats') > 0 && labels.indexOf('Mark Dingbats') === labels.indexOf('Close Dingbats') + 1, labels.join());
});
