// The quizmaster's controls for the night. Works one-handed on a phone.
import { html, useState, useEffect, useRef, useGame, useAwake, useCountdown, clock, Mark, QR, Media, Timer, Dialog, Confirm, Field, joinUrl, pretty, toast, oops, cx, plural, go, VERDICT } from './ui.js';
import { call, staffKey } from './api.js';
import { Table } from './team.js';
import { saveFile } from './desk.js';

export function Run({ id }) {
  const [view, status] = useGame({ role: 'host', id, token: staffKey.get() });
  const [tab, setTab] = useState('now'), [qr, setQr] = useState(false), [busy, setBusy] = useState(false), [info, setInfo] = useState(null);
  useAwake();
  useEffect(() => { call('info', {}, null).then(setInfo, () => {}); }, []);
  const act = async (op, more) => { try { await call('game.act', { id, op, ...more }); return true; } catch (e) { oops(e); return false; } };
  const next = async () => { if (busy || !view?.next) return; setBusy(true); await act('next', { label: view.next }); setBusy(false); };

  // Presentation clickers send these keys.
  const press = useRef(); press.current = next;
  useEffect(() => {
    const f = (e) => { if (['ArrowRight', 'PageDown'].includes(e.key) && !e.target.closest?.('input,textarea,select,dialog')) { e.preventDefault(); press.current(); } };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, []);

  if (!view) return html`<main class="run"><p class="boot">Opening your controls…</p></main>`;
  if (view.gone) return html`<main class="run"><div class="hold"><h1>This quiz night isn’t available</h1><button class="btn main" onClick=${() => go('/desk')}>Go to your quizzes</button></div></main>`;

  const url = joinUrl(view.code, info?.publicUrl);
  const checks = view.toCheck + view.sides.filter((s) => s.i !== view.at).reduce((n, s) => n + s.toCheck, 0);
  const tabs = { now: 'Now', marking: checks ? `Marking (${checks})` : 'Marking', teams: `Teams (${view.teams.length})`, scores: 'Scores' };
  return html`<main class="run">
    <header class="run-top"><button class="quiet" onClick=${() => go('/desk')}>Quizzes</button><strong>${view.title}</strong><button class="btn small" onClick=${() => setQr(true)}>Code ${view.code}</button></header>
    ${status === 'offline' && html`<p class="offline" role="status">Lost the connection. Trying again…</p>`}
    <nav class="tabs" aria-label="Sections">${Object.entries(tabs).map(([k, v]) => html`<button key=${k} aria-current=${tab === k} class=${cx(k === 'marking' && checks > 0 && 'flag')} onClick=${() => setTab(k)}>${v}</button>`)}</nav>
    <div class="run-body" data-tab=${tab}>
      <section class="pane" data-pane="now"><${Now} view=${view} act=${act} openCode=${() => setQr(true)} /></section>
      <section class="pane side">
        ${(tab === 'marking' || tab === 'now') && html`<div data-pane="marking"><${Marking} view=${view} act=${act} /></div>`}
        ${tab === 'teams' && html`<${Teams} view=${view} act=${act} />`}
        ${tab === 'scores' && html`<${Scores} view=${view} />`}
      </section>
    </div>
    <footer class="run-foot">
      ${view.canBack && html`<button class="btn" onClick=${() => act('back')}>Back</button>`}
      ${view.next ? html`<button class="btn main wide" disabled=${busy} onClick=${next}>${view.next}</button>` : html`<button class="btn main wide" onClick=${() => go('/desk')}>Quiz finished. Go to your quizzes</button>`}
    </footer>
    ${qr && html`<${Dialog} title="Get teams in" onClose=${() => setQr(false)}><div class="qr-card"><${QR} text=${url} /><p class="code">${view.code}</p><p>${pretty(url)}</p></div>
      <div class="row"><button class="btn main" onClick=${() => window.open(`#/screen/${view.code}`, 'boole-screen')}>Open the big screen</button><button class="btn" onClick=${() => go('/present/' + id)}>Run it from the projector</button><button class="btn" onClick=${() => navigator.clipboard?.writeText(url).then(() => toast('Link copied'), () => toast(url))}>Copy the link</button></div>
      <p class="fine">Put the big screen on the projector or telly, on this device or any other.</p><//>`}
  </main>`;
}

export const STATE = { waiting: 'Not open yet', open: 'Open on phones', closed: 'Closed', done: 'Answers given out' };
function Sides({ view, act }) {
  return html`<ul class="sides" aria-label="All-night rounds">${view.sides.map((s) => html`<li key=${s.id}><div><strong>${s.title}</strong><span class="fine">${STATE[s.st]}${s.st === 'open' || s.st === 'closed' ? `. ${s.finished} of ${view.teams.length} finished${s.started > s.finished ? `, ${s.started - s.finished} part way` : ''}` : ''}${s.toCheck ? `. ${plural(s.toCheck, 'answer needs', 'answers need')} your eye` : ''}</span></div>
    <${SideClock} side=${s} skew=${view.skew} />
    <div class="row">${s.st === 'waiting' && html`<button class="btn small" onClick=${() => act('side', { round: s.id, to: 'open' })}>Open it</button>`}
      ${s.st === 'open' && html`${s.deadline ? html`<button class="btn small" onClick=${() => act('side', { round: s.id, to: 'open' })}>Stop the clock</button>` : html`<button class="btn small" onClick=${() => act('side', { round: s.id, to: 'open', seconds: 120 })}>Close in 2 minutes</button>`}<button class="btn small" onClick=${() => act('side', { round: s.id, to: 'closed' })}>Close now</button>`}
      ${s.st === 'closed' && html`${view.phase === 'scores' && html`<button class="btn small main" onClick=${() => act('side', { round: s.id, to: 'mark' })}>Go through the answers</button>`}<button class="btn small" onClick=${() => act('side', { round: s.id, to: 'open' })}>Reopen</button>`}</div></li>`)}</ul>`;
}
function SideClock({ side, skew }) { const left = useCountdown({ deadline: side.deadline, skew }); return left === null ? null : html`<b class="side-clock">${clock(left)}</b>`; }

const WAIT = [['30 seconds', 30], ['1 minute', 60], ['2 minutes', 120]];

function Now({ view, act, openCode }) {
  const { phase, round } = view;
  const cur = view.sheet?.questions[view.q], raw = phase === 'reveal' ? view.reveal : view.questions?.at(-1);
  const all = round?.show === 'all';
  return html`
    ${view.sides.length > 0 && html`<${Sides} view=${view} act=${act} />`}
    ${phase === 'lobby' && html`<h1>${view.teams.length ? plural(view.teams.length, 'team') + ' in' : 'Waiting for teams'}</h1>
      <p>Put the code on the big screen and teams will appear as they join.</p>
      <div class="row"><button class="btn main" onClick=${openCode}>Show the QR code</button><button class="btn" onClick=${() => act('practice')} disabled=${view.teams.filter((t) => t.bot).length >= 6}>Add practice teams</button></div>
      <p class="fine">Practice teams answer by themselves, so you can rehearse. Remove them under Teams.</p>`}
    ${phase === 'intro' && html`<p class="kicker">${round.tiebreak ? 'Level at the top' : `Round ${view.n} of ${view.of}`}</p><h1>${round.title}</h1><p>${round.intro}</p>
      <p>${plural(round.count, 'question')}. ${all ? 'All shown at once.' : 'One at a time.'} ${round.lock === 'question' && !all ? 'Each locks before the next.' : 'Answers stay open until you close the round.'}${round.seconds ? ` ${round.seconds} seconds ${round.lock === 'question' && !all ? 'each' : 'for the round'}.` : ''}</p>
      ${!round.tiebreak && html`<button class="btn" onClick=${() => act('skip')}>Skip this round</button>`}`}
    ${phase === 'question' && html`<div class="now-head"><p class="kicker">${round.title}${all ? '' : `, question ${view.q + 1} of ${round.count}`}</p><${Timer} view=${view} /></div>
      ${all ? html`<h1>${plural(round.count, 'question')} on screen</h1>` : html`<h1>${raw.text}</h1><p class="host-answer">Answer: <b>${cur.right}</b></p>`}
      ${!all && raw.media && html`<${ClipButtons} media=${raw.media} act=${act} />`}
      <${Progress} view=${view} />
      ${!view.shut && html`<div class="row"><span class="label">Time left</span>${WAIT.map(([l, s]) => html`<button key=${s} class="btn small" onClick=${() => act('timer', { seconds: s })}>${l}</button>`)}${view.deadline && html`<button class="btn small" onClick=${() => act('timer', { seconds: 0 })}>Stop the clock</button>`}</div>
        <p class="fine">${round.lock === 'question' && !all ? 'When it runs out, this question locks.' : 'When it runs out, the round closes.'}</p>`}
      ${view.shut && html`<p><b>Locked.</b> Nobody can change this one now.</p>`}`}
    ${phase === 'marking' && html`<h1>${view.toCheck ? `${plural(view.toCheck, 'answer needs', 'answers need')} your eye` : 'All marked'}</h1>
      <p>${view.toCheck ? 'These are close, but not close enough to give without asking you. They score nothing until you decide.' : 'Nothing needs a decision. Look over the marking, or go straight to the answers.'}</p>
      <${Decide} view=${view} act=${act} />
      <button class="btn" onClick=${() => act('scores')}>Skip to the scores</button>`}
    ${phase === 'reveal' && html`<p class="kicker">Answer ${view.q + 1} of ${round.count}</p><h1>${raw.text}</h1><p class="host-answer">Answer: <b>${raw.right}</b></p>${raw.fact && html`<p>${raw.fact}</p>`}
      <p>${view.reveal.got} of ${view.reveal.of} got it.</p>${raw.media && html`<${ClipButtons} media=${raw.media} act=${act} />`}
      ${view.q + 1 < round.count && html`<button class="btn" onClick=${() => act('scores')}>Skip to the scores</button>`}`}
    ${phase === 'scores' && html`<h1>Scores after ${round.side ? round.title.toLowerCase() : `round ${view.n}`}</h1><${Table} rows=${view.standings.slice(0, 5)} />
      <div class="row"><span class="label">Break</span>${[5, 10, 15].map((m) => html`<button key=${m} class="btn small" onClick=${() => act('timer', { seconds: m * 60 })}>${m} minutes</button>`)}${view.deadline && html`<button class="btn small" onClick=${() => act('timer', { seconds: 0 })}>Clear</button>`}</div>
      ${view.deadline && html`<${Timer} view=${view} />`}`}
    ${phase === 'final' && html`<h1>${view.ended ? 'That’s the quiz' : 'The result'}</h1><p>${view.done ? 'Every place is on the big screen.' : 'Only you can see the top three so far.'}</p><${Table} rows=${view.standings.slice(0, 10)} />`}
    ${view.upcoming && html`<aside class="upcoming"><span class="label">Up next</span><p>${view.upcoming.text}</p><p class="fine">Answer: ${view.upcoming.right}${view.upcoming.media ? `. Has ${{ image: 'a picture', audio: 'a sound clip', video: 'a video' }[view.upcoming.media]}.` : ''}</p></aside>`}`;
}

const ClipButtons = ({ media, act }) => (media.kind === 'image'
  ? html`<${Media} media=${media} className="thumb" />`
  : html`<div class="row"><button class="btn main" onClick=${() => act('clip', { on: true })}>Play on the big screen</button><button class="btn" onClick=${() => act('clip', { on: false })}>Stop</button></div>`);

function Progress({ view }) {
  const all = view.round.show === 'all', need = all ? view.round.count : 1;
  const done = view.teams.filter((t) => t.in >= need), waiting = view.teams.filter((t) => t.in < need);
  if (!view.teams.length) return html`<p>No teams have joined yet.</p>`;
  return html`<div class="progress"><progress max=${view.teams.length} value=${done.length}></progress><p><b>${done.length} of ${view.teams.length}</b> ${all ? 'have answered everything' : 'have answered'}${waiting.length && waiting.length <= 4 ? `. Waiting on ${waiting.map((t) => t.name).join(', ')}` : ''}.</p></div>`;
}

// One line per distinct answer, so a ruling covers every team that wrote it.
function Groups({ q, groups, act }) {
  const set = (key, pts) => act('override', { q: q.id, key, pts });
  return html`<ul>${groups.map((g) => html`<li key=${g.key} class=${g.st}>
    <div><strong>${g.answer}</strong><span class="who">${g.teams.length > 5 ? plural(g.teams.length, 'team') : g.teams.join(', ')}</span>${g.st !== 'in' && html`<span class="st">${g.by === 'hand' ? `You gave ${plural(g.pts, 'point')}` : VERDICT[g.st]}${g.by !== 'hand' && g.pts > 0 && g.pts < q.max ? `, ${plural(g.pts, 'point')} so far` : ''}</span>`}</div>
    ${g.st !== 'in' && html`<div class="verdicts" role="group" aria-label=${`Mark “${g.answer}”`}>
      <button aria-pressed=${g.pts >= q.max && q.max > 0} title="Right" aria-label="Right" onClick=${() => set('a:' + g.key, q.max)}><${Tick} /></button>
      ${q.max > 1 || q.type === 'text' ? html`<button aria-pressed=${g.by === 'hand' && g.pts > 0 && g.pts < q.max} title=${half(q) + ' of ' + q.max} aria-label=${plural(half(q), 'point')} onClick=${() => set('a:' + g.key, half(q))}>${half(q) === 0.5 ? '½' : half(q)}</button>` : null}
      <button aria-pressed=${g.pts === 0 && g.st !== 'check'} title="Wrong" aria-label="Wrong" onClick=${() => set('a:' + g.key, 0)}><${Cross} /></button>
      ${g.by === 'hand' && q.all === null && html`<button class="undo" onClick=${() => set('a:' + g.key, null)}>Undo</button>`}</div>`}</li>`)}</ul>`;
}
const half = (q) => (q.type === 'list' && q.max > 2 ? q.max - q.max / Math.max(1, q.count) : q.max / 2);

export function Decide({ view, act }) {
  const open = view.sheet.questions.map((q) => [q, q.groups.filter((g) => g.st === 'check')]).filter(([, g]) => g.length);
  return html`<div class="marking">${open.map(([q, groups]) => html`<article key=${q.id} class="mark-q"><h3><b class="mat">${q.n}</b><span>${q.text}</span></h3>
    <p class="host-answer">Answer: <b>${q.right}</b>${q.also.length ? `, or ${q.also.join(', ')}` : ''}</p><${Groups} q=${q} groups=${groups} act=${act} /></article>`)}</div>`;
}

function Marking({ view, act }) {
  const [round, setRound] = useState(null), [old, setOld] = useState(null);
  const live = round === null || round === view.at;
  const past = view.rounds.map((r, i) => [r, i]).filter(([r, i]) => i !== view.at && r.marked && !r.skipped);
  const load = (n) => call('game.sheet', { id: view.id, round: n }).then(setOld, oops);
  useEffect(() => { if (!live) load(round); }, [round, view.standings]);
  const sheet = live ? view.sheet : old;
  const rule = async (op, more) => { await act(op, more); if (!live) load(round); };
  const set = (q, key, pts) => rule('override', { q, key, pts });
  return html`<div class="marking">
    ${past.length > 0 && html`<${Field} label="Round"><select value=${live ? 'live' : round} onChange=${(e) => { setOld(null); setRound(e.target.value === 'live' ? null : Number(e.target.value)); }}><option value="live">This round</option>${past.map(([r, i]) => html`<option key=${i} value=${i}>${r.title}${view.sides.find((x) => x.i === i)?.toCheck ? ' (needs your eye)' : ''}</option>`)}</select><//>`}
    ${!sheet ? html`<p class="empty">${view.phase === 'final' ? 'Pick a round to look over its marking.' : 'Answers show up here once a round is under way.'}</p>` : sheet.questions.map((q) => html`<article key=${q.id} class="mark-q">
      <h3><b class="mat">${q.n}</b><span>${q.text}</span></h3>
      <p class="host-answer">Answer: <b>${q.right}</b>${q.also.length ? `, or ${q.also.join(', ')}` : ''}</p>
      <${Groups} q=${q} groups=${q.groups.filter((g) => g.st !== 'blank')} act=${rule} />
      ${q.groups.find((g) => g.st === 'blank') && html`<p class="fine">No answer from ${q.groups.find((g) => g.st === 'blank').teams.length > 5 ? plural(q.groups.find((g) => g.st === 'blank').teams.length, 'team') : q.groups.find((g) => g.st === 'blank').teams.join(', ')}.</p>`}
      ${q.groups.some((g) => g.st !== 'in') && (view.phase !== 'question' || !live) && html`<div class="row bad-q">${q.all === null
        ? html`<span class="fine">Bad question?</span><button class="quiet" onClick=${() => set(q.id, '*', q.max)}>Give everyone the points</button><button class="quiet" onClick=${() => set(q.id, '*', 0)}>Score it zero for all</button>`
        : html`<span>${q.all ? 'Everyone got the points.' : 'Nobody scores on this one.'}</span><button class="quiet" onClick=${() => set(q.id, '*', null)}>Undo</button>`}</div>`}
    </article>`)}
  </div>`;
}
const Tick = () => html`<svg viewBox="0 0 20 20" width="20" aria-hidden="true"><path d="M3 11l5 5L17 5" fill="none" stroke="currentColor" stroke-width="3" /></svg>`;
const Cross = () => html`<svg viewBox="0 0 20 20" width="20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" fill="none" stroke="currentColor" stroke-width="3" /></svg>`;

function Teams({ view, act }) {
  const [open, setOpen] = useState(null), t = view.teams.find((x) => x.id === open);
  return html`<div>
    <div class="row between"><p>${view.locked ? 'Closed to new teams.' : 'New teams can still join.'}</p><button class="btn small" onClick=${() => act('lock', { locked: !view.locked })}>${view.locked ? 'Let teams join' : 'Close the door'}</button></div>
    ${!view.teams.length && html`<p class="empty">No teams yet. Show them the QR code.</p>`}
    <ul class="teams">${view.teams.map((x) => html`<li key=${x.id}><button onClick=${() => setOpen(x.id)}><span class=${cx('dot', x.online && 'on')} role="img" aria-label=${x.online ? 'Connected' : 'Not connected'}></span><strong>${x.name}</strong>
      <span class="fine">${[x.bot && 'Practice', x.joker && `Joker on round ${x.joker}`, x.away.n > 0 && `Left the page ${x.away.n === 1 ? 'once' : x.away.n + ' times'}, ${Math.round(x.away.ms / 1000)} s in all`].filter(Boolean).join('. ')}</span><b>${x.total}</b></button></li>`)}</ul>
    ${view.teams.some((x) => x.bot) && html`<button class="btn small" onClick=${async () => { for (const b of view.teams.filter((x) => x.bot)) await act('remove', { team: b.id }); }}>Remove practice teams</button>`}
    ${t && html`<${TeamDialog} t=${t} act=${act} onClose=${() => setOpen(null)} />`}</div>`;
}

function TeamDialog({ t, act, onClose }) {
  const [name, setName] = useState(t.name), [pts, setPts] = useState(''), [why, setWhy] = useState(''), [sure, setSure] = useState(false);
  return html`<${Dialog} title=${t.name} onClose=${onClose}>
    <form onSubmit=${async (e) => { e.preventDefault(); if (await act('rename', { team: t.id, name })) toast('Renamed'); }}><${Field} label="Team name"><div class="row"><input value=${name} maxlength="32" onInput=${(e) => setName(e.target.value)} /><button class="btn">Rename</button></div><//></form>
    <p>PIN for adding or replacing a phone: <b class="big-pin">${t.pin}</b></p>
    <form onSubmit=${async (e) => { e.preventDefault(); if (await act('adjust', { team: t.id, pts, why })) { setPts(''); setWhy(''); toast('Points changed'); } }}>
      <${Field} label="Add or take away points" hint="Use a minus to take points off."><div class="row"><input class="narrow" inputmode="text" placeholder="1" value=${pts} onInput=${(e) => setPts(e.target.value)} aria-label="Points" /><input placeholder="Best team name" value=${why} onInput=${(e) => setWhy(e.target.value)} aria-label="Reason" /><button class="btn">Apply</button></div><//></form>
    ${t.adjust.length > 0 && html`<ul class="adjusts">${t.adjust.map((a, i) => html`<li key=${i}><b>${a.pts > 0 ? '+' : ''}${a.pts}</b> ${a.why || 'No reason given'} <button class="quiet" onClick=${() => act('unadjust', { team: t.id, index: i })}>Undo</button></li>`)}</ul>`}
    ${sure ? html`<div class="row"><span>Their answers go too.</span><button class="btn main" onClick=${async () => { if (await act('remove', { team: t.id })) onClose(); }}>Remove ${t.name}</button></div>` : html`<button class="quiet" onClick=${() => setSure(true)}>Remove this team</button>`}
  <//>`;
}

function Scores({ view }) {
  const rounds = (view.standings[0]?.perRound ?? []).map((x) => view.rounds.find((r) => r.id === x.id));
  const save = async () => { try { const r = await call('game.csv', { id: view.id }); saveFile(`${r.title} scores.csv`, r.scores); saveFile(`${r.title} answers.csv`, r.answers); } catch (e) { oops(e); } };
  if (!rounds.length) return html`<p class="empty">Scores appear once the first round has been marked.</p>`;
  return html`<div class="scroll-x"><table class="grid-scores"><thead><tr><th></th><th>Team</th><th>Total</th>${rounds.map((r) => html`<th key=${r.id} title=${r.title}>${r.side ? r.title : `R${view.rounds.indexOf(r) + 1}`}</th>`)}<th>Extra</th></tr></thead>
    <tbody>${view.standings.map((t) => html`<tr key=${t.id}><td>${t.rank}</td><th>${t.name}</th><td><b>${t.total}</b></td>${t.perRound.map((p, i) => html`<td key=${i} class=${p.doubled ? 'doubled' : ''} title=${p.doubled ? 'Joker: doubled' : ''}>${p.pts}</td>`)}<td>${t.extra || ''}</td></tr>`)}</tbody></table></div>
    ${view.quiz?.joker || view.joker ? html`<p class="fine">Orange scores were doubled by a joker.</p>` : null}
    <button class="btn" onClick=${save}>Download scores and answers (CSV)</button>`;
}
