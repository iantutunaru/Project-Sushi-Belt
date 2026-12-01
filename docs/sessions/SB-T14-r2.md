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

## Results

Played 2026-12-01 on the iPhone 13, iOS Chrome 158; 11 tap files and one event-log file
(`docs/sessions/events/2026-12-01T10-45-44_t14r2_iOS-Chrome-158.0.8127.35.json`, read with
`node tools/pacing_read.mjs t14r2`). The user played straight on from level 1 through level 10 in the round's flow
(level 10 came at 3:58, so the separate level 10 link was not needed).

| Row | Reply | Settles |
|---|---|---|
| R1 | all good | No dead moment or confusion felt in the first 5 minutes |
| R2 | yes, all good | The detour to Home after level 3 reads; the first purchase happened (decor lantern, 40 coins) |
| R3 | no, not needed | The x2 ad was offered after every win (first at 0:20) and skipped every time |
| R4 | best was when everything fit into place and I was in a state of flow. Game drags when I have to wait for the chef to deposit a dish cause he is waiting for a free space on the conveyor | Flow felt; a drag in the drop rule, measured below; open for chat 4 |
| R5 | thaw was good, but had to restart once | The 1.5-lap thaw (SB-T14-Q17) feels right; level 10 restarted once from Pause |
| R6 | all good | Nothing odd |

**The pacing check (Done when 7), minutes from the page load** (the first tap came at 0:14: the checklist asked the
user to note the clock when level 1 showed): core loop (level 1 won) 0:18; mechanics met: the tray 0:26, full belt
0:40, stack 0:54, digging 1:06, linked pair 1:48, frozen plate 3:14; first coin reward 0:18; first purchase 0:39; the
rewarded-ad moment (x2 offer on screen) 0:20, never opened. All five moments inside 5 minutes; level 10 won at 5:47.

**Level 10's restart:** the first play was left from Pause after 56 s with no strike lost; its last taps were 4
misses and 2 refused taps (`tools/tap_read.probe.ts`, `SB_ROUND=t14r2`). Why the user restarted is not in the files.

**R4 measured** (`tools/chef_wait.probe.ts`): the chef puts a plate only into the spot passing the drop point, so a spot
freed elsewhere takes up to a lap (16 s) to reach him. From level 7, on both rounds' plays, the chef held a plate while
a spot was free for 41% to 58% of the level, and in 7% to 43% of the level (mostly 18% to 33%) the player also had
no plate to send to a customer: nothing to do but wait. The length planner at 1.0 s sees about the same (37% to 54%,
17% to 46%).
