// The quiz engine. Everything that decides who can do what, what each screen
// may see, and who is winning. It keeps no state in memory that matters: each
// call reads from the store and writes back, so it runs the same in a
// long-lived server, a Worker that sleeps between questions, or a browser tab.
//
// The store is synchronous: get(key), put(key, value), del(key), list(prefix).

import { mark, isBlank, showAnswer, rightAnswer, groupKey, maxPoints, parseNumber, norm } from './marking.js';
import { QuizError, cleanQuestion, cleanQuiz, questionsFromCSV, toCSV } from './questions.js';
import { SAMPLE } from './sample.js';
import { practiceAnswer, BOT_NAMES } from './practice.js';

const GRACE = 1500;          // answers already in the air when the clock runs out still count
const ONLINE = 45_000;
const SESSION = 30 * 864e5;
const MAX_TEAMS = 150;
const PLACEHOLDER_CODE = 'choose-your-own-setup-code';

const fail = (m, code) => { throw new QuizError(m, code); };
const clone = (x) => JSON.parse(JSON.stringify(x));
const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
const id = () => hex(8);
const pick = (chars, n) => {
  let out = '';
  while (out.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) {
    if (out.length < n && b < 256 - (256 % chars.length)) out += chars[b % chars.length];
  }
  return out;
};
const enc = new TextEncoder();
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha256 = async (s) => toHex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const same = (a, b) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
async function pbkdf2(password, salt, rounds) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return toHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: rounds }, key, 256));
}

export class Engine {
  constructor({ store, now = Date.now, mode = 'server', setupCode = '', hashRounds = 100_000, publicUrl = '' }) {
    Object.assign(this, { store, now, mode, setupCode, hashRounds, publicUrl });
    this.onChange = () => {};
    this.connected = () => new Set(); // team ids with an open socket, supplied by the host
    this.seen = new Map();
    this.tries = new Map();
  }

  // ---------------------------------------------------------------- plumbing

  async call(action, p = {}, token = '', ip = '') {
    const find = (set) => (Object.hasOwn(set, action) ? set[action] : null);
    const [open, team, staff] = [find(this.#open()), find(this.#team()), find(this.#staff())];
    if (open) return open(p ?? {}, ip);
    if (team) return team(p ?? {}, this.#teamFrom(token));
    if (staff) {
      const user = await this.userFrom(token);
      if (!user) fail('Sign in to carry on.', 'auth');
      return staff(p ?? {}, user, token);
    }
    return fail('That isn’t something the quiz can do.', 'missing');
  }

  throttle(key, limit, windowMs) {
    const t = this.now();
    if (this.tries.size > 5000) this.tries.clear();
    const recent = (this.tries.get(key) || []).filter((x) => t - x < windowMs);
    if (recent.length >= limit) fail('Too many tries. Wait a few minutes and try again.', 'slow');
    recent.push(t);
    this.tries.set(key, recent);
  }

  async userFrom(token) {
    if (!token || token.startsWith('t.')) return null;
    const s = this.store.get('s:' + await sha256(token));
    if (!s || s.exp < this.now()) return null;
    return this.store.get('u:' + s.uid);
  }

  async #session(user) {
    const token = hex(32);
    this.store.put('s:' + await sha256(token), { uid: user.id, exp: this.now() + SESSION });
    for (const [k, s] of this.store.list('s:')) if (s.exp < this.now()) this.store.del(k);
    return { token, user: publicUser(user) };
  }

  async #newUser(name, password, role) {
    name = String(name ?? '').trim().slice(0, 40);
    if (!name) fail('Add a name.');
    if (String(password ?? '').length < 8) fail('Use a password of at least 8 characters.');
    const salt = hex(16);
    const hash = await pbkdf2(password, salt, this.hashRounds);
    if (this.users().some((u) => u.name.toLowerCase() === name.toLowerCase())) fail('That name is taken.');
    const user = { id: id(), name, role, salt, rounds: this.hashRounds, hash };
    this.store.put('u:' + user.id, user);
    return user;
  }

  users() { return this.store.list('u:').map(([, u]) => u); }
  game(gid) { return this.store.get('g:' + gid) || fail('That quiz night has gone.', 'missing'); }
  teams(gid) { return this.store.list(`t:${gid}:`).map(([, t]) => t).sort((a, b) => a.joined - b.joined); }
  gameByCode(code) {
    const c = String(code ?? '').toUpperCase().replace(/[^A-Z]/g, '');
    const gid = c.length === 4 && this.store.get('c:' + c);
    return gid ? this.store.get('g:' + gid) : null;
  }

  #teamFrom(token) {
    const [, gid, tid, secret] = String(token ?? '').split('.');
    const team = gid && tid && this.store.get(`t:${gid}:${tid}`);
    if (!team || !same(team.secret, secret ?? '')) fail('This phone isn’t in the quiz any more. Join again.', 'team');
    this.seen.set(tid, this.now());
    return team;
  }
  teamFrom(token) { try { return this.#teamFrom(token); } catch { return null; } }

  #saveGame(g) {
    this.store.put('g:' + g.id, g);
    // Running clocks are kept apart so ticking never has to read old quizzes.
    const clocks = Object.values(g.side).filter((s) => s.st === 'open' && s.ends).map((s) => s.ends);
    if (g.deadline && g.phase === 'question') clocks.push(g.deadline);
    if (clocks.length) this.store.put('d:' + g.id, { due: Math.min(...clocks) + GRACE });
    else this.store.del('d:' + g.id);
    this.onChange(g.id);
  }
  #saveTeam(t) { this.store.put(`t:${t.gid}:${t.id}`, t); this.onChange(t.gid); }

  // ------------------------------------------------------------------ anyone

  #open() {
    return {
      info: () => ({
        mode: this.mode, needsSetup: !this.users().length, publicUrl: this.publicUrl,
        setup: this.mode === 'demo' ? 'open' : this.#setupReady() ? 'code' : 'locked',
      }),
      setup: async (p, ip) => {
        if (this.users().length) fail('This quiz is already set up. Sign in instead.');
        if (this.mode !== 'demo') {
          if (!this.#setupReady()) fail('Set SETUP_CODE to at least 8 characters of your own, then reload.');
          this.throttle('setup:' + ip, 8, 6e5);
          if (!same(await sha256(String(p.code ?? '').trim()), await sha256(this.setupCode))) fail('That setup code doesn’t match.');
        }
        return this.#session(await this.#newUser(p.name, p.password, 'admin'));
      },
      login: async (p, ip) => {
        const name = String(p.name ?? '').trim().toLowerCase();
        this.throttle(`login:${ip}:${name}`, 8, 6e5);
        const u = this.users().find((x) => x.name.toLowerCase() === name);
        const hash = await pbkdf2(String(p.password ?? ''), u?.salt ?? 'x', u?.rounds ?? this.hashRounds);
        if (!u || !same(hash, u.hash)) fail('That name and password don’t match.');
        this.tries.delete(`login:${ip}:${name}`);
        return this.#session(u);
      },
      peek: (p) => {
        const g = this.gameByCode(p.code) || fail('No quiz has that code. Check the big screen.', 'missing');
        return { title: g.title, code: g.code, locked: g.locked };
      },
      screen: (p) => this.view(p.code, 'screen') || fail('No quiz has that code.', 'missing'),
      join: (p) => {
        const g = this.gameByCode(p.code) || fail('No quiz has that code. Check the big screen.', 'missing');
        if (g.locked) fail('The quizmaster has closed the door. Ask them to let you in.');
        const teams = this.teams(g.id);
        if (teams.length >= MAX_TEAMS) fail('This quiz is full.');
        const name = this.#teamName(p.name, teams);
        const t = this.#makeTeam(g, name);
        this.seen.set(t.id, this.now());
        this.#saveTeam(t);
        return { token: `t.${g.id}.${t.id}.${t.secret}`, code: g.code };
      },
      rejoin: (p) => {
        const g = this.gameByCode(p.code) || fail('No quiz has that code. Check the big screen.', 'missing');
        const t = this.teams(g.id).find((x) => norm(x.name) === norm(p.name));
        this.throttle(`pin:${g.id}:${norm(p.name)}`, 6, 6e5);
        if (!t || !same(t.pin, String(p.pin ?? '').trim())) fail('That team name and PIN don’t match. The PIN is on your team’s first phone.');
        this.seen.set(t.id, this.now());
        return { token: `t.${g.id}.${t.id}.${t.secret}`, code: g.code };
      },
    };
  }

  #setupReady() { return this.setupCode.length >= 8 && this.setupCode !== PLACEHOLDER_CODE; }
  #teamName(raw, teams, self) {
    const name = String(raw ?? '').replace(/\s+/g, ' ').trim().slice(0, 32);
    if (!norm(name) && !name) fail('Give your team a name.');
    const key = (s) => norm(s) || s;
    if (teams.some((t) => t.id !== self && key(t.name) === key(name))) fail('Another team has that name. If it’s yours, use your PIN to rejoin.');
    return name;
  }
  #makeTeam(g, name) {
    return { id: id(), gid: g.id, name, pin: pick('0123456789', 4), secret: hex(16), joined: this.now(), answers: {}, adjust: [], away: { n: 0, ms: 0 }, joker: null };
  }

  // ------------------------------------------------------------------- teams

  #team() {
    return {
      state: (p, t) => this.view(this.game(t.gid).code, 'team', t.id),
      answer: (p, t) => {
        const g = this.game(t.gid);
        const q = [...this.#openQuestions(g), ...this.#openSides(g)].find((x) => x.id === p.q);
        if (!q) fail('That question has closed.', 'closed');
        t.answers[q.id] = tidyAnswer(q, p.a);
        if (isBlank(q, t.answers[q.id])) delete t.answers[q.id];
        this.#saveTeam(t);
        return { ok: true };
      },
      joker: (p, t) => {
        const g = this.game(t.gid);
        if (!g.quiz.joker) fail('This quiz has no joker.');
        const played = g.quiz.rounds.findIndex((r) => r.id === t.joker);
        if (played >= 0 && g.phase !== 'lobby' && (played < g.at || (played === g.at && g.phase !== 'intro'))) fail('Your joker has been played.');
        if (p.round === null) t.joker = null;
        else {
          if (!this.#jokerRounds(g).some((r) => r.id === p.round)) fail('It’s too late to play your joker on that round.');
          t.joker = p.round;
        }
        this.#saveTeam(t);
        return { ok: true };
      },
      away: (p, t) => {
        const g = this.game(t.gid);
        if (g.phase !== 'question') return { ok: true };
        t.away.n += 1;
        t.away.ms += Math.min(36e5, Math.max(0, Number(p.ms) || 0));
        this.#saveTeam(t);
        return { ok: true };
      },
    };
  }

  #jokerRounds(g) {
    if (!g.quiz.joker) return [];
    const from = g.phase === 'lobby' ? 0 : g.phase === 'intro' ? g.at : g.at + 1;
    return g.quiz.rounds.filter((r, i) => i >= from && !r.tiebreak && !r.side);
  }

  // All-night rounds run beside the main one, so they keep their own state:
  // waiting, open, closed, then done once the answers have been gone through.
  #openSides(g) {
    return g.quiz.rounds.filter((r) => r.side && g.side[r.id].st === 'open' && !(g.side[r.id].ends && this.now() > g.side[r.id].ends + GRACE)).flatMap((r) => r.questions);
  }

  #openQuestions(g) {
    if (g.phase !== 'question') return [];
    const r = g.quiz.rounds[g.r];
    if (g.deadline && this.now() > g.deadline + GRACE) return [];
    if (r.show === 'all') return r.questions;
    if (r.lock === 'question') return g.shut ? [] : [r.questions[g.q]];
    return r.questions.slice(0, g.q + 1);
  }

  // ------------------------------------------------------------- quizmasters

  #staff() {
    const admin = (u) => u.role === 'admin' || fail('Only an admin can do that.', 'denied');
    return {
      me: (p, u) => ({ user: publicUser(u) }),
      logout: async (p, u, token) => { this.store.del('s:' + await sha256(token)); return { ok: true }; },
      password: async (p, u) => {
        this.throttle('pw:' + u.id, 8, 6e5);
        if (!same(await pbkdf2(String(p.old ?? ''), u.salt, u.rounds), u.hash)) fail('Your current password doesn’t match.');
        await this.#setPassword(u, p.password);
        return this.#session(u);
      },
      'users.list': (p, u) => { admin(u); return this.users().map(publicUser); },
      'users.add': async (p, u) => { admin(u); return publicUser(await this.#newUser(p.name, p.password, p.role === 'admin' ? 'admin' : 'quizmaster')); },
      'users.reset': async (p, u) => { admin(u); await this.#setPassword(this.store.get('u:' + p.id) || fail('No such person.'), p.password); return { ok: true }; },
      'users.remove': (p, u) => {
        admin(u);
        if (p.id === u.id) fail('You can’t remove yourself.');
        this.store.del('u:' + p.id);
        this.#signOutUser(p.id);
        return { ok: true };
      },

      'q.list': () => this.store.list('q:').map(([, q]) => q),
      'q.save': (p, u) => {
        const old = p.q?.id && this.store.get('q:' + p.q.id);
        const q = { ...cleanQuestion(p.q ?? {}), id: old?.id ?? id(), by: old?.by ?? u.name, made: old?.made ?? this.now(), asked: old?.asked ?? null };
        this.store.put('q:' + q.id, q);
        return q;
      },
      'q.delete': (p) => {
        for (const [k, z] of this.store.list('z:')) {
          if (!z.rounds.some((r) => r.questions.includes(p.id))) continue;
          z.rounds.forEach((r) => { r.questions = r.questions.filter((x) => x !== p.id); });
          this.store.put(k, z);
        }
        this.store.del('q:' + p.id);
        return { ok: true };
      },
      'q.csv': (p, u) => {
        const qs = questionsFromCSV(p.csv).map((q) => ({ ...q, id: id(), by: u.name, made: this.now(), asked: null }));
        qs.forEach((q) => this.store.put('q:' + q.id, q));
        return { added: qs.map((q) => q.id) };
      },

      'quiz.list': () => this.store.list('z:').map(([, z]) => ({
        id: z.id, title: z.title, rounds: z.rounds.length, questions: z.rounds.reduce((n, r) => n + r.questions.length, 0), edited: z.edited,
      })).sort((a, b) => b.edited - a.edited),
      'quiz.get': (p) => this.store.get('z:' + p.id) || fail('That quiz has gone.', 'missing'),
      'quiz.save': (p) => {
        const old = p.quiz?.id && this.store.get('z:' + p.quiz.id);
        const z = { ...cleanQuiz(p.quiz ?? {}), id: old?.id ?? id(), edited: this.now() };
        z.rounds.forEach((r) => { r.questions = r.questions.filter((x) => this.store.get('q:' + x)); });
        this.store.put('z:' + z.id, z);
        return z;
      },
      'quiz.copy': (p) => {
        const z = clone(this.store.get('z:' + p.id) || fail('That quiz has gone.', 'missing'));
        z.id = id(); z.title = `${z.title} copy`.slice(0, 80); z.edited = this.now();
        this.store.put('z:' + z.id, z);
        return z;
      },
      'quiz.delete': (p) => { this.store.del('z:' + p.id); return { ok: true }; },
      'quiz.export': (p) => {
        const z = this.store.get('z:' + p.id) || fail('That quiz has gone.', 'missing');
        return { format: 'boole-quiz-1', title: z.title, joker: z.joker, rounds: z.rounds.map((r) => ({ ...r, questions: r.questions.map((x) => this.store.get('q:' + x)).filter(Boolean) })) };
      },
      'quiz.import': (p, u) => this.#importQuiz(p.data, u),
      'quiz.sample': (p, u) => this.#importQuiz(SAMPLE, u),

      'game.list': () => this.store.list('g:').map(([, g]) => ({ id: g.id, code: g.code, title: g.title, phase: g.phase, ended: g.ended, created: g.created, teams: this.teams(g.id).length })).sort((a, b) => b.created - a.created),
      'game.create': (p, u) => this.#createGame(p.quiz, u),
      'game.view': (p) => this.hostView(this.game(p.id)),
      'game.act': (p) => this.#act(this.game(p.id), p),
      'game.sheet': (p) => { const g = this.game(p.id); return this.#sheet(g, this.#scoring(g), p.round); },
      'game.delete': (p) => {
        const g = this.game(p.id);
        for (const [k] of this.store.list(`t:${g.id}:`)) this.store.del(k);
        for (const k of ['g:' + g.id, 'd:' + g.id, 'c:' + g.code]) this.store.del(k);
        this.onChange(g.id);
        return { ok: true };
      },
      'game.csv': (p) => this.#resultsCSV(this.game(p.id)),
    };
  }

  async #setPassword(u, password) {
    if (String(password ?? '').length < 8) fail('Use a password of at least 8 characters.');
    const salt = hex(16);
    const hash = await pbkdf2(password, salt, this.hashRounds);
    Object.assign(u, { salt, rounds: this.hashRounds, hash });
    this.store.put('u:' + u.id, u);
    this.#signOutUser(u.id);
  }
  #signOutUser(uid) { for (const [k, s] of this.store.list('s:')) if (s.uid === uid) this.store.del(k); }

  #importQuiz(data, u) {
    if (data?.format !== 'boole-quiz-1' || !Array.isArray(data.rounds)) fail('That file isn’t a quiz exported from here.');
    // Validate the lot before writing any of it.
    const rounds = data.rounds.map((r) => ({ ...r, id: '', qs: (r.questions ?? []).map((q) => ({ ...cleanQuestion(q), id: id(), by: u.name, made: this.now(), asked: null })) }));
    const z = { ...cleanQuiz({ ...data, rounds: rounds.map((r) => ({ ...r, questions: r.qs.map((q) => q.id) })) }), id: id(), edited: this.now() };
    rounds.forEach((r) => r.qs.forEach((q) => this.store.put('q:' + q.id, q)));
    this.store.put('z:' + z.id, z);
    return z;
  }

  #createGame(quizId, u) {
    const z = this.store.get('z:' + quizId) || fail('That quiz has gone.', 'missing');
    // The night runs on a snapshot, so editing the quiz later can't disturb it.
    const rounds = z.rounds.map((r) => ({ ...r, questions: r.questions.map((x) => this.store.get('q:' + x)).filter(Boolean) })).filter((r) => r.questions.length);
    if (!rounds.some((r) => !r.tiebreak && !r.side)) fail('Add at least one ordinary round with a question in it before you run this quiz.');
    const place = (r) => (r.tiebreak ? 2 : r.side ? 1 : 0);
    rounds.sort((a, b) => place(a) - place(b));
    const perm = {};
    for (const r of rounds) for (const q of r.questions) if (q.type === 'order') perm[q.id] = shuffle(q.items.length);
    let code;
    do code = pick('BCDFGHJKLMNPQRSTVWXZ', 4); while (this.store.get('c:' + code));
    const g = { id: id(), code, title: z.title, quiz: { joker: z.joker, rounds }, perm, phase: 'lobby', r: 0, at: 0, q: 0, side: {}, deadline: null, shut: false, locked: false, overrides: {}, shown: 0, created: this.now(), by: u.name, ended: false };
    for (const r of rounds) if (r.side) { g.side[r.id] = { st: r.auto ? 'open' : 'waiting', ends: null }; if (r.auto) this.#markAsked(r); }
    this.store.put('c:' + code, g.id);
    this.#saveGame(g);
    return { id: g.id, code };
  }

  // ------------------------------------------------------------ running a game

  // The one thing the quizmaster most likely wants to do next.
  #next(g, scoring) {
    const { rounds } = g.quiz, r = rounds[g.r], last = r.questions.length - 1;
    if (g.ended) return null;
    switch (g.phase) {
      case 'lobby': return { label: `Start round 1`, go: () => this.#enterRound(g, 0) };
      case 'intro': return { label: r.show === 'all' ? 'Show the questions' : 'Show question 1', go: () => {
        g.phase = 'question'; g.shut = false; g.q = r.show === 'all' ? last : 0;
        g.deadline = r.seconds ? this.now() + r.seconds * 1000 : null;
        this.#markAsked(r);
      } };
      case 'question':
        if (r.lock === 'question' && r.show !== 'all' && !g.shut) return { label: 'Lock answers', go: () => { g.shut = true; g.deadline = null; } };
        if (g.q < last) return { label: `Show question ${g.q + 2}`, go: () => {
          g.q++; g.shut = false;
          g.deadline = r.lock === 'question' && r.seconds ? this.now() + r.seconds * 1000 : r.lock === 'round' ? g.deadline : null;
        } };
        return { label: 'Close the round', go: () => this.#closeRound(g) };
      case 'marking': return { label: 'Reveal answer 1', go: () => { g.phase = 'reveal'; g.q = 0; g.deadline = null; } };
      case 'reveal': return g.q < last
        ? { label: `Reveal answer ${g.q + 2}`, go: () => { g.q++; } }
        : { label: r.tiebreak ? 'Go to the result' : 'Show the scores', go: () => { if (r.tiebreak) this.#toFinal(g); else { g.phase = 'scores'; g.deadline = null; } } };
      case 'scores': {
        const n = this.#nextRound(g, scoring);
        // All-night rounds have to be settled before anyone can be tied, or win.
        const side = n < 0 || rounds[n].tiebreak ? rounds.find((x) => ['open', 'closed'].includes(g.side[x.id]?.st)) : null;
        if (side && g.side[side.id].st === 'open') return { label: `Close ${side.title}`, go: () => { g.side[side.id] = { st: 'closed', ends: null }; } };
        if (side) return { label: `Mark ${side.title}`, go: () => this.#enterSide(g, side) };
        if (n < 0) return { label: 'Go to the result', go: () => this.#toFinal(g) };
        return { label: rounds[n].tiebreak ? 'Start the tie-break' : `Start round ${n + 1}`, go: () => this.#enterRound(g, n) };
      }
      case 'final': {
        const n = Math.min(3, scoring.table.length);
        if (g.shown < n) return { label: ['Reveal third place', 'Reveal second place', 'Reveal the winner'][3 - n + g.shown], go: () => { g.shown++; } };
        return { label: 'End the quiz', go: () => { g.ended = true; g.locked = true; } };
      }
    }
    return null;
  }

  #enterSide(g, side) {
    g.r = g.quiz.rounds.indexOf(side); g.q = 0; g.phase = 'marking'; g.deadline = null; g.shut = false;
    g.side[side.id] = { st: 'done', ends: null };
  }
  #enterRound(g, n) { g.r = n; g.at = n; g.q = 0; g.phase = 'intro'; g.deadline = null; g.shut = false; }
  #closeRound(g) { g.phase = 'marking'; g.deadline = null; g.shut = false; }
  #toFinal(g) { g.phase = 'final'; g.shown = 0; g.deadline = null; }
  // A tie-break round is skipped unless the top two are level.
  #nextRound(g, scoring) {
    const n = g.quiz.rounds.findIndex((x, i) => i > g.at && !x.side), r = g.quiz.rounds[n];
    if (!r) return -1;
    if (r.tiebreak && !(scoring.table.length > 1 && scoring.table[0].total === scoring.table[1].total)) return -1;
    return n;
  }
  #markAsked(r) {
    for (const { id: qid } of r.questions) {
      const q = this.store.get('q:' + qid);
      if (q) this.store.put('q:' + qid, { ...q, asked: this.now() });
    }
  }

  #act(g, p) {
    const teams = () => this.teams(g.id);
    const theTeam = () => this.store.get(`t:${g.id}:${p.team}`) || fail('That team has gone.', 'missing');
    const ops = {
      // The label guards against a double tap skipping a step.
      next: () => {
        const n = this.#next(g, this.#scoring(g));
        if (!n) return;
        if (p.label && p.label !== n.label) return;
        n.go();
        if (g.phase === 'question') this.#practice(g);
      },
      back: () => {
        const side = g.quiz.rounds[g.r].side;
        if (g.phase === 'marking' && side) { g.side[g.quiz.rounds[g.r].id].st = 'closed'; g.r = g.at; g.phase = 'scores'; }
        else if (g.phase === 'marking') { g.phase = 'question'; g.q = g.quiz.rounds[g.r].questions.length - 1; g.shut = false; g.deadline = null; }
        else if (g.phase === 'reveal') { if (g.q > 0) g.q--; else g.phase = 'marking'; }
        else if (g.phase === 'scores') { g.phase = 'reveal'; g.q = g.quiz.rounds[g.r].questions.length - 1; g.deadline = null; }
        else if (g.phase === 'question' && g.shut) { g.shut = false; }
        else if (g.phase === 'final' && g.shown > 0) { g.shown--; g.ended = false; }
        else fail('There’s nothing to go back to here.');
      },
      close: () => { if (g.phase === 'question') this.#closeRound(g); },
      scores: () => { if (['marking', 'reveal'].includes(g.phase)) { g.phase = 'scores'; g.deadline = null; } },
      skip: () => {
        if (g.phase !== 'intro') fail('You can only skip a round before it starts.');
        const n = g.quiz.rounds.findIndex((r, i) => i > g.r && !r.tiebreak && !r.side);
        g.skipped = [...(g.skipped || []), g.quiz.rounds[g.r].id];
        if (n < 0) { g.phase = 'scores'; g.deadline = null; } else this.#enterRound(g, n);
      },
      side: () => {
        const r = g.quiz.rounds.find((x) => x.side && x.id === p.round) || fail('No such round.');
        const s = g.side[r.id];
        if (p.to === 'mark') {
          if (s.st !== 'closed' || g.phase !== 'scores') fail('Close it first, then go through it between rounds.');
          this.#enterSide(g, r);
        } else if (s.st === 'done') fail('Those answers have already been given out.');
        else if (p.to === 'open') {
          if (s.st === 'waiting') this.#markAsked(r);
          g.side[r.id] = { st: 'open', ends: Number(p.seconds) > 0 ? this.now() + Math.min(7200, Number(p.seconds)) * 1000 : null };
          this.#practice(g);
        } else g.side[r.id] = { st: 'closed', ends: null };
      },
      timer: () => {
        const s = Math.min(7200, Math.max(0, Number(p.seconds) || 0));
        g.deadline = s ? this.now() + s * 1000 : null;
      },
      lock: () => { g.locked = !!p.locked; },
      // Starts or stops the clip on the big screen. The count makes every press count, even two plays running.
      clip: () => { g.clip = { n: (g.clip?.n ?? 0) + 1, on: !!p.on }; },
      // pts: a number to award, or null to go back to automatic marking.
      override: () => {
        const q = g.quiz.rounds.flatMap((r) => r.questions).find((x) => x.id === p.q) || fail('No such question.');
        const o = (g.overrides[q.id] ??= {});
        if (p.pts === null) delete o[p.key];
        else o[String(p.key)] = Math.min(maxPoints(q), Math.max(0, Number(p.pts) || 0));
      },
      adjust: () => {
        const t = theTeam(), pts = Math.round((Number(p.pts) || 0) * 2) / 2;
        if (!pts || Math.abs(pts) > 1000) fail('Enter the points to add or take away.');
        t.adjust.push({ pts, why: String(p.why ?? '').trim().slice(0, 80) });
        this.store.put(`t:${g.id}:${t.id}`, t);
      },
      unadjust: () => { const t = theTeam(); t.adjust.splice(p.index, 1); this.store.put(`t:${g.id}:${t.id}`, t); },
      rename: () => { const t = theTeam(); t.name = this.#teamName(p.name, teams(), t.id); this.store.put(`t:${g.id}:${t.id}`, t); },
      remove: () => { const t = theTeam(); this.store.del(`t:${g.id}:${t.id}`); },
      practice: () => {
        const have = teams();
        BOT_NAMES.filter((n) => !have.some((t) => t.name === n)).slice(0, 6).forEach((name, i) => {
          const t = { ...this.#makeTeam(g, name), bot: 0.9 - i * 0.12, joined: this.now() + i };
          this.store.put(`t:${g.id}:${t.id}`, t);
        });
        this.#practice(g);
      },
    };
    (Object.hasOwn(ops, p.op) ? ops[p.op] : () => fail('That isn’t something the quiz can do.'))();
    this.#saveGame(g);
    return { ok: true };
  }

  // Practice teams answer as soon as a question opens, some well, some badly.
  #practice(g) {
    const open = [...this.#openQuestions(g), ...this.#openSides(g)];
    for (const t of this.teams(g.id)) {
      if (t.bot === undefined) continue;
      for (const q of open) t.answers[q.id] ??= tidyAnswer(q, practiceAnswer(q, t.bot, g.perm[q.id]));
      this.store.put(`t:${g.id}:${t.id}`, t);
    }
  }

  // Closes anything whose time is up. Returns when it next needs calling, or null.
  tick() {
    let soonest = null;
    for (const [key, { due }] of this.store.list('d:')) {
      if (this.now() < due) { soonest = Math.min(soonest ?? due, due); continue; }
      const g = this.store.get('g:' + key.slice(2));
      if (!g) { this.store.del(key); continue; }
      const over = (t) => t && this.now() >= t + GRACE;
      for (const s of Object.values(g.side)) if (s.st === 'open' && over(s.ends)) { s.st = 'closed'; s.ends = null; }
      if (g.phase === 'question' && over(g.deadline)) {
        const r = g.quiz.rounds[g.r];
        if (r.lock === 'question' && r.show !== 'all') { g.shut = true; g.deadline = null; } else this.#closeRound(g);
      }
      this.#saveGame(g);
      const next = this.store.get(key);
      if (next) soonest = Math.min(soonest ?? next.due, next.due);
    }
    return soonest;
  }

  // ----------------------------------------------------------------- scoring

  // Works the whole night out from the answers and the quizmaster's decisions.
  // Nothing is stored, so changing one ruling corrects every total.
  #scoring(g, teams = this.teams(g.id)) {
    const done = { lobby: -1, intro: g.at - 1, question: g.at - 1, final: Infinity }[g.phase] ?? g.at;
    const marks = {}; // question id -> team id -> { st, pts, key, by }
    const rounds = g.quiz.rounds.filter((r, i) => (r.side ? g.side[r.id].st === 'done' : i <= done && !(g.skipped || []).includes(r.id)));
    // A closed all-night round can be marked early, but doesn't count until its answers are given.
    const early = g.quiz.rounds.filter((r) => r.side && g.side[r.id].st === 'closed');
    const tie = {};
    for (const r of [...rounds, ...early]) for (const q of r.questions) {
      const o = g.overrides[q.id] || {}, m = (marks[q.id] = {});
      for (const t of teams) {
        const a = t.answers[q.id], key = groupKey(q, a);
        const res = { ...mark(q, a, g.perm[q.id]), key };
        const forced = '*' in o ? o['*'] : key && 'a:' + key in o ? o['a:' + key] : undefined;
        if (forced !== undefined) {
          Object.assign(res, { pts: forced, by: 'hand', st: forced >= maxPoints(q) && forced > 0 ? 'right' : forced > 0 ? 'part' : key ? 'wrong' : 'blank' });
        }
        m[t.id] = res;
      }
      if (q.type === 'number' && q.mode === 'nearest') {
        const live = Object.values(m).filter((x) => x.off !== undefined && x.by !== 'hand');
        const best = Math.min(...live.map((x) => x.off));
        live.forEach((x) => { if (x.off === best) { x.st = 'right'; x.pts = maxPoints(q); } });
      }
      if (r.tiebreak) for (const t of teams) {
        const n = q.type === 'number' ? parseNumber(t.answers[q.id], q.value) : null;
        const miss = q.type === 'number' ? (n === null ? Infinity : Math.abs(n - q.value)) : (m[t.id].pts ? 0 : 1);
        tie[t.id] = (tie[t.id] ?? 0) + miss;
      }
    }
    const table = teams.map((t) => {
      const perRound = rounds.filter((r) => !r.tiebreak).map((r) => {
        const pts = r.questions.reduce((n, q) => n + marks[q.id][t.id].pts, 0);
        const doubled = g.quiz.joker && t.joker === r.id;
        return { id: r.id, pts: doubled ? pts * 2 : pts, doubled };
      });
      const extra = t.adjust.reduce((n, a) => n + a.pts, 0);
      return { id: t.id, name: t.name, perRound, extra, total: perRound.reduce((n, x) => n + x.pts, 0) + extra, tie: tie[t.id] ?? 0 };
    }).sort((a, b) => b.total - a.total || a.tie - b.tie || a.name.localeCompare(b.name));
    table.forEach((row, i) => {
      const up = table[i - 1];
      row.rank = up && up.total === row.total && up.tie === row.tie ? up.rank : i + 1;
    });
    return { marks, table, teams, rounds };
  }

  // Every answer to every question in a round, grouped, for the marking page.
  #sheet(g, scoring, n = g.r) {
    const r = g.quiz.rounds[n];
    if (!r) return null;
    return {
      n, title: r.title, tiebreak: r.tiebreak,
      questions: r.questions.map((q, i) => {
        const m = scoring.marks[q.id];
        const groups = Object.create(null);
        for (const t of scoring.teams) {
          const a = t.answers[q.id], key = groupKey(q, a);
          const x = m?.[t.id] ?? { st: isBlank(q, a) ? 'blank' : 'in', pts: 0 };
          const row = (groups[key] ??= { key, answer: showAnswer(q, a, g.perm[q.id]), st: x.st, pts: x.pts, by: x.by, teams: [] });
          row.teams.push(t.name);
        }
        const order = { check: 0, close: 1, part: 2, right: 3, wrong: 4, in: 5, blank: 6 };
        return {
          id: q.id, n: i + 1, type: q.type, text: q.text, right: rightAnswer(q), also: q.type === 'text' ? q.accept.slice(1) : [], max: maxPoints(q), count: q.count, fact: q.fact,
          all: g.overrides[q.id]?.['*'] ?? null,
          groups: Object.values(groups).sort((a, b) => order[a.st] - order[b.st] || b.teams.length - a.teams.length),
        };
      }),
    };
  }

  // ------------------------------------------------------------------- views

  // What each kind of screen is allowed to know. Answers and later questions
  // are left out here, on the server, so no phone ever receives them early.
  view(code, role, tid) {
    const g = this.gameByCode(code);
    if (!g) return null;
    if (role === 'host') return this.hostView(g);
    const scoring = this.#scoring(g);
    const pub = this.#publicView(g, scoring, role);
    return role === 'team' ? this.#addTeam(pub, g, scoring, tid) : pub;
  }

  // All the views at once, for pushing to everybody after a change.
  views(gid) {
    const g = this.store.get('g:' + gid);
    if (!g) return null;
    const scoring = this.#scoring(g);
    const memo = {};
    const pub = (role) => (memo[role] ??= this.#publicView(g, scoring, role));
    return {
      host: () => (memo.host ??= this.hostView(g, scoring)),
      screen: () => pub('screen'),
      team: (tid) => this.#addTeam(pub('team'), g, scoring, tid),
    };
  }

  #publicView(g, scoring, role) {
    const r = g.quiz.rounds[g.r], phase = g.phase;
    const inRound = ['intro', 'question', 'marking', 'reveal'].includes(phase);
    const out = {
      now: this.now(), code: g.code, title: g.title, phase, ended: g.ended, locked: g.locked,
      deadline: g.deadline, n: g.at + 1, of: g.quiz.rounds.filter((x) => !x.tiebreak && !x.side).length, joker: g.quiz.joker,
    };
    out.sides = g.quiz.rounds.filter((x) => x.side && g.side[x.id].st !== 'waiting').map((x) => {
      const { st, ends } = g.side[x.id];
      return { id: x.id, title: x.title, intro: x.intro, st, deadline: ends, count: x.questions.length,
        questions: role === 'team' && st === 'open' ? x.questions.map((q, i) => safeQuestion(q, i, g.perm[q.id], role, true)) : undefined };
    });
    if (inRound || phase === 'scores') {
      out.round = { id: r.id, title: r.title, intro: r.intro, show: r.show, lock: r.lock, seconds: r.seconds, tiebreak: r.tiebreak, side: r.side, count: r.questions.length };
    }
    if (phase === 'question') {
      out.q = g.q; out.shut = g.shut;
      const from = role === 'screen' && r.show !== 'all' ? g.q : 0;
      out.questions = r.questions.slice(from, g.q + 1).map((q, i) => safeQuestion(q, from + i, g.perm[q.id], role));
    }
    if (phase === 'reveal') {
      const q = r.questions[g.q], m = Object.values(scoring.marks[q.id] ?? {});
      out.q = g.q;
      out.reveal = {
        ...safeQuestion(q, g.q, g.perm[q.id], role), right: rightAnswer(q), fact: q.fact,
        correct: q.type === 'choice' ? q.correct : undefined,
        got: m.filter((x) => x.st === 'right' || x.st === 'close').length, of: m.length,
      };
    }
    if (phase === 'scores') out.table = scoring.table.map(({ id: tid, name, total, rank, perRound }) => ({ id: tid, name, total, rank, last: perRound.find((x) => x.id === r.id) ?? null }));
    if (phase === 'final') {
      const podium = Math.min(3, scoring.table.length), hidden = podium - g.shown;
      out.table = scoring.table.map(({ id: tid, name, total, rank }, i) => (i < hidden ? { hidden: true } : { id: tid, name, total, rank }));
      out.done = g.shown >= podium;
    }
    if (role === 'screen') {
      out.clip = g.clip ?? null;
      const open = phase === 'question' ? this.#openQuestions(g).map((q) => q.id) : [];
      const target = phase === 'question' ? (r.show === 'all' ? open : [r.questions[g.q].id]) : [];
      out.teams = scoring.teams.map((t) => ({ id: t.id, name: t.name, in: target.length ? target.filter((x) => x in t.answers).length === target.length : false }));
    } else out.teamCount = scoring.teams.length;
    return out;
  }

  #addTeam(pub, g, scoring, tid) {
    const t = scoring.teams.find((x) => x.id === tid);
    if (!t) return { gone: true };
    const out = { ...pub, me: { id: t.id, name: t.name, pin: t.pin, answers: {}, away: t.away.n } };
    const r = g.quiz.rounds[g.r];
    if (['question', 'marking', 'reveal'].includes(g.phase)) {
      const seen = g.phase === 'question' ? r.questions.slice(0, g.q + 1) : r.questions;
      for (const q of seen) if (q.id in t.answers) out.me.answers[q.id] = t.answers[q.id];
    }
    for (const q of this.#openSides(g)) if (q.id in t.answers) out.me.answers[q.id] = t.answers[q.id];
    if (g.phase === 'reveal') {
      const q = r.questions[g.q], m = scoring.marks[q.id]?.[tid];
      out.me.mark = m && { st: m.st, pts: m.pts, max: maxPoints(q), answer: showAnswer(q, t.answers[q.id], g.perm[q.id]) };
    }
    if (g.quiz.joker) out.me.joker = { on: t.joker, can: this.#jokerRounds(g).map((x) => ({ id: x.id, n: g.quiz.rounds.indexOf(x) + 1, title: x.title })) };
    return out;
  }

  hostView(g, scoring = this.#scoring(g)) {
    const r = g.quiz.rounds[g.r], next = this.#next(g, scoring);
    const socks = this.connected(g.id);
    const totals = Object.fromEntries(scoring.table.map((x) => [x.id, x]));
    const upcoming = g.phase === 'intro' || (g.phase === 'question' && r.show !== 'all' && g.q < r.questions.length - 1)
      ? r.questions[g.phase === 'intro' ? 0 : g.q + 1] : null;
    const sheet = ['question', 'marking', 'reveal', 'scores'].includes(g.phase) ? this.#sheet(g, scoring) : null;
    return {
      ...this.#publicView(g, scoring, 'host'),
      id: g.id, next: next && next.label,
      canBack: g.phase === 'marking' || g.phase === 'reveal' || g.phase === 'scores' || (g.phase === 'question' && g.shut) || (g.phase === 'final' && g.shown > 0),
      at: g.r,
      rounds: g.quiz.rounds.map((x) => ({ id: x.id, title: x.title, count: x.questions.length, tiebreak: x.tiebreak, side: x.side, marked: x.questions.every((q) => scoring.marks[q.id]), skipped: (g.skipped || []).includes(x.id) })),
      upcoming: upcoming && { text: upcoming.text, right: rightAnswer(upcoming), media: upcoming.media?.kind ?? null },
      sheet,
      toCheck: sheet ? sheet.questions.reduce((n, q) => n + q.groups.filter((x) => x.st === 'check').length, 0) : 0,
      sides: g.quiz.rounds.map((x, i) => [x, i]).filter(([x]) => x.side).map(([x, i]) => ({
        id: x.id, i, title: x.title, count: x.questions.length, st: g.side[x.id].st, deadline: g.side[x.id].ends,
        finished: scoring.teams.filter((t) => x.questions.every((q) => q.id in t.answers)).length,
        started: scoring.teams.filter((t) => x.questions.some((q) => q.id in t.answers)).length,
        toCheck: g.side[x.id].st === 'closed' ? this.#sheet(g, scoring, i).questions.reduce((n, q) => n + q.groups.filter((y) => y.st === 'check').length, 0) : 0,
      })),
      standings: scoring.table,
      teams: scoring.teams.map((t) => ({
        id: t.id, name: t.name, pin: t.pin, bot: t.bot !== undefined, joker: t.joker ? g.quiz.rounds.findIndex((x) => x.id === t.joker) + 1 : null,
        online: t.bot !== undefined || socks.has(t.id) || this.now() - (this.seen.get(t.id) ?? 0) < ONLINE,
        away: t.away, adjust: t.adjust, total: totals[t.id].total,
        in: g.phase === 'question' ? (r.show === 'all' ? r.questions.filter((q) => q.id in t.answers).length : +(r.questions[g.q].id in t.answers)) : 0,
      })),
    };
  }

  #resultsCSV(g) {
    const s = this.#scoring(g);
    const { rounds } = s;
    const scored = rounds.filter((r) => !r.tiebreak);
    const summary = [['Rank', 'Team', ...scored.map((r) => r.title), 'Adjustments', 'Total'],
      ...s.table.map((t) => [t.rank, t.name, ...t.perRound.map((x) => x.pts), t.extra, t.total])];
    const answers = [['Round', 'No.', 'Question', 'Right answer', 'Team', 'Answer', 'Marked', 'Points']];
    for (const r of rounds) r.questions.forEach((q, i) => {
      for (const t of s.teams) {
        const m = s.marks[q.id][t.id];
        answers.push([r.title, i + 1, q.text, rightAnswer(q), t.name, showAnswer(q, t.answers[q.id], g.perm[q.id]), m.by === 'hand' ? `${m.st} (by hand)` : m.st, m.pts]);
      }
    });
    return { title: g.title, scores: toCSV(summary), answers: toCSV(answers) };
  }
}

const publicUser = ({ id: uid, name, role }) => ({ id: uid, name, role });

function safeQuestion(q, i, perm, role, always) {
  const out = { id: q.id, n: i + 1, type: q.type, text: q.text, points: q.points };
  if (q.media && (role !== 'team' || q.media.phones || always)) out.media = { src: q.media.src, kind: q.media.kind, alt: q.media.alt };
  else if (q.media) out.lookUp = q.media.kind;
  if (q.type === 'choice') out.options = q.options;
  if (q.type === 'number') { out.unit = q.unit; out.nearest = q.mode === 'nearest'; }
  if (q.type === 'list') out.count = q.count;
  if (q.type === 'order') out.items = perm.map((k) => q.items[k]);
  return out;
}

function tidyAnswer(q, a) {
  if (q.type === 'choice') return Number.isInteger(a) && a >= 0 && a < q.options.length ? a : null;
  if (q.type === 'order') {
    if (!Array.isArray(a)) return null;
    const ok = a.every((x) => Number.isInteger(x) && x >= 0 && x < q.items.length) && new Set(a).size === a.length;
    return ok ? a : fail('That order doesn’t make sense.');
  }
  if (q.type === 'list') return Array.isArray(a) ? a.slice(0, q.count).map((x) => String(x ?? '').slice(0, 120)) : null;
  return String(a ?? '').trim().slice(0, 200);
}

function shuffle(n) {
  const p = Array.from({ length: n }, (_, i) => i);
  do for (let i = n - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  } while (p.every((x, i) => x === i));
  return p;
}
