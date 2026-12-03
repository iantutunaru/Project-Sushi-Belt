# SB-T07 round 2: three strikes and four puzzle levels (~15 min)

**Why.** Round 1 showed that tapping everything wins most levels, and that the level you won by planning felt
good. Two things are new. First, you now have **three stars** in the top bar. When the chef's countdown runs out,
he pushes his plates onto the belt anyway: the plates in that spot fall off, and you lose a star. Losing the third
star ends the level, and the stars you keep show on the Win panel. Second, there are four new levels, each a
small puzzle. This round checks whether losing a star feels fair, and whether the levels feel like something to
figure out rather than luck. Every tap is recorded and sent to the PC by the page itself; you only play.

**Read-only:** nothing changes on the phone or the PC except the game's own local store in the browser.

**Where to start.** The PC is on and the preview server runs (port 4173, build of commit `e598aca`). Phone on the
home Wi-Fi, Chrome. Play the way you would play for yourself. A small line at the bottom left shows the round and
`sent N` after each play; `NOT SENT` means the PC was not reached (tell me, the plays are kept on the phone).

The four levels go in this order. Play each one **until you win it, or 3 times** if you don't win, then move on.

| Row | Where | Do | Bring back |
|---|---|---|---|
| R1 | Phone: [level r2a](http://192.168.10.18:4173/?level=r2a&round=r2) | Play until won, at most 3 times (the panel's button starts it again). | Plays and wins, e.g. `2 plays, won the 2nd, 3 stars` |
| R2 | Phone: [level r2b](http://192.168.10.18:4173/?level=r2b&round=r2) | The same. | Plays, wins, stars |
| R3 | Phone: [level r2c](http://192.168.10.18:4173/?level=r2c&round=r2) | The same. | Plays, wins, stars |
| R4 | Phone: [level r2d](http://192.168.10.18:4173/?level=r2d&round=r2) | The same. | Plays, wins, stars |
| R5 | After R4 | Five short answers. (a) When you lost a star, did it feel fair: did you see why? (b) In r2d, did you notice anything about the dishes? If so, what, and on which play? (c) Did a countdown ever run out while you were still thinking about a good move? (d) After a lost play: can you say what you should have done instead? (e) Did r2b feel like luck, or like something you got wrong? | a to e, a few words each |
| R6 | Anywhere | Anything odd: how the falling plates or the flying star looked, the stars on the Win panel. | A few words, or "nothing" |

Reply in one line, for example: `R1 1 play, won, 2 stars · R2 2 plays, won 2nd, 3 stars · R3 3 plays, lost all · R4 2 plays, won 2nd, 1 star · R5 a yes, b no, c never, d parked the wrong plate, e luck · R6 nothing`.

## Predictions, written before play

So a surprise can be noticed. They are guesses to be tested, not findings. They come from the bots
(`docs/research/round2-levels-2026-11-30.txt`): tapping everything (one tap every 0.2 s) wins r2a 17 of 20, r2b 9
of 20, r2c and r2d never; the careful bot at your round 1 speed wins all four in 39 to 53 s without losing a star.

- P1: you win r2a on the first play.
- P2: in r2c or r2d at least one play is lost, and a later play there is won (you switch from tapping everything
  to planning, as on `dig6` in round 1).
- P3: no countdown runs out during a play where you are planning: every star you lose comes in a play where you
  tapped quickly (R5 c "never"; the tap files show fast taps before each lost star).
- P4: you notice r2d's rule (one dish that nobody orders keeps coming) by your second play there.
- P5: a planned win takes 40 to 60 s.

## Automatic (done)

- `npm test` (48 pass), `npm run typecheck`, `npm run build`.
- `node tools/play_check.mjs` on the preview server, headless with real touches. Level 1: pause and tap, a win
  (Win panel with three stars), two strikes then the fail, Retry. `r2b` and `r2d`: two strikes, then the fail and
  Retry, no errors. The core's simple bot cannot win these two because it never digs, which is what the levels
  require.
- Round 1's ten tap files replay on the rules core to the same ends as recorded (round 1's levels keep one strike,
  as played).
- The round levels (`tools/round2_levels.probe.ts`), on each: the careful bot wins 5 of 5 runs without losing a
  star, slowed by half wins 5 of 5, the fast planner wins, a player who never moves an unwanted plate loses 3 of 3.

## Results

Played 2026-11-30, 22:08 to 22:17, iPhone Chrome 158. Eleven tap files in `docs/sessions/taps/` (round `r2`); all
eleven replay on the rules core to the same end tick and result. Numbers from `tools/tap_read.probe.ts`,
`tools/tap_detail.probe.ts` and `tools/round2_pressure.probe.ts`; the printout is
`docs/research/round2-pressure-2026-11-30.txt`. Labels: [V] read from the files, [I] inference.

| Row | What came back (the user's words in quotes) | From the files [V] |
|---|---|---|
| R1 | "3 plays, 3 wins, 3 stars on all" | 3 wins in 34.0, 38.3, 30.8 s; no refused tap; 4 to 7 moves to the reserve a play; one countdown in the whole round (play 2, 0.3 s); the belt had at most one free spot for half of each play on average |
| R2 | "3 plays, 3 wins, 3 stars on all" | 3 wins in 24.8, 26.2, 31.2 s; no refused tap; no countdown |
| R3 | "3 plays, 3 wins, 3 stars; FPS dropped at late game?" | **2 files** (3 plays reported; the third did not arrive, cause unknown): wins in 35.6 and 38.5 s; the reserve was full for 10.1 s in play 2 |
| R4 | "3 plays, 3 wins, 3 stars" | 3 wins in 34.9, 32.1, 35.5 s; in plays 2 and 3 every move to the reserve was a plate of the dish nobody orders (4 each), and the reserve was full for 7.3 and 11.9 s |
| R5 (a) | "didn't lose even one, though came close twice in 2A and 2B" | No star lost in any play |
| R5 (b) | "I noticed that orders were shorter and no one ordered one of the types, so I had to be careful not to waste my 4 slots" | |
| R5 (c) | "came close a couple of times" | The one countdown ran 0.3 s (r2a play 2) |
| R5 (d) | "not lost once" | |
| R5 (e) | "just felt like high pace to me" | r2b's wins were the round's fastest (25 to 31 s) |
| R6 | "all 4 levels felt good to me, I would say that 2D and 2E were easier than 2A and 2B, so I could see them as earlier levels before game gets harder"; "I am a pretty experienced player, so the fact that I haven't lost once doesn't mean that the game is easy" | "2D and 2E" are r2c and r2d (confirmed by the user in the pick round) |

### What it settles

- **The user planned from the first play.** Ten of eleven plays had no refused tap; 3 to 9 moves to the reserve a
  play. The careless player the bots measure (tapping everything) did not appear in this round, so how hard r2c and
  r2d are for that player rests on the bots alone. [V]
- **A strike was never felt.** No star was lost and the 6 s countdown ran once, for 0.3 s. Whether a strike reads as
  fair is still unknown from play. [V]
- **r2d's rule was spotted** and changed the play: "careful not to waste my 4 slots". In plays 2 and 3 the user
  still parked four plates of that dish and filled the reserve for the last 7 to 12 s, and won. [V] the files and
  words; [I] that the rule added a decision rather than only a constraint.
- **What the user felt as close matches their own time on a crowded belt, not the bots' numbers.** Share of the play
  with at most one free spot: r2a 50%, r2b 25%, r2c 22%, r2d 19%; the belt was full 2.4 s in r2a and almost never
  elsewhere. The careful bot runs 39% to 48% on all four, and the share tapping everything wins (17, 9, 0, 0 of 20)
  ranks them the other way. So the bots as built do not predict which level a planner feels as hard. [V] the
  numbers; [I] that crowded-belt time is what the user felt (one player, eleven plays).
- **The user is faster than the careful bot.** Wins took 25 to 38 s; the careful bot (round 1's gaps) takes 43 to
  48 s on the same levels, the planner looking every 0.75 s 24 to 31 s. Serve taps: 0.7 to 0.9 s at the median.
  About 2.6 s a customer, against the sweep's 3.2 s. [V]
- **The longest decision was 5.3 s** (a dig in r2c, with no countdown running), inside the 6 s countdown. [V]

### Predictions

- P1 (win r2a on the first play): **true**.
- P2 (a play lost in r2c or r2d, a later one won): **false**. No play was lost; the user planned from the start.
- P3 (no countdown runs out while planning): **true**. One countdown, 0.3 s, no star lost.
- P4 (r2d's rule noticed by the second play): **true in substance**; which play is not said, and the files cannot
  show it (every r2d play parked that dish).
- P5 (a planned win takes 40 to 60 s): **false**. 25 to 38 s.

### Still unknown

- Whether a strike feels fair: none happened.
- The frame rate the user saw drop late in r2c. The files can only catch frames longer than 0.1 s: one stall of 0.7
  to 1.0 s early in the first play after each page load (r2a, r2c, r2d), and 0.17 s lost around 27 s in r2c play 2.
  A drop to 20 or 30 frames a second does not show in them. [V]
- The third r2c play: reported, not received.
- A second player, and a player new to the game.
