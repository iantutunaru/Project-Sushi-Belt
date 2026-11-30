# SB-T06 Core loop in placeholder shapes

**Model:** Opus, high effort. **Size:** 1 to 2 chats; ran 1. **Status:** done.
**Depends on:** SB-T04 (Phaser 4.2.1, SB-Q15; build setup SB-Q14). **Settles:** the core loop playable on the phone
and the PC in placeholder shapes, on a code structure that later tickets extend without touching each other.

## Goal

Build the core loop of `docs/design/rules.md` sections 1 and 3 on Phaser 4.2.1 (Vite 8.4, TypeScript 7.0): belt,
tap, tray, customers, kitchen, overflow warning, win, fail, retry, on one hand-made level, with tests. The automatic
pause screen releases Phaser's held touch pointers (SB-T04 round 5) and keeps the sound paused.

## Done when

1. The game is the root page (`index.html`, `src/`); `npm run build` builds only the game; the spikes still open on
   the dev server (SB-T04-Q6).
2. `src/core/` holds the rules with no Phaser import, stepped at a fixed 60 ticks a second, sending typed events
   (SB-T06-Q4, Q10). Unit tests (Vitest) cover tap routing, the tray, customers, the kitchen, overflow, win, fail and
   exact replay.
3. The hand-made level (SB-T06-Q1) plays in the browser: win, fail by overflow, retry in one tap.
4. A headless Chrome script plays the built game with real touch events: a win, an overflow fail, a retry, and a tap
   that still works after the pause screen.
5. `src/README.md` maps the modules and events; `AGENTS.md` points to it.
6. The user has played on the phone and the PC (checklist in `docs/sessions/`).

## User steps

- Play the level on the phone (Safari and Chrome) and on the PC; read the starting numbers against the feel.

## Decisions

| Id | Decision |
|---|---|
| SB-T06-Q1 | **One "full loop" level:** 3 dishes (California, salmon nigiri, salmon avocado maki), 3 seats, a 4-slot tray, a 12-spot belt, 8 customers ordering 1 or 2 dishes, plates nobody ordered in the kitchen's list. Winnable and losable to overflow. Not taken: teaching level L1 (cannot fail; SB-T07 makes the teaching levels); both. |
| SB-T06-Q2 | **When the kitchen's plate list ends, it starts again from the top.** The level never gets stuck and a retry plays the same. Not taken: the kitchen stops (and fails a level that can no longer be won, or leaves a stuck board). |
| SB-T06-Q3 | **The belt is a rounded rectangle** filling the lower half edge to edge (plates about 65 px wide on a 390 px phone screen at a 540x960 design size). Not taken: the spike's tall oval (empty sides), a wide oval (wastes height). |
| SB-T06-Q4 | **The rules live in their own plain TypeScript module with no Phaser**, stepped at a fixed 60 ticks a second; Phaser only draws and passes taps. The user adds: everything as modular as possible, so later chats are cheap and changes stay independent and can be extended (SB-T06-Q10). Not taken: the rules inside the Phaser scene. |
| SB-T06-Q5 | **Tests: Vitest 5.1.2** on the rules module, plus a headless Chrome script over the DevTools protocol (as SB-T04's tools) that plays the built game with real touches. Not taken: Node's test runner (imports would need `.ts` endings); Playwright (a browser download of several hundred MB). |
| SB-T06-Q6 | **The belt starts with the list's first 6 plates on it** (half full, tuning); the kitchen starts after the first tap. Not taken: a full belt; 3 plates. |
| SB-T06-Q7 | **Starting numbers (tuning):** belt 120 px/s (about 16 s a lap), a plate ready every 2.5 s, dropped into the first free spot that passes the drop point, 0.35 s flight, 1.2 s eating, 3 s overflow countdown. |
| SB-T06-Q8 | **In this ticket:** HUD (level number, faces of customers still queued, belt fill meter), minimal Win (Play again) and Fail (Retry) panels, the automatic pause overlay with the held-touch release and the sound kept paused. **Waits for SB-T08:** coins, Continue (watch ad), the Pause button and menu, Home, the first-visit logo. Placeholders: each dish a round plate (SB-T06-Q11) in its rules colour with an ink outline and a symbol, so colour and shape go together. |
| SB-T06-Q9 | **The chef stands inside the belt loop** and sets each plate on the belt at one fixed drop point, as in the user's photos of sushi bars and conveyor-belt restaurants (cook in the middle, guests outside). The guests sit along the top counter only. The rule is unchanged; rules section 1 edited; adds one chef sprite to SB-T10's list. Not taken: chefs behind the guests (costs height, smaller plates); an abstract hatch with an empty middle. |
| SB-T06-Q10 | **Modular structure:** `src/core/` rules only, one small file per part, a `Sim` that steps them and sends typed events (effects, sound and analytics only listen); `src/view/` one Phaser class per board part, positions in one `layout.ts`; `src/platform/` pause, resume and sound unlock; `src/screens/` Win and Fail; tuning numbers only in level data or `tuning.ts`; a one-page module map `src/README.md`, pointed to from `AGENTS.md` and kept current by every ticket that changes the structure. |
| SB-T06-Q11 | **Round conveyor-belt plates with a coloured rim**, reopening and replacing SB-T03-Q10 (white rectangular plate), from the user's conveyor-belt restaurant photos: real plates there are round and colour-coded. Rules section 8 edited. SB-T10 redoes the plain plate sprite and checks that two-piece rolls still read on a round plate. Not taken: keep the rectangular plate (picked and checked on SB-T03's contact sheet). |

Round 1 fix list (`docs/sessions/SB-T06-r1.md`), all as recommended:

| Id | Decision |
|---|---|
| SB-T06-Q12 | **Phone rounds run on the production build on the preview server** (port 4173, no live-reload connection), rebuilt before each round; a standing rule in `docs/sessions.md`. R4 (the page reloaded on return in iPhone Chrome) is repeated there; if it still reloads, the fix is SB-T08's local save. Not taken: the dev server with live reload switched off. |
| SB-T06-Q13 | **Kitchen 1.6 s and 14 customers** in the hand-made level (bot 28.0 to 31.9 s), replacing SB-T06-Q1's 8 customers and SB-T06-Q7's 2.5 s for this level; the 6 added customers order the same 3 dishes. Not taken: 1.8 s and 14; 1.6 s and 16; 1.6 s and 8 (12 to 17 s). |
| SB-T06-Q14 | **The first-move hint as its own module**, switched per level in the level data (`hint`: first move only, or always): plates a seated customer wants pulse, and after 2 s with no tap a hand shows the tap (rules section 5). This level: first move only; SB-T07 sets L1 to always. Not taken: pulse only; leave it to SB-T07. |
| SB-T06-Q15 | **Two-stage chef warning, icons only:** a plate ready while the spot in front of the chef is taken shows in a speech bubble above the chef (waiting); on a full belt the bubble turns red with a "!", with the glow and the countdown; the belt fill meter pulses from 10 of 12. The rule is unchanged (the countdown starts on a full belt). Not taken: a "Make room!" text (breaks pillar 1); the countdown from the waiting stage (fails a player while a gap is coming). |

Round 2 fix (`docs/sessions/SB-T06-r2.md`), as recommended:

| Id | Decision |
|---|---|
| SB-T06-Q16 | **The chef hurries when the belt runs low:** while the belt holds fewer than 4 plates, the next plate is ready within 0.6 s; otherwise the kitchen keeps its rate (1.6 s here). Per level (`LevelDef.kitchenRush`); rules section 1 edited. The hand-made level grows to **24 customers** (replacing SB-T06-Q13's 14) to keep its length; the HUD shows up to 10 queue faces and a "+N" count. Measured: bot 22.0 / 28.9 / 38.4 s at 0.33 / 0.75 / 1 s reactions, waiting 4.5 / 0 / 0 s. "A second chef in later levels" (the user's idea) goes to the backlog for SB-T07. Not taken: a flat 1.3 s kitchen with 20 customers (7 to 20 s of waiting left); a 0.8 s catch-up (about 9 s of waiting for a fast player). The user's staggering idea was not taken: fewer seated customers means fewer wanted dishes on the belt, so more waiting. |

## Results

What is built (module map: `src/README.md`): the rules core in `src/core/` (belt in integer units, so every run is
exact; kitchen; customers; tray; `Sim` with typed events; a greedy bot), the hand-made level in `src/data/levels.ts`,
Phaser views in `src/view/` (belt with moving slats, chef with the plate in hand and the warning, tray, customers
with order bubbles and ticks, flights in an arc, HUD), the Win and Fail panels in `src/screens/`, the pause ported
from SB-T04 in `src/platform/pause.ts`. Screenshots from the headless check: `docs/sessions/SB-T06-shots/`.

| Check | Result | How |
|---|---|---|
| Unit tests | 26 pass | `npm test` (Vitest 5.1.2) [V] |
| Type check | no errors | `npm run typecheck` (TypeScript 7.0.2) [V] |
| Download | 0.362 MB gzip, 1.394 MB raw (one page: HTML, CSS, one JS chunk with Phaser) | `npm run build`, gzip -9 of `dist/` [V] |
| Tap after the pause screen | works with the held-touch release; **ignored without it** (the check fails), so the check catches SB-T04's bug | `node tools/play_check.mjs` on the dev server, run with the release taken out and put back [V] |
| Win, Play again | greedy bot (tap every 150 ms) wins in 17.9 s of game time; Play again restarts | `tools/play_check.mjs` on the production build [V] |
| Overflow fail, Retry | one tap then nothing: belt full, warning, spill at 37.5 s; Retry restarts | same [V] |
| Bot in tests | instant reaction: won in 18.0 s with 13 taps; 1 s reaction: won in 18.4 s; idle after one tap: failed at 37.5 s | `src/core/sim.test.ts` [V] |

**After round 1's fixes** (SB-T06-Q12 to Q15): kitchen 1.6 s, 14 customers, the first-move hint (`src/view/hint.ts`,
`HintView.ts`), the two-stage chef warning and the pulsing meter. 28 tests pass [V]; greedy bot wins in 28.0 s
(1 s reaction: 29.4 s), idle after one tap fails at 21.1 s [V] `src/core/sim.test.ts`; `tools/play_check.mjs` on
the production build passes, win 27.6 s game time, fail 21.1 s [V]. Round 2 checklist: `docs/sessions/SB-T06-r2.md`.

**After round 2's fix** (SB-T06-Q16): the kitchen catch-up (`LevelDef.kitchenRush`, `src/core/kitchen.ts`), 24
customers, the HUD's "+N" count. 30 tests pass [V]; greedy bot wins in 21.4 s, 1 s reaction 37.4 s, idle fails at
21.1 s [V] `src/core/sim.test.ts`; `tools/play_check.mjs` on the production build passes (win 21.3 s, fail 21.1 s)
[V]. Round 2 results and the waiting sweep: `docs/sessions/SB-T06-r2.md`. Round 3 checklist:
`docs/sessions/SB-T06-r3.md`.

Round 1 findings (the first two were the input to SB-T06-Q13):
- The level is short for a fast player: about 18 s against the 30 to 50 s target for levels 1 to 10 (rules
  section 5), because 8 customers order 13 dishes and 6 are on the belt at the start. Length is set by the queue
  length (SB-T01-Q14). [V] bot runs above; whether a human takes longer is the round's R2.
- The chef drops a plate only into a free spot as it passes the drop point (SB-T06-Q7), so as the belt fills the
  last free spots come round less often (one free spot of 12 passes once a lap, 16 s). An idle player fails at
  37.5 s, not the 18 s a free spot every pass would give. [V] idle run; [I] the cause, from the rule.

## Run log

- Chat 1 (2026-11-30, Opus, high): question round Q1 to Q8, then Q9 to Q11 from the user's photos of sushi bars and
  conveyor-belt restaurants (chef inside the loop, round rimmed plates reopening SB-T03-Q10); ticket file, rules and
  backlog edits; Vitest installed; core, tests, views, panels, pause, headless check built; game build split from
  the spikes (`npm run build:spikes`). Two view bugs found on the first screenshot and fixed (order icons hidden
  under their bubble; meter segments the HUD's colour). Round 1 checklist written: `docs/sessions/SB-T06-r1.md`.
  Round 1 (`r1`), fixes Q12 to Q15; round 2 (`r2`), fix Q16 after a waiting sweep with the bot; round 3 (`r3`)
  all pass. Peak context 326k (average 218k, 106 calls, $9.79, 67 min wall, `npm run usage`): past the planned
  320k, because three play rounds ran in one chat. Helpers: none.

## Handoff

Done; all 6 "done when" items met (round 3 is the user's play). Open items, each with its place:
- **SB-T07** (levels): the hand-made level is tutorial difficulty (user, round 3 R2: tapping every plate cannot
  lose with 3 dishes). Levers now in code: `LevelDef` fields incl. `kitchenRush` (SB-T06-Q16) and `hint`
  (SB-T06-Q14, set L1 to `'always'`); the bot in `src/core/bot.ts` is the checker bot's start. Backlog: a second
  chef, the winding belt. Lid blocker: an opaque cloche, not a clear dome (question round note).
- **SB-T08** (screens): coins, Continue with the mock ad, the Pause button and menu, Home, first-visit logo
  (SB-T06-Q8); local save also covers a page iOS Chrome may reload.
- **SB-T10** (art): the chef sprite and the round rimmed plate (SB-T06-Q9, Q11), the hint's hand; texture keys in
  `src/view/textures.ts`.
- Phone rounds run on the preview server (SB-T06-Q12, `docs/sessions.md`). Start a code chat at `src/README.md`.
