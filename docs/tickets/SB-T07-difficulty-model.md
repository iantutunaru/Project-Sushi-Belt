# SB-T07 Difficulty model: a fail rule with bite, the generator and the checker

**Model:** Fable, high effort, for chats 1 to 3: measure-first work with no known method, and its result can
change the rules (SB-Q17, SB-T07-Q13); chat 3 on Fable is proposed by chat 2's hand-over, because SB-T07-Q17
("every level is a puzzle") reopens what is measured, and the user confirms it by opening the chat so. Opus, high
effort, for chat 4 (generator and checker). **Size:** 2 chats; now 4 (SB-T07-Q13, chat 2's hand-over).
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

## Handoff

For chat 3 (Fable, high effort; see the header). The decisions above stand. Read
`docs/research/reserve-choice-probes.md` and `src/README.md` ("Link parameters and the console") first.

**Done in chat 2**

- Stacks are drawn (`src/view/stackLook.ts`, `BeltView`, `ChefView`); the event logger (`src/analytics/`, Done-when
  item 1) is complete for the events that can fire today.
- Guided rounds: `round=<name>` sends each play's taps to `docs/sessions/taps/`; `tools/tap_read.probe.ts` replays
  them and prints first-tap time, serve-tap time, and what each move to the reserve was and how long it took.
  Round levels `built`, `six`, `dig4`, `dig6` in `src/data/roundLevels.ts` (`tools/round_levels.probe.ts`).
- The bots are in `tools/dig_bots.ts` (`play` returns `won`, `secs`, `parks`; `'serveOnly'` never digs).
- Finding: with 14 customers and an 8 s countdown the planner moves a median of 1 to 4 plates to the reserve per
  level (most 5 to 9), and the player who never digs still wins 35% to 84% of generated levels. Levels that are
  puzzles in the sense of SB-T07-Q17 exist but must be picked: on `dig6` (seed 229651) the planner wins at every
  look interval, random moves win 13 of 20, the worst move and tapping everything 0 of 20.

**Left, in order**

1. **Round 1's results**, if the user has played it (`docs/sessions/SB-T07-r1.md`; files in
   `docs/sessions/taps/`, round `r1`): read them with the reader, record them under the checklist, check the
   three predictions. If not played: `npm run build`, start the preview server, and the round runs first. Row R1
   is settled by SB-T07-Q16; R7 (a) says whether look A reads on the phone.
2. **Question round** on the open questions below (grilling, `design-lenses`), before the sweep.
3. **Cleanup the answers allow:** remove `reserve: 'stack'`, `seating: 'choice'` and `waitingShown` from
   `src/core/rules.ts`, `sim.ts`, `customers.ts` (SB-T07-Q14) with the probes that use them
   (`tools/{reserve,stack,seat}_probe.probe.ts`, two columns of `dig_probe`; their results stay in the research
   file); remove looks B and C from `stackLook.ts` once R7 (a) confirms A (SB-T07-Q16).
4. **The bot set to the user** from the tap files, then **the sweep at the user's speed** (`balance-check`),
   aimed by SB-T07-Q17: which levers (plates nobody orders, stack share, belt spots, reserve slots, dishes, seats,
   order size) turn a level into a puzzle, measured as the planner's win rate against the careless bots' (never
   digs, random move, taps everything); the two fail forms (SB-T07-Q9); the countdown length (SB-T07-Q10); length
   against 30 to 50 s and 45 to 90 s.
5. **Option sheet, play round, the pick**; `docs/design/rules.md` sections 1, 3 and 5 in the pick's commit;
   `src/data/roundLevels.ts` and what is not picked removed; the hand-over for chat 4 (generator, checker, what
   SB-T08 and SB-T14 must know: Continue empties the reserve, SB-T07-Q18; stars or not).

**Open questions for chat 3's round** (not asked in chat 2: past the quiet zone)

| Question | Recommended |
|---|---|
| The user asked whether "tapping everything wins faster and loses more often" goes against SB-T07-Q17. It does where tapping everything wins. Is a level that tapping everything (or never digging) wins rejected by the checker, teaching levels apart? | Yes: the careless bots win at most a small share (a number from the sweep), the planner wins also when slowed. This is the two-sided bar of Done-when item 8 with its second side made hard. |
| What is "the pattern" of a level, on screen? (a) Planning only: which plates to move and which to leave, the level being fixed, so a retry is the same puzzle. (b) A rule the level's stacks follow that the player can spot ("the plate I need is under the pink ones", "nobody orders red here"), made by the generator. (c) Both. | (a) as the base, since it is measured and the generator and checker can make it; (b) measured in the sweep as a lever before it is offered. Sellers ch. 4, "Making Intentional Choices": the player needs the information before the choice. |
| A puzzle the player has not figured out is lost on the first try. Which levels may a first-time player lose? The swipe-feed player leaves within seconds (Vision). | Levels 1 to 5 cannot be lost by a player who is present; the puzzle bar starts at level 6; retry is one tap and replays the same level (SB-T01-Q11). |
| Does the countdown fit a game that asks the player to think (SB-T07-Q10 keeps it)? | Keep it, its length from the measured decision time with a margin; the round's 8 s is the upper end to compare. |

**To watch in the play round** (lens answers only play can settle)

- Does the player see what is under a plate before tapping (Sellers ch. 4, "Making Intentional Choices"; Schell
  #28 State Machine, ch. 12)?
- Is the countdown long enough to make a dig decision without panic (Sellers ch. 4, "Arousal and Performance")?
- After a fail, can the player say what they should have done (Rogers lvl 12)?
- Does a level feel like a puzzle with something to figure out, or like luck (SB-T07-Q17)?

**Gotchas**

- Plates nobody orders at 0 means no losses for any bot.
- The round's dig levels run an 8 s countdown (`roundLevels.ts`, `tuning`); the game's is 3 s.
- A play left mid-way sends a snapshot marked `left`, and the full file when it ends; the reader keeps the last
  file of a play.
- The preview server must run for tap files to arrive; the game's line at the bottom left says `sent N` or
  `NOT SENT`.
- A Bash heredoc holding TypeScript or many quotes fails here; write such files with the Write tool.
- Vitest hides a probe's printout without `--reporter=verbose` (`npm run probe` sets it).
