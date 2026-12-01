# SB-T14 round 2: the 5-minute pacing check (~10 min)

**Why.** The game's promise to a new player is that within about five minutes they have met the core loop, two or
more mechanics, a coin reward, a purchase in the shop or decor, and the rewarded-ad moment. This round plays the
first five minutes as a new player would, from an empty save; the game now sends its own event log to the PC, so
the minute of each moment is measured, not remembered. Since round 1, two numbers changed from your play: a frozen
plate thaws in 1.5 laps (24 s) instead of 2 (32 s), and levels 10, 13, 15, 18 and 19 have new layouts.

**Where to start.** The PC is on and this chat's preview server runs (port **4174**, the build of this chat's
commit). Phone on the home Wi-Fi, Chrome. Open
[http://192.168.10.18:4174/?round=t14r2](http://192.168.10.18:4174/?round=t14r2). It must open on level 1 with the
logo. If it opens on Home: Settings, Reset progress, Clear, then open the link again. Note the time on the phone's
clock when level 1 shows.

Play as if it were your first time: Next after each win; when the game takes you to Home, look around and buy what
you like; take or skip the x2 ad as you would. Stop at the end of the first level that finishes after 5 minutes.
The line at the bottom left should say `sent N` after each level.

| Row | Where | Bring back |
|---|---|---|
| R1 | The first 5 minutes | A moment where you were waiting with nothing to do, or not sure what the game wanted (or none) |
| R2 | When the game took you to Home after a few levels | Was it clear why you were there and what you could buy? |
| R3 | The x2 ad offer after a win | Did you take it, and why or why not? |
| R4 | The first 5 minutes | The best moment and the one that dragged, in a few words |
| R5 | Then open [http://192.168.10.18:4174/?level=10&round=t14r2](http://192.168.10.18:4174/?level=10&round=t14r2) and play Hard level 10 once (Retry once if you lose) | The frozen plate's thaw: still long, fine, or now too short? |
| R6 | Anywhere | Anything odd |

Reply in one line, for example: `R1 none · R2 yes, yes · R3 skipped, wanted to go on · R4 the first stack; level 6 · R5 fine · R6 none`.

**Automatic (done).** `npm test` (102 pass), `npm run typecheck`, `npm run levels` (all 20 rows pass the checker),
`npm run build`, `node tools/play_check.mjs` on this build with `round` on (every screen, no errors; the tap files now
name the level played, and one event-log file arrives per page load, read by `tools/pacing_read.mjs`).
