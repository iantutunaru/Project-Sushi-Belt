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

The user's replies (2026-11-30).

| Row | Reply | Settles / still unknown |
|---|---|---|
| R1 | "Yes, much better now" | Pass: the first-move hint works (SB-T06-Q14) |
| R2 | Won; waiting with no plate to send "happened again, but felt better now"; suggests staggering customers (some seats empty, or filling slower) or more chefs in later levels | Pass with a finding: the waiting is still there (measured below) |
| R3 | "Yes, it was clear now" | Pass: the two-stage chef warning reads (SB-T06-Q15) |
| R4 | "All worked correctly now" | Pass on the production build: no reload, tap works after continuing. Round 1's reload was the dev server (SB-T06-Q12) [V] |
| R5 | Kitchen "a bit slow" | Kitchen still to speed up |
| R6 | All good | |

**Waiting, measured** (greedy bot, game seconds; "wait" = time with no plate on the belt that a seated customer
wants and nothing in flight) [V] scratch sweeps over `src/core/bot.ts`:

| Kitchen | Customers | 0.33 s reaction | 0.75 s | 1 s |
|---|---|---|---|---|
| 1.6 s (round 2) | 14 | won 28.0, wait 17.4 | 28.9, wait 13.1 | 29.4, wait 9.5 |
| 1.3 s | 14 | 22.7, wait 12.6 | 22.9, wait 7.7 | 23.4, wait 3.2 |
| 1.3 s | 24 | 44.7, wait 26.3 | 45.4, wait 16.8 | 45.4, wait 10.4 |
| 1.6 s, rush to 0.6 s below 4 plates | 14 | 11.7, wait 1.6 | 16.1, wait 0.0 | 21.4, wait 0.0 |
| 1.6 s, rush to 0.6 s below 4 plates | 24 | 22.0, wait 4.5 | 28.9, wait 0.0 | 38.4, wait 0.0 |
| 1.6 s, rush to 0.8 s below 4 plates | 24 | 28.4, wait 9.2 | 30.4, wait 1.1 | 38.4, wait 0.0 |

A flat faster kitchen leaves the waiting: a third of the plates are more than anyone needs, so a fast player often
has only those on the belt. A catch-up while the belt runs low removes it. Fewer seated customers (the staggering
idea) means fewer wanted dishes on the belt, so more waiting [I] from the same measure.
