# SB-T07 round 2: three strikes and four puzzle levels (~15 min)

**Why.** Round 1 showed that tapping everything wins most levels, and that the level you won by planning felt
good. Two things are new. First, you now have **three stars** in the top bar. When the chef's countdown runs out,
he pushes his plates onto the belt anyway: the plates in that spot fall off, and you lose a star. Losing the third
star ends the level, and the stars you keep show on the Win panel. Second, there are four new levels, each a
small puzzle. This round checks whether losing a star feels fair, and whether the levels feel like something to
figure out rather than luck. Every tap is recorded and sent to the PC by the page itself; you only play.

**Read-only:** nothing changes on the phone or the PC except the game's own local store in the browser.

**Where to start.** The PC is on and the preview server runs (port 4173, build of commit `232739a`). Phone on the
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
