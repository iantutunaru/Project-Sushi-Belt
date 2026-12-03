# Research: can the player's choices decide a level? (SB-T07 probes 1 to 4)

For SB-T07 chat 1, 2026-11-30, measured by that chat after the user's decision SB-T07-Q1 (a fail is always "I
chose badly") and SB-T07-Q2 (the reserve is the game). Labels: [V] measured or read here, [I] inference.

**Done means:** for the rules as built and for three rule changes, an answer to one question each: does the
player's choice change who wins a level. Bots only. An item was followed only while its result could change which
rule variants SB-T07 builds.

## Method

- Levels from `tools/probe_gen.ts` (seeded): 20 customers ordering 1 to 3 dishes, 3 seats, kitchen 1.6 s with the
  catch-up of SB-T06-Q16. The kitchen's list is every ordered dish in queue order, each moved later by up to 14
  places ("disorder"), plus a number of plates nobody orders ("junk") at random places. 200 levels per line.
- Every bot serves a wanted plate first and looks once every 0.33 s; the bots differ only in the one choice under
  test. Each line plays the same 200 levels with every bot.
- Rule switches for the probes: `src/core/rules.ts` (`reserve`, `seating`, `waitingShown`) and, for stacked
  plates, `LevelDef.stackSizes`; the default is the game as built in SB-T06. The switches and the probes of
  findings 2 and 3 (`stack_probe`, `seat_probe`) left the code in SB-T07 chat 3 (SB-T07-Q14); they are in git at
  commit `0902bcd`, and their raw output stays here.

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

4. **Stacked plates on the belt ("digging") make the choice decide the level.** Some of the chef's drops are a
   stack of two plates; only the top can be tapped, and a wanted plate under an unwanted one is reached by moving
   the top to a customer or into the reserve. A bot that digs for wanted plates and parks the plate the door
   customer wants first wins nearly every level; a bot that moves a random plate on a crowded belt, the worst
   plate, or taps everything loses many of the same levels. [V] `tools/dig_probe.probe.ts`, raw:
   `dig-probe-2026-11-30.txt` (48 lines). Wins of 200:

   | Level set | plans and digs | digs only when crowded | random move | worst move | taps everything |
   |---|---|---|---|---|---|
   | 4 dishes, half the drops stacked, 5 junk, belt 12, reserve 4 | 200 (21 s) | 200 (27 s) | 194 | 190 | 200 (18 s) |
   | 4 dishes, all stacked, 10 junk, belt 8, reserve 4 | 200 (24 s) | 200 (33 s) | 183 | 144 | 181 (19 s) |
   | 6 dishes, all stacked, 5 junk, belt 8, reserve 4 | 200 (22 s) | 200 (33 s) | 168 | 142 | 182 (18 s) |
   | 6 dishes, all stacked, 10 junk, belt 8, reserve 4 | 198 (28 s) | 200 (40 s) | 153 | 107 | 148 (21 s) |
   | 6 dishes, all stacked, 10 junk, belt 6, reserve 3 | 167 (34 s) | 172 (44 s) | 127 | 91 | 123 (27 s) |

   - **With no junk every bot wins every level** (the 16 junk-0 lines: 192 to 200 of 200 for every policy). The
     losses need plates nobody orders: they are what fills the reserve for good. [V]
   - **Every lever moves the careless bots and leaves the planner near 100%:** junk (0, 5, 10), the share of
     stacked drops (0.5, 1), belt spots (12, 8, 6), reserve slots (4, 3), dishes (4, 6). [V]
   - **Seeing further than the door customer adds nothing** (3 orders showing: the same wins as door only on
     every line, to within 2), and **picking who sits adds nothing on top of digging** (within 8 of the planner
     on every line). [V] columns 6 and 7
   - **Tapping everything is the fastest way to win and wins fewer levels** (21 s against 28 s; 148 against 198):
     a speed-for-risk trade the planner does not take. [V]
   - The planner still loses levels on the tightest sets (belt 6, reserve 3, 10 junk: 158 to 192 of 200): dead
     ends set by the seed, or a better plan than this bot's. A checker must reject them. [V] the count; [I] the
     reading

## What follows

- "I chose badly" cannot be reached by tuning the fail rule or the kitchen's list: the rules as built hold no
  choice. It needs a new decision in the rules. [I] from findings 1 and 2
- A decision needs something that is not interchangeable or not reachable. Stacked plates give it (finding 4):
  the reserve becomes digging space, and what the player parks decides the level. This is how the genre's sort and
  jam puzzles get their choices (`genre-conveyor-sort.md`, section 2: the loss is a small buffer filling while
  pieces are dug out). [V] finding 4; [I] the genre reading
- Under digging, SB-T07-Q6's bar can be met: a level the planner wins and a careless player loses is a fail with a
  cause in the player's choices. [I] from finding 4
- The door customer's order is enough information; more of the queue need not be shown (SB-T07-Q8). [V] finding 4

## Known gaps

- Digging is measured with stacks of two only, with a random plate on top, and with bots looking every 0.33 s.
  Stacks of three, a chosen top plate and other speeds are not measured.
- The two fail forms of SB-T07-Q9 (first countdown fails; three strikes) are not measured under digging.
- Whether a person reads a covered plate at a glance is unknown: nothing draws stacks yet.
- A discard that costs is not measured.
- The seating bot's "best fit" looks only at plates on hand, not at the kitchen's next plates; a better planner
  may gain more.
- No human play; the timing round of SB-T07-Q4 has not run.
