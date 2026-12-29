import { html, render, useState, useEffect, useRoute, Toasts, Mark, Field, go, oops, DEMO } from './ui.js';
import { call, staffKey, teamKey } from './api.js';
import { Join, Play } from './team.js';
import { Screen } from './screen.js';
import { Run } from './run.js';
import { Present } from './present.js';
import { Desk, SignIn, useStaff } from './desk.js';

function Home() {
  const [code, setCode] = useState(''), team = teamKey.get();
  return html`<main class="home"><${Mark} size=${96} /><h1>Pub quiz</h1>
    ${DEMO ? html`<p>Run it from the projector, then switch to a team’s phone and play along. It all happens on this device.</p>
      <button class="btn main" onClick=${() => go('/try')}>Try a quiz</button>
      <p class="fine">This page isn’t connected to a server yet, so other phones can’t join. What you make is kept in this browser.</p>`
    : html`<form class="home-join" onSubmit=${(e) => { e.preventDefault(); if (code.trim()) go('/j/' + code.trim().toUpperCase()); }}><${Field} label="Code on the big screen"><input class="code-in" value=${code} maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck=${false} onInput=${(e) => setCode(e.target.value.toUpperCase())} /><//><button class="btn main wide">Join the quiz</button></form>
      ${team && html`<button class="btn" onClick=${() => go('/play')}>Back to your team</button>`}`}
    <a href="#/desk">Quizmaster sign in</a></main>`;
}

// Try-it mode: all three views at once on a laptop, one at a time on a phone.
function TryIt() {
  const [game, setGame] = useState(null), [on, setOn] = useState('screen');
  useEffect(() => {
    (async () => {
      if ((await call('info')).needsSetup) staffKey.set((await call('setup', { name: 'Quizmaster', password: Math.random().toString(36).slice(2).padEnd(12, 'x') })).token);
      const me = await call('me').catch(() => null);
      if (!me) { go('/desk'); return; }
      const live = (await call('game.list')).find((g) => !g.ended && g.id === sessionStorage.getItem('boole.try'));
      if (live) { setGame(live); return; }
      const sample = (await call('quiz.list')).find((z) => z.title === 'Sample quiz') ?? (await call('quiz.sample'));
      const g = await call('game.create', { quiz: sample.id });
      await call('game.act', { id: g.id, op: 'practice' });
      sessionStorage.setItem('boole.try', g.id);
      teamKey.set(null);
      setGame(g);
    })().catch(oops);
  }, []);
  if (!game) return html`<main class="home"><p class="boot">Setting out the beer mats…</p></main>`;
  const team = teamKey.get()?.code === game.code ? '/play' : '/j/' + game.code;
  const views = { screen: ['Projector', '/present/' + game.id], phone: ['Team phone', team], host: ['Private notes', '/run/' + game.id] };
  return html`<main class="try"><nav class="tabs" aria-label="Which view">${Object.entries(views).map(([k, [label]]) => html`<button key=${k} aria-current=${on === k} onClick=${() => setOn(k)}>${label}</button>`)}<a class="quiet" href="#/">Leave</a></nav>
    <div class="try-frames" data-on=${on}>${Object.entries(views).map(([k, [label, path]]) => html`<figure key=${k} data-view=${k}><figcaption>${label}</figcaption><iframe title=${label} src=${location.pathname + '#' + path}></iframe></figure>`)}</div></main>`;
}

function Staff({ children }) {
  const [user, setUser] = useStaff();
  if (user === undefined) return html`<p class="boot">One moment…</p>`;
  if (!user) return html`<${SignIn} onIn=${setUser} />`;
  return children(user, setUser);
}

function App() {
  const [, a = '', b, c] = useRoute().split('/');
  const page = () => {
    if (a === 'j') return html`<${Join} code=${b} />`;
    if (a === 'play') return html`<${Play} />`;
    if (a === 'screen') return html`<${Screen} code=${b} />`;
    if (a === 'run') return html`<${Staff}>${() => html`<${Run} key=${b} id=${b} />`}<//>`;
    if (a === 'present') return html`<${Staff}>${() => html`<${Present} key=${b} id=${b} />`}<//>`;
    if (a === 'desk') return html`<${Staff}>${(user, setUser) => html`<${Desk} page=${b ?? 'quizzes'} id=${c} user=${user} setUser=${setUser} />`}<//>`;
    if (a === 'try' && DEMO) return html`<${TryIt} />`;
    return html`<${Home} />`;
  };
  return html`${page()}<${Toasts} />`;
}

const root = document.getElementById('app');
root.replaceChildren();
render(html`<${App} />`, root);
