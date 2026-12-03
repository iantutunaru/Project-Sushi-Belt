# SB-T07 round 1: tap timing and the stack look (~12 min)

**Why.** The bots that score a level's difficulty must tap at your speed, not at a guessed one, so this round
measures it: how long you take to find a wanted plate with 3 and with 6 dishes, and how long a "dig" decision
takes. It is also the first time stacked plates are on screen: some plates now sit on another plate, only the top
one can be tapped, and tapping a top plate nobody wants moves it to the tray and frees the one under it. Every tap
is recorded and sent to the PC by the page itself; you only play.

**Read-only:** nothing is changed on the phone or the PC except the game's own local store in the browser.

**Where to start.** The PC is on and the preview server runs (port 4173, build of commit `fc6d8e6`). Phone on the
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

Played 2026-11-30, 21:14 to 21:20, iPhone Chrome 158 and PC Chrome 158. Ten tap files in `docs/sessions/taps/`
(round `r1`); all ten replay on the rules core to the same end tick and result. Numbers below are from
`tools/tap_read.probe.ts` and `tools/tap_detail.probe.ts`; the printout is
`docs/research/round1-taps-2026-11-30.txt`. Labels: [V] read from the files, [I] inference.

| Row | What came back (the user's words in quotes) | From the files [V] |
|---|---|---|
| R1 | Skipped, settled by SB-T07-Q16 | |
| R2 | "played 3 times, won easily by just tapping on all dishes that appeared as soon as possible" | 3 wins in 24.4, 23.6, 23.8 s. 39 to 69 taps a play, up to 29 of them on no plate; the reserve never held more than 2 plates |
| R3 | "played 2 times, won with same strategy as R2" | 2 wins in 23.6 and 22.5 s. 75 and 79 taps, 35 and 39 on no plate; reserve peak 3 of 4 |
| R4 | "played 2 times, won with same strategy as R2" (3 plays asked, 2 done) | 2 wins in 14.4 and 17.3 s. 68 and 89 taps, about 5 a second; 26 and 42 refused (reserve full, plate not wanted). The reserve was full for 10.5 and 12.3 s, and no countdown ever started |
| R5 | "played 2 times, lost first as was using same strategy as R2, then played smartly and won (gameplay felt good)" | Play 1: failed after 30.9 s, 100 taps, 63 refused; the reserve was full from 5.6 s to the end. Play 2: won in 52.0 s with 37 taps, none refused, none missed; 7 plates moved to the reserve, all 7 informed (6 uncovered a wanted plate, 1 was wanted by the customer at the door); reserve peak 3 of 4; no countdown ran |
| R6 | "played once, won with same strategy as R2" | Won in 21.9 s, 116 clicks, 77 on no plate |
| R7 (a) | "yes, I knew what was under" | |
| R7 (b) | "I felt just the right amount of pressure to be involved in the process" | One countdown ran in the whole round: the 8 s one that ended the lost play. In the careful win none ran |
| R7 (c) | "I should have played more smartly" | The board at the fail: reserve T, T, D, D; the three seats needed N, N and C; N and C lay under A and T on the belt; nothing on top was wanted |
| R8 | "all good, but perhaps we should have a few levels first to teach the basics and then gradually turn on the heat?" | |

### What it settles

- **Look A reads on the phone** (R7 a). Looks B and C leave the code (SB-T07-Q16).
- **Tapping everything is what the player does first**, and it wins the level as built, the 6-dish level and
  `dig4`. It lost only on `dig6`, and there the careful replay won and "felt good". [V] One player, 10 plays.
- **The bots called both dig levels right.** A bot that taps any top plate wins `dig4` 18 to 20 of 20 and `dig6`
  0 to 2 of 20, at every tap rate from 0.2 to 0.67 s; the user's own careless plays won `dig4` twice and lost
  `dig6` once. [V] Three plays: enough to say the bots are not wrong here, not enough to call them calibrated.
- **The checklist's line "a player who never moves an unwanted plate loses both" was true and beside the point:**
  the careless player is not the one who never digs, it is the one who taps everything, and that player wins
  `dig4`. [V] So the careless bot that counts for the checker is the masher.
- **Two tap speeds, for two bots.** Careless: one tap every 0.20 s (median of all taps in R3 to R5 play 1),
  about 5 a second at most. Careful (R5 play 2 only): 1.13 s between taps at the median, half of them between
  0.55 and 2.0 s, nine in ten under 3.1 s, the longest 4.6 s; the first tap after 3.3 s. [V]
- **A careful win of `dig6` took 52 s**, inside the 45 to 90 s target of the later levels; the planning bot looking
  once a second takes 38 s, once every two seconds 68 s. The mashed wins took 14 to 24 s, under the 30 s floor of
  levels 1 to 10. [V]
- **The lost play had a cause the player could name** (R7 c): the reserve filled in the first 6 s with plates no
  seated customer wanted, and the wanted plates stayed covered for the 25 s that followed. [V] the board; [I] that
  "played more smartly" means this.

### Predictions

- **P1 (first tap a third longer with 6 dishes): not shown.** First taps: 3 dishes 1.44, 0.80, 0.84 s; 6 dishes
  2.66, 0.58 s. The first play of any level is slow (1.4 to 2.7 s) and a repeat fast (0.6 to 1.0 s), whatever the
  dish count; and a player who taps everything is not searching. [V]
- **P2 (3 in 4 moves to the reserve informed from the second dig play on): false for careless play, true for
  careful play.** `dig4` play 2: 5 of 13. `dig6` play 1: 9 of 12. `dig6` play 2: 7 of 7. [V]
- **P3 (a dig takes over 1 s, a serve under 1 s, none 8 s): half.** Mashing, a dig took 0.25 s at the median, the
  same as any tap. In the careful play serve taps took 1.0 s at the median and the two digs made with nothing
  wanted on top took 2.0 and 2.1 s; none came near 8 s. [V] Two clean digs is too few for a spread.

### Still unknown

- How long a decision takes **under a running countdown**: the careful play never let one start, so SB-T07-Q10's
  length cannot be read from this round. The longest pause of the careful play was 4.6 s.
- Search time against the number of dishes (P1), and anything about a second player.
- Whether the user's careful speed holds on a level they have not just lost: R5 play 2 was a replay of the same
  level.
- R4's third play was not done; nothing rests on it.
