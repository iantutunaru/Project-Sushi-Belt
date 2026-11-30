# Research: can the player's choices decide a level? (SB-T07 probes 1 to 3)

For SB-T07 chat 1, 2026-11-30, measured by that chat after the user's decision SB-T07-Q1 (a fail is always "I
chose badly") and SB-T07-Q2 (the reserve is the game). Labels: [V] measured or read here, [I] inference.

**Done means:** for the rules as built and for two cheap rule changes, an answer to one question each: does the
player's choice change who wins a level. Bots only. An item was followed only while its result could change which
rule variants SB-T07 builds.

## Method

- Levels from `tools/probe_gen.ts` (seeded): 20 customers ordering 1 to 3 dishes, 3 seats, kitchen 1.6 s with the
  catch-up of SB-T06-Q16. The kitchen's list is every ordered dish in queue order, each moved later by up to 14
  places ("disorder"), plus a number of plates nobody orders ("junk") at random places. 200 levels per line.
- Every bot serves a wanted plate first and looks once every 0.33 s; the bots differ only in the one choice under
  test. Each line plays the same 200 levels with every bot.
- Rule switches for the probes: `src/core/rules.ts` (`reserve`, `seating`, `waitingShown`); the default is the
  game as built in SB-T06.

## Findings

1. **Under the rules as built, which plates go to the reserve does not matter.** Five parking policies (the door
   customer's dish first; random; the plate wanted soonest, seeing the whole queue; the plate wanted latest, the
   worst choice; random at every chance) end differently on 29 of 8,000 levels. On the 24 lines where levels are
   lost (win rates 12% to 95%), the best and the worst policy win the same number of levels to within one. [V]
   `tools/reserve_probe.probe.ts`, raw: `reserve-probe-1-2026-11-30.txt`
   - Why: every plate on the belt can be taken at any moment, plates of one dish are interchangeable, and the
     rules decide which customer gets a plate. A plate waits equally well on the belt or in the reserve, so the
     reserve is four more belt spots; a level is lost when belt and reserve together hold only plates no seated
     customer wants, and no tap changes which plates those are. [I] from `src/core/sim.ts`, in line with the
     numbers
   - So the player has no decision at all: tapping a wanted plate is always right, and nothing else changes the
     outcome. What loses a level is the junk count against the belt and reserve size, set by the seed. [I]
2. **A stacked reserve (only the top plate can go out) does not fix it.** A bot that keeps the stack in order and
   a bot that stacks in the worst order win the same levels to within 7 of 200 on every line (e.g. 6 dishes, 15
   junk, belt 6, stack 3: 78 against 71; as built 79). Only tapping everything loses more (57). How far ahead the
   planner sees (door only, 2, 3, the whole queue) changes nothing. [V] `tools/stack_probe.probe.ts`, raw:
   `stack-probe-2026-11-30.txt`
   - Why: the belt is still the main store (6 to 12 spots, all reachable); the stack only shrinks a small part of
     it. [I]
3. **Letting the player pick who takes a free seat changes outcomes a little, mostly downward.** With 3 waiting
   customers shown, picking the customer the plates on hand fit best wins slightly more than the queue seating
   itself (6 dishes, 15 junk, belt 6: 86 against 79 of 200; belt 8, reserve 2, 20 junk: 75 against 66), random
   picking about the same as the queue, the worst pick clearly fewer (45; 42). Wins are faster with the best pick
   (66 s against 77 s random, 92 s worst). With no junk every policy wins every level. [V]
   `tools/seat_probe.probe.ts`, raw: `seat-probe-2026-11-30.txt`

## What follows

- "I chose badly" cannot be reached by tuning the fail rule or the kitchen's list: the rules as built hold no
  choice. It needs a new decision in the rules. [I] from findings 1 and 2
- A decision needs something that is not interchangeable or not reachable: plates the player cannot take freely
  (covered or stacked plates on the belt), customers the player picks, or a discard that costs. The first is how
  the genre's sort and jam puzzles get their choices (`genre-conveyor-sort.md`, section 2: the loss is a small
  buffer filling while pieces are dug out). [I]; not measured here

## Known gaps

- Stacked or covered plates on the belt ("digging") are not measured: the belt model holds one plate per spot.
- A discard that costs is not measured.
- The seating bot's "best fit" looks only at plates on hand, not at the kitchen's next plates; a better planner
  may gain more.
- No human play; the timing round of SB-T07-Q4 has not run.
