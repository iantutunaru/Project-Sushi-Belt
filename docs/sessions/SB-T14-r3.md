# SB-T14 round 3: does it still drag? (~8 min)

**Why.** In round 2 you said the game drags when the chef waits to set down a dish because no free spot is passing
his hatch. Now he waits at most 4 seconds; after that he slides the plate along the belt into the nearest free spot.
To keep the pressure the same, he cooks a little slower (one plate every 2.0 s instead of 1.6 s). The levels from 5 on
were rebuilt for this, and 9 of them have new layouts. This round checks only the feel: is the drag gone, and does
the slide read.

**Where to start.** The PC is on and this chat's preview server runs (port **4174**, the build of this chat's
commit). Phone on the home Wi-Fi, Chrome. Each link opens one level straight away. Play each level once; Retry once if
you lose. The line at the bottom left should say `sent N` after each level.

| Row | Where | Bring back |
|---|---|---|
| R1 | [Level 7](http://192.168.10.18:4174/?level=7&round=t14r3) | Did it drag anywhere? (a moment of waiting with nothing to do, or none) |
| R2 | [Level 9](http://192.168.10.18:4174/?level=9&round=t14r3) | The same |
| R3 | [Level 12](http://192.168.10.18:4174/?level=12&round=t14r3) | The same (in round 2's numbers this level had the longest waits) |
| R4 | [Hard level 15](http://192.168.10.18:4174/?level=15&round=t14r3) | Still fair, or does the belt now fill too fast? |
| R5 | Any of the four | When the chef sets a plate down away from his hatch, it glides along the belt to its spot. Did you notice it, and did it look right (clear, too fast, odd)? |
| R6 | Anywhere | Anything odd |

Reply in one line, for example: `R1 none · R2 none · R3 a short wait once · R4 fair · R5 saw it, fine · R6 none`.

**Automatic (done).** `npm test` (106 pass), `npm run typecheck`, `npm run levels` (all 20 rows pass the checker,
their fresh numbers inside their bands), `npm run build`, `node tools/play_check.mjs` on this build (every screen, no
errors). In the bot runs no wait for the hatch spot is now longer than 4 s on any level (before: up to a full 16 s
lap, mostly on levels 7, 9 and 12).

## Results

Played 2026-12-01 on the iPhone 13, iOS Chrome 158; 6 tap files and one event-log file
(`docs/sessions/events/2026-12-01T11-37-38_t14r3_iOS-Chrome-158.0.8127.35.json`), read with `tools/tap_read.probe.ts`
(`SB_ROUND=t14r3`).

| Row | Reply | Settles |
|---|---|---|
| R1 | all good, felt right | No drag on level 7 |
| R2 | all good, felt right | No drag on the second level played (see the files below) |
| R3 | all good | No drag on level 12, the level with the longest waits before |
| R4 | all good, feels fair for a hard level | Hard level 15 fair under the new drop rule |
| R5 | the gliding looks odd, maybe the chef will just deposit it into the new location? Conveyor belt does run around him after all | The glide along the belt from the hatch replaced: the plate goes from the chef's hands straight to its spot (SB-T14-Q20) |
| R6 | all good | Nothing odd |

**The files:** six plays in one page load, all won, none left; the files name levels 7, 11, 12, 13, 14 and 15, and each
replays as a win on the level it names with no refused tap, so the user went on with Next after some links; level 9
has no file (unknown why: R2's answer may be about level 11). Lengths 41.5 s (level 7), 57, 47.5, 75, 77.6, 73.6 s,
each inside its target; the length planner's are 38, 48, 48, 59, 62, 69 s (0.79 to 0.92 of the user's). Countdowns:
none on 7, 11, 12; four short ones on 13 (0.6 to 1.3 s), two on 14, one on 15, no star lost.
