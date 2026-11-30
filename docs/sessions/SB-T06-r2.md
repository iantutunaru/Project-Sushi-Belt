# SB-T06 round 2: the round 1 fixes (~6 min)

**Why.** From your round 1 answers (SB-T06-Q12 to Q15): the kitchen is faster (a plate every 1.6 s instead of
2.5 s) and the level has 14 customers instead of 8, so it stays about 30 to 50 s long. Before your first tap, the
plates a customer wants glow, and after 2 s a hand shows the tap. The chef now warns in two steps: when he has a
plate ready but the spot in front of him is taken, it shows in a white speech bubble above him; when the belt is
full the bubble turns red with a "!", he glows, and the countdown runs. The belt meter in the top right pulses from
10 of 12. This round runs on the **production build**, which has no live-reload link to the PC (the likely cause of
the reload in round 1's R4).

**Where to start.** The preview server runs on the PC (port 4173). On the iPhone, in **Chrome**, open
`http://192.168.10.18:4173/` (note: **4173**, not 5173). Do not tap anything for the first 3 s.

## Rows

| Row | Where | What to do | What to bring back |
|---|---|---|---|
| R1 | iPhone Chrome, first load | Wait 3 s without tapping, then follow the hint. | Did the glow and the hand make the first move clear? |
| R2 | iPhone Chrome | Play to the end, trying to win. | Won or lost; roughly how long; were you ever left waiting with no plate to send? |
| R3 | iPhone Chrome | During play, or by playing slowly near the end, watch the chef. | Did you notice the white bubble (waiting) before the red one (belt full)? Was it clear what to do? |
| R4 | iPhone Chrome, mid-level | Swipe to the home screen, wait 5 s, come back. | "tap to continue" shown (pass) or the page reloaded? Then: does the next tap on a plate work? |
| R5 | Any | The feel of the new kitchen rate. | Too slow / right / too fast |
| R6 | Any | Anything odd. | Free text |

Reply in one line, e.g. `R1 yes · R2 won ~40 s, never waiting · R3 yes, clear · R4 pass, tap works · R5 right ·
R6 none`.

## Automatic (done)

- `npm test`: 28 tests pass (the 26 before, plus the hint: it points only at wanted plates; first move only, always,
  or off by level).
- `npm run typecheck`: no errors.
- `node tools/play_check.mjs` on the production build: pause and tap, win (greedy bot 27.6 s) and Play again,
  overflow fail at 21.1 s (one tap then nothing) and Retry all pass. Screenshots in `SB-T06-shots/`, including
  `0-first-move-hint.png`, `3a-chef-waiting.png` and `3-overflow-warning.png`.

## Results

(after the round)
