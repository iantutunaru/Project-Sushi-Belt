# SB-T06 round 1: play the core loop (~10 min)

**Why.** The core loop is playable for the first time, in placeholder shapes: plates loop on the belt, the chef in
the middle adds a plate every 2.5 s, you tap a plate to send it to the customer who wants it (leftmost first) or
to the tray, and the level is won when the last of 8 customers is served or lost when the belt overflows. This
round checks that it reads and plays on the phone and the PC, and gives the first feel for the starting numbers
(SB-T06-Q7).

**Where to start.** On the PC the dev server runs (port 5173). On the iPhone, in **Chrome**, open
`http://192.168.10.18:5173/` (same Wi-Fi). For the Safari rows, type the same address into Safari's address bar.
On the PC, open `http://localhost:5173/` in desktop Chrome.

## Rows

| Row | Where | What to do | What to bring back |
|---|---|---|---|
| R1 | iPhone Chrome, first load | Look at the board before tapping. | Within 5 s, do you understand what to do (no text)? yes / no / what was unclear |
| R2 | iPhone Chrome | Play the level to the end, trying to win. | Won or lost; roughly how long it felt; did any tap go somewhere you did not expect? |
| R3 | iPhone Chrome | Tap the first plate, then stop and watch until the end. Then tap Retry. | Did you see the warning (chef glows red, number counts down) before the plates spilled? Did Retry start the level again in one tap? |
| R4 | iPhone Chrome, mid-level | Swipe to the home screen, come back, tap "tap to continue", then tap a plate. | Did the plate respond to the first tap after continuing? |
| R5 | iPhone Safari | Play the level once. | Same as R2, plus anything that differs from Chrome |
| R6 | PC desktop Chrome | Play the level once with the mouse; make the window wide, then narrow. | Does the board stay a centred portrait column and stay sharp? |
| R7 | Any | The feel of the numbers: belt speed, kitchen rate, eating time, overflow countdown. | For each: too slow / right / too fast |
| R8 | Any | Anything odd. | Free text |

Reply in one line, e.g. `R1 yes · R2 won, ~40 s, all taps fine · R3 yes, yes · R4 yes · R5 same · R6 ok · R7 belt
right, kitchen slow, eat right, countdown right · R8 none`.

## Automatic (done)

- `npm test`: 26 tests pass (belt, tap routing, tray, customers, kitchen, overflow, win, exact replay, the greedy
  bot wins the level and an idle player loses it).
- `npm run typecheck`: no errors.
- `npm run build`: the game is one page, 0.362 MB gzip (target under 3 MB to the first level, SB-Q13).
- `node tools/play_check.mjs` on the production build (headless Chrome, iPhone-sized screen, real touch events):
  the pause screen shows, a touch on it resumes, the next tap on a plate starts the level (fails if the held-touch
  release is taken out, checked); a greedy player wins in 17.9 s and Play again restarts; one tap then nothing
  fails by overflow at 37.5 s and Retry restarts. Screenshots in `SB-T06-shots/`.

## Results

The user's replies (2026-11-30), with what each settles.

| Row | Reply | Settles / still unknown |
|---|---|---|
| R1 | Yes, understood; "could be made better by highlighting a first move" | Pass. A first-move hint is a fix candidate (round 1 fix list) |
| R2 | Won; "at some point I had no dishes and was waiting on the chef to give me more" | Pass with a tuning finding: the kitchen starves a player who keeps up (matches R7) |
| R3 | Worked well; "chef didn't start glowing until no space was left, even if he had to wait for a gap"; asks for a text helper such as "clear space for new dish" | Pass as built (the rule warns only on a full belt). An earlier, softer cue and the text helper go to the fix list |
| R4 | iPhone Chrome: "the page reloads on come back" | Fail on the dev server. Likely cause: Vite's dev client reloads the page when its live-reload connection comes back after a loss (`node_modules/vite/dist/client/client.mjs:1076-1083`, `vite:ws:disconnect` then `location.reload()`) [V] the code; [I] that iOS Chrome dropped the connection in the background. The production preview server has no such client; SB-T04's resume rounds ran on production builds and came back without a reload [V] `docs/sessions/SB-T04-r7.md`. Re-test on the preview server |
| R5 | Safari: Home Screen and back, continued | Pass (Safari kept the page) |
| R6 | PC: all as expected | Pass |
| R7 | Belt speed right; kitchen rate too slow; eating time right; overflow countdown right | Kitchen rate to change; the rest stays |
| R8 | All good for now | |

Bot runs for the kitchen fix (`playLevel` in `src/core/bot.ts`, reaction 0.33 s / 1 s / 1.5 s, win time in game
seconds) [V]:

| Kitchen | Customers (dishes) | 0.33 s | 1 s | 1.5 s |
|---|---|---|---|---|
| 2.5 s (now) | 8 (13) | 18.0 | 18.4 | 18.4 |
| 1.6 s | 8 (13) | 12.0 | 13.3 | 16.9 |
| 1.6 s | 14 (23) | 28.0 | 29.4 | 31.9 |
| 1.6 s | 16 (26) | 37.7 | 38.4 | 39.4 |
| 1.8 s | 8 (13) | 13.3 | 14.3 | 16.9 |
| 1.8 s | 14 (23) | 31.4 | 32.4 | 33.4 |
| 1.8 s | 16 (26) | 42.0 | 43.4 | 43.9 |

A faster kitchen alone makes the level shorter, since the plates the customers need arrive sooner; the level
length (target 30 to 50 s, rules section 5) is set by the queue length (SB-T01-Q14).
