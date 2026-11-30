# Research: which levers make a level a puzzle (SB-T07 lever sweep)

For SB-T07 chat 3, 2026-11-30, after round 1 (`docs/sessions/SB-T07-r1.md`) and the decisions SB-T07-Q21 (the heat
comes on as a slope) and SB-T07-Q22 (figuring out a level is planning). Labels: [V] measured here, [I] inference.

**Done means:** for each lever, whether it moves the player who taps everything while the careful player still
wins; for the two fail forms of SB-T07-Q9 and the countdown length, what each does to both players; the level
length against the targets. Bots only. No fairness band exists yet in this project: the sweep's numbers are what
the checker's bar is proposed from, and the user sets it.

## Method

- `tools/lever_sweep.probe.ts`; raw output `lever-sweep-2026-11-30.txt`. 200 generated levels a line
  (`tools/probe_gen.ts`, seeds s x 7919 for s = 1 to 200); every line plays the same seeds, and one lever differs
  from the base.
- Base: 6 dishes, 14 customers ordering 1 to 3, every drop a stack of two, 8 plates nobody ordered at their place
  in the list ("junk", of random dishes, so some are ordered by a later customer), belt 6, reserve 4, 3 seats,
  kitchen 1.6 s with the catch-up, countdown 6 s, fail form A.
- Bots (`tools/dig_bots.ts`):
  - **careful**: the planning bot, waiting before each look a gap drawn from the 36 gaps between the user's taps
    in the careful play of round 1 (median 1.1 s, longest 4.6 s). [V] the gaps; [I] that a gap is the time a look
    takes: part of it was waiting for a plate, so the bot is a little slower than the user.
  - **slowed**: the same with every gap times 1.5 (longest 6.9 s). [I] a margin, no person measured.
  - **fast**: the planner looking every 0.33 s. A level it loses is a dead end set by the seed, or beyond this bot.
  - **never digs**: taps wanted plates only, at the careful speed.
  - **taps all**: any top plate, wanted or not, every 0.2 s (the user's measured rate when tapping everything);
    five plays a level.
- The bots do not hurry when the countdown starts. A person would. So the careful and slowed losses under a short
  countdown are an upper bound on losses to the clock. [I] How fast the user reacts to the warning is not measured:
  the careful play of round 1 never let a countdown start.
- With 200 levels a share near 50% is known to about 7 points either way, one near 90% to about 4. Differences
  under 5 points between two lines are noise.

## Numbers

Wins in % of 200 levels (taps all: of 1,000 plays). The three level counts are among levels the careful bot wins
both at its speed and slowed: how many of them tapping everything wins 0, 1 to 3, or 4 to 5 times of 5. The last
column is the careful win's median time and plates moved to the reserve.

| Line | careful | slowed | fast | never digs | taps all | levels: taps all 0 of 5 | 1 to 3 | 4 or 5 | careful win |
|---|---|---|---|---|---|---|---|---|---|
| base | 98 | 78 | 100 | 33 | 75 | 28 | 12 | 112 | 45 s, 3 |
| **plates nobody ordered (junk)** | | | | | | | | | |
| junk 0 | 100 | 76 | 100 | 79 | 100 | 0 | 0 | 151 | 40 s, 1 |
| junk 4 | 99 | 75 | 100 | 54 | 100 | 0 | 1 | 148 | 41 s, 2 |
| junk 12 | 84 | 61 | 86 | 16 | 65 | 22 | 13 | 76 | 48 s, 4 |
| junk 16 | 61 | 42 | 65 | 8 | 47 | 15 | 6 | 51 | 49 s, 5 |
| junk 8, all of one dish nobody orders | 82 | 58 | 84 | 1 | 34 | 64 | 4 | 40 | 54 s, 4 |
| **share of drops that are a stack** | | | | | | | | | |
| stacks 0 | 99 | 99 | 99 | 39 | 100 | 0 | 0 | 197 | 66 s, 2 |
| stacks 0.5 | 99 | 90 | 100 | 34 | 79 | 28 | 12 | 138 | 48 s, 3 |
| **belt spots** | | | | | | | | | |
| belt 8 | 100 | 76 | 100 | 45 | 78 | 18 | 20 | 113 | 41 s, 2 |
| belt 12 | 100 | 84 | 100 | 64 | 89 | 9 | 14 | 144 | 40 s, 1 |
| **reserve slots** | | | | | | | | | |
| reserve 2 | 88 | 69 | 91 | 33 | 57 | 33 | 21 | 74 | 45 s, 2 |
| reserve 3 | 97 | 78 | 98 | 33 | 65 | 39 | 16 | 94 | 45 s, 3 |
| reserve 5 | 98 | 79 | 100 | 33 | 83 | 22 | 5 | 126 | 45 s, 3 |
| **dishes** | | | | | | | | | |
| dishes 3 | 100 | 77 | 100 | 78 | 94 | 6 | 7 | 140 | 42 s, 1 |
| dishes 4 | 99 | 70 | 100 | 58 | 92 | 10 | 2 | 128 | 43 s, 2 |
| **seats** | | | | | | | | | |
| seats 2 | 96 | 63 | 97 | 18 | 71 | 18 | 29 | 77 | 47 s, 5 |
| **order size** | | | | | | | | | |
| orders 1 to 2 | 100 | 79 | 99 | 33 | 81 | 16 | 16 | 126 | 33 s, 3 |
| orders 2 to 3 | 100 | 73 | 100 | 34 | 79 | 24 | 8 | 113 | 57 s, 4 |
| **customers** | | | | | | | | | |
| customers 8 | 99 | 88 | 100 | 44 | 85 | 22 | 9 | 143 | 26 s, 2 |
| customers 20 | 97 | 64 | 99 | 35 | 83 | 8 | 14 | 104 | 64 s, 4 |
| **how far out of order the kitchen runs** | | | | | | | | | |
| disorder 0 | 99 | 73 | 100 | 35 | 76 | 30 | 7 | 107 | 44 s, 2 |
| disorder 6 | 99 | 71 | 100 | 36 | 77 | 27 | 12 | 101 | 45 s, 2 |
| **kitchen seconds per drop** | | | | | | | | | |
| kitchen 1.2 | 97 | 72 | 100 | 34 | 75 | 27 | 10 | 104 | 44 s, 3 |
| kitchen 2.2 | 99 | 84 | 100 | 33 | 74 | 31 | 14 | 121 | 46 s, 3 |
| **countdown seconds** | | | | | | | | | |
| countdown 3 | 85 | 30 | 100 | 26 | 75 | 9 | 3 | 45 | 44 s, 3 |
| countdown 8 | 99 | 88 | 100 | 34 | 75 | 33 | 13 | 129 | 45 s, 3 |
| **fail form B: three strikes** | | | | | | | | | |
| strikes 3 | 100 | 97 | 100 | 50 | 79 | 30 | 16 | 147 | 45 s, 3 |
| strikes 3, countdown 3 | 99 | 79 | 100 | 45 | 79 | 23 | 15 | 120 | 45 s, 3 |
| strikes 3, junk 12 | 92 | 91 | 92 | 40 | 70 | 33 | 14 | 126 | 50 s, 4 |

## Findings

1. **Three levers take the win from the player who taps everything and leave it with the careful one: plates
   nobody orders, the reserve's size, and stacks.** Junk 0 or 4: tapping everything wins every play; junk 8: 75%;
   12: 65%. Reserve 5, 4, 3, 2: 83%, 75%, 65%, 57%. No stacks: 100%; half the drops stacked: 79%; all: 75%. The
   careful bot stays at 97% to 100% on all of these but junk 12 and reserve 2. [V]
2. **A dish that nobody in the level orders is the strongest form of junk.** With the same 8 extra plates all of
   one such dish, tapping everything wins 34% (75% when the junk is of ordered dishes), the player who never digs
   1%, and 64 of 200 levels are ones tapping everything never wins (28 at the base). The cost: 16% of these
   levels are dead ends (the fast planner loses them), which a checker has to reject. [V] Why: a plate of a dish
   ordered later leaves the reserve by itself; a plate nobody orders stays for good. [I]
3. **Dishes, belt spots and seats bite less; the kitchen's rate and how far out of order it runs do not move who
   wins; order size and the number of customers show no trend.** Dishes 3, 4, 6: 94%, 92%, 75%. Belt 12, 8, 6:
   89%, 78%, 75%. Seats 2: 71%. Kitchen 1.2 to 2.2 s and disorder 0 to 14: 74% to 77%, inside the noise. Orders
   of 1 to 2 and of 2 to 3: 81% and 79%; customers 8, 14, 20: 85%, 75%, 83%, up and down, so no direction. [V]
4. **The number of customers sets the length:** 8, 14, 20 customers give a careful win of 26, 45 and 64 s, about
   3.2 s a customer. Orders of 1 to 2 against 2 to 3: 33 s against 57 s. [V] So 10 to 15 customers fit the 30 to
   50 s of levels 1 to 10, and 14 to 25 the 45 to 90 s after.
5. **Most generated levels are not puzzles, so the checker has to pick.** At the base, of 200 levels the careful
   bot wins both ways on 152; tapping everything wins 4 or 5 of 5 plays on 112 of those, 1 to 3 on 12, none on 28.
   One level in seven is one tapping everything never wins; one in three when the junk is a dish nobody orders.
   [V] Both kinds exist at the same settings, so the slope of SB-T07-Q21 can be built by picking seeds, with the
   levers moving the odds.
6. **The game's 3 s countdown makes a careful player lose to the clock.** Countdown 3, 6, 8 s: careful 85%, 98%,
   99%; slowed 30%, 78%, 88%; tapping everything 75% at all three. The fast planner wins 100% of these levels, so
   every one of those losses is a loss to the clock, which SB-T07-Q1 rules out. [V] the numbers; the size is an
   upper bound (the bots do not hurry, see Method).
7. **Three strikes (fail form B) takes the clock losses away and gives the careless players little.** At a 6 s
   countdown: careful 98% to 100%, slowed 78% to 97%; tapping everything 75% to 79% (inside the noise); the levels
   tapping everything never wins 28 to 30. The player who never digs gains most: 33% to 50%. With strikes and a
   3 s countdown the slowed bot is back at 79%. [V] The risk SB-T07-Q9 named for B (it forgives so much that the
   choice goes hollow) does not show for the player who taps everything; it shows in part for the one who never
   digs. [I]

## Known gaps

- One player, one careful play behind the careful bot; a replay of a level just lost.
- The user's reaction to the countdown's warning is not measured, so findings 6 and 7 give upper bounds.
- The planner is one policy. A level it loses may still be winnable; a level it wins may need a plan a person
  would not find. Round 2 tests the second.
- A spotted rule (finding 2) is measured only for bots that do not know the rule. Whether a person spots it and
  plays faster for it is round 2's question (SB-T07-Q22).
- Levers are moved one at a time from one base; pairs of levers are not measured.
- Stacks of two only (SB-T07-Q15). Lid and Linked pair are SB-T14's (SB-T07-Q19).
