# SB-T07 Difficulty model: a fail rule with bite, the generator and the checker

**Model:** Fable, high effort, for chat 1: measure-first work with no known method, and its result can change the
rules (SB-Q17). Opus, high effort, for chat 2. **Size:** 2 chats.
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

## Run log

## Handoff
