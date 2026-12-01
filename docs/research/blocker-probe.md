# Research: what each blocker adds (SB-T14 blocker probe)

For SB-T14 chat 1, 2026-12-01, Done when item 1: each blocker measured before it is built in full. Labels: [V]
measured here, [I] inference.

**Done means:** for each of the four blockers of rules section 4 (Lid, Frozen plate, Linked pair, Impatient
customer), at two or three counts, on the same seeds with and without it: does it lower the share of plays that
tapping everything wins (the difficulty score, SB-T07-Q32 (6)); what it does to the careful player; whether its
fails are fair (a level the fast planner loses is a dead end); whether the checker still accepts levels with it.
Bots only; the user's play checks them in chat 2.

## Method

- `tools/blocker_probe.probe.ts`; raw output `blocker-probe-2026-12-01.txt` (two runs: the four blockers of section
  4, reproducible at commit `45c0911`; then, after SB-T14-Q3 and Q4, the VIP customer in place of Lid and Impatient). 150 levels a line (seeds i x 7919, i =
  1 to 150), every line on the same seeds and the same base row, one blocker added. Blockers are placed by their
  own random source, so a line's plates and customers are the base's, seed for seed (`src/core/blockers.test.ts`).
- Two base rows, both hard enough for a blocker's effect to show (with the sample rows' levers the plays tapping
  everything won 92 to 100%, a first trial run of 10 seeds):
  - **L8 base**: 5 dishes, 16 customers ordering 1 to 3, 12 plates nobody orders, every drop a stack, belt 6, tray 4.
  - **L11 base**: 6 dishes, 20 customers, 14 plates nobody orders, every drop a stack, belt 6, tray 3.
- Bots: the checker's (`src/core/bot.ts`, SB-T07). Careful (the user's careful gaps), slowed (x 1.5), fast (a look
  every 0.33 s), never digs, tapping everything (5 plays a level, one tap every 0.2 s). The planners see what a
  player sees: a lidded dish is unknown (they lift a lid when nothing is wanted), a frozen plate cannot be moved, a
  pair needs room for both plates; the planner serves an Impatient customer first. The player who never digs taps a
  pair only when both plates go to customers. [I] The planner is greedy, so "dead end" means "this planner finds
  no way", an upper bound on true dead ends.
- Rules as written in section 4, with start values: frost thaws in 2 laps (32 s), patience 15 s, warnings at
  50%, 25% and 10% left, a pair refused unless both plates have a place. Two variants: frost thawing in 1 lap;
  a **blind lid** (a tap sends the lidded plate at once, unseen; no free lift).
- "Checker fair sides pass %": the share of seeds passing every side of the checker's bar except the slope band and
  the length (those the level table tunes with the other levers): winnable by fast, careful (no star lost) and
  slowed, an idle player and one who never digs lose.
- Noise: with 150 levels a share near 50% is known to about 8 points either way, one near 90% to about 5; tapping
  everything is 750 plays a line, about 3 to 4 points.

## Numbers

Wins in % (tapping everything: of 750 plays). [V] all.

| Line | L8: taps all | careful | careful lost a star | slowed | fast | never digs | fair sides pass | L11: taps all | careful | slowed | fast | never digs | fair sides pass |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | 78 | 97 | 3 | 96 | 97 | 47 | 27 | 61 | 80 | 77 | 81 | 25 | 13 |
| lids 2 | 79 | 97 | 3 | 96 | 97 | 42 | 30 | 61 | 80 | 75 | 81 | 23 | 13 |
| lids 4 | 78 | 96 | 4 | 98 | 97 | 43 | 21 | 61 | 81 | 71 | 82 | 26 | 7 |
| lids 8 | 79 | 97 | 13 | 85 | 97 | 49 | 8 | 60 | 81 | 72 | 79 | 24 | 5 |
| lids 4, blind tap | 78 | 33 | 10 | 32 | 33 | 5 | 13 | 61 | 15 | 15 | 15 | 1 | 2 |
| lids 8, blind tap | 78 | 16 | 5 | 11 | 17 | 0 | 1 | 61 | 3 | 2 | 3 | 0 | 0 |
| frozen 1 | 77 | 95 | 7 | 94 | 93 | 41 | 29 | 56 | 78 | 71 | 77 | 23 | 13 |
| frozen 2 | 72 | 91 | 9 | 93 | 85 | 35 | 19 | 54 | 75 | 71 | 75 | 21 | 8 |
| frozen 4 | 69 | 86 | 15 | 87 | 80 | 29 | 16 | 47 | 65 | 62 | 63 | 15 | 9 |
| frozen 2, thaw 1 lap | 80 | 95 | 8 | 93 | 91 | 41 | 25 | 60 | 79 | 71 | 79 | 25 | 11 |
| pairs 2 | 75 | 95 | 2 | 96 | 95 | 43 | 31 | 58 | 80 | 72 | 77 | 23 | 15 |
| pairs 4 | 74 | 95 | 3 | 95 | 95 | 40 | 30 | 51 | 80 | 77 | 79 | 18 | 18 |
| pairs 6 | 72 | 95 | 3 | 96 | 93 | 35 | 37 | 49 | 77 | 77 | 77 | 17 | 19 |
| impatient 2, 15 s | 75 | 78 | 1 | 62 | 94 | 29 | 9 | 55 | 59 | 45 | 72 | 15 | 2 |
| impatient 4, 15 s | 73 | 62 | 1 | 40 | 87 | 17 | 3 | 49 | 44 | 27 | 66 | 9 | 1 |
| impatient 2, 10 s | 71 | 56 | 1 | 44 | 85 | 18 | 5 | 51 | 45 | 35 | 63 | 11 | 1 |
| impatient 2, 20 s | 77 | 85 | 1 | 73 | 95 | 36 | 14 | 57 | 69 | 57 | 78 | 18 | 4 |

| vip 1, order 5 | 83 | 95 | 9 | 97 | 94 | 47 | 23 | 58 | 81 | 78 | 77 | 25 | 14 |
| vip 2, order 5 | 78 | 97 | 12 | 93 | 95 | 42 | 23 | 54 | 84 | 77 | 83 | 21 | 17 |
| vip 3, order 5 | 80 | 96 | 5 | 94 | 94 | 48 | 15 | 63 | 83 | 80 | 82 | 18 | 18 |
| vip 2, order 4 | 78 | 94 | 4 | 92 | 93 | 47 | 19 | 56 | 78 | 73 | 80 | 23 | 11 |

The VIP customer (SB-T14-Q3): a customer whose order is grown to 4 or 5 dishes from the blockers' own random source;
the kitchen's list follows the orders, so a VIP level has more plates than its base.

Why the careful and slowed runs lost, on the Impatient lines: patience in 82 of 90, 142 of 147, 146 of 150 and 53 of
64 lost runs (L8), 109 of 144, 171 of 193, 155 of 180 and 68 of 111 (L11); every other line's losses are overflow.

## Findings

1. **Linked pair has the largest effect in the right direction.** [V] Six pairs take tapping everything from 78 to
   72% (L8) and 61 to 49% (L11) and the player who never digs from 47 to 35% and 25 to 17%, while careful, slowed
   and fast stay within noise; the fair sides pass more often (27 to 37%, 13 to 19%). Levels get shorter (54 to 47 s,
   76 to 65 s): a pair serves two plates with one tap. [I] A pair parked takes two reserve slots and a pair refused
   for room wastes a careless tap, so careless play fills the reserve faster; planned play loses nothing.
2. **Frozen plate makes levels harder for everyone alike.** [V] Four frozen plates take tapping everything from 61
   to 47% (L11), but careful also from 80 to 65% and fast from 81 to 63%; most of the new careful losses are levels
   the fast planner loses too (dead ends 48 of 67, against 27 of 45 without). Two frozen plates: about half that.
   Thawing in one lap adds nothing measurable. [I] A frozen plate is a belt spot taken for 32 s; that is the same
   pressure as a smaller belt, which the sweep found to act on both players. The checker throws out the dead ends,
   so levels with frost need more seeds but pass.
3. **Impatient customer is a speed fail.** [V] It lowers tapping everything little (78 to 73% with four at 15 s)
   and the careful and slowed players a lot (97 to 62%, 96 to 40%); nine in ten of their losses are patience, and
   the fast planner wins most of the levels they lose, so a faster player would have won. A longer ring (20 s)
   softens it, the shape stays. [I] This is the fail SB-T07-Q1 rules out ("never I was too slow"): the ring runs on
   time, and the player who taps fast is the one it spares.
4. **Lid, as written, adds nothing.** [V] Tapping everything is unchanged at every count (78 to 79%, 60 to 61%); at
   8 lids the careful player loses a star more often (3 to 13%) only because each lift costs a look. [I] Lifting is
   free (no slot, no risk), so a careful player lifts when idle and then plays as without the lid, and a careless
   tap on a lid is a tap that parks nothing.
5. **A blind lid is luck.** [V] With the plate sent unseen, careful, slowed and fast collapse together (97 to 33%,
   80 to 15%) and nearly every loss is a level the fast planner also loses: the result depends on what is under the
   lid, not on the choice. Not a fair fail (SB-T07-Q6).

6. **VIP customer adds nothing consistent.** [V] Tapping everything moves 78 to 83, 78, 80, 78% (L8) and 61 to 58,
   54, 63, 56% (L11) for 1, 2, 3 VIPs and 2 VIPs of 4: up and down with the count, within noise on L8; the careful
   player is unchanged; levels get longer (more plates). [I] A plate goes to the leftmost customer who needs it,
   so a big order is just more wanted plates at one seat: more of the careless taps land on a customer, which
   offsets the seat it holds.

## Balance check: paired effects

The `balance-check` skill's option check (is a blocker useless or dominant, and is the measurement sound), run
after round 1. `tools/blocker_paired.probe.ts`, raw output `blocker-paired-2026-12-01.txt`: 300 seeds a line (i x
7919), per seed 10 plays tapping everything and 5 careful runs with and without the blocker; the effect is the mean
per-seed difference with its 95% range, so a real effect is told from noise. [V] all.

| Line | L8: taps all | L8: careful | L11: taps all | L11: careful |
|---|---|---|---|---|
| pairs 6 | -6.6 (-10.0 to -3.1) | -1.1 (-2.3 to +0.1), none shown | -10.8 (-14.5 to -7.2) | -3.9 (-6.5 to -1.3) |
| frozen 2 | -4.2 (-8.3 to 0.0), none shown | -6.3 (-8.9 to -3.7) | -6.7 (-10.2 to -3.1) | -4.5 (-7.4 to -1.6) |
| frozen 4 | -7.6 (-12.4 to -2.8) | -11.1 (-14.2 to -8.1) | -15.4 (-19.8 to -11.0) | -14.6 (-18.7 to -10.5) |
| vip 1 | +5.8 (-0.1 to +11.7), none shown | -0.3, none shown | +2.6, none shown | +2.9, none shown |
| vip 2 | +0.1, none shown | -1.5, none shown | +0.3, none shown | +5.6 (+0.2 to +11.0), easier |
| vip 3 | +3.2, none shown | -0.5, none shown | +2.2, none shown | +2.9, none shown |

Verdicts:

- **Linked pair: useful, not dominant.** It lowers tapping everything on both bases and costs the careful player
  about a third as much (none shown on L8, 4 points on L11): the one blocker that widens the gap between careless
  and careful play.
- **Frozen plate: useful, a pressure lever.** It lowers both players about equally (on L8 the careful player more):
  it acts like a difficulty dial, not a skill test.
- **VIP customer: chaff** (an option that adds nothing; Sirlin, "Wheat from the Chaff"). No effect on tapping
  everything at any count; on one line the careful player wins more.
- **The measurement is sound for these bots:** paired seeds, one change per line, deterministic (the frost and
  pair lines of the probe's two runs are identical), and the two planners (careful and fast) agree on frost's
  direction. Bot finding, not a game finding: the player who taps everything taps a frozen plate as often as any
  other, and each refused tap parks nothing; a careless person who sees frost would tap it less, so frost's effect
  on careless play is if anything understated. [I]

## Known gaps

- The planner's handling of each blocker is one simple policy; a stronger planner could lower the dead-end counts
  of findings 2 and 5.
- Combinations of blockers are not measured; chat 2's level table runs each combined level through the checker.
- Whether a pair, a frost or a lid reads at a glance on the phone is not measured here: the looks come after the
  question round, the play round is chat 2's.
