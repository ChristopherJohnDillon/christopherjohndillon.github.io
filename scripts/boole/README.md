# Boole

A pub quiz you host yourself. Write quizzes in advance, put a QR code on the telly, and let teams answer on their phones. It marks itself and asks you about the doubtful ones.

Named after George Boole, who made a career out of true and false.

## What it does

**Quizmaster**
- Sign in, keep a question bank, build quizzes ahead of time, reuse and export them
- Multiple choice, written answers, numbers (exact, or nearest wins), name several, put in order
- Pictures, sound and video on any question
- Import questions from a CSV
- Rounds that show one question at a time or all at once, locking per question or per round, with or without a clock
- All-night rounds (dingbats, picture sheets) that stay open on phones beside everything else until you close them
- A joker round, a tie-break that only runs if it's needed, bonus points, breaks, a third-second-first finish
- Practice teams, so you can rehearse
- Scores and every answer as CSV afterwards
- Admins can add other quizmasters

**Teams**: scan, pick a name, play. No app or account. Several phones can share a team by PIN. Answers save as they type and catch up after a lost signal.

**Projector**: run the night from one laptop plugged into the projector. The room sees the big screen; you drive it from a bar that hides itself and never shows an answer. Presentation clickers and arrow keys work (`P` plays a clip, `F` goes full screen). Or keep the answers on your own phone and put the big screen on something else.

## Host it

### Cloudflare, free plan

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/ChristopherJohnDillon/christopherjohndillon.github.io/tree/gh-pages/scripts/boole)

It asks for a `SETUP_CODE`. Make one up, 8 characters or more. The example value is refused. Then open the address it gives you, go to **Quizmaster sign in**, and use the code once to create the admin login.

Or from a terminal:

```sh
npm install
npx wrangler secret put SETUP_CODE
npm run deploy
```

Everything lives in one SQLite-backed Durable Object: logins, quizzes, uploads and live games. Uploads are capped at 25 MB each.

### Docker

```sh
docker compose up -d
docker compose logs quiz     # shows the setup code on first run
```

For HTTPS on your own domain, put `DOMAIN=quiz.example.com` and `TRUST_PROXY=1` in `.env` and run `docker compose --profile https up -d`.

### Just Node

Needs Node 22.13 or newer.

```sh
npm install --omit=dev
npm start
```

Then open `http://localhost:8080`. The QR code uses your Mac's Wi-Fi address, so phones on the same network can join with no internet at all.

### Pages on one site, API on another

```sh
npm run site -- ../my-site/quiz https://boole-quiz.you.workers.dev
```

Leave the address off for try-it mode: the same engine running in one browser, for a look round. Other phones can't join that.

## Settings (Node and Docker)

| Variable | Default | |
|---|---|---|
| `SETUP_CODE` | made up and printed | needed once, to create the admin |
| `PORT` | 8080 | |
| `DB_FILE` | `data/boole.db` | the whole lot, uploads included. Back this up |
| `PUBLIC_URL` | worked out | the address to put in the QR code |
| `TRUST_PROXY` | 0 | 1 if a reverse proxy sits in front, so sign-in limits see real addresses |
| `MAX_UPLOAD_MB` | 100 | |

## How it marks

Case, accents, punctuation, a leading "the", number words and Roman numerals never matter, so "Henry the 8th" is Henry VIII and "a hundred" is 100. After that it compares word by word:

- **Small slips score.** One wrong letter in a 6 to 9 letter word, two in a longer one, if the first letter is right. So do words that sound the same, such as Stephen and Steven. You see these and can undo them.
- **Near misses score nothing until you decide.** Short words (Monet or Manet), surnames on their own, extra words, "Paris or Rome".
- **A different real answer is never a typo.** Iceland doesn't score for Ireland. About 600 countries, capitals, elements, names and the like are listed in `web/engine/words.js`; add your own.
- **Numbers have to match.** Apollo 13 isn't Apollo 11, and Elizabeth I isn't Elizabeth II.

You rule on an answer once and it covers every team that wrote it. Totals are worked out from the answers each time, so changing a ruling fixes every score.

## What to know

- **Phones make cheating possible.** The quizmaster sees when a team's phone leaves the page during a round, and for how long. It's a nudge, not proof: a call or a locked screen looks the same, and a second phone doesn't show at all.
- Answers are never sent to phones or the big screen before you reveal them.
- Everyone with a login shares one question bank and one list of quizzes.
- One copy of the app suits one venue. A single process holds each game, so don't run several behind a load balancer.

## Where things are

```
web/engine/   the rules: engine.js (games, logins, scoring), marking.js, questions.js
web/js/       the screens: team, screen, run, desk
src/          node.js and worker.js, sharing app.js and storage.js
test/         npm test
```

MIT licensed. Bundled third-party work is listed in `web/licences.txt`.
