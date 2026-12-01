# SB-T14 Blockers and the 20 levels

**Model:** Opus, high effort. **Size:** 2 chats (blockers; the level table and the play rounds). **Status:** active, chat 1 done.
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
- The six dishes enter at about levels 1, 2, 5, 8, 11, 15 (rules section 8).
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

## Result (chat 1)

Done when items 1 and 2 are met for the two kept blockers (SB-T14-Q6). Item 1: each blocker was measured before it
was built in full; the numbers and the user's calls are in Decisions and `docs/research/blocker-probe.md`. Order of
measured effect, which is the order they are taught: linked pair (lowers tapping everything 7 to 11 points, the
careful player 1 to 4), then frozen plate (lowers both about alike). Item 2: rule and tests (`src/core/blockers.test.ts`),
events, looks (`view/textures.ts`, `BeltView`, `ChefView`), bots (`core/bot.ts` reads `Sim.preview`), checker
accepting levels with each (`src/core/checker.test.ts`; seeds found in 34 to 107 tries, under 1 s each).

## Handoff

For chat 2 (the level table, the play rounds; Opus, high effort). Done when items 3 to 9 are open.

- **Blockers available:** `LevelRow.pairs` and `LevelRow.frozen` (counts). Teach the pair first, then frost (SB-T14-Q1,
  Q2), each with a rest level after; rules section 4 no longer fixes their levels (was 6, 9, 13, 17). Frost: 1 or 2 a
  level is the start value. Sample rows 7 (3 pairs) and 9 (1 frozen) in `src/data/levels.ts` are placeholders for
  the table.
- **Open questions for chat 2's round** (the ticket's "question round covers"): the level each blocker and dish
  enters, from the curve; whether a Hard level may be lost on the first try by a careful player; whether the
  no-strike special level (backlog) goes into the table (SB-T14-Q6).
- **Watch-list for the play round** (design-lenses step 6): does a pair read as one object on the phone; after a
  strike involving frost, can the player say what they should have done (Rogers lvl 12, hazards); is the dish under
  the thick frost readable at a glance.
- **If the curve looks thin:** the first candidate is the genre's hidden-until-a-neighbour-leaves form (backlog, Lid
  line), probed with `tools/blocker_probe.probe.ts` first.
- **Gotchas:** levels with frost need more seeds to pass (the checker throws out dead ends; fair sides pass 19% at 2
  frozen against 27% with none on the L8 base). The player who taps everything taps frozen plates as often as any
  other (a bot limit; frost's effect on careless play is if anything understated). Synthetic pointer events do not
  reach Phaser in the browser pane; play with real clicks or `tools/play_check.mjs`. The frozen plate in level 9 is
  the chef's first drop after the start plates. Files here have mixed line ends; the edit helper kept each file's.
