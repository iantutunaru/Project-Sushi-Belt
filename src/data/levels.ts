// Level data. Level 1 is SB-T06's hand-made level; the rest are rows of the level table, each built by the seeded
// generator when it opens (src/core/generator.ts, SB-T07-Q35). These rows are SB-T07's samples, one per kind of
// level the checker's bar knows; SB-T14 replaces them with the table of 20+ levels. A row's seed is one that passes
// the checker: `npm run levels` checks every row and, for a row that fails, prints the next seed that passes.
import { generateLevel, type LevelRow } from '../core/generator';
import type { LevelDef } from '../core/level';

const C = 'california';
const N = 'salmonNigiri';
const A = 'salmonAvocado';

/**
 * The "full loop" level: 3 dishes, 3 seats, a 4-slot tray, a 12-spot belt, 24 customers ordering 1 or 2 dishes,
 * kitchen every 1.6 s, and within 0.6 s while the belt holds fewer than 4 plates (SB-T06-Q1, Q13, Q16). 39 dishes
 * are ordered (C 13, N 14, A 12); the list holds 20 plates (C 7, N 7, A 6) and starts again at the end, so about a third of the plates are more than anyone needs at that moment and
 * build up on the belt. Winnable and losable to overflow. The hint shows the first move (SB-T06-Q14).
 * Numbers are tuning.
 */
export const LEVEL_FULL_LOOP: LevelDef = {
  id: 1,
  seats: 3,
  traySlots: 4,
  beltSpots: 12,
  startPlates: 6,
  kitchenSeconds: 1.6,
  kitchenRush: { below: 4, seconds: 0.6 },
  plates: [C, N, A, N, C, A, N, C, A, N, C, N, A, C, N, A, C, N, A, C],
  customers: [
    [C], [N], [C, A], [A], [N, N], [C, N], [A, C], [N, A],
    [A, N], [C, C], [N], [C, A], [A], [N, C],
    [C, N], [A], [N, A], [C], [A, C], [N], [C, A], [N, N], [A], [C, N],
  ],
  hint: 'firstMove',
};

/**
 * SB-T07's sample rows (the levers of SB-T07-Q31; what the checker measured for each is in the ticket's run log):
 * level 6, the top of the slope; level 8, the rule "a dish nobody orders"; level 10, the first Hard level
 * (SB-T07-Q39); level 11, the breather after it. SB-T14 chat 1 added level 7 with linked pairs and level 9 with a
 * frozen plate (SB-T14-Q1, Q2), the seeds tools/blocker_seeds.probe.ts found.
 */
export const LEVEL_ROWS: readonly LevelRow[] = [
  { id: 6, seed: 6138, seats: 3, dishes: 4, customers: 16, order: [1, 3], plates: 6, stackShare: 0.5, beltSpots: 8, traySlots: 4 },
  { id: 7, seed: 7107, seats: 3, dishes: 4, customers: 16, order: [1, 3], plates: 7, stackShare: 0.5, beltSpots: 8, traySlots: 4, pairs: 3 },
  { id: 8, seed: 8074, seats: 3, dishes: 5, customers: 16, order: [1, 3], plates: 8, stackShare: 1, beltSpots: 6, traySlots: 4, oneDishNobodyOrders: true },
  { id: 9, seed: 9057, seats: 3, dishes: 5, customers: 16, order: [1, 3], plates: 9, stackShare: 1, beltSpots: 6, traySlots: 4, frozen: 1 },
  { id: 10, seed: 10101, seats: 3, dishes: 6, customers: 17, order: [1, 3], plates: 12, stackShare: 1, beltSpots: 6, traySlots: 3, hard: true },
  { id: 11, seed: 11088, seats: 3, dishes: 5, customers: 22, order: [1, 3], plates: 8, stackShare: 1, beltSpots: 6, traySlots: 4 },
];

/** Every level in play order. */
export const LEVELS: readonly LevelDef[] = [LEVEL_FULL_LOOP, ...LEVEL_ROWS.map((row) => generateLevel(row))];

/** The level with this number, or undefined. */
export const levelByNumber = (n: number): LevelDef | undefined => LEVELS.find((l) => l.id === n);
