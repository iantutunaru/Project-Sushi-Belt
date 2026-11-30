# Research: does the current fail rule make levels hard? (difficulty probe)

For the ticket-writing chat of 2026-11-30 (decision SB-Q16), measured by that chat. Labels: [V] measured or read
here, [S] search snippet only, [I] inference, [C] sources conflict, NOT FOUND.

**Done means:** for the rules as built in SB-T06, an answer to three questions: (1) can a player who keeps tapping
wanted plates lose; (2) which of the planned difficulty levers (`docs/design/rules.md` section 5) change who wins;
(3) does careful play beat tapping everything. Bots only; what a person does is in the known gaps.

## Method

- Tool: `tools/difficulty_probe.probe.ts`, run with `npm run probe` (about 9 s). It plays generated levels on the
  rules core (`src/core/`, no Phaser) and prints the win rate and the mean winning time per bot. The levels come
  from a seeded generator inside the tool, so every run prints the same numbers. Raw output of 2026-11-30:
  `docs/research/difficulty-probe-2026-11-30.txt` (120 lines).
- Every level: 3 seats, 20 customers ordering 1 to 3 dishes, a 12-spot belt with 6 plates at the start, the
  kitchen catch-up of SB-T06-Q16 (a plate within 0.6 s while the belt holds fewer than 4), no blockers. 40 levels
  per line.
- The kitchen's plate list ("supply"): either 60 random dishes unrelated to the orders (`uniform`), or the ordered
  dishes in queue order, shuffled within a window of 6, plus a share of random extra plates nobody ordered (the
  surplus: 0, 0.25 or 0.5).
- Four bots, each looking and tapping at most once per reaction time:
  - **careful** (`src/core/bot.ts`): a wanted plate first; uses the tray only when the belt is nearly full, and
    then parks the door customer's dish first.
  - **masher** ("tap everything"): a wanted plate if there is one, else any plate.
  - **wantedOnly**: only wanted plates; never the tray.
  - **blind**: the first plate in belt order, wanted or not.
- Sweep A (72 lines): supply x dishes (3, 4, 6) x kitchen rate (1.6, 1.1, 0.8 s) x reaction (0.33, 0.75 s), tray 4.
- Sweep B (48 lines): surplus 0.25; tray (4, 2) x dishes (4, 6) x kitchen rate (1.6, 1.1, 0.8, 0.6 s) x reaction
  (1, 1.5, 2 s).

## Findings

1. **A player who keeps tapping wanted plates cannot lose, however slowly.** In all 48 lines of sweep B the careful
   bot and the masher win 100% of the levels, at one tap every 1, 1.5 or 2 s, with a kitchen as fast as 0.6 s, with
   4 or 6 dishes, with a tray of 4 or 2. [V] sweep B
   - Why: on a full belt the chef holds the plate and a 3 s countdown runs; the countdown ends as soon as one spot
     frees and starts from 3 s again on the next full belt (`src/core/kitchen.ts`: `warning = null` when a plate is
     placed). [V] code. So a fail needs 3 s with no spot freed: a player who is away, or a board with no useful
     tap. [I] from the code, in line with sweep B
2. **Kitchen rate, tray size and reaction time do not change who wins.** Within one supply and dish count the win
   rate is the same, to within one level in 40, at every kitchen rate and reaction time (sweep A), and at tray 4
   and tray 2 (sweep B). They change only how long a level takes. [V] both sweeps
3. **What loses levels is plates nobody ordered, and then every reading bot loses the same levels.** With a random
   kitchen list the careful bot and the masher win 63 to 65% at 3 dishes, 30 to 35% at 4 and 13% at 6, whatever the
   kitchen rate or reaction time. With a surplus of 0.5 they win 98% at 3 and 4 dishes and 83% at 6. With a surplus
   of 0 or 0.25 they win 100%. [V] sweep A. Such a fail is a dead end (the belt and the tray full of plates no
   seated customer wants), set by the level's seed and not by the player. [I] from finding 1. It breaks pillar 2
   ("every fail has a cause the player can see").
4. **Tapping everything is never worse than careful play, and faster.** The masher's win rate equals the careful
   bot's in every line of both sweeps (within one level in 40), and its wins take up to about half the time
   (surplus 0.5, 6 dishes, kitchen 1.6 s, reaction 0.33 s: 41 s against 79 s). Holding the tray back gains nothing,
   so the tray holds no decision. [V] both sweeps
5. **Reading the board does matter.** The blind bot wins 0 to 70% where the reading bots win 100% (sweep B), and
   worse with more dishes. The skill the rules reward today is finding a wanted plate, not choosing between
   plates. [V] sweep B
6. **A kitchen list built from the orders is required.** A list unrelated to the orders makes most levels with 4
   or more dishes unwinnable by any bot (finding 3). The lever list in rules section 5 has no supply lever. [V]
   sweep A; [I] the reading

## What follows (for SB-T07, SB-Q16)

- The overflow rule (SB-T01-Q9) gives no pressure to a player who is present; three of the planned levers
  (kitchen rate, tray slots, and the dish count on its own) do not raise difficulty. [I] from findings 1 and 2
- New levers to define and measure: the surplus share and how far out of order the kitchen's list runs. [I] from
  findings 3 and 6

## Known gaps

- **People.** No human tap times are measured. A person scanning 12 plates among 6 dishes may be slower than 2 s
  per find, or may stop reading under pressure; either would make the current rule harder than the bots show.
  SB-T07 measures the user's taps first.
- **The bots read perfectly and react at a fixed interval.** No misreads, no wrong taps.
- **One seat count (3), one belt size (12), no blockers.** Belt spots, seats and order size were not swept.
- **The tool's generator is a throwaway**, not SB-T07's generator; it may hide effects a better generator shows.
- **No smarter planner was tried.** A bot that plans from the door customer's order might beat the masher on
  time; none can beat it on win rate where both already win 100%.
