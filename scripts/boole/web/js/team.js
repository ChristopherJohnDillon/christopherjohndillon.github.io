// What a team sees on its phone.
import { html, useState, useEffect, useRef, useGame, useAwake, useCountdown, clock, Mark, Media, Dialog, Field, toast, oops, cx, go, plural, DEMO } from './ui.js';
import { call, teamKey } from './api.js';

export function Join({ code: given = '' }) {
  const [code, setCode] = useState(given), [quiz, setQuiz] = useState(null), [name, setName] = useState(''), [pin, setPin] = useState('');
  const [back, setBack] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const mine = teamKey.get();

  useEffect(() => { if (given) look(given); }, [given]);
  async function look(c) {
    setError('');
    try { const q = await call('peek', { code: c }); setQuiz(q); setCode(q.code); } catch (e) { setQuiz(null); setError(DEMO ? 'No quiz has that code on this device. Try-it mode can’t reach other phones.' : e.message); }
  }
  async function enter(e) {
    e.preventDefault();
    if (!quiz) return look(code);
    setBusy(true); setError('');
    try { teamKey.set(await call(back ? 'rejoin' : 'join', back ? { code: quiz.code, name, pin } : { code: quiz.code, name })); go('/play'); } catch (err) { setError(err.message); }
    setBusy(false);
    return undefined;
  }

  if (given && !quiz && !error) return html`<main class="phone"><p class="boot">Finding the quiz…</p></main>`;
  return html`<main class="phone"><form class="join" onSubmit=${enter}>
    <${Mark} size=${44} />
    <h1>${quiz ? quiz.title : 'Join a quiz'}</h1>
    ${mine && (!quiz || mine.code === quiz.code) && html`<button type="button" class="btn main wide" onClick=${() => go('/play')}>Back to your team</button>`}
    ${!quiz && html`<${Field} label="Code on the big screen"><input class="code-in" value=${code} onInput=${(e) => setCode(e.target.value.toUpperCase())} maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck=${false} /><//>`}
    ${quiz && html`<${Field} label="Team name"><input value=${name} onInput=${(e) => setName(e.target.value)} maxlength="32" autocomplete="off" enterkeyhint="go" /><//>`}
    ${quiz && back && html`<${Field} label="Team PIN" hint="It’s on the first phone your team joined with."><input value=${pin} onInput=${(e) => setPin(e.target.value)} inputmode="numeric" maxlength="4" autocomplete="off" /><//>`}
    ${error && html`<p class="error" role="alert">${error}</p>`}
    <button class="btn main wide" disabled=${busy}>${!quiz ? 'Find the quiz' : back ? 'Rejoin the team' : 'Join the quiz'}</button>
    ${quiz && html`<button type="button" class="quiet" onClick=${() => { setBack(!back); setError(''); }}>${back ? 'We’re a new team' : 'Our team’s already in. Add this phone.'}</button>`}
  </form></main>`;
}

export function Play() {
  const [mine] = useState(() => teamKey.get());
  const [view, status] = useGame(mine ? { role: 'team', token: mine.token } : null);
  useAwake(!!mine);
  useAway(view, mine);
  const [aside, setAside] = useState(null); // the all-night round being looked at, and what the main round was doing
  // Each new stage starts at the top. Questions within a round keep your place.
  const stage = view && !view.gone && `${view.phase} ${view.n} ${view.phase === 'reveal' ? view.q : ''}`;
  useEffect(() => { if (stage && !aside) scrollTo(0, 0); }, [stage]);
  const openSide = view?.sides?.find((s) => s.id === aside?.id && s.st === 'open');
  useEffect(() => { if (aside && view && !view.gone && !openSide) { toast(`${aside.title} has closed`); setAside(null); } }, [!openSide, aside?.id]);
  if (!mine) { go('/'); return null; }
  if (!view) return html`<main class="phone"><p class="boot">Finding your team…</p></main>`;
  if (view.gone) {
    return html`<main class="phone"><div class="hold"><h1>This team isn’t in the quiz any more</h1><p>The quizmaster may have removed it, or the quiz has been cleared.</p>
      <button class="btn main" onClick=${() => { teamKey.set(null); go('/'); }}>Join again</button></div></main>`;
  }
  const send = (action, data) => call(action, data, mine.token);
  const Phase = { lobby: Lobby, intro: Intro, question: Sheet, marking: Marking, reveal: Reveal, scores: Scores, final: Final }[view.phase];
  const sides = view.sides.filter((s) => s.st === 'open');
  const moment = `${view.phase} ${view.n} ${view.q ?? ''}`;
  const news = aside && aside.moment !== moment && { intro: 'Next round', question: view.round?.show === 'all' ? 'Round started' : `Question ${view.q + 1} is up`, reveal: 'Answers are up', scores: 'Scores are up', final: 'The result is in' }[view.phase];
  return html`<main class=${cx('phone', sides.length > 0 && 'docked')}>
    <header class="phone-top"><strong>${view.me.name}</strong>
      ${openSide ? html`<span>${openSide.title}</span>` : view.phase === 'question' || view.phase === 'marking' ? html`<span>${view.round.tiebreak ? 'Tie-break' : view.round.side ? view.round.title : `Round ${view.n} of ${view.of}`}</span>` : html`<${Pin} me=${view.me} />`}
      <${PhoneClock} view=${openSide ? { deadline: openSide.deadline, skew: view.skew } : view} /></header>
    ${status === 'offline' && html`<p class="offline" role="status">Lost the connection. Your answers are kept on this phone and will send when it’s back.</p>`}
    ${openSide ? html`<${SideSheet} side=${openSide} view=${view} send=${send} key=${openSide.id} />` : html`<${Phase} view=${view} send=${send} />`}
    ${sides.length > 0 && html`<nav class="dock" aria-label="All-night rounds">
      ${aside && html`<button class=${cx('btn', news && 'main')} onClick=${() => { setAside(null); scrollTo(0, 0); }}>${news || 'Back to the quiz'}</button>`}
      ${sides.filter((s) => s.id !== aside?.id).map((s) => html`<button key=${s.id} class="btn" onClick=${() => { setAside({ id: s.id, title: s.title, moment }); scrollTo(0, 0); }}><${DockLabel} side=${s} view=${view} /></button>`)}</nav>`}
  </main>`;
}

function DockLabel({ side, view }) {
  const left = useCountdown({ deadline: side.deadline, skew: view.skew });
  const done = side.questions.filter((q) => q.id in view.me.answers).length;
  return html`${side.title} <small>${done} of ${side.count} done${left === null ? '' : `, closes in ${clock(left)}`}</small>`;
}

// Open all night, next to whatever else is going on.
const SideSheet = ({ side, view, send }) => html`<div class="sheet"><p class="fine">${side.intro || 'Dip in whenever you like until the quizmaster closes it.'}</p>
  ${side.questions.map((q) => html`<${Slip} key=${q.id} q=${q} value=${view.me.answers[q.id]} send=${send} />`)}</div>`;

function PhoneClock({ view }) {
  const left = useCountdown(view);
  return left === null ? null : html`<b class=${cx('phone-clock', left <= 10 && 'low')} role="timer">${clock(left)}</b>`;
}

function Pin({ me }) {
  const [open, set] = useState(false);
  return html`<button class="quiet" onClick=${() => set(true)}>Add a phone</button>
    ${open && html`<${Dialog} title="Add another phone" onClose=${() => set(false)}><p>On the other phone, scan the code on the big screen, choose “Our team’s already in”, then enter:</p>
      <dl class="pin"><dt>Team name</dt><dd>${me.name}</dd><dt>PIN</dt><dd>${me.pin}</dd></dl><p>Keep the PIN to your own table.</p><//>`}`;
}

// Tells the quizmaster when a phone leaves the page mid-round. Teams are told this happens.
function useAway(view, mine) {
  const phase = useRef(); phase.current = view?.phase;
  useEffect(() => {
    let left = 0;
    const f = () => {
      if (document.hidden) left = phase.current === 'question' ? Date.now() : 0;
      else if (left) { const ms = Date.now() - left; left = 0; if (ms > 1500) call('away', { ms }, mine?.token).catch(() => {}); }
    };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);
}

function Joker({ view, send, only }) {
  const j = view.me.joker;
  if (!j) return null;
  const list = only ? j.can.filter((r) => r.id === only) : j.can;
  if (!list.length) return null;
  const pick = (id) => send('joker', { round: j.on === id ? null : id }).catch(oops);
  if (only && j.on && j.on !== only) return null;
  return html`<section class="joker"><h2>${only ? 'Play your joker on this round?' : 'Pick your joker round'}</h2><p>It doubles your points for one round. You get one, and it can’t be changed once that round starts.</p>
    <div class="stack">${list.map((r) => html`<button key=${r.id} class="option" aria-pressed=${j.on === r.id} onClick=${() => pick(r.id)}><span>${r.title}</span>${j.on === r.id && html`<em>Joker</em>`}</button>`)}</div></section>`;
}

const Lobby = ({ view, send }) => html`<div class="hold"><h1>You’re in</h1>${view.sides.some((s) => s.st === 'open') && html`<p><b>${view.sides.filter((s) => s.st === 'open').map((s) => s.title).join(' and ')}</b> is open already. Start on it below while you wait.</p>`}<p>${view.title} starts when the quizmaster’s ready. ${plural(view.teamCount, 'team')} here so far.</p>
  ${!DEMO && html`<p class="fine">Play fair: if a phone leaves this page during a round, the quizmaster sees it.</p>`}
  <${Joker} view=${view} send=${send} /></div>`;

const Intro = ({ view, send }) => html`<div class="hold"><p class="kicker">${view.round.tiebreak ? 'Level at the top' : `Round ${view.n} of ${view.of}`}</p><h1>${view.round.title}</h1>
  <p>${view.round.intro || plural(view.round.count, 'question')}</p>
  <${Joker} view=${view} send=${send} only=${view.round.id} /></div>`;

function Sheet({ view, send }) {
  const { questions, round, me } = view;
  const one = round.lock === 'question' && round.show !== 'all';
  const list = one ? questions.slice(-1) : questions;
  const newest = questions.at(-1)?.id, last = useRef(null), [waiting, setWaiting] = useState(null);
  const show = (id) => { setWaiting(null); document.getElementById('q-' + id)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  // Bring the new question up, unless someone is halfway through typing another answer.
  useEffect(() => {
    if (last.current && last.current !== newest && !one && round.show !== 'all') {
      if (document.activeElement?.matches('input')) setWaiting(newest); else show(newest);
    }
    last.current = newest;
  }, [newest]);
  // The prompt has done its job once the new question is on screen.
  useEffect(() => {
    if (!waiting) return undefined;
    const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) setWaiting(null); }, { threshold: 0.6 });
    const el = document.getElementById('q-' + waiting);
    if (el) o.observe(el);
    return () => o.disconnect();
  }, [waiting]);
  return html`<div class="sheet">
    ${list.map((q) => html`<${Slip} key=${q.id} q=${q} value=${me.answers[q.id]} send=${send} shut=${view.shut} />`)}
    ${!one && round.show !== 'all' && questions.length < round.count && html`<p class="fine">${plural(round.count - questions.length, 'more question')} to come. You can change any answer until the round closes.</p>`}
    ${waiting && html`<button class="btn main float" onClick=${() => show(waiting)}>Question ${questions.length} is up</button>`}
  </div>`;
}

const LOOK = { image: 'Look at the big screen.', audio: 'Listen up. It’s on the big screen.', video: 'Watch the big screen.' };

function Slip({ q, value, send, shut }) {
  const [draft, setDraft] = useState(value), [state, setState] = useState(value === undefined ? '' : 'saved');
  const job = useRef({ dirty: false, timer: 0 });
  // Another phone in the team may have changed it. Theirs wins unless this one is mid-edit.
  useEffect(() => { if (!job.current.dirty) { setDraft(value); setState(value === undefined ? '' : 'saved'); } }, [JSON.stringify(value)]);
  useEffect(() => () => { if (job.current.dirty) { clearTimeout(job.current.timer); send('answer', { q: q.id, a: job.current.a }).catch((e) => { if (e.code === 'closed') toast(`Question ${q.n} closed before your last change arrived.`, true); }); } }, []);

  const push = async () => {
    const j = job.current, sent = JSON.stringify(j.a ?? null);
    clearTimeout(j.timer);
    if (j.busy) { j.timer = setTimeout(push, 150); return; }
    j.busy = true;
    try {
      await send('answer', { q: q.id, a: j.a ?? null });
      if (JSON.stringify(j.a ?? null) === sent) { j.dirty = false; setState('saved'); }
    } catch (e) {
      if (e.code === 'closed') { j.dirty = false; setState('late'); } else { setState('stuck'); j.timer = setTimeout(push, 2000); }
    }
    j.busy = false;
  };
  const change = (a, now) => {
    const j = job.current;
    j.a = a; j.dirty = true; setDraft(a); setState('saving');
    clearTimeout(j.timer); j.timer = setTimeout(push, now ? 0 : 450);
  };
  const note = { saving: 'Saving…', saved: 'Saved', stuck: 'Not sent yet, still trying', late: 'Closed before this arrived' }[state];

  return html`<section class="slip" id=${'q-' + q.id}>
    <div class="slip-q"><b class="mat">${q.n}</b><h2>${q.text}</h2></div>
    ${q.media && html`<${Media} media=${q.media} />`}
    ${q.lookUp && html`<p class="look">${LOOK[q.lookUp]}</p>`}
    <${Answer} q=${q} value=${draft} onChange=${change} onBlur=${() => job.current.dirty && push()} disabled=${shut} />
    <p class=${cx('slip-note', state)} aria-live="polite">${shut ? 'Time’s up. This one’s locked.' : note ?? (q.type === 'list' ? `${plural(q.points, 'point')} each` : q.points === 1 ? '' : plural(q.points, 'point'))}</p>
  </section>`;
}

function Answer({ q, value, onChange, onBlur, disabled }) {
  const field = { disabled, onBlur, autocomplete: 'off', autocorrect: 'off', spellcheck: false, maxlength: 200 };
  if (q.type === 'choice') {
    return html`<div class="stack">${q.options.map((o, i) => html`<button key=${i} type="button" class="option" disabled=${disabled} aria-pressed=${value === i} onClick=${() => onChange(i, true)}><b>${'ABCDEFGH'[i]}</b><span>${o}</span></button>`)}</div>`;
  }
  if (q.type === 'list') {
    const v = Array.isArray(value) ? value : [];
    return html`<div class="stack">${Array.from({ length: q.count }, (_, i) => html`<input key=${i} class="line" ...${field} aria-label=${`Answer ${i + 1}`} value=${v[i] ?? ''} onInput=${(e) => { const n = Array.from({ length: q.count }, (_x, k) => v[k] ?? ''); n[i] = e.target.value; onChange(n); }} />`)}</div>`;
  }
  if (q.type === 'order') {
    const v = Array.isArray(value) ? value : [];
    return html`<div class="stack"><p class="fine">Tap them in order. Tap again to take one back.</p>${q.items.map((o, i) => html`<button key=${i} type="button" class="option" disabled=${disabled} aria-pressed=${v.includes(i)} onClick=${() => onChange(v.includes(i) ? v.filter((x) => x !== i) : [...v, i], true)}><b>${v.includes(i) ? v.indexOf(i) + 1 : ''}</b><span>${o}</span></button>`)}</div>`;
  }
  return html`<div class="line-wrap"><input class="line" ...${field} aria-label="Your answer" inputmode=${q.type === 'number' ? 'decimal' : 'text'} enterkeyhint="done" value=${value ?? ''} onInput=${(e) => onChange(e.target.value)} onKeyDown=${(e) => e.key === 'Enter' && e.target.blur()} />${q.unit && html`<span>${q.unit}</span>`}</div>
    ${q.nearest && html`<p class="fine">Nearest answer wins.</p>`}`;
}

const Marking = ({ view }) => html`<div class="hold"><h1>Round closed</h1><p>${Object.keys(view.me.answers).length} of ${view.round.count} answered. Answers coming up.</p></div>`;

const SAID = { right: 'Right', close: 'Right. We’ll let the spelling go.', part: 'Partly right', wrong: 'Not this time', blank: 'No answer', check: 'The quizmaster is deciding' };
const Reveal = ({ view }) => {
  const { reveal: q, me } = view, m = me.mark;
  return html`<div class="hold left"><div class="slip-q"><b class="mat">${q.n}</b><h2>${q.text}</h2></div>
    <p class="the-answer">${q.right}</p>${q.fact && html`<p>${q.fact}</p>`}
    ${m && html`<div class=${cx('verdict', m.st)}><p><strong>${SAID[m.st]}</strong>${m.answer && html`<br />You said “${m.answer}”`}</p>${m.st !== 'check' && html`<b>${m.pts}<small>${m.pts === 1 ? 'point' : 'points'}</small></b>`}</div>`}</div>`;
};

export const Table = ({ rows, me, last }) => html`<ol class="table">${rows.map((t, i) => (t.hidden
  ? html`<li key=${i} class="hidden"><b>?</b><span>Still to come</span></li>`
  : html`<li key=${t.id} class=${cx(t.id === me && 'mine')}><b>${t.rank}</b><span>${t.name}</span>${last && t.last && html`<small>${t.last.doubled ? 'Joker ' : ''}+${t.last.pts}</small>`}<strong>${t.total}</strong></li>`))}</ol>`;

const nth = (n) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th');
const Scores = ({ view, send }) => {
  const mine = view.table.find((t) => t.id === view.me.id);
  return html`<div class="hold left"><h1>You’re ${mine.rank === 1 ? (view.table.filter((t) => t.rank === 1).length > 1 ? 'joint first' : 'in the lead') : nth(mine.rank)}</h1>
    ${view.deadline && html`<p>Next round in <${PhoneClock} view=${view} /></p>`}
    <${Table} rows=${view.table} me=${view.me.id} last /><${Joker} view=${view} send=${send} /></div>`;
};
const Final = ({ view }) => {
  const mine = view.table.find((t) => t.id === view.me.id);
  return html`<div class="hold left"><h1>${!mine ? 'You’re in the top three' : mine.rank === 1 ? 'You won' : `You finished ${nth(mine.rank)}`}</h1>
    <p>${view.done ? 'Thanks for playing.' : 'Eyes on the big screen.'}</p><${Table} rows=${view.table} me=${view.me.id} /></div>`;
};
