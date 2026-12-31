# Devpost submission draft — Sky Nine Rush

Category 3 (Event Mini Game), Cloud9 x JetBrains: Sky's The Limit
Hackathon 2026. Deadline: January 12, 2027, 11:00 am Pacific Time
(January 13, 2027, 02:00 WIB).

Placeholders in [BRACKETS] must be filled with real links/facts before
submitting. Do not submit bracketed text.

---

## Project name

Sky Nine Rush

## Tagline (one line)

A 60-second booth aim game: hit the orbs, chase the gold, dodge the storm,
and climb the offline leaderboard.

## Category

Category 3 — Event Mini Game

## Links

- Working demo (judge-accessible, no login): [DEMO URL — GitHub Pages or itch.io]
- Public open-source repository (MIT): [REPO URL]
- Demo video (public YouTube, under 3 minutes): [YOUTUBE URL]
- Bonus AI workflow story (optional, only if accurate): [AI_SHOWCASE URL or delete this line]

## Inspiration

A booth game has about ten seconds to explain itself to someone standing in
line, and about a minute before the line needs to move. We wanted the
esports skill every fan already understands, the flick shot, distilled into
something a first-time player gets instantly but a competitive player still
wants to run back: aim fast, but also decide fast. That second part is the
twist. Red storm decoys punish pure clicking, so the best score belongs to
the player who aims *and* holds their nerve.

## What it does

Sky Nine Rush is a 60-second mouse-and-touch aim game that runs in any
browser with no install and no network connection.

- Blue orbs are worth 100 points and build a combo multiplier (up to x4,
  +1 every 8 consecutive hits). Rare gold orbs are worth 300 but are smaller
  and expire quickly. Red storm decoys cost 150 points and 2 seconds and
  break the combo.
- The session runs through four 15-second phases (Warm-Up, Rush Hour, Storm
  Front, Final Flick). Targets spawn and move faster, expire sooner, and
  decoys become more common, so difficulty ramps inside a single run.
- Targets shrink as their lifetime runs out and carry a lifetime ring, so
  urgency is visible and fair. Targets are coded by shape as well as colour
  (ring, star, ✕) for colour-blind players.
- The end screen gives an S/A/B/C/D grade from score *and* accuracy, plus
  best combo, average reaction time, and gold caught. Players enter 3
  initials to join a top-10 leaderboard stored locally on the booth machine,
  no Wi-Fi required.
- Booth operation is built in: one-click reset between players, an attract
  screen that returns automatically after 45 seconds idle on the score
  screen, auto-pause if the tab loses focus so nobody's clock burns,
  fullscreen mode, and synthesized sound with a mute toggle. All artwork is
  drawn in code and all audio is generated with WebAudio, so the whole game
  is a few static files that work fully offline.

## How we built it

Plain HTML, CSS, and vanilla JavaScript on a canvas, deliberately with zero
dependencies and zero external requests, because a booth machine should not
care whether the venue Wi-Fi is alive. The game rules (phases, scoring,
combo multiplier, grades, leaderboard math) live in a pure, DOM-free module,
`game-logic.js`, which is unit-tested in Node and shared unchanged with the
browser build. `game.js` owns rendering, input, particles, and sound.

## JetBrains tools used (tooling explanation)

[FILL IN AFTER THE REAL WEBSTORM SESSION — see JETBRAINS-SETUP.md. Keep only
what actually happened. Target wording:]

The project was developed in **WebStorm**, the JetBrains IDE for JavaScript,
using a free 30-day trial (the hackathon's All Products Pack codes were out
of supply, and the rules expressly allow trial/EAP access). WebStorm was
used for project navigation across the HTML/CSS/JS files, live editing with
code inspections, running and previewing the game during development, and
running the Node unit-test suite from the integrated terminal. The `.idea/`
project folder is committed to the repository as supporting evidence, as
the rules encourage.

[Only if true, add: Junie / JetBrains Air was used for … and the workflow
story is in AI_SHOWCASE.md. Otherwise delete this bracket.]

## Challenges we ran into

- Making 60 seconds feel like an arc instead of a flat clicking test. The
  fix was the four-phase ramp plus decoys: early play teaches, late play
  tests judgement.
- Keeping scoring honest. A pure points race rewards spray-clicking, so the
  grade is gated by accuracy and empty clicks break the combo.
- Booth reliability: no assets to fail loading, no account, no network, a
  clean reset, and an idle return so the game is always ready for the next
  player without staff intervention.

## Accomplishments we're proud of

- A complete loop (attract screen → countdown → four phases → grade screen →
  leaderboard → auto-reset) in a handful of static files.
- Pure game logic with a passing Node test suite covering phase boundaries,
  scoring, spawn distribution, grades, and leaderboard behaviour.
- Shape-plus-colour target coding and lifetime rings that make the game
  readable at a glance from behind a booth queue.

## What we learned

Constraints are a feature at a booth: the under-3-minute session, the
no-tutorial rule, and the offline requirement each removed a design crutch
and made the core loop tighter.

## What's next

- A second-monitor leaderboard view for the booth display.
- Optional GRID-data flavour (for example, a "pro reaction time" benchmark
  card between runs), kept optional so the game still runs offline.
- A 2-player split-screen duel mode on one keyboard/mouse pair for finals
  activations.

## Testing instructions for judges

Open the demo link and press **Start 60-second run**. Mouse or touch: click
blue and gold orbs, avoid red ✕ decoys. `Space` starts, `R` resets, `F`
toggles fullscreen, `P` pauses. No login or install is needed. To run from
source, open `index.html` or serve the folder with any static server
(`python3 -m http.server 8000`). Unit tests: `node --test "tests/*.test.mjs"`.

## Originality note

Sky Nine Rush is an original game with original names, code-drawn artwork,
and synthesized sound. It uses no third-party assets, trademarks, or music,
and is not affiliated with Cloud9, JetBrains, or Riot Games.
