// The quizmaster's desk: quizzes, the question bank, and people.
import { html, useState, useEffect, useRef, useMemo, Mark, Dialog, Confirm, Field, Toggle, Segments, Media, toast, oops, cx, plural, go, DEMO } from './ui.js';
import { call, upload, mediaUrl, staffKey } from './api.js';
import { TYPES } from '../engine/questions.js';
import { rightAnswer } from '../engine/marking.js';

export function saveFile(name, text, type = 'text/csv') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([type === 'text/csv' ? '\uFEFF' + text : text], { type }));
  a.download = name.replace(/[^\p{L}\p{N} ._-]/gu, ''); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const day = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export function useStaff() {
  const [user, setUser] = useState(undefined);
  const load = () => (staffKey.get() ? call('me').then((r) => setUser(r.user), (e) => { if (e.code === 'auth') { staffKey.set(null); setUser(null); } else oops(e); }) : setUser(null));
  useEffect(() => { load(); }, []);
  return [user, setUser];
}

export function SignIn({ onIn }) {
  const [info, setInfo] = useState(null), [f, setF] = useState({ name: '', password: '', code: '' }), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { call('info', {}, null).then(setInfo, (e) => setError(e.message)); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (!info) return html`<main class="phone"><p class="boot">${error || 'One moment…'}</p></main>`;
  const fresh = info.needsSetup;
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { const r = await call(fresh ? 'setup' : 'login', f, null); staffKey.set(r.token); onIn(r.user); } catch (err) { setError(err.message); }
    setBusy(false);
  };
  if (fresh && info.setup === 'locked') return html`<main class="phone"><div class="hold"><h1>One setting to finish</h1><p>Set <b>SETUP_CODE</b> on the server to a code of your own, at least 8 characters, then reload this page.</p></div></main>`;
  return html`<main class="phone"><form class="join" onSubmit=${submit}><${Mark} size=${44} /><h1>${fresh ? 'Create the admin login' : 'Quizmaster sign in'}</h1>
    ${DEMO && fresh && html`<p>Try-it mode keeps everything in this browser, so this login only works here.</p>`}
    ${fresh && info.setup === 'code' && html`<${Field} label="Setup code" hint="The SETUP_CODE you chose, or the one the server printed when it started."><input value=${f.code} onInput=${set('code')} autocomplete="off" /><//>`}
    <${Field} label="Name"><input value=${f.name} onInput=${set('name')} autocomplete="username" /><//>
    <${Field} label="Password" hint=${fresh ? 'At least 8 characters.' : ''}><input type="password" value=${f.password} onInput=${set('password')} autocomplete=${fresh ? 'new-password' : 'current-password'} /><//>
    ${error && html`<p class="error" role="alert">${error}</p>`}
    <button class="btn main wide" disabled=${busy}>${fresh ? 'Create login' : 'Sign in'}</button>
    ${DEMO && !fresh && html`<button type="button" class="quiet" onClick=${() => { Object.keys(localStorage).filter((k) => k.startsWith('boole.')).forEach((k) => localStorage.removeItem(k)); location.hash = '/'; location.reload(); }}>Locked out? Clear everything in this browser and start again</button>`}
    <button type="button" class="quiet" onClick=${() => go('/')}>I’m here to play</button></form></main>`;
}

export function Desk({ page, id, user, setUser }) {
  const tabs = { quizzes: 'Quizzes', questions: 'Questions', people: 'People' };
  const out = async () => { await call('logout').catch(() => {}); staffKey.set(null); setUser(null); go('/'); };
  return html`<main class="desk"><header class="desk-top"><a href="#/" aria-label="Home"><${Mark} size=${28} /></a>
      <nav>${Object.entries(tabs).map(([k, v]) => html`<a key=${k} href=${'#/desk/' + k} aria-current=${page === k || (page === 'quiz' && k === 'quizzes') ? 'page' : null}>${v}</a>`)}</nav>
      <button class="quiet out" onClick=${out}>Sign out</button></header>
    ${page === 'quiz' ? html`<${QuizEditor} key=${id} id=${id} />` : page === 'questions' ? html`<${Bank} />` : page === 'people' ? html`<${People} user=${user} out=${out} />` : html`<${Quizzes} />`}</main>`;
}

// ------------------------------------------------------------------- quizzes

function Quizzes() {
  const [quizzes, setQuizzes] = useState(null), [nights, setNights] = useState([]), [ask, setAsk] = useState(null), picker = useRef();
  const load = () => Promise.all([call('quiz.list').then(setQuizzes), call('game.list').then(setNights)]).catch(oops);
  useEffect(() => { load(); }, []);
  const doing = (p) => p.then(load, oops);
  const fresh = async () => { try { const z = await call('quiz.save', { quiz: { title: 'New quiz', rounds: [{ title: 'Round 1' }] } }); go('/desk/quiz/' + z.id); } catch (e) { oops(e); } };
  const run = async (z) => { try { go('/present/' + (await call('game.create', { quiz: z.id })).id); } catch (e) { oops(e); } };
  const importFile = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try { await importQuiz(JSON.parse(await f.text())); toast('Quiz added'); load(); } catch (err) { toast(err instanceof SyntaxError ? 'That file isn’t a quiz exported from here.' : err.message, true); }
  };
  if (!quizzes) return html`<p class="boot">Fetching your quizzes…</p>`;
  const live = nights.filter((n) => !n.ended), done = nights.filter((n) => n.ended);
  return html`
    ${live.length > 0 && html`<section><h1>On now</h1><ul class="cards">${live.map((n) => html`<li key=${n.id} class="card live"><div><h2>${n.title}</h2><p>Code ${n.code}, ${plural(n.teams, 'team')}, started ${day(n.created)}</p></div>
      <div class="row"><button class="btn main" onClick=${() => go('/present/' + n.id)}>Projector</button><button class="btn" onClick=${() => go('/run/' + n.id)}>Private controls</button><button class="quiet" onClick=${() => setAsk({ title: `Delete this night of ${n.title}?`, body: 'Its teams, answers and scores go for good. The quiz itself stays.', action: 'Delete the night', onYes: () => doing(call('game.delete', { id: n.id })) })}>Delete</button></div></li>`)}</ul></section>`}
    <section><div class="row between"><h1>Quizzes</h1><div class="row"><button class="btn" onClick=${() => picker.current.click()}>Import</button><button class="btn main" onClick=${fresh}>New quiz</button></div></div>
      <input ref=${picker} type="file" accept=".json,application/json" hidden onChange=${importFile} />
      ${!quizzes.length && html`<div class="empty"><p>No quizzes yet. Start a new one, or load the sample to see how every kind of question works.</p><button class="btn main" onClick=${() => doing(call('quiz.sample'))}>Add the sample quiz</button></div>`}
      <ul class="cards">${quizzes.map((z) => html`<li key=${z.id} class="card"><div><h2><a href=${'#/desk/quiz/' + z.id}>${z.title}</a></h2><p>${plural(z.rounds, 'round')}, ${plural(z.questions, 'question')}</p></div>
        <div class="row"><button class="btn main" onClick=${() => run(z)}>Run it</button><button class="btn" onClick=${() => go('/desk/quiz/' + z.id)}>Edit</button><button class="quiet" onClick=${() => doing(call('quiz.copy', { id: z.id }))}>Copy</button><button class="quiet" onClick=${() => exportQuiz(z.id).catch(oops)}>Export</button>
        <button class="quiet" onClick=${() => setAsk({ title: `Delete ${z.title}?`, body: 'The questions stay in your question bank.', action: 'Delete the quiz', onYes: () => doing(call('quiz.delete', { id: z.id })) })}>Delete</button></div></li>`)}</ul></section>
    ${done.length > 0 && html`<section><h1>Past nights</h1><ul class="cards">${done.map((n) => html`<li key=${n.id} class="card"><div><h2>${n.title}</h2><p>${day(n.created)}, ${plural(n.teams, 'team')}</p></div><div class="row"><button class="btn" onClick=${() => go('/run/' + n.id)}>See results</button><button class="quiet" onClick=${() => setAsk({ title: `Delete ${n.title}, ${day(n.created)}?`, body: 'Its scores go for good.', action: 'Delete the night', onYes: () => doing(call('game.delete', { id: n.id })) })}>Delete</button></div></li>`)}</ul></section>`}
    ${ask && html`<${Confirm} ...${ask} onClose=${() => setAsk(null)} />`}`;
}

// Exports carry their pictures and clips, so a quiz can move between copies of the app.
async function exportQuiz(id) {
  const data = await call('quiz.export', { id });
  data.files = {};
  for (const r of data.rounds) for (const q of r.questions) {
    const src = q.media?.src;
    if (!src?.startsWith('m:') || data.files[src]) continue;
    const blob = await (await fetch(await mediaUrl(src))).blob();
    data.files[src] = await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(blob); });
  }
  saveFile(`${data.title}.json`, JSON.stringify(data), 'application/json');
}
async function importQuiz(data) {
  const moved = {};
  for (const [src, url] of Object.entries(data.files ?? {})) if (/^data:(image|audio|video)\//.test(url)) moved[src] = (await upload(await (await fetch(url)).blob())).src;
  for (const r of data.rounds ?? []) for (const q of r.questions ?? []) if (q.media?.src?.startsWith('m:')) { if (moved[q.media.src]) q.media.src = moved[q.media.src]; else q.media = null; }
  delete data.files;
  return call('quiz.import', { data });
}

function QuizEditor({ id }) {
  const [z, setZ] = useState(null), [bank, setBank] = useState({}), [state, setState] = useState('Saved'), [editing, setEditing] = useState(null), [adding, setAdding] = useState(null), [ask, setAsk] = useState(null);
  const job = useRef({});
  useEffect(() => {
    Promise.all([call('quiz.get', { id }), call('q.list')]).then(([quiz, qs]) => { setBank(Object.fromEntries(qs.map((q) => [q.id, q]))); setZ(quiz); }).catch((e) => { oops(e); go('/desk'); });
    return () => { if (job.current.z) call('quiz.save', { quiz: job.current.z }).catch(oops); clearTimeout(job.current.t); };
  }, []);
  const save = async () => {
    const quiz = job.current.z; if (!quiz) return;
    clearTimeout(job.current.t); job.current.z = null;
    try { await call('quiz.save', { quiz: { ...quiz, title: quiz.title.trim() || 'Untitled quiz' } }); setState(job.current.z ? 'Saving…' : 'Saved'); } catch (e) { job.current.z ??= quiz; setState('Not saved'); oops(e); }
  };
  const change = (next) => { setZ(next); setState('Saving…'); job.current.z = next; clearTimeout(job.current.t); job.current.t = setTimeout(save, 600); };
  const round = (i, patch) => change({ ...z, rounds: z.rounds.map((r, k) => (k === i ? { ...r, ...patch } : r)) });
  const swap = (a, i, d) => { const b = [...a]; [b[i], b[i + d]] = [b[i + d], b[i]]; return b; };
  if (!z) return html`<p class="boot">Opening the quiz…</p>`;
  const addRound = (kind) => {
    const tiebreak = kind === 'tie', side = kind === 'side';
    change({ ...z, rounds: [...z.rounds, { id: 'r' + Math.random().toString(36).slice(2, 10).padEnd(6, '0'), title: tiebreak ? 'Tie-break' : side ? 'Dingbats' : `Round ${z.rounds.filter((r) => !r.tiebreak && !r.side).length + 1}`, intro: '', show: side ? 'all' : 'step', lock: tiebreak ? 'question' : 'round', seconds: tiebreak ? 45 : 0, tiebreak, side, auto: true, questions: [] }] });
  };
  const run = async () => { await save(); try { go('/present/' + (await call('game.create', { quiz: id })).id); } catch (e) { oops(e); } };
  return html`<div class="editor">
    <div class="row between"><button class="quiet" onClick=${() => go('/desk')}>All quizzes</button><span class="fine" aria-live="polite">${state}</span></div>
    <input class="title-in" aria-label="Quiz name" value=${z.title} maxlength="80" onInput=${(e) => change({ ...z, title: e.target.value })} />
    <div class="row between"><${Toggle} on=${z.joker} onChange=${(joker) => change({ ...z, joker })}>Teams get a joker that doubles one round<//><button class="btn main" disabled=${!z.rounds.some((r) => !r.side && !r.tiebreak && r.questions.length)} onClick=${run}>Run it</button></div>
    ${z.rounds.map((r, i) => html`<section class="round" key=${r.id}>
      <header><b class="mat">${r.tiebreak ? '=' : r.side ? '+' : z.rounds.slice(0, i + 1).filter((x) => !x.tiebreak && !x.side).length}</b><input aria-label="Round name" value=${r.title} maxlength="80" onInput=${(e) => round(i, { title: e.target.value })} />
        <div class="nudge"><button aria-label="Move round up" disabled=${!i} onClick=${() => change({ ...z, rounds: swap(z.rounds, i, -1) })}><${Up} /></button><button aria-label="Move round down" disabled=${i === z.rounds.length - 1} onClick=${() => change({ ...z, rounds: swap(z.rounds, i, 1) })}><${Down} /></button></div></header>
      ${r.tiebreak && html`<p class="fine">Only used if the top teams finish level. Best with one “nearest wins” number question. It doesn’t add points.</p>`}
      ${r.side && html`<p class="fine">Open on phones all night, next to the other rounds. Teams dip in and out until you close it. Good for dingbats and picture rounds.</p>`}
      <details><summary>${roundSummary(r)}</summary><div class="round-set">
        <${Field} label="Introduction"><input value=${r.intro} maxlength="400" placeholder="Read out before the round starts" onInput=${(e) => round(i, { intro: e.target.value })} /><//>
        ${r.side ? html`<${Toggle} on=${r.auto} onChange=${(auto) => round(i, { auto })}>Open it as soon as teams join<//>` : html`<div class="field"><span class="label">Show questions</span><${Segments} label="Show questions" value=${r.show} options=${{ step: 'One at a time', all: 'All at once' }} onChange=${(show) => round(i, { show })} /></div>
        ${r.show === 'step' && html`<div class="field"><span class="label">Teams can change answers</span><${Segments} label="Teams can change answers" value=${r.lock} options=${{ round: 'Until the round closes', question: 'Until the next question' }} onChange=${(lock) => round(i, { lock })} /></div>`}
        <${Field} label=${r.lock === 'question' && r.show === 'step' ? 'Seconds for each question' : 'Seconds for the whole round'} hint="0 means no clock. You can start one on the night."><input class="narrow" type="number" min="0" max="3600" inputmode="numeric" value=${r.seconds} onInput=${(e) => round(i, { seconds: Number(e.target.value) || 0 })} /><//>`}
        <button class="quiet" onClick=${() => setAsk({ title: `Remove ${r.title}?`, body: 'Its questions stay in your question bank.', action: 'Remove the round', onYes: () => change({ ...z, rounds: z.rounds.filter((_, k) => k !== i) }) })}>Remove this round</button></div></details>
      <ol class="q-list">${r.questions.map((qid, k) => bank[qid] && html`<li key=${qid}><button class="q-row" onClick=${() => setEditing({ q: bank[qid] })}><${QLine} q=${bank[qid]} /></button>
        <div class="nudge"><button aria-label="Move up" disabled=${!k} onClick=${() => round(i, { questions: swap(r.questions, k, -1) })}><${Up} /></button><button aria-label="Move down" disabled=${k === r.questions.length - 1} onClick=${() => round(i, { questions: swap(r.questions, k, 1) })}><${Down} /></button><button aria-label="Take out of this round" onClick=${() => round(i, { questions: r.questions.filter((x) => x !== qid) })}><${X} /></button></div></li>`)}</ol>
      <div class="row"><button class="btn" onClick=${() => setEditing({ round: i, q: r.tiebreak ? { type: 'number', mode: 'nearest' } : null })}>Write a question</button><button class="btn" onClick=${() => setAdding(i)}>Pick from your bank</button></div>
    </section>`)}
    <div class="row"><button class="btn" onClick=${() => addRound()}>Add a round</button><button class="btn" onClick=${() => addRound('side')}>Add an all-night round</button>${!z.rounds.some((r) => r.tiebreak) && html`<button class="btn" onClick=${() => addRound('tie')}>Add a tie-break</button>`}</div>
    ${editing && html`<${QuestionEditor} q=${editing.q} onClose=${() => setEditing(null)} onSaved=${(q, more) => { setBank((b) => ({ ...b, [q.id]: q })); if (editing.round !== undefined) round(editing.round, { questions: [...z.rounds[editing.round].questions, q.id] }); setEditing(more ? { round: editing.round, q: { type: q.type, category: q.category }, n: Math.random() } : null); }} key=${editing.n ?? editing.q?.id ?? 'new'} more=${editing.round !== undefined} />`}
    ${adding !== null && html`<${Picker} bank=${Object.values(bank)} used=${z.rounds.flatMap((r) => r.questions)} onClose=${() => setAdding(null)} onPick=${(ids) => { round(adding, { questions: [...z.rounds[adding].questions, ...ids] }); setAdding(null); }} />`}
    ${ask && html`<${Confirm} ...${ask} onClose=${() => setAsk(null)} />`}
  </div>`;
}
const roundSummary = (r) => r.side ? (r.auto ? 'Opens as soon as teams join' : 'Opens when you say so') : `${r.show === 'all' ? 'All shown at once' : 'One at a time'}, ${r.show !== 'all' && r.lock === 'question' ? 'locked before the next' : 'open until the round closes'}${r.seconds ? `, ${r.seconds} seconds${r.lock === 'question' && r.show !== 'all' ? ' each' : ''}` : ', no clock'}`;
const Up = () => html`<svg viewBox="0 0 20 20" width="18" aria-hidden="true"><path d="M4 13l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.5" /></svg>`;
const Down = () => html`<svg viewBox="0 0 20 20" width="18" aria-hidden="true"><path d="M4 7l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" /></svg>`;
const X = () => html`<svg viewBox="0 0 20 20" width="18" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="2.5" /></svg>`;

const QLine = ({ q }) => html`<span class="q-text">${q.text}</span><span class="fine">${rightAnswer(q)}</span><span class="tags"><i>${TYPES[q.type]}</i>${q.media && html`<i>${{ image: 'Picture', audio: 'Sound', video: 'Video' }[q.media.kind]}</i>`}${q.category && html`<i>${q.category}</i>`}${q.asked && html`<i>Asked ${day(q.asked)}</i>`}</span>`;

function useFilter(bank) {
  const [text, setText] = useState(''), [cat, setCat] = useState(''), [fresh, setFresh] = useState(false);
  const cats = useMemo(() => [...new Set(bank.map((q) => q.category).filter(Boolean))].sort(), [bank]);
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const list = bank.filter((q) => (!cat || q.category === cat) && (!fresh || !q.asked) && words.every((w) => `${q.text} ${rightAnswer(q)} ${q.category}`.toLowerCase().includes(w))).sort((a, b) => b.made - a.made);
  return [list, html`<div class="filters"><input type="search" aria-label="Search questions" placeholder="Search questions" value=${text} onInput=${(e) => setText(e.target.value)} />
    <select aria-label="Category" value=${cat} onChange=${(e) => setCat(e.target.value)}><option value="">Every category</option>${cats.map((c) => html`<option key=${c}>${c}</option>`)}</select><${Toggle} on=${fresh} onChange=${setFresh}>Never asked<//></div>`];
}

function Picker({ bank, used, onPick, onClose }) {
  const free = useMemo(() => bank.filter((q) => !used.includes(q.id)), [bank]);
  const [list, filters] = useFilter(free), [sel, setSel] = useState([]);
  return html`<${Dialog} title="Pick questions" wide onClose=${onClose}>${filters}
    ${!list.length && html`<p class="empty">${free.length ? 'Nothing matches that.' : 'Every question in your bank is already in this quiz.'}</p>`}
    <ul class="pick">${list.slice(0, 200).map((q) => html`<li key=${q.id}><label><input type="checkbox" checked=${sel.includes(q.id)} onChange=${(e) => setSel(e.target.checked ? [...sel, q.id] : sel.filter((x) => x !== q.id))} /><span class="q-row"><${QLine} q=${q} /></span></label></li>`)}</ul>
    <div class="dialog-foot"><button class="btn main wide" disabled=${!sel.length} onClick=${() => onPick(sel)}>${sel.length ? `Add ${plural(sel.length, 'question')}` : 'Tick the ones you want'}</button></div><//>`;
}

// ------------------------------------------------------------- question bank

function Bank() {
  const [bank, setBank] = useState(null), [editing, setEditing] = useState(null), [ask, setAsk] = useState(null), [csv, setCsv] = useState(false);
  const load = () => call('q.list').then(setBank).catch(oops);
  useEffect(() => { load(); }, []);
  const [list, filters] = useFilter(bank ?? []);
  if (!bank) return html`<p class="boot">Fetching your questions…</p>`;
  return html`<section><div class="row between"><h1>${plural(bank.length, 'question')}</h1><div class="row"><button class="btn" onClick=${() => setCsv(true)}>Import a spreadsheet</button><button class="btn main" onClick=${() => setEditing({})}>Write a question</button></div></div>
    ${bank.length > 0 ? filters : html`<p class="empty">Your bank is empty. Questions you write in a quiz are kept here too, so you can use them again.</p>`}
    ${bank.length > 0 && !list.length && html`<p class="empty">Nothing matches that.</p>`}
    <ul class="q-list plain">${list.slice(0, 300).map((q) => html`<li key=${q.id}><button class="q-row" onClick=${() => setEditing({ q })}><${QLine} q=${q} /></button><div class="nudge"><button aria-label="Delete question" onClick=${() => setAsk({ title: 'Delete this question?', body: `“${q.text}” also comes out of any quiz that uses it.`, action: 'Delete the question', onYes: () => call('q.delete', { id: q.id }).then(load, oops) })}><${X} /></button></div></li>`)}</ul>
    ${editing && html`<${QuestionEditor} key=${editing.n ?? 1} q=${editing.q} more=${!editing.q?.id} onClose=${() => setEditing(null)} onSaved=${(q, more) => { load(); setEditing(more ? { q: { type: q.type, category: q.category }, n: Math.random() } : null); }} />`}
    ${csv && html`<${CSVImport} onClose=${() => setCsv(false)} onDone=${(n) => { setCsv(false); load(); toast(`${plural(n, 'question')} added`); }} />`}
    ${ask && html`<${Confirm} ...${ask} onClose=${() => setAsk(null)} />`}</section>`;
}

function CSVImport({ onClose, onDone }) {
  const [text, setText] = useState(''), [error, setError] = useState('');
  const send = async () => { try { onDone((await call('q.csv', { csv: text })).added.length); } catch (e) { setError(e.message); } };
  return html`<${Dialog} title="Import a spreadsheet" wide onClose=${onClose}>
    <p>Save it as CSV with these column names in the first row. Only <b>question</b> and <b>answer</b> are needed.</p>
    <div class="scroll-x"><table class="help"><thead><tr><th>type</th><th>question</th><th>answer</th><th>options</th><th>points</th><th>category</th><th>fact</th></tr></thead><tbody>
      <tr><td>text</td><td>Chemical symbol W?</td><td>Tungsten|Wolfram</td><td></td><td>1</td><td>Science</td><td></td></tr>
      <tr><td>choice</td><td>Boole’s city?</td><td>Cork</td><td>Dublin|Cork|Galway</td><td>1</td><td>History</td><td></td></tr>
      <tr><td>number</td><td>Eiffel Tower height?</td><td>330</td><td>nearest</td><td>1</td><td></td><td></td></tr>
      <tr><td>list</td><td>Name two primary colours</td><td>Red|Blue|Yellow</td><td>2</td><td>1</td><td></td><td></td></tr>
      <tr><td>order</td><td>Oldest first</td><td>Stone|Bronze|Iron</td><td></td><td>2</td><td></td><td></td></tr></tbody></table></div>
    <input type="file" accept=".csv,text/csv" onChange=${async (e) => { const f = e.target.files[0]; if (f) { setText(await f.text()); setError(''); } }} />
    <${Field} label="Or paste it here"><textarea rows="6" value=${text} onInput=${(e) => setText(e.target.value)}></textarea><//>
    ${error && html`<p class="error" role="alert">${error}</p>`}
    <div class="dialog-foot"><button class="btn main wide" disabled=${!text.trim()} onClick=${send}>Add these questions</button></div><//>`;
}

const START = { type: 'text', text: '', category: '', points: 1, fact: '', media: null, options: ['', '', '', ''], correct: 0, accept: [''], strict: false, value: '', mode: 'exact', tolerance: 0, unit: '', items: ['', '', ''], count: 1 };

export function QuestionEditor({ q, onSaved, onClose, more }) {
  const [f, setF] = useState(() => {
    const s = { ...START, ...q };
    if (q?.type === 'list' && q.items) s.items = q.items.map((v) => v.join(' / '));
    if (s.type === 'text' && q?.accept) s.accept = q.accept;
    return s;
  });
  const [error, setError] = useState(''), [busy, setBusy] = useState(''), [leaving, setLeaving] = useState(false);
  const first = useRef(JSON.stringify(f));
  const close = () => (JSON.stringify(f) === first.current || leaving ? onClose() : setLeaving(true));
  const set = (patch) => { setF((x) => ({ ...x, ...patch })); setError(''); setLeaving(false); };
  const val = (k) => (e) => set({ [k]: e.target.value });
  const save = async (again) => {
    setBusy('save');
    const body = { ...f, items: f.type === 'list' ? f.items.map((x) => x.split('/').map((y) => y.trim())) : f.items };
    try { onSaved(await call('q.save', { q: body }), again); toast('Question saved'); } catch (e) { setError(e.message); }
    setBusy('');
  };
  const pickType = (type) => {
    if (type === 'truefalse') return set({ type: 'choice', options: ['True', 'False'], correct: 0 });
    return set({ type });
  };
  return html`<${Dialog} title=${q?.id ? 'Edit question' : 'New question'} wide onClose=${close}>
    <${Segments} label="Question type" value=${f.type} options=${TYPES} onChange=${pickType} />
    <${Field} label="Question"><textarea rows="3" value=${f.text} maxlength="1000" onInput=${val('text')}></textarea><//>
    <${MediaField} media=${f.media} onChange=${(media) => set({ media })} />
    ${f.type === 'choice' && html`<div class="field"><span class="label">Options, with the right one ticked</span><div class="stack">${f.options.map((o, i) => html`<div class="row nowrap" key=${i}><input type="radio" name="right" aria-label=${`Option ${i + 1} is right`} checked=${f.correct === i} onChange=${() => set({ correct: i })} /><input aria-label=${`Option ${i + 1}`} value=${o} maxlength="200" onInput=${(e) => set({ options: f.options.map((x, k) => (k === i ? e.target.value : x)) })} /></div>`)}</div>
      <div class="row">${f.options.length < 8 && html`<button class="quiet" onClick=${() => set({ options: [...f.options, ''] })}>Add an option</button>`}<button class="quiet" onClick=${() => pickType('truefalse')}>Make it true or false</button></div></div>`}
    ${f.type === 'text' && html`<div class="field"><span class="label">Right answer</span><${Rows} items=${f.accept} label="Accepted answer" add="Accept another answer" onChange=${(accept) => set({ accept })} />
      <span class="hint">The first is read out. Capitals, accents, punctuation and “the” never matter, and small typos are forgiven.</span></div><${Toggle} on=${f.strict} onChange=${(strict) => set({ strict })}>Spelling has to be right<//>`}
    ${f.type === 'number' && html`<div class="row top"><${Field} label="Right answer"><input class="narrow" inputmode="decimal" value=${f.value} onInput=${val('value')} /><//><${Field} label="Unit, if any"><input class="narrow" value=${f.unit} placeholder="metres" onInput=${val('unit')} /><//></div>
      <div class="field"><span class="label">Who scores</span><${Segments} label="Who scores" value=${f.mode} options=${{ exact: 'Anyone who’s right', nearest: 'Nearest wins' }} onChange=${(mode) => set({ mode })} /></div>
      ${f.mode === 'exact' && html`<${Field} label="Allow this much either side"><input class="narrow" inputmode="decimal" value=${f.tolerance} onInput=${val('tolerance')} /><//>`}`}
    ${f.type === 'list' && html`<div class="field"><span class="label">Every answer you’d accept</span><${Rows} items=${f.items} label="Answer" add="Add an answer" onChange=${(items) => set({ items })} /><span class="hint">Use a slash for different ways of saying the same thing: Holland / Netherlands.</span></div>
      <${Field} label="How many teams have to name"><input class="narrow" type="number" min="1" max="20" value=${f.count} onInput=${(e) => set({ count: Number(e.target.value) })} /><//>`}
    ${f.type === 'order' && html`<div class="field"><span class="label">Items, in the right order</span><${Rows} items=${f.items} label="Item" add="Add an item" max=${8} onChange=${(items) => set({ items })} /><span class="hint">Teams see them shuffled. All or nothing.</span></div>`}
    <div class="row top"><${Field} label=${f.type === 'list' ? 'Points each' : 'Points'}><input class="narrow" type="number" min="0" max="100" step="0.5" value=${f.points} onInput=${val('points')} /><//><${Field} label="Category"><input value=${f.category} maxlength="40" onInput=${val('category')} /><//></div>
    <${Field} label="Something to add when you give the answer"><input value=${f.fact} maxlength="500" onInput=${val('fact')} /><//>
    ${error && html`<p class="error" role="alert">${error}</p>`}
    <div class="dialog-foot">${leaving ? html`<p role="alert"><b>${q?.id ? 'Your changes aren’t saved.' : 'This question isn’t saved.'}</b></p><button class="btn" onClick=${onClose}>${q?.id ? 'Drop the changes' : 'Throw it away'}</button><button class="btn main" onClick=${() => setLeaving(false)}>Keep writing</button>`
    : html`${more && html`<button class="btn" disabled=${!!busy} onClick=${() => save(true)}>Save, then another</button>`}<button class="btn main" disabled=${!!busy} onClick=${() => save(false)}>Save question</button>`}</div><//>`;
}

const Rows = ({ items, onChange, label, add, max = 40 }) => html`<div class="stack">${items.map((x, i) => html`<div class="row nowrap" key=${i}><input aria-label=${`${label} ${i + 1}`} value=${x} maxlength="200" onInput=${(e) => onChange(items.map((y, k) => (k === i ? e.target.value : y)))} />${items.length > 1 && html`<button type="button" class="nudge-x" aria-label=${`Remove ${label.toLowerCase()} ${i + 1}`} onClick=${() => onChange(items.filter((_, k) => k !== i))}><${X} /></button>`}</div>`)}${items.length < max && html`<button type="button" class="quiet" onClick=${() => onChange([...items, ''])}>${add}</button>`}</div>`;

// Phone photos are several megabytes and every phone in the room fetches them, so shrink first.
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type) || (file.size < 400_000 && !/hei[cf]/.test(file.type))) return file;
  try {
    const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    const out = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
    return out && (out.size < file.size || /hei[cf]/.test(file.type)) ? out : file;
  } catch { return file; }
}

function MediaField({ media, onChange }) {
  const pick = useRef(), [busy, setBusy] = useState(false);
  const add = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    setBusy(true);
    try { const m = await upload(await shrink(f)); onChange({ ...m, name: f.name, alt: '', phones: m.kind === 'image' }); } catch (err) { oops(err); }
    setBusy(false);
  };
  return html`<div class="field"><span class="label">Picture, sound or video</span>
    ${media ? html`<div class="media-box"><${Media} media=${media} />
      <${Toggle} on=${media.phones} onChange=${(phones) => onChange({ ...media, phones })}>Show it on phones too, not only the big screen<//>
      ${media.kind === 'image' && html`<${Field} label="Describe it for anyone who can’t see it" hint="Take care not to give the answer away."><input value=${media.alt} maxlength="200" onInput=${(e) => onChange({ ...media, alt: e.target.value })} /><//>`}
      <button class="quiet" onClick=${() => onChange(null)}>Take it off</button></div>`
      : html`<button class="btn" disabled=${busy} onClick=${() => pick.current.click()}>${busy ? 'Uploading…' : 'Add a file'}</button>`}
    <input ref=${pick} type="file" hidden accept="image/*,audio/*,video/*" onChange=${add} /></div>`;
}

// -------------------------------------------------------------------- people

function People({ user, out }) {
  const [list, setList] = useState([]), [f, setF] = useState({ name: '', password: '', role: 'quizmaster' }), [pw, setPw] = useState({ old: '', password: '' }), [ask, setAsk] = useState(null), [reset, setReset] = useState(null);
  const admin = user.role === 'admin';
  const load = () => admin && call('users.list').then(setList, oops);
  useEffect(() => { load(); }, []);
  const add = async (e) => { e.preventDefault(); try { await call('users.add', f); toast(`${f.name} can sign in now`); setF({ name: '', password: '', role: 'quizmaster' }); load(); } catch (err) { oops(err); } };
  const change = async (e) => { e.preventDefault(); try { const r = await call('password', pw); staffKey.set(r.token); setPw({ old: '', password: '' }); toast('Password changed. Other devices have been signed out.'); } catch (err) { oops(err); } };
  return html`${admin && html`<section><h1>People</h1><p>Quizmasters write and run quizzes. Admins can also add and remove people.</p>
      <ul class="cards">${list.map((u) => html`<li key=${u.id} class="card"><div><h2>${u.name}</h2><p>${u.role === 'admin' ? 'Admin' : 'Quizmaster'}${u.id === user.id ? ', you' : ''}</p></div>${u.id !== user.id && html`<div class="row"><button class="btn" onClick=${() => setReset({ ...u, password: '' })}>Set a new password</button><button class="quiet" onClick=${() => setAsk({ title: `Remove ${u.name}?`, body: 'They’re signed out straight away. Their quizzes stay.', action: `Remove ${u.name}`, onYes: () => call('users.remove', { id: u.id }).then(load, oops) })}>Remove</button></div>`}</li>`)}</ul>
      <form class="panel" onSubmit=${add}><h2>Add someone</h2><div class="row top"><${Field} label="Name"><input value=${f.name} autocomplete="off" onInput=${(e) => setF({ ...f, name: e.target.value })} /><//><${Field} label="Password to give them"><input value=${f.password} autocomplete="off" onInput=${(e) => setF({ ...f, password: e.target.value })} /><//></div>
        <${Segments} label="Role" value=${f.role} options=${{ quizmaster: 'Quizmaster', admin: 'Admin' }} onChange=${(role) => setF({ ...f, role })} /><button class="btn main">Add them</button></form></section>`}
    <section><h1>Your password</h1><form class="panel" onSubmit=${change}><div class="row top"><${Field} label="Current password"><input type="password" autocomplete="current-password" value=${pw.old} onInput=${(e) => setPw({ ...pw, old: e.target.value })} /><//><${Field} label="New password"><input type="password" autocomplete="new-password" value=${pw.password} onInput=${(e) => setPw({ ...pw, password: e.target.value })} /><//></div><button class="btn">Change password</button></form><button class="btn out-here" onClick=${out}>Sign out of this device</button></section>
    ${reset && html`<${Dialog} title=${`New password for ${reset.name}`} onClose=${() => setReset(null)}><form onSubmit=${async (e) => { e.preventDefault(); try { await call('users.reset', { id: reset.id, password: reset.password }); toast('Password set'); setReset(null); } catch (err) { oops(err); } }}><${Field} label="Password to give them"><input value=${reset.password} onInput=${(e) => setReset({ ...reset, password: e.target.value })} /><//><button class="btn main">Set password</button></form><//>`}
    ${ask && html`<${Confirm} ...${ask} onClose=${() => setAsk(null)} />`}`;
}
