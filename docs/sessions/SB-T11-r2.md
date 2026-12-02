# SB-T11 round 2: why the frame rate drops during the mock ad (~3 min)

**Why.** Round 1's files show the game at 60 frames a second inside every level, but at a steady 44 to 46 while the
mock ad is up, and back near 60 the second it closes. The game's own work per frame stays small through the drop, so
the time is lost when the phone draws the picture. The likely cause is the number of pixels drawn: your iPhone's
screen has 3 device pixels per point, and the ad puts two more see-through full-screen layers over the board. This
round tests that with nothing changed in the game: the same steps on a link drawn at the full 3x and on a link drawn
at 2x. If 2x holds 60 through the ad, the cause is found and the fix options come to you; if not, it is recorded as
unknown and left (SB-T11-Q6). One target, one round.

**Where to start.** The PC is on with this chat's server running: the game on port **4173** (the production build of
this commit's code). iPhone on the home Wi-Fi, in **Chrome** (links tapped in the chat open in Chrome). The small line
at the bottom left of the game reads `t11r2 · L1 · ...`. Read-only for the game's code; one write, yours to ignore:
each win adds coins to the save of the 4173 test site (used only by rounds).

**The same steps on every link:** level 1 opens. Before your first tap, look for a moment at the plates, the
customers' order bubbles and the coin number at the top right (the level's clock starts at your first tap, so there
is no hurry). Play the level to the win (about 4 s). On the Win panel tap the small **x2** button under **Next**. A
dark screen counts down from 5: wait, then tap **Close**. Now **count slowly to fifteen** before you leave the page
(the frame rate is sent in 10 s parcels, so the ad's parcel needs that time).

| Row | Where | Bring back |
|---|---|---|
| R1 | Open [the 3x link](http://192.168.10.18:4173/?round=t11r2&level=1) (`192.168.10.18:4173/?round=t11r2&level=1`) and do the steps above | Did the dark ad screen with the countdown show? |
| R2 | Open [the 2x link](http://192.168.10.18:4173/?round=t11r2&level=1&dpr=2) (`192.168.10.18:4173/?round=t11r2&level=1&dpr=2`) and do the same steps, with the same look before the first tap | Does anything look less sharp than on the 3x link (yes, no, cannot tell)? |
| R3 | Open the 3x link again, the steps; then the 2x link again, the steps (a second reading of each, so one odd run cannot decide it) | Done? |
| R4 | Anywhere | Anything odd? |

Reply in one line, for example: `R1 yes · R2 no · R3 done · R4 none`. The frame rate comes from the files the links
send.

**Automatic (done before the round).** On the production build of this commit (`dist/`, port 4173):
- `tools/ad_fps.py` (new: the seconds inside each ad's last 5 s, from the round's events file). Shown both ways: on
  round 1's file it prints the ad's seconds `44,44,46,44`, average 44.5, "BELOW the bar" (the same seconds read by
  hand from the file); on a copy of round 1's level 9 file with an ad close put into a 60-frame stretch it prints
  `60,60,60,60`, "at the bar". It also prints the canvas size from the frames file of the same page load, which shows
  whether a load ran at 3x (1170 wide) or 2x (780 wide).
- Both links dry-run headless at iPhone size with the round's steps (`node tools/ad_dry_run.mjs`, round name
  `t11dry`, its files removed after): level 1 won, x2 tapped, the ad closed on each; the files arrived with four whole
  seconds inside each ad; the reader showed "drawn at 3x" (canvas 1170 wide) for the first link and "drawn at 2x"
  (780 wide) for the second. The PC's own frame rate in those runs (170, its screen's rate) says nothing about the
  phone.
- At 2x the whole game still plays: `node tools/play_check.mjs "http://localhost:4173/?dpr=2"` through every screen
  with real touches, every check true, no page error (a suite unchanged; taps land where they should at 2x).
- Round check (round-checker), run 1: 4 findings, all true, all fixed. (1) "Count to ten" was at the limit: a parcel
  is logged up to 10 s after Close and sent a second later (its dry run: sent 10.8 s after Close); now fifteen.
  (2) R2 compared sharpness with a screen R1 never asked you to look at; the look is now in the shared steps.
  (3) `ad_fps.py` lost an ad's seconds when a parcel cut by a stall came before the ad's: on a made-up file of that
  shape it printed "no whole second inside" before the fix and `44,44,44,44`, "BELOW the bar" after it. (4) The "3 s
  after" line no longer prints a verdict that could be read as the ad's. Held: the buttons and screens as the rows
  name them (shots at 3x and 2x), version A on the 4173 site, the comparison (same site and save, every load cold,
  the order 3x, 2x, 3x, 2x). Cannot tell: whether iOS Chrome sends a hidden tab's last parcel once Chrome itself is
  in the background (the fifteen count makes it not matter); whether "No ads" was ever bought on the 4173 site
  before SB-T14 (R1's question catches it).
- Round check, run 2 (the four fixes only): fixes 1, 2 and 4 hold, the message matches. One finding, true, fixed
  after it and not rechecked (two runs a round): a parcel shorter than a second is never logged, so the parcel after
  it could be placed a little early and a verdict come out wrong. `ad_fps.py` now marks such seconds `~` and prints
  "NOT SURE" beside the verdict: on the checker's made-up file of that shape it printed "at the bar" for true seconds
  of 57 before, and the same with "NOT SURE" after; its control file (the short parcel logged) prints `57,57,57,57`,
  "BELOW the bar" both times. The 3x link dry-run again with the 16 s wait: four seconds inside the ad.
- `npm run typecheck` clean, `npm test` 137 passed. The game's code is unchanged since round 1's build (`git diff`
  of `src/` and `index.html` empty); this chat added two tools and docs.

## Results

The user's reply (2026-12-03): `R1 yes · R2 no · R3 done · R4 none`. Five page loads arrived (the 3x link three times,
the 2x link twice), each with four whole seconds inside the ad (`python tools/ad_fps.py --round t11r2`; iPhone 13, iOS
Chrome 158):

| Load (UTC) | Drawn at | Canvas | Seconds inside the ad | Average | Level 1 in play |
|---|---|---|---|---|---|
| 22:16:25 | 3x | 1170 x 2025 | 44, 45, 45, 46 | 45.0 | 59.8 |
| 22:16:56 | 3x | 1170 x 2025 | 44, 45, 46, 44 | 44.8 | 60.3 |
| 22:17:32 | 2x | 780 x 1350 | 60, 60, 60, 60 | 60.0 | 60.0 |
| 22:18:20 | 3x | 1170 x 2025 | 44, 46, 47, 44 | 45.2 | 60.0 |
| 22:19:00 | 2x | 780 x 1350 | 60, 60, 60, 60 | 60.0 | 60.0 |

- **Settled (SB-T11-Q6):** the dip during the mock ad comes from the number of pixels the phone draws. At the screen's
  full 3x it is 45 frames a second in every load, round 1's included (44.5); at 2x it is 60 in both loads, and a 3x load
  after a 2x load dips again, so it is not warm-up or order. No reading was marked "NOT SURE".
- **R2:** nothing looked less sharp at 2x than at 3x (the plates, the order bubbles and the coin number on level 1,
  before the first tap). Seen on level 1 only; Home, the Shop and the Collection were not looked at in this round.
- **R1:** the ad showed, so "No ads" was never bought on the 4173 site.
- Found while reading the result (code, not measured on the phone): the game asks the browser for a smoothed
  drawing surface, since Phaser's `antialiasGL` is on unless a game turns it off
  (`node_modules/phaser/src/core/Config.js`, line 362; `src/main.ts` does not set it). On a 3x screen that multiplies
  the drawing work per pixel. Whether turning it off alone would hold 60 at 3x is unknown.
- Still unknown: which part of the picture costs the most (the two see-through full-screen layers over the board, the
  smoothing, or both); the frame rate on a phone weaker than the iPhone 13.
