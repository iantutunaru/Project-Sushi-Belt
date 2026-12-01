# SB-T18 round 1: what stalls the game's step on the phone (~12 min)

**Why.** In SB-T15's rounds the phone dropped about 1.5 frames a second while you tapped, and nearly every dropped
frame came with a slow step of the game's own work, but the page could not say which part of the work was slow. The PC
cannot reproduce it. The page now times every part of each slow step (the rules, the redraw after a game event, each
kind of call to the graphics chip) and sends it to the PC. This round collects those numbers on the phone, and plays
level 12 three more times with one suspect changed each time, so the numbers can show a cause, not only a guess. You
bring back only what you see and feel.

**Where to start.** The PC is on and this chat's preview server runs on port **4177** (the build of the chat's last
commit; the older servers on 4173 and 4174 do not take the new numbers, so use 4177 only). iPhone 13 on the home
Wi-Fi, cool. Close the other Chrome tabs.

**Check before every row** (round 3 lost three rows: nothing came back from them). The small line at the bottom left
must read `t18r1 · L<level> · ...` and, within about 15 seconds of the page opening, end in `frames N`; N grows every
10 seconds. If the line is missing or `frames` never appears, stop and say so.

| Row | Where | Bring back |
|---|---|---|
| R1 | In Chrome open a **new Incognito tab** (a first visit), type `192.168.10.18:4177/?round=t18r1` and play level 1 to level 8 with Next | Smooth, or any stutter? If you felt one, did it come right as you tapped? |
| R2 | [Level 12](http://192.168.10.18:4177/?level=12&round=t18r1): tap one plate to start the level, then put the phone down and **touch nothing for 20 seconds** (the level may fail; that is fine), then Retry and play the level to its end | Nothing, unless something looked odd |
| R3 | [Level 12, bubbles redrawn only on a change](http://192.168.10.18:4177/?level=12&round=t18r1&x=lean): play the level to its end | Did the order bubbles look right all the time (the dishes in them, the ticks on delivered dishes)? Smoother than R2, the same, or worse? |
| R4 | [Level 12, small drawing buffer](http://192.168.10.18:4177/?level=12&round=t18r1&x=batch): play the level to its end | Anything drawn wrong? Smoother than R2, the same, or worse? |
| R5 | Right after R4, hold the phone | The phone's heat: cool, warm or hot |
| R6 | Anywhere | Anything odd |

Reply in one line, for example: `R1 smooth · R2 done · R3 bubbles right, same · R4 fine, same · R5 warm · R6 none`.

**Automatic (done before the round).** `npm run build`, `node tools/play_check.mjs` on the preview build in a round,
as shipped and with `x=lean` (every screen, no errors). The numbers come from the files the page sends to
`docs/sessions/frames/` (one per page load), read with `python tools/frame_read.py <files>`, and from the `fps` events
as before (`python tools/fps_read.py`).

## How the numbers will be read (set before the round)

- **Where a slow step's time lands** (`frame_read.py`, "a slow step's average, split"): inside calls to the graphics
  chip (then which function), in the renders into off-screen textures (the bubbles), in the redraw's own script, or in
  the drawing half. Time spread over every part in proportion points at the browser stopping the page's script
  (garbage collection, scheduling), not at one part of the game.
- **R2's still part:** the chef sets a plate down every 2 s with no touch, and each one redraws the bubbles. Slow steps
  there mean the redraw is the cause, not the touch.
- **R3 (`x=lean`):** headless, this switch cuts the renders into textures in a level from 302 to 67 on the same
  play-through. If the long frames per tap fall with it on the phone, those renders are the cause; if they do not, they
  are not.
- **R4 (`x=batch`):** Phaser's vertex batch at 512 quads instead of 16384. If the time in `bufferSubData` and the long
  frames fall, the large buffer is the cause.
- **The probe's own weight:** R1's long frames a second and averages against round 3's on the same levels 1 to 8
  (round 3 ran without the probe). Headless the probe adds under 0.1 ms a frame.

## Results

Round played 2026-12-01 on the iPhone 13 (iOS Chrome 158), about 17:12 to 17:20 UTC. Every row sent its files: four
frames files in `docs/sessions/frames/` (`*_t18r1_iOS-*.jsonl`, one per page load: R1 17-12-06, R2 17-15-57, R3
17-17-43, R4 17-19-00), four events files, 12 tap files. Read with `python tools/frame_read.py` and
`python tools/fps_read.py`.

| Row | The user | The numbers |
|---|---|---|
| R1 (levels 1 to 8, as shipped) | "smooth" | 181 s in levels: average 58.3, worst second 53; 1.30 frames over 34 ms a second, 90% of them with a slow step; 395 slow steps. Round 3 without the probe: 58.2 and about 1.25 a second, so the probe did not change the picture. |
| R2 (level 12, as shipped, with the still part) | "done" | 86 s: average 58.8, worst second 54; 0.92 long frames a second; 111 slow steps (1.29 a second). **A slow step averages 22.0 ms: 17.0 ms in the renders into off-screen textures (12.6 renders a slow step), 3.1 ms in the rest of the logic, 1.8 ms in the drawing half; 1.3 ms of it inside WebGL calls, 20.7 ms outside them.** 97% of the frames with 10 or more texture renders are slow. **Still part:** 11 frames with texture renders and no touch in the last 2 s: all 11 slow (average 37.7 ms) and all 11 long. |
| R3 (level 12, `x=lean`) | "all looked good and felt smoother" | 53 s: average 59.7, worst second 56; **0.34 long frames a second, 25 slow steps (0.47 a second)**; texture renders 198 in the level (R2: 1450). A tap's frame (`plateSent`): step 3.1 ms on average (R2: 16.9). What is left: 15 frames with 5 to 9 texture renders, all slow (21 ms on average: a bubble that really changed), 2 at the level's start; 9 long frames on a tap with a step of about 4 ms (the time outside the game's step). |
| R4 (level 12, `x=batch`) | "better than R2, but worse than R3?" | 40 s: average 58.5, worst second 55; 1.37 long frames a second, 92 slow steps; a slow step 19.1 ms, 15.3 ms in the texture renders. No change against as shipped. |
| R5 | "cool" | The phone cool after about 8 minutes. |
| R6 | "all good" | Nothing odd. |

**What it settles, by the reading rules above.**

- **The cause is in the game: the order bubbles' redraw.** Every core event redraws every bubble: about 12 renders into
  off-screen textures in one frame, each about 1.2 ms on the phone (R1: 6213 ms over 5309 renders), together 15 to 17
  ms, which with the rest of the frame misses the next screen refresh. The time is script, not the graphics chip: under
  1.5 ms of a slow step is inside WebGL calls. It is Phaser building the bubble's shapes again for each render.
- **Not the touch:** the still part's frames are slow with no touch (the chef's `plateAdded` alone does it).
- **Not the large vertex buffer:** `x=batch` changes nothing. **Not Text, not shader links:** too rare (R2: 87 Text
  redraws, 101 ms in all).
- **`x=lean` proves it:** with 86% fewer texture renders the long frames fall from 0.92 to 0.34 a second and the slow
  steps from 1.29 to 0.47 a second on the same level.
- **Why the PC never showed it:** the same render costs 0.13 ms on the PC (40 ms over 302 renders), about a ninth. The
  probe's speed test agrees: the number loop runs in 75 to 80 ms on the phone against 3.3 to 3.6 ms on the PC, the
  allocation loop in 6 to 8 ms against 1.9 to 2.7 ms. Why this phone's browser runs plain script that slowly is not
  known (not looked into).
- **Still open after `lean`:** the frames where a bubble really changes (21 ms on average) and about 0.17 long frames a
  second on a tap with a fast step.
