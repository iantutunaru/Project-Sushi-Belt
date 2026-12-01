# SB-T14 round 1: levels 1 to 10 and a Hard level (~15 min)

**Why.** The game now has 20 levels instead of 6 samples. Levels 1 to 5 each teach one thing with no text (tapping, a
second dish, the tray, the belt filling up, a stack); 6 to 10 turn up the heat and bring in the two blockers (the
linked pair at 7, the frozen plate at 9); 10, 15 and 20 are Hard. The bots say every level is fair and how hard it
is; this round checks whether that matches how it feels in your hands. The game records your taps, times and fails
by itself, so the rows ask only what it cannot see.

**Where to start.** The PC is on and the preview server runs (port 4173, the build of commit `0355968` or later).
Phone on the home Wi-Fi, Chrome. Open
[http://192.168.10.18:4173/?round=t14r1](http://192.168.10.18:4173/?round=t14r1) (if the address changed, the PC's
Wi-Fi address from `ipconfig`). If it opens on Home instead of level 1 with the logo: Settings, Reset progress, Clear.
Play as you would; use Next after each win; skip the x2 ad or not, as you like. The line at the bottom left should
say `sent N` after each level.

| Row | Where | Bring back |
|---|---|---|
| R1 | Levels 1 to 5 | The level (if any) where you were not sure what the game wanted from you |
| R2 | Level 3 | Did you put a plate in the tray on purpose, and did it leave the tray by itself? |
| R3 | Level 4 | Did the hatch warning (glow, shake, countdown) show, and did you know what to do about it? |
| R4 | Level 7 | Does a linked pair (two small plates on one board) read as one thing that leaves together? |
| R5 | Level 9 | The frozen plate: is its dish readable under the thick frost? If a star fell with frost involved, could you say what you should have done? |
| R6 | Levels 6 to 10 | The hardest and the easiest of the five, and was Hard level 10 fair (a lost star felt like your mistake, not luck)? |
| R7 | Open [http://192.168.10.18:4173/?level=15&round=t14r1](http://192.168.10.18:4173/?level=15&round=t14r1), play Hard level 15 once (Retry once if you lose) | Fair or not, in a few words |
| R8 | Anywhere | Anything odd |

Reply in one line, for example: `R1 none · R2 yes, yes · R3 yes, no idea · R4 yes · R5 readable; no · R6 9, 6, fair · R7 fair · R8 none`.

**Automatic (done).** `npm test` (102 pass), `npm run typecheck`, `npm run levels` (all 20 rows pass the checker),
`npm run build`, `node tools/play_check.mjs` on the preview build (every screen, no errors), phone-size screenshots
of levels 1, 3 and 11. The bots' numbers for each level: the curve table in `docs/tickets/SB-T14-blockers-levels.md`.

## Results

Played 2026-12-01 on the iPhone 13, iOS Chrome 158; 22 tap files (`docs/sessions/taps/*_t14r1_*`). The user's words:

| Row | Reply | Settles |
|---|---|---|
| R1 | all good, pass | Levels 1 to 5 read without text |
| R2 | I did, to make more space | The tray lesson happens, used for belt room |
| R3 | it did | The warning shows on level 4 |
| R4 | yes, all good | The pair reads as one object (watch-list item closed) |
| R5 | yes, but dish had to do more than 1 round around to thaw | Frost readable; the 2-lap thaw (SB-T14-Q2) is felt as long. Not a fail: the rule as decided; whether it is too long is open for chat 3 with the tap files |
| R6 | all felt good, always felt right in the concentration zone | Levels 6 to 10 and Hard level 10 fair |
| R7 | felt fair to me, I didn't feel that it was too difficult and overall felt fun | Hard level 15 fair, not too hard |
| R8 | just the FPS and heat | The phone heats up and runs below 60 FPS: a different problem from this ticket (performance), noted in the tickets index |

Also said: "had to restart some levels not to lose any stars as I made some mistakes sometimes" (retries to keep three
stars: the Hard star loss of SB-T07-Q33 is felt; the tap files give how often).

**Not yet read:** the tap files. Every file is labelled `L1` (the logger labelled each play with the level the link
opened, not the one played after Next; fixed after the round in `src/scenes/LevelScene.ts`), so chat 3 tells the
plays apart by replaying each file on every candidate level and keeping the one whose end and end tick match.
