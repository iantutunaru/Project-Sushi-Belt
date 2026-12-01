# SB-T14 Blockers and the 20 levels

**Model:** Opus, high effort. **Size:** 2 chats (blockers; the level table and the play rounds). **Status:** active, chat 4 (R4 settled by SB-T14-Q19; round 3 on the new drop rule, then the close).
**Depends on:** SB-T07 (the fail rule, generator, checker, the bot at the user's speed), SB-T08 (the level flow,
coins, the screens the pacing check needs). **Settles:** the four blockers, the teaching levels, 20 or more levels
that pass the checker, the difficulty curve shown in numbers, the 5-minute pacing check passed by the user.

## Goal

Build the blockers of `docs/design/rules.md` section 4 and the levels of section 5 with SB-T07's generator and
checker. Split out of the old SB-T07 row by SB-Q16. Criteria 1, 2 and 11 are met here in placeholder art.

## Facts this ticket rests on

- SB-T07's hand-over: the picked fail rule, the levers that bite and their ranges, the checker's bar and its
  difficulty score. Rules sections 4 and 5 are re-read against SB-T07's decisions first: a blocker written for
  the old overflow rule may need a new number or no longer add anything.
- Where a blocker goes in the code: `src/README.md`, "Where to add things".
- The four blockers (SB-T01-Q16): Lid (an opaque cloche, not a clear dome: SB-T06 question round), Frozen plate,
  Linked pair, Impatient customer. Backlog candidates if one falls out: Junk plate, VIP customer.
- From SB-T07 (Q19, Q20): Lid and Linked pair overlap stacked plates (a lid is also "remove what covers the
  plate"; a stack with a lid on top is one object, not two), so both are decided here after their probes;
  stacks first appear at level 5, one teaching level with a single stack (a start value).
- From SB-T07's pick (Q29 to Q33, `docs/design/rules.md` sections 3 and 5): countdown 6 s, three strikes; the
  lever list and its ranges; the rule "a dish nobody orders" from about level 8; the checker's bar. Q33's start
  value (on a Hard level the careful bot loses a star in 20% to 50% of runs) is checked in this ticket's playtest:
  in SB-T07's round 2 the bots did not predict which level the user felt as close.
- From SB-T07 chat 5 (Q35 to Q42; `src/README.md`, "Where to add things"): a level is a `LevelRow` plus a seed in
  `src/data/levels.ts`, built by `src/core/generator.ts` when it opens; `npm run levels` checks every row and
  prints the next passing seed for one that fails, with the side the rejected seeds failed (the lever a row
  misses); `src/data/levels.test.ts` pins every level's fingerprint and runs the checker on every row (item 4 is
  that test). Teaching rows may set `startPlates`, `kitchenSeconds` and `hint`. The bar: levels 1 to 5 won 20 of
  20 by tapping everything and no length target (Q38, Q42); slope bands on levels 6 to 10 (Q36); the first Hard
  level is 10 (Q39), its careful bot losing a star in 4 to 10 of 20 runs (Q37). Measured on the four sample rows:
  a row needs about 75 to 140 seeds to pass (578 for a Hard row with 2 reserve slots and 14 plates nobody
  orders); a check takes about 10 ms. Blockers: a field on `Plate` or `Customer`, then `planTap` in
  `src/core/bot.ts` must play it, or the checker rejects every level that has it.
- The first-move hint is built (`LevelDef.hint`); level 1 uses `'always'` (SB-T06-Q14).
- The six dishes enter at about levels 1, 2, 5, 8, 11, 15 (rules section 8; SB-T14-Q7 moved the 6th to 16).
- From SB-T08 (Q1 to Q17, `closed/SB-T08-meta-screens.md`): the level flow runs on the `LEVELS` list as it
  stands (Next opens the next row; past the last, "More levels soon" replays it), a row's `hard: true` gives the
  HARD banner, the Level button's tag and the Hard coins, and a dish's first level shows the new-dish card once
  per dish. The price table's time model is an estimate until this ticket measures the level lengths: rerun
  `tools/price_table.probe.ts` with them; a price changes only by a new decision. The first purchase sends Next
  to Home once (SB-T08-Q8), so the pacing check's purchase depends on the coins the first levels pay.

## Done when

Chat 1: blockers.

1. **Each blocker measured before it is built in full:** its rule added to the core with tests and to the bot, then
   a probe: does it raise the difficulty score, and are its fails fair (no dead end). The four are built in order
   of measured effect. A blocker that adds nothing, or whose fails cannot be seen coming, goes to the user with
   the numbers (keep, change, or swap for a backlog candidate).
2. **Each kept blocker complete:** rule and tests in `src/core/`, its event if the view must react, a placeholder
   look different from everything else on the board, the bot plays it, the checker accepts levels with it.

Chat 2: levels.

3. **The level table** in `src/data/levels.ts`, one row per level, 20 or more. Rows 1 to 10 are hand-tuned
   (SB-T01-Q17): level 1 one dish, one seat, three customers, a belt that cannot fail, the hint always on; level 2
   two dishes, two seats; level 3 the first tray use; level 4 the first warning of the picked fail rule, still
   winnable; then one new mechanic per level with a rest level between. No text anywhere.
4. **Every level passes the checker**, run as a test over the whole table.
5. **The curve in numbers:** a table in this file of each level's difficulty score, bot time and what is new in
   it; the score rises as a sawtooth, every 5th level Hard and the next one a breather; lengths inside the
   targets (none on levels 1 to 5, 30 to 50 s for levels 6 to 10, 45 to 90 s after; SB-T07-Q42) at the user's speed.
6. **The user plays** levels 1 to 10 and one Hard level on the phone (the logger gives the times and fails; the
   round asks only what the page cannot see). Numbers the play contradicts are corrected in the bot first, then
   the levels are re-checked (ticket rule 8).
7. **The 5-minute pacing check**, the last round: from a fresh save, within about 5 minutes the user has met the
   core loop, two or more mechanics, a coin reward, a shop or decor purchase and the rewarded-ad moment
   (SB-T01-Q2). The logger's events give the minute each one happened.
8. **The path to about 100 levels** written in two or three sentences for the README (criterion 11): which table
   rules extend, what the generator and checker do, how long 80 more levels take by the measured time per level.
9. **Checks, docs, close:** `npm test`, `npm run typecheck`, `tools/play_check.mjs` on the production build;
   `src/README.md`, rules sections 4 and 5; close by the ticket rules.

## The question round covers

- For each blocker, after its probe: keep, change or swap.
- The level at which each blocker and each dish enters, from the curve.
- Whether a Hard level may be lost on the first try by a careful player (and how often, by the bot).

## User steps

- Decide on any blocker the probe flags.
- Play levels 1 to 10 and a Hard level.
- Run the 5-minute pacing check from a fresh save.

Rounds: at most two in a chat (ticket rule 8); both play rounds are chat 2's.

## Decisions

| Id | Decision |
|---|---|
| SB-T14-Q1 | **Linked pair kept, as built:** two plates on one board in one belt spot, leaving together; each to a customer who needs it, else to the tray; refused unless both have a place (a parked pair takes two slots). A pair is never stacked and carries no other blocker. The first blocker taught. Basis: `docs/research/blocker-probe.md`, finding 1 (six pairs: tapping everything 61 to 49%, careful unchanged). As recommended. Pillar 2; Sellers ch. 4, "Making Intentional Choices". |
| SB-T14-Q2 | **Frozen plate kept: 2 laps (32 s), 1 or 2 a level, the second blocker taught;** only a drop's top plate can be frozen; the frost melts in two visible steps. Basis: finding 2 (harder for every player alike; 1 lap adds nothing measurable; the checker removes the dead ends). As recommended. Pillar 2. |
| SB-T14-Q3 | **Impatient customer swapped for the VIP customer** (a backlog candidate): one customer with a 4 or 5 dish order who holds a seat long, probed the same way before it is built and kept only if it lowers tapping everything without hurting the careful player. Its order needs a bigger bubble than today's three. The Impatient customer goes to the backlog. Basis: finding 3 (a speed fail: nine in ten of the careful player's losses are patience), against SB-T07-Q1. As recommended. Not taken: an empty ring as a strike; as written with a long ring; dropped with nothing in its place. |
| SB-T14-Q4 | **Lid dropped to the backlog;** the silver cloche sprite (SB-T10-Q24) stays in `art/` for later. Basis: findings 4 and 5 (a free lift adds nothing; a blind lid is luck). As recommended. Not taken: a lid that closes again after a lap, probed first; a look-only lid. Pillar 1 (a hidden dish works against reading at a glance). |
| SB-T14-Q5 | **VIP customer dropped to the backlog; its code removed.** Basis: probe finding 6 and the paired balance check (no effect on tapping everything at 1 to 3 VIPs; chaff): a plate goes to the leftmost customer who needs it, so a big order gives the player nothing to plan. As recommended. Pillar 1; Sellers ch. 4, "Making Intentional Choices"; Fullerton ch. 5, "Deconstructing Set". |
| SB-T14-Q6 | **Two blockers: Linked pair and Frozen plate.** Later levels get their variety from combining them with stacks and "a dish nobody orders"; the no-strike special level (backlog) is weighed as a level type in chat 2's table; the genre's hidden-until-a-neighbour-leaves form (backlog, Lid line) is the first candidate if chat 2's curve looks thin. Rules section 4 edited. As recommended. Pillar 2; Rogers lvl 12, introduce, combine, rest; Schell #30 Emergence, ch. 12. Not taken: probing that hidden form now; the Junk plate (overlaps plates nobody orders, and clearing it reverses SB-T07-Q3). |
| SB-T14-Q7 | **Entry levels:** dishes at 1, 2, 5, 8, 11, 16 (rules section 8's plan with the 6th moved off Hard level 15); the linked pair at 7, the frozen plate at 9, "a dish nobody orders" at 12, each followed by a level with nothing new; mixes from level 10. Level 7 uses all-stack drops, since with 3 dishes a player who never digs still won it (`tools/table_draft.probe.ts`: at stack share 0.5 and 3 dishes, three variants needed 1,567 and 1,962 seeds or found none in 2,000, nearly all rejected on that side; all-stack drops passed at the 100th). As recommended. Rogers lvl 12, introduce, rest, combine. Not taken: the 4th dish at 6 (two new things at once); "a dish nobody orders" at 8 (no rest between 7, 8, 9). |
| SB-T14-Q8 | **A second difficulty score from level 11, held by the checker:** wins of 40 plays by the planner at half the user's careful speed (`slowed(CAREFUL_GAPS, 2)`), with a band per level type (breather easiest, rising inside each block of five, Hard lowest), so "generate and check" makes the sawtooth by itself on the way to about 100 levels. The bands come to the user with numbers before they are fixed. Basis: tapping everything wins 0 or 1 of 20 on every draft level from 11, so the first score is flat there; the slower planner won 10 to 17 of 20 with no pattern. The slower player stands in for a newer player [I]; the play round checks it. As recommended. Not taken: the score in the curve table only; the Hard flag alone. |
| SB-T14-Q9 | **Hard levels:** a careful player is not meant to lose one (1 to 2% by bad luck is accepted: 2, 3 and 4 of 200 fresh runs on the draft's levels 10, 15, 20); the careful bot's star loss is judged on **60 runs, 12 to 30** (20% to 50%) instead of 20, since the checker kept seeds whose own runs landed in the band (draft level 20 passed at 4 of 20 and lost a star in 18 of 200 fresh runs, 9%). Sharpens SB-T07-Q37. As recommended. Not taken: 20 runs; a Hard level a careful player loses on purpose now and then. |
| SB-T14-Q10 | **The no-strike special level stays in the backlog;** later levels get their variety from mixing pair, frost, stacks and "a dish nobody orders". The first candidate if the play round finds levels 11 to 20 alike. As recommended. Not taken: one at level 18; one on a breather. |
| SB-T14-Q11 | **Teaching levels 3 and 4 force their lesson for most players:** level 3 has one seat and a 5-spot belt (the careful bot uses the tray in 8 of 20 runs, the slower planner sees a full belt in 10 of 20; with two seats the careful bot never used it); level 4 two seats, a 4-spot belt and a 3-slot tray (the warning in 8 of 20 careful runs, 18 of 20 slower). No star lost, tapping everything wins 20 of 20. As recommended. Pillar 1. Not taken: two seats on level 3; a stricter level where the lesson always happens. |
| SB-T14-Q12 | **The slower player's bands, levels 11 to 15** (wins of 40; `SLOWER_BANDS` in `src/core/checker.ts`): breather 30 to 40, 2nd 26 to 34, 3rd 22 to 30, 4th 18 to 26, Hard 14 to 26. Breathers get a 5-slot tray. Basis: over the first passing seeds of each draft row the score spread widely inside one row (level 12: 17 to 33; bot noise about plus or minus 3), so the seed places a level in its band; a breather with a 5-slot tray and 7 plates nobody orders reached 30 or more on 6 of 8 seeds; a Hard row with 14 reached 26 or less on 4 of 8. As recommended. Not taken: 4-wide bands; only breather and Hard bands. |
| SB-T14-Q13 | **Later blocks rise, then hold:** each block of five after 11 to 15 has its bands 2 wins lower, until the 4th place reaches 12 to 20 (from level 26; `SLOWER_MAX_SHIFT`); then the bands repeat. As recommended (the question said about level 35; the rule gives 26). Basis: Done-when 5's rising curve, and a newer player keeps winning about a third of the later levels [I]. Not taken: a flat sawtooth; a drop with no stop. |
| SB-T14-Q14 | **The slower score on 100 runs,** bands as shares: breather 75 to 100, then 65 to 85, 55 to 75, 45 to 65, Hard 35 to 65 (wins of 100), 5 lower each later block until the 4th place reaches 30 to 50; the curve table reports 200 fresh runs (bot seeds the checker never used), never the checker's own count. Replaces Q12's 40 runs. Basis: 200 fresh runs on the seeds the 40-run checker kept: level 15 Hard 57% by the checker, 74% fresh; level 19 40% against 54%; level 16 75% against 66% (the checker kept seeds that landed in the band by luck). As recommended. Not taken: 40 runs with the blur fixed by hand; 200 runs in the checker. |
| SB-T14-Q15 | **Star loss on other levels judged on 20 careful runs, at most 2 losing a star** (was 5 runs, none). Sharpens SB-T07-Q33. Basis: fresh 200-run star loss on ordinary draft levels 2% to 10% (level 19: 20 of 200), Hard 20% to 50%. As recommended. Not taken: 5 runs; 20 runs with none. |
| SB-T14-Q16 | **The length planner looks every 1.0 s** (`LENGTH_TICKS` 60, was 0.75 s, SB-T07 round 2's speed). Basis: round 1's tap files (`tools/t14r1_read.probe.ts`): on levels 6 to 20 the planner at 0.75 s took 0.84 of the user's time (median), at 1.0 s 0.99 (0.76 to 1.65 a level); ticket rule 8, the bot corrected first. Every row stays inside its length target. As recommended. Not taken: keeping 0.75 s and noting the gap. |
| SB-T14-Q17 | **The frozen plate thaws in 1.5 laps (24 s),** melting in two equal steps (was 2 laps, 32 s; SB-T14-Q2). Basis: round 1, R5 (the thaw felt long; the user waited out all 32 s on every frozen plate and moved it 1 to 3 s after the thaw); on the 8 frost rows, 200 fresh runs each (`tools/t14r1_fixes.probe.ts`), the slower and careful players moved within noise at 1.5 laps, while at 1 lap tapping everything won far more (level 9: 20 to 37 of 50). Rows 10, 13, 15, 18, 19 re-rolled (level 13 twice: its first seed won 81% fresh against its 55 to 75 band, `tools/fresh_reroll.probe.ts`). As recommended. Not taken: 2 laps; 1 lap. |
| SB-T14-Q18 | **The phone's heat and below-60 FPS go to SB-T15:** a whole-level frame rate run and the heat noted there, the cause fixed there if it is in the game; SB-T09 and SB-T11 re-check. SB-T15 item 6 and SB-T11 item 6 edited. Basis: round 1, R8; SB-T15 replaces the drawing code anyway, a fix in SB-T11 could redo art or effects. As recommended. Not taken: the fix left in SB-T11. |
| SB-T14-Q19 | **The chef waits at most 4 s for the hatch spot, then slides his plate into the nearest free spot; the kitchen rate 2.0 s (was 1.6 s)** (round 2, R4: "game drags when I have to wait for the chef"). `Tuning.chefReachSeconds` 4, `FIXED.kitchenSeconds` 2.0 (teaching rows 1 to 4 keep their own rates); rules section 1 edited; rows 7, 9, 10, 11, 12, 15, 16, 17, 20 re-rolled; round 3 checks the feel. Basis: `docs/research/chef-wait-options.md` (the wait is a self-adjusting brake: every option that removed it made the levels much harder, and removing it barely cut the idle time; this keeps the short waits and cuts the long ones, the slower player within 19 points of before). As recommended. Pillars 1 and 2; Schell #21 Flow, ch. 10; Fullerton ch. 5, "Feedback". Not taken: a look only (the waits stay); a 2 s cap or a 1-spot reach with the levers re-tuned (less idle, 25 to 40 points harder, a ticket of its own); a faster belt (the waits got longer). |

## Run log

- **Chat 1, 2026-12-01** (`2a137f4c`, Opus 5.5, high effort; no helpers). Built the four blocker rules of rules
  section 4 in the core with tests and the bots, measured them (`tools/blocker_probe.probe.ts`,
  `docs/research/blocker-probe.md`), two question rounds (SB-T14-Q1 to Q4 after the probe; Q5, Q6 after the VIP
  probe), the user's request to run the game skills (`design-lenses`, `balance-check`: the paired check
  `tools/blocker_paired.probe.ts`, three backlog lines). Kept: linked pair and frozen plate, complete (rules, tests,
  `frostMelted` and `tapRefused.why` events, placeholder looks, bots, checker; sample levels 7 and 9). Removed from the
  code: Lid, Impatient, VIP (reproducible at commits `45c0911` and `c0584ac`). Checked: `npm test` (100 pass), `npm run
  typecheck`, `npm run levels` (6 of 6 rows pass; output identical to before for the old rows), `npm run build`,
  `node tools/play_check.mjs` on the preview server for level 1, `?level=7` and `?level=9` (every screen, no errors),
  the looks on the dev server at phone size (pair board; frost with the dish readable, after a first frost hid it).
  Peak context 330k by `npm run usage`, past the 320k planned size: the hand-over below, no question left open.
- **Chat 2, 2026-12-01** (`7e347232`, Opus 5.5, high effort; no helpers). Drafted the 20 rows and measured them
  (`tools/table_draft.probe.ts`); three question rounds (SB-T14-Q7 to Q11; Q12, Q13 the bands; Q14, Q15 after fresh
  runs showed the checker keeping lucky seeds). Built: the table, the `stacks` lever, the checker's slower-player
  score and its bands, Hard on 60 runs, 20 careful runs on other levels; docs; round 1's checklist
  (`docs/sessions/SB-T14-r1.md`). Checked: `npm test` (102 pass), `npm run typecheck`, `npm run levels` (0 of 20
  need a change), `npm run build`, `node tools/play_check.mjs` on the preview build (ok, no errors), shots of levels
  1, 3, 11. Peak context about 265k by the chat-size hook (`npm run usage` listed no chat of 2026-12-01; unknown
  why, and it warned of an unlabelled chat `93f5e022`): past the 250k quiet zone, so the play rounds go to chat 3.
- **Chat 3, 2026-12-01** (Opus 5.5, high effort; no helpers). Read round 1's tap files (each file's level found by
  replay), one question round (SB-T14-Q16 to Q18), applied them (length planner 1.0 s, thaw 1.5 laps in two equal
  steps, rows 10, 13, 15, 18, 19 re-rolled, SB-T15 and SB-T11 edited); round logging (a play left from Pause sends its
  file; the event log goes to `docs/sessions/events/`); round 2, the pacing check, played and read; the drag the user
  felt in R4 measured. Checked: `npm test` (102 pass), `npm run typecheck`, `npm run levels` (0 of 20), fresh curve,
  `npm run build`, `node tools/play_check.mjs` on the preview build with `round` on (no errors). Peak context about
  255k by the chat-size hook: past the 250k quiet zone during round 2's reading, so R4's question goes to chat 4.

## Result (chat 1)

Done when items 1 and 2 are met for the two kept blockers (SB-T14-Q6). Item 1: each blocker was measured before it
was built in full; the numbers and the user's calls are in Decisions and `docs/research/blocker-probe.md`. Order of
measured effect, which is the order they are taught: linked pair (lowers tapping everything 7 to 11 points, the
careful player 1 to 4), then frozen plate (lowers both about alike). Item 2: rule and tests (`src/core/blockers.test.ts`),
events, looks (`view/textures.ts`, `BeltView`, `ChefView`), bots (`core/bot.ts` reads `Sim.preview`), checker
accepting levels with each (`src/core/checker.test.ts`; seeds found in 34 to 107 tries, under 1 s each).

## Result (chat 2, before the play rounds)

Items 3, 4 and 5 are met; 8 is drafted; 6, 7 and 9's close wait for the play rounds.

- **Item 3, the table:** 20 rows in `src/data/levels.ts` (`LEVEL_ROWS`), every level a generated row (SB-T06's
  hand-made level 1 replaced, kept as a test fixture). Rows 1 to 10 hand-tuned to the teaching plan of rules section 5
  and SB-T14-Q7, Q11; no text on any level. A teaching-only lever `stacks` (an exact stack count) gives level 5 its
  single stack.
- **Item 4:** `src/data/levels.test.ts` pins all 20 levels, runs the checker on every row and checks what the teaching
  levels hold; `npm run levels`: 0 of 20 rows need a change.
- **Item 5, the curve in numbers** (as built in chat 2; the current table is in Result chat 3). Fresh numbers: 200 bot runs a level with seeds the checker never used
  (`tools/table_draft.probe.ts`, SB-T14-Q14); taps all and length are the checker's (the slope band and the length
  planner at the user's round 2 speed). Slower: the planner at half the careful speed (SB-T14-Q8).

| Level | New | Seed | Taps all wins /20 | Slower wins (fresh) | Careful lost a star (fresh) | Length | Lesson (fresh) |
|---|---|---|---|---|---|---|---|
| 1 | tapping (1 dish, 1 seat, hint always) | 100 | 20 | 100% | 0% | 5 s |  |
| 2 | 2nd dish, 2nd seat | 200 | 20 | 100% | 0% | 5 s |  |
| 3 | the tray (1 seat) | 300 | 20 | 100% | 0% | 13 s | careful parks in 40%, slower sees a warning in 60% |
| 4 | full belt, hatch warning | 400 | 20 | 100% | 0% | 18 s | warning: careful 44%, slower 85% |
| 5 | one stack; 3rd dish | 500 | 20 | 100% | 0% | 9 s | 1 stack |
| 6 | plates nobody orders, digging | 633 | 20 | 99% | 0% | 33 s |  |
| 7 | linked pair | 799 | 11 | 90% | 3% | 46 s |  |
| 8 | 4th dish (rest) | 864 | 9 | 86% | 0% | 33 s |  |
| 9 | frozen plate | 1079 | 9 | 84% | 2% | 43 s |  |
| 10 Hard | pairs and frost, 3-slot tray | 1899 | 4 | 81% | 22% | 46 s |  |
| 11 | 5th dish (breather, 5-slot tray) | 1552 | 0 | 85% | 1% | 45 s |  |
| 12 | a dish nobody orders | 1240 | 0 | 83% | 5% | 47 s |  |
| 13 | 2 frozen | 1433 | 0 | 65% | 1% | 51 s |  |
| 14 | pairs and frost | 1946 | 0 | 55% | 2% | 61 s |  |
| 15 Hard | pairs, 2 frost, 3-slot tray | 2069 | 0 | 55% | 31% | 57 s |  |
| 16 | 6th dish (breather, 5-slot tray) | 2264 | 0 | 71% | 2% | 48 s |  |
| 17 | a dish nobody orders and 4 pairs | 1723 | 0 | 68% | 0% | 56 s |  |
| 18 | 2 frozen | 1971 | 1 | 65% | 3% | 60 s |  |
| 19 | pairs and 2 frost | 2111 | 1 | 49% | 8% | 63 s |  |
| 20 Hard | pairs, 2 frost, 3-slot tray | 4895 | 0 | 58% | 31% | 49 s |  |

  Read: tapping everything falls 20, 11, 9, 9, 4 over levels 6 to 10 (each inside its band), then 0 or 1. From 11
  the slower player's share makes the sawtooth: 85, 83, 65, 55, 55, then 71, 68, 65, 49, 58; Hard shows as the
  careful player's star loss (22 to 31% against 0 to 8%). Level 20's slower share is above level 19's (both inside
  their bands, about 3.5 points of noise on 200 runs): Hard there is the star loss, not the slower player. Lengths:
  33 to 46 s on 6 to 10 (target 30 to 50), 45 to 63 s from 11 (target 45 to 90); the careful bot takes 1.4 to 1.7 times
  as long (`npm run levels`' careful median). A row passed in 0.3 to 16 s of checking, 61 s for level 20 (2,895 seeds;
  `REROLL_CAP` raised to 5,000).
- **The price table** (`tools/price_table.probe.ts` with these lengths and the 6th dish at 16): first purchase after
  level 3 at about 1:01 of play without x2 (0:56 after level 2 with x2); everything bought at level 60 without x2,
  30 with x2 on every win, 71 with a star lost on Hard and every 4th level. No price changes.
- **Item 8, the path to about 100 levels (draft for the README):** Levels from 21 follow the block of five that
  levels 11 to 20 set (a breather with a 5-slot tray, three rising levels mixing pair, frost, stacks and "a dish
  nobody orders", a Hard level with a 3-slot tray); a row is a line of levers in a table. The seeded generator builds
  each level from its row, and the checker plays it with bots at the developer's measured speed and re-rolls the seed
  until it is fair, winnable and inside its difficulty band, which steps down each block until level 26 and then
  holds. Checking took 0.3 to 61 s a row here, so 80 more rows are under an hour of machine time [I, from these 20
  rows] plus the time to write their lines.
- **Seen at phone size** (`tools/shot.mjs`, production build): level 3's single seat with the door customer's order
  beside it; level 11's 5-slot tray fits, its 5th slot under the door (for SB-T15's layout pass).

## Result (chat 3)

- **Round 1 read** (`docs/sessions/SB-T14-r1.md`; the tap files replayed: `tools/tap_match.probe.ts` found each file's
  level, listed in `tools/rounds/t14r1Levels.ts`; numbers from `tools/t14r1_read.probe.ts`). The user played levels 1
  to 20 in order on the phone and won all 20 with no star lost on the final plays, Hard included; plays of levels 7,
  8 and 19 were restarted from Pause (no file then: now sent as `left`). Against the bots (fresh seeds): the user took
  0.7 to 1.0 of the careful bot's time, so the careful bot stays a conservative stand-in for winnability; the length
  planner at 0.75 s was 16% fast (SB-T14-Q16). Hard: the careful bot loses a star in 17% to 24% of fresh runs; 0 of 3
  for the user happens about half the time at 20%, so Q33's band is neither confirmed nor contradicted; the user
  called Hard fair and fun. Frost: three refused taps (levels 9 and 10), none after; the thaw shortened (SB-T14-Q17).
  The slower player as a stand-in for a newer player is not testable with this user: SB-T11's first-play test with
  two new people is where it is checked.
- **Item 6 met:** levels 1 to 10 and three Hard levels played; the numbers the play contradicted corrected in the bot
  (length) and the rules (thaw), then the table re-checked: `npm run levels`, 0 of 20 rows need a change.
- **Item 5, the curve in numbers, as it now stands** (fresh: 200 bot runs a level with seeds the checker never used,
  `tools/table_draft.probe.ts`; taps all and length the checker's, length by the planner at 1.0 s):

| Level | New | Seed | Taps all wins /20 | Slower wins (fresh) | Careful lost a star (fresh) | Length | Lesson (fresh) |
|---|---|---|---|---|---|---|---|
| 1 | tapping (1 dish, 1 seat, hint always) | 100 | 20 | 100% | 0% | 4 s |  |
| 2 | 2nd dish, 2nd seat | 200 | 20 | 100% | 0% | 4 s |  |
| 3 | the tray (1 seat) | 300 | 20 | 100% | 0% | 13 s | careful parks in 40%, slower sees a warning in 60% |
| 4 | full belt, hatch warning | 400 | 20 | 100% | 0% | 20 s | warning: careful 44%, slower 85% |
| 5 | one stack; 3rd dish | 500 | 20 | 100% | 0% | 11 s | 1 stack |
| 6 | plates nobody orders, digging | 633 | 20 | 99% | 0% | 46 s |  |
| 7 | linked pair | 799 | 11 | 90% | 3% | 49 s |  |
| 8 | 4th dish (rest) | 864 | 9 | 86% | 0% | 36 s |  |
| 9 | frozen plate | 1079 | 9 | 84% | 1% | 46 s |  |
| 10 Hard | pairs and frost, 3-slot tray | 2034 | 1 | 88% | 26% | 46 s |  |
| 11 | 5th dish (breather, 5-slot tray) | 1552 | 0 | 85% | 1% | 51 s |  |
| 12 | a dish nobody orders | 1240 | 0 | 83% | 5% | 62 s |  |
| 13 | 2 frozen | 1674 | 0 | 72% | 1% | 59 s |  |
| 14 | pairs and frost | 1946 | 0 | 55% | 2% | 61 s |  |
| 15 Hard | pairs, 2 frost, 3-slot tray | 4431 | 0 | 62% | 30% | 63 s |  |
| 16 | 6th dish (breather, 5-slot tray) | 2264 | 0 | 71% | 2% | 57 s |  |
| 17 | a dish nobody orders and 4 pairs | 1723 | 0 | 68% | 0% | 55 s |  |
| 18 | 2 frozen | 2002 | 0 | 57% | 1% | 58 s |  |
| 19 | pairs and 2 frost | 2200 | 0 | 57% | 9% | 61 s |  |
| 20 Hard | pairs, 2 frost, 3-slot tray | 4895 | 1 | 59% | 25% | 62 s |  |

  Read: tapping everything falls 20, 11, 9, 9, 1 over levels 6 to 10, then 0 or 1. From 11 the slower player's share
  makes the sawtooth: 85, 83, 72, 55, then 71, 68, 57, 57; Hard shows as the careful player's star loss (25% to 30%
  against 0% to 9%), and on 15 and 20 the slower share sits above the level before (both inside their bands), as in
  chat 2. Lengths: 36 to 49 s on 6 to 10 (target 30 to 50), 51 to 63 s from 11 (target 45 to 90); the user's own
  times in round 1 were 28 to 57 s and 51 to 92 s.
- **Item 7 met, the 5-minute pacing check** (`docs/sessions/SB-T14-r2.md`, the logger's events): core loop and first
  coin reward 0:18, the x2 ad offer 0:20 (never opened: "not needed"), first purchase 0:39, mechanics from 0:26
  (tray) to 3:14 (frozen plate), six met; level 10 won at 5:47.

## Result (chat 4)

- **R4 measured, then settled** (SB-T14-Q19; `docs/research/chef-wait-options.md`, `tools/chef_wait_options.probe.ts`):
  six options and their slower-kitchen variants on all 20 rows. The chef's wait turned out to be a brake that adjusts
  itself (longest when the belt is nearly full), so removing it made every option much harder, and it barely cut the
  idle time. Built: the chef waits at most 4 s for the hatch spot, then slides his plate into the nearest free spot
  (`Tuning.chefReachSeconds`, `Belt.nearestFree`, `plateAdded.slid`, `BeltView.slide`); the kitchen rate 2.0 s.
- **The table re-checked:** `npm run levels` re-rolled rows 7, 9, 10, 11, 12, 15, 16, 17, 20; a row's fresh slower share
  must now land in its band on two fresh sets of 200 (`tools/fresh_reroll.probe.ts`, this probe's bot seeds and the
  curve table's: at a band edge they differed by up to 6 points), which moved 11, 12, 17 and 20 again. Rows 1 to 4 keep
  their own kitchen rates and their lessons (level 3 parks 41%, level 4 warning 44% careful, 91% slower). The tests that
  pin SB-T07's recorded numbers run under the old drop rule (`OLD_DROP` in `src/core/checker.test.ts`).
- **Item 5, the curve in numbers, as it now stands** (fresh: 200 bot runs a level with seeds the checker never used,
  `tools/table_draft.probe.ts`; taps all and length the checker's, length by the planner at 1.0 s):

| Level | New | Seed | Taps all wins /20 | Slower wins (fresh) | Careful lost a star (fresh) | Length | Lesson (fresh) |
|---|---|---|---|---|---|---|---|
| 1 | tapping (1 dish, 1 seat, hint always) | 100 | 20 | 100% | 0% | 4 s |  |
| 2 | 2nd dish, 2nd seat | 200 | 20 | 100% | 0% | 4 s |  |
| 3 | the tray (1 seat) | 300 | 20 | 100% | 0% | 13 s | careful parks in 41%, slower sees a warning in 67% |
| 4 | full belt, hatch warning | 400 | 20 | 100% | 0% | 20 s | warning: careful 44%, slower 91% |
| 5 | one stack; 3rd dish | 500 | 20 | 100% | 0% | 11 s | 1 stack |
| 6 | plates nobody orders, digging | 633 | 20 | 100% | 0% | 46 s |  |
| 7 | linked pair | 996 | 11 | 90% | 0% | 38 s |  |
| 8 | 4th dish (rest) | 864 | 9 | 81% | 1% | 38 s |  |
| 9 | frozen plate | 1148 | 5 | 74% | 1% | 44 s |  |
| 10 Hard | pairs and frost, 3-slot tray | 3766 | 0 | 82% | 31% | 39 s |  |
| 11 | 5th dish (breather, 5-slot tray) | 2823 | 0 | 77% | 1% | 48 s |  |
| 12 | a dish nobody orders | 1497 | 0 | 74% | 1% | 48 s |  |
| 13 | 2 frozen | 1674 | 0 | 62% | 2% | 59 s |  |
| 14 | pairs and frost | 1946 | 0 | 61% | 1% | 62 s |  |
| 15 Hard | pairs, 2 frost, 3-slot tray | 5435 | 0 | 53% | 31% | 69 s |  |
| 16 | 6th dish (breather, 5-slot tray) | 2368 | 0 | 72% | 1% | 47 s |  |
| 17 | a dish nobody orders and 4 pairs | 1857 | 0 | 74% | 0% | 49 s |  |
| 18 | 2 frozen | 2002 | 0 | 54% | 1% | 55 s |  |
| 19 | pairs and 2 frost | 2200 | 0 | 55% | 6% | 59 s |  |
| 20 Hard | pairs, 2 frost, 3-slot tray | 8881 | 1 | 47% | 32% | 75 s |  |

  Read: tapping everything falls 20, 11, 9, 5, 0 over levels 6 to 10, then 0 or 1. From 11 the slower player's share
  makes the sawtooth: 77, 74, 62, 61, then 72, 74, 54, 55; Hard shows as the careful player's star loss (31% to 32%
  against 0% to 6%). Level 17 sits at 74%, above level 16's 72% (both inside their bands; about 3 points of noise):
  the block 16 to 20 drops at 18 rather than rising from 16. Lengths: 38 to 46 s on 6 to 10 (target 30 to 50), 47 to
  75 s from 11 (target 45 to 90). Waits for the hatch spot over 4 s: none on any level (before: up to 89% of the
  chef's waiting on level 12).

## Handoff

For chat 4 (Opus, high effort). Open: R4's question, then item 9's close. Items 1 to 8 are met (8 drafted in Result
chat 2).

- **First, one question round on round 2's R4** (the user: "game drags when I have to wait for the chef to deposit a
  dish cause he is waiting for a free space on the conveyor"). The fact: the chef puts a plate only into the spot
  passing the drop point (`src/core/kitchen.ts`), so a spot freed elsewhere takes up to a lap (16 s) to arrive. From
  level 7 the chef waits with a free spot elsewhere for 41% to 58% of a level, and 7% to 43% of a level (mostly 18% to
  33%) the player has nothing to send either (`tools/chef_wait.probe.ts`, numbers in `docs/sessions/SB-T14-r2.md`).
  Not yet measured, to measure before asking: what each option does to the curve and the checker (the probe pattern of
  `tools/t14r1_fixes.probe.ts`). Options to weigh (with design-lenses, pillar 1 and the flow the user named as the best
  moment): a faster belt (`lapSeconds` 16 now; every level and the drop spacing change); the chef places into the
  nearest free spot with a short slide (a rule change, the hatch warning and strikes re-read); a faster belt only
  while the chef waits (a visible speed-up); keep the rule, since the wait is also the pressure the full-belt
  warning is built on (rules section 3), and add only a look (SB-T09); or a new ticket. Any rule change re-rolls the
  table (`npm run levels`, then `tools/fresh_reroll.probe.ts` for a row whose fresh slower share leaves its band) and
  needs a play round (the next chat's first, ticket rule 8).
- **Then the close** (item 9): `npm test`, `npm run typecheck`, `tools/play_check.mjs` on the preview build;
  `src/README.md` and rules sections 4 and 5 are up to date; the README path-to-100 text (Result chat 2, item 8) goes
  to SB-T12; move the ticket to `closed/`, Size "2 chats; ran 4" (or more), the index row and Next line.
- **Gotchas:** publish fresh-run numbers (`tools/table_draft.probe.ts`), never the checker's: level 13's first seed
  for the new thaw passed at 68 of 100 and won 81% fresh. Round 1's tap files for rows 10, 13, 15, 18, 19 no longer
  replay (their levels changed): `tools/t14r1_read.probe.ts`'s numbers were measured before the change and are
  recorded in Result chat 3; a later rule change stops the rest replaying too. The preview server on 4173 belongs to
  an older chat and runs the old `vite.config.ts` (event logs would land in `spikes/results/`): restart it, or use
  4174 as round 2 did. Hard rows take up to a minute to re-roll (level 15: 2,362 seeds). Vitest hides `console.log`
  in probes unless run with `--silent=false`; `-t <name>` keeps an imported probe's own test from running. Files
  here have mixed line ends; keep each file's.
