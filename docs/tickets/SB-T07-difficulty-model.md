# SB-T07 Difficulty model: a fail rule with bite, the generator and the checker

**Model:** Fable, high effort, for chats 1 to 3: measure-first work with no known method, and its result can
change the rules (SB-Q17, SB-T07-Q13). Opus, high effort, for chat 4 (round 2's build, its reading, the pick: UI,
tooling and a design round with a fixed aim) and chat 5 (generator and checker). **Size:** 2 chats; now 5
(SB-T07-Q13, the hand-overs of chats 2 and 3).
**Depends on:** SB-T06. **Settles:** a fail rule and a lever list that measurably make levels harder, picked by the
user after playing; a bot set to the user's tap speed; the event logger; the seeded level generator and a checker
with a two-sided bar. The blockers and the 20 levels are SB-T14's.

## Goal

The rules as built give no pressure to a player who is present (`docs/research/difficulty-probe.md`): a bot
tapping one wanted plate every 2 s wins every level, kitchen rate and tray size do not change who wins, and
tapping everything is never worse than careful play. The user reopened the overflow fail (SB-T01-Q9) and the lever
list (SB-T01-Q15) for this ticket (SB-Q16). Find, by measurement and then by the user's play, a rule under which
the levers bite and every fail has a cause the player can see (pillar 2); then build the generator and checker
that SB-T14 makes its levels with.

## Facts this ticket rests on

- The probe: `npm run probe` (`tools/difficulty_probe.probe.ts`, `vitest.probe.config.ts`); findings and known
  gaps in `docs/research/difficulty-probe.md`. Its generator is a throwaway.
- The core: `src/README.md`. The fail lives in `src/core/kitchen.ts` (the chef holds the plate on a full belt;
  the 3 s countdown ends when a spot frees). The greedy bot is `src/core/bot.ts`. Levers already in `LevelDef`:
  seats, tray slots, belt spots, start plates, kitchen rate, catch-up, the plate list, the queue, `hint`.
- Unknown, found out here: how fast the user finds and taps a wanted plate, and how that changes with the number
  of dishes. No human tap time has been logged (SB-T06's rounds asked for "roughly how long").
- Level length targets: 30 to 50 s for levels 1 to 10, 45 to 90 s after (SB-T01-Q14).
- Backlog levers the user raised: a second chef, the winding belt (`docs/design/backlog.md`).

## Done when

**Revised in chat 1 (SB-T07-Q1 to Q13):** spills, the meter and speed stars are struck; the rule family is
"digging" (stacked plates on the belt). Chat 1 did the question rounds and the probes; the items below move as the
Handoff section says (items 1 to 6 to chat 2, items 7 to 11 to chat 3), read with digging in place of the struck
variants.

Chat 1 (Fable): measure, then the user's pick.

1. **Event logger** (SB-Q21) in its own module, listening on `sim.on(...)`: the events of rules section 10 that
   can fire today (`session_start`, `session_end`, `first_tap`, `level_start`, `level_complete`, `level_fail`,
   `retry`, `hint_shown`), stored locally, exported by a console command, nothing on screen. Every event carries
   the build's A/B version (default `A`; the link parameter that sets it is read here, the difference is
   SB-T11's). For this ticket's rounds only, behind a link parameter: every tap with its time and result, sent to
   the PC as a file, the way SB-T04's pages sent their results (`docs/sessions.md`).
2. **The bot set to the user.** The user plays the current level three times on the phone; from the tap file:
   time to the first tap, time between taps when a wanted plate is on the belt, and when none is. The bot's
   reaction becomes a spread taken from those numbers, not a fixed interval. What is measured and what is
   inferred are labelled; how scan time grows with 4 to 6 dishes stays unknown until item 5's round.
3. **Rule variants behind one switch in the core**, each with tests: the current rule (baseline); (a) spills: the
   chef never waits, a plate with no free spot falls, three falls fail; (b) a full-belt meter that adds up while
   the belt is full and drains slowly; (c) 1 to 3 stars for speed, coins by stars, on top of either. The user may
   strike or add variants in this ticket's round.
4. **Measured per variant** with probes (`tools/*.probe.ts`), a table in this file, raw output in
   `docs/research/`:
   - **Bite:** for each lever (kitchen rate, catch-up, dishes, seats, order size, belt spots, tray slots, and the
     two new supply levers: surplus share and how far out of order the kitchen's list runs), does the user-speed
     bot's win rate move across the lever's range.
   - **Fair fails:** the share of fails that are dead ends (no tap in the last seconds could have helped). The
     aim is none in a level that passes the checker.
   - **Skill:** the gap between the user-speed careful bot, a faster and a slower one, the masher and the blind
     bot. Is careful play rewarded over tapping everything, in wins or in time or stars.
   - **Presence:** an idle player loses.
   - **Length** against the targets above.
   A result that no variant passes the first two stops the chat and goes to the user (ticket rule 3).
5. **The user plays and picks.** An option sheet of the best two or three variants: what each changes on screen in
   plain words, then its numbers. A guided round on the preview server (a link parameter picks the variant; per
   variant one level the bot scores easy and one it scores hard, with 4 or more dishes). The tap files show
   whether the bot's "hard" was hard for the user; the bot is corrected if not. The pick is logged as
   `SB-T07-Qn` and replaces SB-T01-Q9 and Q15; `docs/design/rules.md` sections 1, 3 and 5 are edited in the same
   commit. The variants not picked are removed from the code.
6. **Hand-over** for chat 2 in this file: the picked rule, the bot's numbers, the levers that bite with their
   ranges, and what SB-T08 must know (what Fail, Continue and Win need under the new rule; stars or not).

Chat 2 (Opus): build to the picked rule.

7. **Generator** in `src/core/` (no Phaser): a table row (seats, dishes in play, queue length, order sizes, the
   levers that bite, Hard flag, seed) gives a `LevelDef`. The kitchen's list is built from the queue (probe
   finding 6). The same row and seed always give the same level.
8. **Checker** with a two-sided bar, numbers set from item 4's data and written here: the user-speed bot wins with
   a margin (it still wins when slowed by a set factor); an idle player loses; no dead end; the length is inside
   the target. It gives each level a difficulty score, so SB-T14 can show the sawtooth curve in numbers. A level
   that fails the bar is re-rolled with the next seed, up to a cap, then reported.
9. **Checks:** unit tests for the picked rule, the generator (same seed, same level) and the checker (it rejects
   a level known to dead-end and one an idle player wins); `npm test`, `npm run typecheck` and
   `node tools/play_check.mjs` pass on the production build, the play check updated to the new fail.
10. **Docs:** `src/README.md` (module map, events), `docs/design/rules.md`, and the Game design entries in
    `AGENTS.md` this ticket settles (Levers, Batch, Probe, Fairness, Match length).
11. **Close** by the ticket rules. Sample rows only in `src/data/levels.ts`; the level table is SB-T14's.

## The question round covers

- Variants to strike or add, before any is built.
- What "a fail the player can see coming" means on screen for each variant (the warning it needs).
- Whether a second chef or the winding belt is measured as a lever now or stays in the backlog.
- The checker's margin, once item 4 has numbers.

## User steps

- Play the current level three times on the phone for tap timing (about 3 minutes).
- Play the two or three variants (about 10 minutes); pick one.

Rounds: at most two in a chat (ticket rule 8); the timing plays and the variants round are chat 1's two.

## Decisions

| Id | Decision |
|---|---|
| SB-T07-Q1 | **A fail is always "I chose badly", never "I was too slow"** (the user: reaction and speed are a different kind of game). In line with SB-T01-Q6 (the skill is reading, not tapping speed). Replaces the variant list of SB-Q16: **(a) spills and (b) the full-belt meter are struck** (both let the kitchen's clock punish thinking time), and so is (c) stars for speed. Lenses: Schell #34 Skill, ch. 12; Sellers ch. 4, "Making Intentional Choices". Not taken: speed only; measuring both families. |
| SB-T07-Q2 | **The reserve (the tray) is the game:** the player frees belt space by parking plates, parking space is scarce, and a level is lost because of what was parked. The knock-off form of spills that the round proposed is not taken as a kitchen-clock rule (it returns in SB-T07-Q9, tied to the countdown). |
| SB-T07-Q3 | **A wrong tap costs nothing beyond the reserve slot it takes; a refused tap is juice only** (shake, sound). Not taken: a refused tap knocks the plate off; a tap freeze. Holds as long as the probe shows random parking loses where planned parking wins. |
| SB-T07-Q4 | **Timing round, about 7 minutes:** three plays of the current level on the phone, two plays of a 6-dish level under the same rules (how search time grows with dishes), one play on the PC with the mouse. The planned "tap as fast as you can" play is dropped: under SB-T07-Q1 mashing speed decides nothing. The tap file records every tap with its tick, so each play can be replayed on the rules core and the user's parking choices read. Placeholder plates: search time with the final art stays unknown. |
| SB-T07-Q5 | **Second chef and winding belt stay in the backlog.** In the rules they are a faster kitchen with two drop points and a belt with more spots; the hand-over says what each would do from the kitchen-rate and belt-spot rows. |
| SB-T07-Q6 | **"A fail the player can see coming", the starting bar.** On screen: the warnings of SB-T06-Q15, plus the markers of SB-T07-Q9 where strikes are measured; judged by the user in the variants round. In the probe, restated for SB-T07-Q1 (the round's wording was for the speed rules): **a fail is fair when a planning bot that sees what the player sees wins the level**, so a different choice would have avoided it; a level no such bot wins is a dead end set by the seed, and the checker rejects it. |
| SB-T07-Q7 | **The fail rule stays "belt full, reserve full, nothing wanted"; the measuring turns to what makes the reserve choice matter:** reserve slots, belt spots, how far ahead of its customer a plate arrives, how many plates nobody ever orders. Fallback on paper: if the reserve choice cannot be made to bite (planned parking wins no more than random parking), the result goes to the user before any speed rule returns (ticket rule 3). Pillar 2; Schell #34 Skill, ch. 12. |
| SB-T07-Q8 | **How much of the queue the player sees is measured first:** a planning bot plays seeing 1, 2 and 3 customers ahead; the option sheet shows what each extra order buys. The books pull apart here: an informed choice needs the information (Sellers ch. 4) against every extra property multiplying what the player tracks (Fullerton ch. 5, "Deconstructing Set") and pillar 1. Not taken: door only without measuring; showing two or three orders without measuring. |
| SB-T07-Q9 | **Two fail forms are measured and the user judges on the sheet:** (A) as now, the first countdown that runs out fails the level; (B) three strikes: when the countdown runs out the chef pushes his plate in, the plate in that spot falls off, one of three markers is lost, the third fall fails. Lens for B: warn three times before a catastrophe and leave a way to soften it (Fullerton ch. 11, "Fun Killers"); the risk to watch: it forgives so much that the choice goes hollow again. |
| SB-T07-Q10 | **The countdown stays**, its length set from the user's measured decision time with a margin: a clock on the decision, never the cause of a fail while a good move exists and there is time to find it. An idle player still loses. Pillar 2; Schell #27 Time, ch. 12; Schell #70 Inherent Interest, ch. 16. Not taken: no clock (the chef waits forever, a dead end fails at once). |
| SB-T07-Q11 | **Stars only as part of the strikes variant:** markers left at the win are the stars, coins follow them; no extra code. Stars for speed are out (SB-T07-Q1). Pillar 4; Sellers ch. 8, "Determining Attributes". |
| SB-T07-Q12 | **The decision comes from digging:** some plates on the belt sit under another plate, only the top can be tapped, and the reserve is the space for moving plates out of the way. Chosen for probing after probes 1 to 3 showed the rules as built hold no choice (`docs/research/reserve-choice-probes.md`, findings 1 to 3); probe 4 then showed it bites, and that picking who sits adds nothing on top (finding 4). Pillar 2; Fullerton ch. 3, "Resources"; Sellers ch. 4, "Making Intentional Choices". Not taken: the player seats the customers (a modest effect alone); a bin with strikes (reverses SB-T07-Q3); back to reading speed (reverses SB-T07-Q1). |
| SB-T07-Q13 | **The ticket grows to 3 chats:** chat 1 (Fable) ends with the measured mechanic and the hand-over; chat 2 (Fable) builds the logger, runs the timing round on the playable new rule, the play round and the pick; chat 3 (Opus) builds the generator and the checker. Not taken: the 2-chat route, which means the speed rules and gives up SB-T07-Q1. |
| SB-T07-Q14 | **Digging is the rule family.** The two other probe switches (the stacked reserve, the player seating customers) are removed from the code; the removal is on chat 3's list. Basis: findings 2 to 4 of `docs/research/reserve-choice-probes.md`. Pillar 2; Sellers ch. 4, "Making Intentional Choices". |
| SB-T07-Q15 | **Stacks of two plates only** (the user: "two is enough"). Three is not measured and not offered. Pillar 1; Fullerton ch. 5, "Deconstructing Set". |
| SB-T07-Q16 | **A stack looks like a pile: the covered plate shows a crescent of its rim under the top plate** (look A, "peek", `docs/design/stack-look-options.png`). Picked from the sheet; rows R4, R5 and R7 of round 1 show whether it reads on the phone, and the fallback is look C (a small tag with the covered dish's colour and shape). Looks B and C leave the code in chat 3's cleanup. Reference photo leads for the final art (SB-T10, SB-T15), from titles only, not opened: three Wikimedia Commons files of stacked conveyor-belt plates (Taiwan, Mk2010, CC BY-SA 4.0; Kanazawa, NevinThompson, CC BY-SA 4.0; Ueno, tjabeljan, CC BY 2.0). Pillar 1; Schell #28 State Machine, ch. 12. Not taken: B, ring; C, chip. |
| SB-T07-Q17 | **Every level is a puzzle to complete** (the user): once the player has figured out the level's pattern they win easily; without it winning is harder or impossible, so the game makes the player think. Replaces the round's recommendation (few dig decisions on a normal level, many on a Hard one). What it changes: the checker's bar has a second hard side (a player who does not think loses), and "few decisions" is no longer the aim. What "the pattern" is on screen is open (Handoff). In line with SB-T07-Q1 and SB-T01-Q6. |
| SB-T07-Q18 | **Plates nobody orders are the intended pressure**, and their count is a main lever. **Continue (the ad) empties the reserve**, replacing "clears 4 plates from the belt" (SB-T01-Q18); for SB-T08. Basis: with none of them no bot loses a level (finding 4). Pillar 2; Fullerton ch. 3, "Resources". |
| SB-T07-Q19 | **Lid and Linked pair are decided in SB-T14**, after its probes: both overlap stacks (a lid is also "remove what covers the plate"). Noted in SB-T14's file. Pillar 1; Sellers ch. 8, "Determining Attributes". |
| SB-T07-Q20 | **Stacks first appear at level 5**, one teaching level with a single stack, after the reserve (L3) and the first full belt (L4). A start value for SB-T14. Pillar 1; Sellers ch. 4, "Mental Load and the Interactivity Budget". |
| SB-T07-Q21 | **The heat comes on as a slope** (the user's round 1 note: "a few levels first to teach the basics and then gradually turn on the heat"). Levels 1 to 5 teach and cannot be lost by a player who is present. From level 6 to about 10 a player who taps everything wins less and less (the steps come from the sweep); after that such a player loses nearly always. An easier level after a hard one is a smaller puzzle, never a level that tapping everything wins. This is the second, hard side of the checker's bar (Done-when item 8), and it sharpens SB-T07-Q17: "every level is a puzzle" holds from the end of the slope. The careless player the bar is measured with is the one who taps everything (round 1: that is what the user did first, and it won `built`, `six` and `dig4`). Pillar 2; Rogers lvl 12, introduce, combine, rest; Schell #21 Flow, ch. 10. Not taken: a wall at level 6; a slope with later levels that tapping everything wins again. |
| SB-T07-Q22 | **"Figuring out the level" is planning** (the user: the careful `dig6` win of round 1 is what SB-T07-Q17 meant): uncover what a seated customer wants, park only what the customer at the door wants, keep the reserve from filling with plates nobody seated wants. Nothing new on screen; the level is fixed, a retry is the same puzzle. The generator and the checker are built on this. **One level with a visible rule** (for example a dish nobody orders in that level) goes into round 2, and the generator gets such rules only if the user finds it adds something. Pillar 2; Sellers ch. 4, "Making Intentional Choices"; against it, Fullerton ch. 5, "Deconstructing Set". Not taken: visible rules as the base; both from the start. |
| SB-T07-Q23 | **The fail rule is three strikes** (fail form B of SB-T07-Q9), picked from the sweep's numbers without playing both (the user: "three strikes sound fair for a less skilled player, and a no strike level can come back as a special level in the future"). When the countdown runs out the chef pushes his plates in, the plates in that spot fall off and one of three markers is lost; the third fails the level. Markers left at the win are the stars and coins follow them (SB-T07-Q11). Replaces SB-T01-Q9. Basis: `docs/research/lever-sweep.md`, findings 6 and 7 (the careful bot slowed by half wins 78% with one strike and 97% with three; tapping everything 75% and 79%). A level where the first countdown fails goes to the backlog as a special level. Round 2 plays three strikes only and says whether a strike reads as fair. Pillar 2; Fullerton ch. 11, "Fun Killers"; Schell #34 Skill, ch. 12. Not taken: the first countdown fails; playing both before the pick (the recommendation). |
| SB-T07-Q24 | **The strike markers are three stars** (the user agreed with the recommendation): the same symbol from the first second to the Win panel, a lost one turns grey. Not taken: plates that crack (a second symbol at the win); hearts (lives, an arcade feel, no match to the stars). Pillar 1. |
| SB-T07-Q25 | **The stars sit in the top bar** between the queue faces and the belt meter; the faces show at most 6 before the "+N" count (was 9). Not taken: under the chef's countdown (in the middle of the board, where the thumb taps). Pillar 1. |
| SB-T07-Q26 | **A strike shows as:** the plates in the chef's spot tumble off the belt and fade, one star leaves the top bar, flies to the chef and fades there, a grey star staying in its place in the bar, a short screen shake smaller than the fail's; no sound (SB-T09). Not taken: the star greying in place without the flight. Pillar 2; Fullerton ch. 11, "Fun Killers". |
| SB-T07-Q27 | **The Win panel shows the stars kept** (lost ones grey), from round 2 on; coins stay SB-T08's. Without it a strike costs nothing visible unless it is the third. |
| SB-T07-Q28 | **Round 2's plan:** four levels with neutral names `r2a` to `r2d`, in the order (i) to (iv) of the hand-over (a rising slope); each played until won or three plays, the way the user plays for themselves; (iv)'s rule is not told. Five short answers after: a strike fair, anything noticed about r2d's dishes, the countdown ending a play while thinking, what to have done after a fail, r2b luck or not. Not taken: a shuffled order. |
| SB-T07-Q29 | **The countdown is 6 s in every level** (was 3 s; `Tuning.overflowSeconds`). Basis: the longest decision in round 2 was 5.3 s, with no countdown running (`docs/sessions/SB-T07-r2.md`); in the sweep, with three strikes, the careful bot slowed by half wins 97% at 6 s and 79% at 3 s, tapping everything 79% at both (`docs/research/lever-sweep.md`, findings 6 and 7). Settles SB-T07-Q10's length. Not taken: 4 s (cuts off r2c's 4.7 and 5.3 s digs); 3 s. Pillar 2; Schell #27 Time, ch. 12. |
| SB-T07-Q30 | **"A dish nobody orders" is a level rule the generator can set** (the user spotted it in r2d and played around it: "careful not to waste my 4 slots"): introduced around level 8, used now and then after, never the base; every such level goes through the checker (about 1 in 6 dead-ends as rolled, finding 2 of the sweep). Settles SB-T07-Q22's open point. Not taken: extra plates always of dishes ordered later. Pillar 2; Sellers ch. 4; against it, Fullerton ch. 5, "Deconstructing Set". |
| SB-T07-Q31 | **The lever list, replacing SB-T01-Q15's:** difficulty levers are plates nobody orders (4 to 16), the reserve's size (2 to 5), the share of drops that are stacks (none to all), dishes in play (3 to 6) and the rule of SB-T07-Q30; length levers are the number of customers and order size; belt spots and seats are small trims; the kitchen rate (1.6 s) and how far out of order the kitchen runs are fixed values, not levers (neither moved who wins); blockers stay SB-T14's. The sawtooth stays: every 5th level Hard, the next a breather. Basis: the sweep's findings 1 to 4. Not taken: kitchen rate as a pace dial (round 2's "high pace" r2b is not measured as changing who wins). |
| SB-T07-Q32 | **The checker's bar:** (1) winnable: the careful bot at round 1's gaps wins 5 of 5 and slowed by half 5 of 5, and the fast planner (a look every 0.33 s) wins; (2) a player who does nothing loses; (3) from level 6, a player who never moves an unwanted plate loses; (4) the slope of SB-T07-Q21, plays of 20 tapping everything (one tap every 0.2 s): any share on levels 1 to 5, falling from 15 or more to 5 or fewer over levels 6 to 10, at most 1 after; (5) length measured with the planner looking every 0.75 s (the user's round 2 speed, within about 15% of the user's times): 30 to 50 s for levels 1 to 10, 45 to 90 s after (about 12 to 18 customers, then 18 to 30); (6) the difficulty score is the share tapping everything wins, with the Hard flag. The winnable side keeps the slower bot on purpose, so it errs towards levels a slower player still wins. Basis: the sweep and round 2's results. |
| SB-T07-Q33 | **Hard costs a careful player a star sometimes:** on a Hard level the careful bot at the user's speed wins every run but loses at least one star in about 20% to 50% of runs (fewer reserve slots, more plates nobody orders); on other levels it keeps three stars. A start value: round 2 showed the bots do not predict what the user feels as close (`docs/research/round2-pressure-2026-11-30.txt`), so SB-T14's playtest checks it. Not taken: Hard only for the careless (an experienced player would always keep three stars). Pillar 2; Schell #21 Flow, ch. 10. |
| SB-T07-Q34 | **The frame-rate drop of round 2 goes to SB-T11** as a row: frame rate across a whole level on the iPhone, and the stall of 0.7 to 1.0 s early in the first play after each page load that the tap files show. Not taken: a frame counter in this chat. |
| SB-T07-Q35 | **A level is its table row plus a seed; the game builds it when it opens.** The checker finds the seed that passes and the row keeps it. The same row and seed give the same level on every phone and every retry (rules section 3, Q11). A test pins a fingerprint of every level in the table, so a change to the generator that moves a level fails the test. Not taken: a tool writing every finished level out as plain data. |
| SB-T07-Q36 | **The slope's bands on levels 6 to 10**, wins of 20 plays tapping everything: L6 15 to 20, L7 11 to 16, L8 8 to 13, L9 5 to 10, L10 0 to 5. The bands overlap because a count of 20 plays moves by about 2 from noise alone. Sharpens SB-T07-Q32 (4). Not taken: the two ends only, with levels 7 to 9 loose. |
| SB-T07-Q37 | **Hard's star loss is judged on 20 runs:** on a Hard level the careful bot at the user's speed wins 20 of 20 and loses at least one star in 4 to 10 of them; other levels keep 5 runs, all won, no star lost. Sharpens SB-T07-Q33. Not taken: 5 runs (only 1 or 2 losses would qualify). |
| SB-T07-Q38 | **On levels 1 to 5 the player who taps everything wins 20 of 20**: they "cannot be lost by a player who is present" (SB-T07-Q21) also for a player who taps wildly. SB-T07-Q32 (4)'s "any share" read as "the slope's bands do not apply". Basis: with 0 to 4 plates nobody orders, tapping everything won every play (`docs/research/lever-sweep.md`, finding 1). |
| SB-T07-Q39 | **The first Hard level is 10**, then every 5th (15, 20, ...); level 5 stays a plain teaching level (the first stack). Rules section 5 edited. Not taken: a Hard badge on level 5. |
| SB-T07-Q40 | **The round levels are frozen in `tools/`** at the close, so the 21 tap files still replay; the game's code loses `src/data/roundLevels.ts`, `roundLevelsR2.ts` and the round keys of the `level` link parameter. Not taken: removing the readers; keeping the files in the game. |
| SB-T07-Q41 | **The `level` link parameter stays as `level=<n>`**: it opens level n of the game's table (the play check on a dig level, SB-T14's playtest, a reviewer jumping ahead). |

Under SB-T07-Q10 (not asked again, the user did not object when told): round 2's dig levels ran the countdown at
6 s, the longest pause of the user's careful play (4.6 s) plus a third. Settled for every level by SB-T07-Q29.

## Run log

- **Chat 1, 2026-11-30** (`fa60cd11`; opened on Opus 5.5 by mistake, switched to Fable 5.2 before any work; high
  effort; no helpers). Three question rounds (SB-T07-Q1 to Q13), four probes, stacked plates in the core with
  tests. Peak context about 265k by `npm run usage` (past the 250k quiet zone, so the open questions are in the
  Handoff, not asked). Checked: `npm test` (36 pass), `npm run typecheck`, the four probes, `npm run build` and
  `node tools/play_check.mjs http://localhost:4173/` (ok: pause, win, fail, retry; the game as built is unchanged).
  No user round was run.

- **Chat 2, 2026-11-30** (`64cd5d42`, Fable 5.2, high effort; one helper, a web fetch on Opus, 36k tokens, for
  reference photo leads). Built before the question round, since none of it depends on an answer and the look
  question needs its sheet: stacks drawn in three looks, the event logger, the tap file and its reader, the round
  levels (commit `d8968a7`). One question round (SB-T07-Q14 to Q20). Round 1 (timing) is written and the build is
  served, but not played when the chat ended. Checked: `npm test` (49 pass), `npm run typecheck`, `npm run build`,
  `node tools/play_check.mjs` on the preview server for the default level and a dig level, two self-test tap files
  replayed to the same end. Peak context: past the 250k quiet zone at the hand-over (estimate; `npm run usage`
  gives the number), so the follow-up questions are in the Handoff, not asked. Not done from this chat's list:
  the bot set to the user, the lever sweep, the option sheet, the play round, the pick.

- **Chat 3, 2026-11-30** (`db4e4647`, Fable 5.2, high effort; no helpers). Round 1 read and recorded (10 tap
  files, all replayed); one question round (SB-T07-Q21, Q22); the cleanup of SB-T07-Q14 and Q16; fail form B in
  the core with tests; the bots at the user's two speeds; the lever sweep (`docs/research/lever-sweep.md`).
  Checked: `npm test` (48 pass), `npm run typecheck`, `npm run build`, `node tools/play_check.mjs` on the preview
  server for the default level and `dig6` after the cleanup (no errors), the tap readers printing the same
  numbers before and after it. Peak context about 240k by `npm run usage` at the hand-over, so one question (the
  fail forms) was put to the user and the rest is below. Not done from this chat's list: round 2 (its build, the
  play, the pick), `docs/design/rules.md`.

- **Chat 4, 2026-11-30 to 12-01** (`e407ce71`, Opus 5.5, high effort; no helpers). Two question rounds (SB-T07-Q24 to
  Q28 before round 2, Q29 to Q34 after it); the strikes drawn (HUD stars, the strike effect, stars on the Win
  panel); round 2's levels picked by `tools/round2_levels.probe.ts`; round 2 played by the user and read
  (`docs/sessions/SB-T07-r2.md`, Results; `tools/round2_pressure.probe.ts`); the pick written into
  `docs/design/rules.md` sections 1, 3 and 5; countdown 6 s in the game's tuning. Checked: `npm test` (48 pass),
  `npm run typecheck`, `npm run build`, `node tools/play_check.mjs` on the preview server (level 1: pause, win with
  three stars, two strikes then the fail, Retry; `r2b` and `r2d`: strikes, fail, Retry, no errors), all 21 tap
  files of rounds 1 and 2 replaying to the same end. Peak context about 273k by `npm run usage` (past the 250k
  quiet zone at the hand-over, so no question is left open in this chat). Not done from the chat 3 hand-over's
  list: `src/data/roundLevels.ts` is kept, not removed (see below).

## Handoff

For chat 5 (Opus, high effort; see the header): the generator and the checker, Done-when items 7 to 11. The
decisions above stand; the rules are in `docs/design/rules.md` sections 3 and 5 (the pick's text). Read
`src/README.md`, then `tools/dig_bots.ts`, `tools/probe_gen.ts` and `tools/round2_levels.probe.ts` (the probes'
generator, bots and a seed picker that already applies most of the bar).

**Done in chat 4**

- Three strikes are on screen and in the game's tuning (`Tuning.strikes` 3, `overflowSeconds` 6, SB-T07-Q23, Q29).
  HUD stars, the strike effect, stars on the Win panel (`ResultPanel`'s `PanelStars`); the tap file says
  `failForm` B. Round 1's levels and the older probes keep fail form A and 3 s, so their results and tap files
  replay as recorded (`FORM_A` in `tools/dig_bots.ts`).
- Round 2 read: the user planned from the first play, won 12 of 12 with three stars, never let a countdown run
  longer than 0.3 s, spotted r2d's rule. Their wins took 25 to 38 s (about 2.6 s a customer); the careful bot
  takes 43 to 48 s on the same levels, a planner looking every 0.75 s 24 to 31 s. What the user felt as close
  matched their own time on a crowded belt; neither the careful bot's pressure nor the share tapping everything
  wins predicted it.
- The pick: countdown 6 s (Q29), the rule "a dish nobody orders" (Q30), the lever list (Q31, replaces
  SB-T01-Q15), the checker's bar (Q32), Hard costs a careful player a star sometimes (Q33), the frame-rate drop to
  SB-T11 (Q34).

**Left, in order**

1. **The planner into the core:** `tapChoice` (`'plan'`) and the tapping-everything player (`'human'`) move from
   `tools/dig_bots.ts` into `src/core/bot.ts` (no Phaser), with the user's speeds: `CAREFUL_GAPS` (round 1, the
   "winnable" bot), slowed by 1.5, the fast planner (a look every 20 ticks), the length bot (a look every 45
   ticks, the user's round 2 speed), `MASH_TICKS` 12. The tools then import them from the core.
2. **The generator** in `src/core/`: a row (seats, dishes in play, customers, order sizes, plates nobody orders and
   whether they are one dish nobody orders, share of stacks, belt spots, tray slots, Hard flag, seed) gives a
   `LevelDef`; the kitchen's list follows the queue (`tools/probe_gen.ts`' method: queue order moved by a disorder
   of 14, junk spliced in, stacks paired). Same row and seed, same level.
3. **The checker** with the bar of SB-T07-Q32 and Q33, re-rolling with the next seed up to a cap, then reporting.
   Bot runs: careful 5 of 5 and slowed 5 of 5 (Q32 1); fast planner wins; idle loses; never-digs loses from level
   6; tapping everything 20 plays against the level's slope band; length by the 0.75 s planner; on Hard, the
   careful bot at the user's speed loses a star in 20% to 50% of runs (the bots in `round2_levels.probe.ts` use
   `seed + r` per run; keep runs seeded so a level's check is repeatable). The score: the share tapping everything
   wins, with the Hard flag. Round 2's `r2a` to `r2d` are known levels for its tests (all four pass the winnable,
   idle and digging sides; their tapping-everything counts are 17, 9, 0, 0 of 20).
4. **Checks** (Done-when item 9): unit tests for the generator (same seed, same level) and the checker (it rejects
   a level known to dead-end and one an idle player wins); `npm test`, `npm run typecheck`, `node
   tools/play_check.mjs` on the production build.
5. **Docs** (item 10): `src/README.md`, and the Game design entries in `AGENTS.md` (Levers, Batch, Probe, Fairness,
   Match length).
6. **Close** (item 11): sample rows only in `src/data/levels.ts`. Then `src/data/roundLevels.ts`,
   `roundLevelsR2.ts`, the `level` link parameter and the round-only readers go, or the readers keep a frozen copy
   of the round levels in `tools/` so the tap files still replay (a choice for the close).

**Why `roundLevels.ts` is still here:** chat 3's hand-over said to remove it in the pick's commit; it is kept
because the tap readers replay rounds 1 and 2 from it, and chat 5's checker tests can use `r2a` to `r2d` as known
levels. Its header already says it goes when SB-T07 closes.

**For SB-T08 and SB-T14**

- Win shows the stars kept (`PanelStars`), coins follow them (SB-T07-Q11, Q27); Continue (the ad) empties the
  reserve (Q18); the Fail screen comes after the third strike. A level with one strike is a backlog idea.
- SB-T14 (noted in its file): the lever list and ranges, the rule from about level 8, the bar, and Q33's start
  value to check in its playtest. A dish nobody orders makes dead ends: every such level goes through the checker.

**Gotchas**

- The bots do not predict what a planner feels as hard (`docs/research/round2-pressure-2026-11-30.txt`); Q33's
  20% to 50% is a start value, not a measured target.
- The careful bot is slower than the user now (43 to 48 s against 25 to 38 s on round 2): that is on purpose for
  the winnable side; use the 0.75 s planner for length.
- Plates nobody orders at 0 or 4 (of about 41) means tapping everything always wins; under 5 points between two
  sweep lines is noise (200 levels a line).
- The core's greedy bot (`chooseTap`, used by `play_check.mjs`'s win step) never digs, so it cannot win dig levels;
  the play check wins only on level 1.
- Files in this repo have mixed line ends (some committed with CRLF). Python's `write_text` on Windows writes CRLF;
  keep a file's own line ends (read bytes, write bytes).
- `tools/tap_detail.probe.ts`' bot section lists round 1's levels only.
- A Bash heredoc holding TypeScript or many quotes fails here; write such files with the Write tool. Vitest hides a
  probe's printout without `--reporter=verbose`.
