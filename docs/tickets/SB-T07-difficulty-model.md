# SB-T07 Difficulty model: a fail rule with bite, the generator and the checker

**Model:** Fable, high effort, for chats 1 and 2: measure-first work with no known method, and its result can
change the rules (SB-Q17, SB-T07-Q13). Opus, high effort, for chat 3. **Size:** 2 chats; now 3 (SB-T07-Q13).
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

## Run log

- **Chat 1, 2026-11-30** (`fa60cd11`; opened on Opus 5.5 by mistake, switched to Fable 5.2 before any work; high
  effort; no helpers). Three question rounds (SB-T07-Q1 to Q13), four probes, stacked plates in the core with
  tests. Peak context about 265k by `npm run usage` (past the 250k quiet zone, so the open questions are in the
  Handoff, not asked). Checked: `npm test` (36 pass), `npm run typecheck`, the four probes, `npm run build` and
  `node tools/play_check.mjs http://localhost:4173/` (ok: pause, win, fail, retry; the game as built is unchanged).
  No user round was run.

- **Chat 2, 2026-11-30** (`64cd5d42`, Fable 5.2, high effort; one helper, a web fetch on Opus, 36k tokens, for
  reference photo leads). In progress. Built before the question round, since none of it depends on an answer
  and the look question needs its sheet: stacks drawn in three looks (`docs/design/stack-look-options.png`), the
  event logger, the tap file and its reader, the round levels (commit `d8968a7`). Found while picking the round
  levels (200 seeds a line, 14 customers, 8 s countdown, `tools/dig_bots.ts`): the planner moves a median of 1 to
  4 plates to the reserve in a level (most 5 to 9), and a player who never digs still wins 35% to 84% of the
  levels, so a level holds few dig decisions at these settings. Round 1 (timing and the look) is written:
  `docs/sessions/SB-T07-r1.md`. The question round is out; answers and the round's results are not in yet.

## Handoff

For chat 2 (Fable, high effort). Read `docs/research/reserve-choice-probes.md` first; the decisions above stand.

**Done in chat 1**

- Measured: the rules as built hold no choice; a stacked reserve does not help; seating choice helps a little;
  **digging makes the player's choice decide the level** (research file, findings 1 to 4).
- Core, all behind defaults that leave the game as built: stacked plates (`LevelDef.stackSizes`, `Belt.under`,
  `Belt.put`, `Kitchen.takeStack`, `plateAdded.covered`; tests in `src/core/stack.test.ts`); the probe switches in
  `src/core/rules.ts` (`reserve: 'stack'`, `seating: 'choice'`, `waitingShown`), which have no tests.
- Tools: `tools/probe_gen.ts` (the probes' level generator) and `tools/{reserve,stack,seat,dig}_probe.probe.ts`.
  The planning bot is `tapChoice(..., 'plan')` in `tools/dig_probe.probe.ts`; `src/core/bot.ts` does not dig.

**Left, in order**

1. **Question round** (grilling, with `design-lenses`), the open questions below, before anything is built.
2. **Draw stacks:** `src/view/BeltView.ts` draws the top plate only; a stacked level cannot be read on screen yet.
3. **Logger and tap file** (Done-when item 1, unchanged; nothing of it is built), the link parameters for the
   round levels and the fail form.
4. **Timing round on the playable digging rule** (SB-T07-Q4; `guided-session`, `playtest-plan`): tap times, search
   time at 3 and 6 dishes, and now also the time a dig decision takes; mouse play on the PC.
5. **The bot set to the user**, then the lever sweep at the user's speed (`balance-check`): junk, stack share,
   belt spots, reserve slots, dishes, seats, order size; the two fail forms (SB-T07-Q9); the countdown length
   (SB-T07-Q10); length against 30 to 50 s and 45 to 90 s.
6. **Option sheet, play round, the pick**; `docs/design/rules.md` sections 1, 3 and 5 edited in the pick's commit;
   whatever is not picked removed from the code; the hand-over for chat 3 (generator, checker, what SB-T08 and
   SB-T14 must know).

**Open questions for chat 2's round** (not asked in chat 1: past the quiet zone)

| Question | Recommended |
|---|---|
| Is digging adopted as the rule family, and are the stacked reserve and seating choice removed from the code? | Yes: findings 2 to 4. |
| Stacks of two only, or up to three? | Two first; measure three before offering it. |
| How does a stack look, so the covered plate reads in under a second (pillar 1)? | An option sheet from the user's plate photos first (ticket rule 8); the lower plate's coloured rim showing under the top plate. |
| Losses need plates nobody orders (junk): they sit in the reserve for good. Is that the intended pressure, and does the Continue offer clear the reserve (SB-T08)? | Yes to both; the junk count is then the main difficulty lever. |
| Stacks overlap two planned blockers (Lid: tap twice; Linked pair). Do those stay (SB-T14)? | Raise it with SB-T14's list; a stack with a lid on top is one object, not two. |
| From which level do stacks appear? | After the reserve is taught (around L4), one teaching level with a single stack. |
| Tapping everything wins faster and loses more often. Is that trade wanted? | Yes, if the play round shows it feels like a risk taken, not luck. |

**To watch in the play round** (lens answers only play can settle)

- Does the player see what is under a plate before tapping (Sellers ch. 4, "Making Intentional Choices"; Schell
  #28 State Machine, ch. 12: things that act differently must look different)?
- Is the countdown long enough to make a dig decision without panic (Sellers ch. 4, "Arousal and Performance")?
- After a fail, can the player say what they should have done (Rogers lvl 12)?

**Gotchas**

- Junk 0 means no losses for any bot: a level set needs junk before any other lever shows.
- The planner still loses 4 to 21% on the tightest sets (belt 6, reserve 3, 10 junk): the checker's "the planner
  wins" bar is what makes a fail fair (SB-T07-Q6).
- Probe levels are 20 customers ordering 1 to 3 dishes; planned wins take 18 to 44 s at one look every 0.33 s.
  No human time is measured yet.
- Vitest hides a probe's printout without `--reporter=verbose` (`npm run probe` sets it).
- A Bash heredoc holding TypeScript failed here (quote matching); write such files with the Write tool.
