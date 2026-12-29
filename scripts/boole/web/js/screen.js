// The big screen: projector, telly, or a laptop turned to face the room.
import { html, useState, useEffect, useGame, useAwake, useCountdown, clock, Mark, QR, Media, Timer, joinUrl, pretty, cx, plural, DEMO } from './ui.js';
import { call } from './api.js';
import { Table } from './team.js';

// Shrinks a name until its longest word, and all of its lines, sit inside a round mat.
const fit = (name) => Math.min(0.15, 1.42 / Math.max(6, ...name.split(/\s+/).map((w) => w.length)), 0.62 / Math.sqrt(Math.max(12, name.length))).toFixed(3);

export function Screen({ code, bar }) {
  const [view, status] = useGame({ role: 'screen', code }), [info, setInfo] = useState(null), [ready, setReady] = useState(DEMO || !!bar);
  useAwake();
  useEffect(() => { call('info', {}, null).then(setInfo, () => {}); }, []);
  if (!view) return html`<main class="screen"><p class="boot">Warming up…</p></main>`;
  if (view.gone) return html`<main class="screen"><div class="stage centre"><h1>No quiz has the code ${code}</h1><p>Open the big screen again from the quizmaster’s page.</p></div></main>`;
  const url = joinUrl(view.code, info?.publicUrl);
  const Phase = { lobby: Lobby, intro: Intro, question: Question, marking: Marking, reveal: Reveal, scores: Scores, final: Final }[view.phase];
  // Browsers only allow sound and full screen after a press, so ask for one before the room fills up.
  const begin = () => { document.documentElement.requestFullscreen?.().catch(() => {}); setReady(true); };
  return html`<main class=${cx('screen', 'at-' + view.phase)}>
    <${Phase} view=${view} url=${url} />
    ${view.phase !== 'lobby' && html`<footer class="screen-foot"><${Mark} size=${22} /><span>${view.title}</span><${OpenNow} view=${view} />${!view.locked && !view.ended && html`<span>Join at ${pretty(url)} with code <b>${view.code}</b></span>`}${status === 'offline' && html`<span class="offline">Reconnecting…</span>`}</footer>`}
    ${bar}
    ${!ready && html`<button class="btn main start" onClick=${begin}>Go full screen with sound</button>`}
  </main>`;
}

// Reminds the room what's still open on their phones.
const OpenNow = ({ view }) => view.sides.filter((s) => s.st === 'open').map((s) => html`<${SideNote} key=${s.id} side=${s} skew=${view.skew} />`);
function SideNote({ side, skew }) {
  const left = useCountdown({ deadline: side.deadline, skew });
  return html`<span class="open-now"><b>${side.title}</b> ${left === null ? 'still open on your phones' : `closes in ${clock(left)}`}</span>`;
}

const Lobby = ({ view, url }) => html`<div class="stage lobby">
  <section class="how"><h1>${view.title}</h1><${QR} text=${url} /><p>${DEMO ? 'Try-it mode, so join from the team phone view with' : html`Scan it, or go to <b>${pretty(url)}</b> and enter`}</p><p class="code">${view.code}</p>${view.sides.some((s) => s.st === 'open') && html`<p>${view.sides.filter((s) => s.st === 'open').map((s) => s.title).join(' and ')} is open on your phones. Start while you wait.</p>`}</section>
  <section class="mats" aria-label="Teams">${view.teams.length ? view.teams.map((t, i) => html`<div class=${cx('team-mat', view.teams.length > 18 && 'small', view.teams.length > 40 && 'tiny')} key=${t.id} style=${`--tilt:${((i * 47) % 15) - 7}deg;--fit:${fit(t.name)}`}><span>${t.name}</span></div>`) : html`<p>Teams land here as they join.</p>`}</section></div>`;

const Intro = ({ view }) => html`<div class="stage centre"><p class="kicker">${view.round.tiebreak ? 'Level at the top' : `Round ${view.n} of ${view.of}`}</p><h1 class="huge">${view.round.title}</h1><p>${view.round.intro || plural(view.round.count, 'question')}</p></div>`;

const Answered = ({ view, short }) => {
  const n = view.teams.filter((t) => t.in).length;
  if (!view.teams.length) return null;
  if (short || view.teams.length > 14) return html`<p class="answered"><b>${n}</b> of ${view.teams.length} in</p>`;
  // Each team's mat lands face up when its answer does.
  return html`<ul class="ins" aria-label=${`${n} of ${view.teams.length} teams have answered`}>${view.teams.map((t) => html`<li key=${t.id} class=${t.in ? 'in' : ''} style=${`--fit:${fit(t.name)}`}><span>${t.name}</span></li>`)}</ul>`;
};

const Question = ({ view }) => {
  const { questions, round } = view;
  if (round.show === 'all') {
    return html`<div class="stage"><header class="screen-head"><h1>${round.title}</h1><${Answered} view=${view} short /><${Timer} view=${view} big /></header>
      <div class="grid" style=${`--cols:${Math.round(Math.sqrt(questions.length * 1.4))}`}>${questions.map((q) => html`<figure key=${q.id}>${q.media?.kind === 'image' ? html`<${Media} media=${q.media} />` : html`<p>${q.text}</p>`}<figcaption><b class="mat">${q.n}</b></figcaption></figure>`)}</div></div>`;
  }
  const q = questions[0], bare = !q.media && !q.options && !q.items;
  return html`<div class=${cx('stage', bare && 'bare', bare && q.text.length < 70 && 'short')} key=${q.id}><header class="screen-head"><b class="mat">${q.n}</b><h1 class=${q.text.length > 110 ? 'long' : ''}>${q.text}</h1><${Timer} view=${view} big /></header>
    <div class="screen-body">
      ${q.media && html`<${Media} media=${q.media} clip=${view.clip} />`}
      ${q.options && html`<ul class=${cx('choices', !q.media && 'pair')}>${q.options.map((o, i) => html`<li key=${i}><b>${'ABCDEFGH'[i]}</b>${o}</li>`)}</ul>`}
      ${q.items && html`<ul class="choices">${q.items.map((o) => html`<li key=${o}>${o}</li>`)}</ul>`}
      ${q.nearest && html`<p>Nearest answer wins.</p>`}
    </div>
    ${view.shut ? html`<p class="answered"><b>Locked</b></p>` : html`<${Answered} view=${view} />`}</div>`;
};

const Marking = ({ view }) => html`<div class="stage centre"><h1 class="huge">Time’s up</h1><p>${view.round.tiebreak ? 'The tie-break' : view.round.side ? view.round.title : `Round ${view.n}`} is closed. Answers next.</p></div>`;

// As big as it can be without breaking a word or running off the bottom.
const size = (q) => {
  const wide = q.media ? 38 : 78, longest = Math.max(...q.right.split(/\s+/).map((w) => w.length));
  return Math.min(7.4, wide / (longest * 0.76), Math.sqrt((wide * 24) / (q.right.length * 0.76))).toFixed(2);
};

const Reveal = ({ view }) => {
  const q = view.reveal;
  return html`<div class="stage" key=${q.id}><header class="screen-head"><b class="mat">${q.n}</b><h1 class="asked">${q.text}</h1></header>
    <div class="screen-body answer">${q.media && html`<${Media} media=${q.media} clip=${view.clip} />`}<div><p class="the-answer" style=${`--fs:${size(q)}`}>${q.right}</p>${q.fact && html`<p>${q.fact}</p>`}</div></div>
    ${q.of > 0 && html`<p class="answered"><b>${q.got}</b> of ${q.of} got it</p>`}</div>`;
};

const PAGE = 20;
const Scores = ({ view }) => {
  const pages = Math.ceil(view.table.length / PAGE), [p, setP] = useState(0);
  useEffect(() => { if (pages < 2) return undefined; const t = setInterval(() => setP((x) => (x + 1) % pages), 9000); return () => clearInterval(t); }, [pages]);
  return html`<div class="stage"><header class="screen-head"><h1>After ${view.round.side ? view.round.title.toLowerCase() : `round ${view.n}`}</h1>${view.deadline && html`<p>Back in</p>`}<${Timer} view=${view} big /></header>
    <div class=${cx('board', view.table.length > 6 && 'two')} style=${`--rows:${Math.max(6, Math.ceil(Math.min(PAGE, view.table.length) / 2))}`}><${Table} rows=${view.table.slice(p * PAGE, (p + 1) * PAGE)} last /></div></div>`;
};

const Final = ({ view }) => {
  const top = view.table.slice(0, 3), rest = view.table.slice(3, 15);
  return html`<div class="stage"><header class="screen-head"><h1>${view.done && !top[0]?.hidden ? `${top.filter((t) => t.rank === 1).map((t) => t.name).join(' and ')} ${top.filter((t) => t.rank === 1).length > 1 ? 'win' : 'wins'}` : 'Final scores'}</h1></header>
    <div class=${cx('podium', rest.length > 0 && 'with-rest', rest.length > 6 && 'many')}>${[1, 0, 2].filter((i) => top[i]).map((i) => html`<div key=${i} class=${cx('place', 'p' + (i + 1), top[i].hidden && 'hidden')}><div class="win-mat" style=${top[i].hidden ? null : `--fit:${fit(top[i].name)}`}><span>${top[i].hidden ? '?' : top[i].name}</span></div><p>${top[i].hidden ? ['Winner', 'Second', 'Third'][i] : plural(top[i].total, 'point')}</p></div>`)}</div>
    ${rest.length > 0 && html`<div class="board two" style=${`--rows:${Math.ceil(rest.length / 3)}`}><${Table} rows=${rest} /></div>`}</div>`;
};
