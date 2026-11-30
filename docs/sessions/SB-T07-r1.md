# SB-T07 round 1: tap timing and the stack look (~12 min)

**Why.** The bots that score a level's difficulty must tap at your speed, not at a guessed one, so this round
measures it: how long you take to find a wanted plate with 3 and with 6 dishes, and how long a "dig" decision
takes. It is also the first time stacked plates are on screen: some plates now sit on another plate, only the top
one can be tapped, and tapping a top plate nobody wants moves it to the tray and frees the one under it. Every tap
is recorded and sent to the PC by the page itself; you only play.

**Read-only:** nothing is changed on the phone or the PC except the game's own local store in the browser.

**Where to start.** The PC is on and the preview server runs (port 4173, build of commit `d8968a7`). Phone on the
home Wi-Fi, Chrome. Play the way you would play for yourself: no need to rush, no need to be careful. A small line
at the bottom left of the game shows the round and `sent N` after each play; `NOT SENT` means the PC was not
reached (tell me, the plays are kept on the phone).

In the two dig levels the chef's countdown on a full belt is 8 s instead of 3 s, on purpose: the round measures
how long a decision takes, and a 3 s clock would cut the long ones off.

| Row | Where | Do | Bring back |
|---|---|---|---|
| R1 | Phone: [look A](http://192.168.10.18:4173/?level=dig6&stack=a), [look B](http://192.168.10.18:4173/?level=dig6&stack=b), [look C](http://192.168.10.18:4173/?level=dig6&stack=c) | Only look, the board stands still until a tap. For each stack: can you name the dish under the top plate at a glance? Then open the link of the look you pick once more (the game remembers the last look opened, and R4 and R5 use it). | Settled: look A (SB-T07-Q16, picked from the sheet). Skip this row; R4, R5 and R7 (a) show whether A reads on the phone |
| R2 | Phone: [the level as built](http://192.168.10.18:4173/?level=built&round=r1) | Play it 3 times (the button on the result panel starts it again). | The line says `sent 3` or more |
| R3 | Phone: [6 dishes, no stacks](http://192.168.10.18:4173/?level=six&round=r1) | Play it 2 times. | `sent 2` or more |
| R4 | Phone: [dig, 4 dishes](http://192.168.10.18:4173/?level=dig4&round=r1) | Play it 3 times, win or lose. The line shows the look in use. | `sent 3` or more |
| R5 | Phone: [dig, 6 dishes](http://192.168.10.18:4173/?level=dig6&round=r1) | Play it 2 times, win or lose. | `sent 2` or more |
| R6 | PC, with the mouse: [the level as built](http://localhost:4173/?level=built&round=r1) | Play it once. | `sent 1` |
| R7 | After R4 and R5 | Three short answers. (a) Before you tapped a stack, did you know what was under it: always, mostly, only when looking closely, no? (b) Did the countdown ever run while you were still deciding, and did you feel hurried? (c) If you lost a dig level: can you say what you should have done instead? | a, b, c in a few words |
| R8 | Anywhere | Anything odd. | A few words, or "nothing" |

Reply in one line, for example: `R1 A · R2 sent 3 · R3 sent 2 · R4 sent 3 · R5 sent 2 · R6 sent 1 · R7 a mostly, b never, c parked the wrong plate · R8 nothing`.

## Predictions, written before play

So a surprise can be noticed. They are guesses to be tested, not findings.

- P1: the time to the first tap is longer with 6 dishes than with 3 (R3 against R2), by a third or more.
- P2: from the second dig play on, at least 3 in 4 of your moves to the tray are informed: they uncover a plate a
  seated customer wants, or park a plate the customer at the door wants.
- P3: a dig decision takes longer than a serve tap (median over 1 s against under 1 s), and none takes the full
  8 s.

## Automatic (done)

- `npm test` (49 pass), `npm run typecheck`, `npm run build`.
- `node tools/play_check.mjs` on the preview server, headless with real touches: the default level and
  `?level=dig6&round=selftest` both pass (pause, win, fail, retry).
- The two tap files of that self-test replayed on the rules core to the same end tick and result
  (`tools/tap_read.probe.ts`); the self-test files were then deleted.
- The round levels (`tools/round_levels.probe.ts`): the planning bot wins `dig4` and `dig6` at every look interval
  from 0.33 s to 1.5 s, moving 4 to 7 plates to the tray; a player who never moves an unwanted plate loses both.

## Results

Not played yet.
