# SB-T15 round 2: the art and the frame rate on the phone (~15 min)

**Why.** The game now draws the AI-made sprites everywhere instead of the coloured placeholder shapes. In round 1
of SB-T14 the iPhone heated up and the game ran below 60 frames a second. The cause was found on the PC: the game
redrew all its code-drawn shapes from scratch every frame. They are now drawn once and reused, which cut the work per
frame by about nine tenths in the PC measurement. This round checks two things on the phone: does the art look sharp
and right, and does the game now hold 60 frames a second without heating the phone. The page sends its own numbers
(load time, frames per second every 10 seconds); you only bring back what you see and feel.

**Where to start.** The PC is on and this chat's preview server runs (port **4174**, the build of this chat's
commit). iPhone 13 on the home Wi-Fi, cool (not just charged or used for games). Close the other Chrome tabs. The
line at the bottom left should say `sent N` after each level.

| Row | Where | Bring back |
|---|---|---|
| R1 | In Chrome open a **new Incognito tab** (a first visit), type `192.168.10.18:4174/?round=t15r2` and play level 1, 2 and 3 with Next | Did the game start fast, and anything wrong while it loaded? (a blank wait, a missing picture, a spinner on a button) |
| R2 | Same tab, the "new dish" card that opens at the start of level 2 | Is the dish on the card's plate sharp, or soft or blurry? |
| R3 | [Level 6](http://192.168.10.18:4174/?level=6&round=t15r2) (a normal tab is fine from here) | Play about 2 minutes: Next or Retry when a level ends. Smooth, or any stutter? |
| R4 | [Level 12](http://192.168.10.18:4174/?level=12&round=t15r2) | The same: about 2 minutes, smooth or stutter? |
| R5 | Right after R4, hold the phone (about 5 minutes of play in all) | The phone's heat: cool, warm or hot |
| R6 | What you saw in R1 to R4 | The look on the phone: dishes, customers, chef, the logo sharp? Customers told apart? If a customer got an angry mark while the belt was full, did you see it? |
| R7 | [Home](http://192.168.10.18:4174/?round=t15r2) in a normal tab, then Shop and Collection | The decor and the screens look right on the phone (decor shows only if you own some) |
| R8 | Anywhere | Anything odd |

Reply in one line, for example: `R1 fast, fine · R2 sharp · R3 smooth · R4 smooth · R5 warm · R6 all sharp, saw the mark · R7 fine · R8 none`.

**Automatic (done).** `npm run build`, `node tools/play_check.mjs` on this build (every screen, no errors, no
placeholder drawn). The numbers (time to the first tap, frames per second over the first 30 seconds and over the
whole level) come from the files the page sends to `docs/sessions/events/`, read with `python tools/fps_read.py`.
The bar (SB-T04): an average of at least 58 frames a second and no second under 50.

## Results

**PC first (2026-12-01, desktop Chrome 158, 170 Hz screen):** two event files
(`docs/sessions/events/2026-12-01T15-14-21_t15r2_Chrome-158.0.0.0.json`, `...T15-15-49...`) and 9 tap files, levels 1
to 4. First tap accepted 1851 ms and 1488 ms after load; every window meets the bar (average 169 to 170, worst second
152). A PC reference only: the phone rows below are the ones that count.

| Row | Reply | Settles |
|---|---|---|
| R7 | (on the PC, a level with every slot filled) a white gap at the left; the lamp is not connected to anything and there should be 3 or 4; the bonsai and bamboo are small and there should be 2, on the counter left and right; the curtain is too small and covers nothing; the sign is off centre and too small | Fail. The decor layout is reworked in SB-T17 on the new wall and counter (SB-T15-Q16); one purchase shows several copies (Q17). Measured: the gap is the wall picture's light left plank; the sign and curtain slots sit at x 470, the doorway at x 455. |
