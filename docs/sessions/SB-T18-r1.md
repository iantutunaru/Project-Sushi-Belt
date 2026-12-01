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

Not played yet.
