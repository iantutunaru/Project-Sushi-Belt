# Research: the chef's wait for a free spot (SB-T14 round 2, R4)

For SB-T14 chat 4, 2026-12-01. The user, after round 2: the game drags while the chef waits to set down a dish
because no free spot is passing his hatch. Labels: [V] measured here, [I] inference.

**Done means:** each option on the table for R4 measured on all 20 rows before the question round: does the row pass
the checker with its own seed (and which side fails), fresh bot numbers (slower planner wins, careful star loss,
tapping everything wins of 50), length by the length planner, and how much of a level is spent waiting. Bots only;
the user's play round checks the pick.

## Method

- `tools/chef_wait_options.probe.ts`, raw output `chef-wait-options-2026-12-01.txt`. Each option patches the rules
  core for the run (nothing in `src/` changed for the sweeps; they ran on commit `2ffbabb`'s rule). Fresh runs: 200
  a row, bot seeds 9001 on (the checker never uses them); tapping everything 50 runs; length the length planner (1.0 s
  a look) on the row's seed; waits over 20 runs of the length planner.
- Wait measures: **chef waits** (the chef holds a plate while some spot is free), **nothing to send** (of those, no
  plate on the belt any seated customer needs), **nothing to send at all** (for any reason), **looks with no move**
  (the length planner found nothing worth tapping), and the share of the chef's waiting spent in waits longer than 4 s.
- Options: `base` (the rule then: the chef puts a plate only into the spot passing the hatch, kitchen 1.6 s); `lap12`
  (a 12 s lap, frost 2 laps so the thaw stays 24 s); `near1`, `near2`, `nearAll` (the chef also reaches 1, 2 or any
  number of spots each way); `rush2x` (the belt at double speed while the chef waits with a spot free); `capN` (the
  chef waits at most N s, then reaches the nearest free spot); `@f` (the kitchen f times slower).

## Findings

1. **The wait is a brake that adjusts itself [V].** With the old rule the chef waits longest when the belt is
   nearly full (the free spot is then far away), so the plates come slowest when the pressure is highest. Every
   option that removes the wait made the levels much harder: the slower player's wins on levels 6 to 20 fell from
   51 to 99% to 1 to 47% with `nearAll`, to 14 to 50% with `near1`, to 29 to 74% with `rush2x`. Even `nearAll@2` (the
   kitchen at half speed, about the inflow the old wait gave) left them at 26 to 93%: a steady inflow lacks the
   brake. 6 to 7 of 20 rows kept passing with their own seed.
2. **A faster belt does not shorten the wait [V].** `lap12`: the chef waited 48 to 64% of levels 7 to 20 (old rule
   37 to 57%), and 11 of 20 rows failed.
3. **Removing the wait barely removes the idle time [V].** Nothing to send at all: old rule 30 to 59% of levels 6 to
   20; `nearAll@2` 21 to 58%; `near1@1.5` 19 to 53%. Most of the idle moves from waiting for the gap to waiting for
   the cook. Looks with no move: old rule 14 to 41%; `cap2` 7 to 25% and `near1@1.5` 2 to 24%, both with the
   slower player 10 to 40 points lower.
4. **The long waits are where it drags [V, I].** With the old rule, 0 to 89% of the chef's waiting came in waits
   longer than 4 s (levels 7, 9 and 12: 56%, 75%, 89%), up to a full 16 s lap. That these are the moments R4 names
   is an inference from the user's words; the play round checks it.
5. **The pick, `cap4@1.25` (SB-T14-Q19) [V]:** no wait longer than 4 s; slower player 53 to 100% on levels 6 to 20
   (old rule 51 to 99%), up to 19 points lower on a level (level 16) and up to 6 higher; careful star loss within 0
   to 2 points on ordinary levels, higher on Hard (15: 42% against 26%; the checker holds Hard to 20 to 50% anyway);
   11 of 20 rows kept their seed. Total idle about the same (looks with no move 10 to 37%).
6. **As built, after the re-roll [V]:** the rule in the core (`Tuning.chefReachSeconds` 4, kitchen 2.0 s),
   9 rows re-rolled (7, 9, 10, 11, 12, 15, 16, 17, 20 by `npm run levels`; 11, 12, 17, 20 again on fresh numbers, 11
   and 12 a third time once both fresh sets had to agree): every row passes, its slower
   share inside its band on two fresh sets of 200; waits over 4 s 0% on every level; looks with no move 15 to 38% on
   levels 6 to 20; lengths 38 to 46 s on 6 to 10, 47 to 75 s after. The curve table: SB-T14's ticket, Result chat 4.

## Known gaps

- Whether short waits while the chef cooks feel better than long ones at the hatch: the play round (round 3).
- Not measured: a 3 s cap; a cap with a 1.5x kitchen. Look into them only if round 3 says it still drags.
