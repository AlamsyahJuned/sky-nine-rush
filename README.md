# Sky Nine Rush

A 60-second aim-and-judgement mini game built for an esports event booth.
Hit the blue orbs, chase the rare gold orb, and do **not** touch the red
storm decoys. One session, four escalating phases, a grade at the end, and a
local top-10 leaderboard that works with no Wi-Fi at all.

Built for **Category 3 (Event Mini Game)** of the Cloud9 x JetBrains:
Sky's The Limit Hackathon 2026 on Devpost.

![Sky Nine Rush start screen: three target types, one start button](docs/start-screen.png)

![Sky Nine Rush gameplay during the Rush Hour phase](docs/gameplay.png)

## Play it

No install, no build step, no network. Either:

- Open `index.html` directly in any modern browser, or
- Serve the folder statically, for example:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

The same static folder is the judge-accessible demo: it can be hosted as-is
on GitHub Pages, itch.io (HTML5), Netlify, or any static host.

## How to play

| Target | Effect |
| --- | --- |
| Blue orb (ring) | +100 points, builds your combo |
| Gold orb (star) | +300 points, smaller and expires fast |
| Red storm decoy (✕) | −150 points **and −2 seconds**, combo reset |

- **Controls:** mouse or touch only. `Space` starts, `R` resets, `F` toggles
  fullscreen, `P`/`Esc` pauses. Nobody needs a tutorial; the start screen
  shows the three targets and one button.
- **Combo multiplier:** every 8 consecutive hits raises the multiplier by
  one, up to x4. Empty clicks and decoys break the combo; expired orbs simply slip away, so choosing which target to chase is part of the game.
- **Four phases, 15 seconds each:** Warm-Up → Rush Hour → Storm Front →
  Final Flick. Targets spawn faster, move faster, expire sooner, and decoys
  get more common, so the late game tests judgement, not just clicking.
- **Grade:** the final S/A/B/C/D grade combines score *and* accuracy, so
  spray-clicking cannot outrank clean play. The end screen also shows best
  combo, average reaction time, and gold orbs caught.
- **Leaderboard:** enter 3 initials to save your score to a top-10 board
  stored in `localStorage` on the booth machine. Staff can clear it from the
  sidebar.

## Booth-ready details

- **Offline by design:** zero external requests. All artwork is drawn in
  code on a canvas; all sound is synthesized with WebAudio. There are no
  image, font, or audio files to load, license, or lose.
- **Clean reset between players:** one Reset button (or `R`) returns to the
  start screen; the score screen also returns on its own after 45 seconds
  idle, so the next person in line always sees a fresh start.
- **No burned clock:** if the tab loses visibility mid-run, the game pauses
  instead of eating the player's time.
- **Readable at a glance:** targets are coded by shape as well as colour
  (ring / star / ✕) for colour-blind players, a ring around each target
  shows its remaining lifetime, and the HUD keeps score, combo, accuracy,
  phase, and time visible at all times.
- **Sustained use:** a single `requestAnimationFrame` loop, capped particle
  counts, and device-pixel-ratio-aware rendering keep it smooth on a booth
  monitor or a laptop for hours.

## Project structure

```
index.html        Page, HUD, overlays, leaderboard sidebar
style.css         Layout and theme (no frameworks)
game-logic.js     Pure rules: phases, scoring, grades, leaderboard math
game.js           Canvas rendering, input, sound, game loop
tests/            Node unit tests for the pure logic
DEVPOST-WRITEUP.md  Draft Devpost submission text
VIDEO-SCRIPT.md     Script and shot list for the <3-minute demo video
JETBRAINS-SETUP.md  How the JetBrains tool requirement was met for free
AI_SHOWCASE.md      Optional bonus-prize workflow story (only if accurate)
```

The rules live in `game-logic.js` with no DOM access, so they are unit
tested in Node and shared unchanged with the browser build.

## Tests

```bash
node --check game.js
node --check game-logic.js
node --test "tests/*.test.mjs"
```

The suite covers phase boundaries and the difficulty ramp, combo multiplier
steps, point values, spawn-mix distribution, accuracy-gated grades, initials
sanitizing, and leaderboard insertion/capping.

## Built with JetBrains tools

<!-- FILL IN AFTER THE REAL SESSION — see JETBRAINS-SETUP.md. Do not submit
     claims that did not happen. Example of the finished wording: -->
This project was developed in **WebStorm** (JetBrains IDE) using a free
30-day trial: project navigation, live HTML/CSS/JS editing with inspections,
the built-in debugger, and the integrated terminal for running the Node test
suite. The `.idea/` project folder is committed as supporting evidence, as
the hackathon rules encourage.

## Originality and licensing

Sky Nine Rush is an original game with original names, artwork (drawn in
code), and synthesized sound. It is not affiliated with or endorsed by
Cloud9, JetBrains, Riot Games, VALORANT, or League of Legends, and it uses
no third-party assets, trademarks, or music.

Released under the MIT License — see [LICENSE](LICENSE).
