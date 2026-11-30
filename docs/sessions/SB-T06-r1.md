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

(after the round)
