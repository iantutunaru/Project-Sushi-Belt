// Level data: the level table of SB-T14 (rules section 5), one row per level, each built by the seeded generator
// when it opens (src/core/generator.ts, SB-T07-Q35). A row's seed is one that passes the checker: `npm run levels`
// checks every row and, for a row that fails, prints the next seed that passes. SB-T06's hand-made level is kept
// below as the core tests' fixture; it is no longer played.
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
 * Numbers are tuning. No longer played (SB-T14 replaced it with the teaching level 1): the core tests' fixture.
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
 * The level table (SB-T14 chat 2; decisions SB-T14-Q7 to Q15, the curve in numbers in the ticket). Levels 1 to 5
 * teach one thing each and cannot be lost by a player who is present; 6 to 10 are the slope (tapping everything wins
 * less and less); from 11 every level is a puzzle, every 5th Hard and the next a breather with a 5-slot tray. New:
 * 1 tapping, 2 the 2nd dish and seat, 3 the tray (one seat, so the door customer's plate waits), 4 a full belt and the
 * hatch warning, 5 one stack and the 3rd dish, 6 plates nobody orders and digging, 7 the linked pair, 8 the 4th dish,
 * 9 the frozen plate, 10 Hard, 11 the 5th dish, 12 "a dish nobody orders", 16 the 6th dish; the rest mix them.
 */
export const LEVEL_ROWS: readonly LevelRow[] = [
  { id: 1, seed: 100, seats: 1, dishes: 1, customers: 3, order: [1, 1], plates: 0, stackShare: 0, beltSpots: 12, traySlots: 4, startPlates: 2, kitchenSeconds: 3, hint: 'always' },
  { id: 2, seed: 200, seats: 2, dishes: 2, customers: 5, order: [1, 1], plates: 0, stackShare: 0, beltSpots: 10, traySlots: 4, startPlates: 3, kitchenSeconds: 2.5, hint: 'firstMove' },
  { id: 3, seed: 300, seats: 1, dishes: 2, customers: 6, order: [1, 2], plates: 1, stackShare: 0, beltSpots: 5, traySlots: 4, startPlates: 3, kitchenSeconds: 1.2 },
  { id: 4, seed: 400, seats: 2, dishes: 2, customers: 8, order: [1, 2], plates: 8, stackShare: 0, beltSpots: 4, traySlots: 3, startPlates: 3, kitchenSeconds: 1.2 },
  { id: 5, seed: 500, seats: 3, dishes: 3, customers: 9, order: [1, 2], plates: 3, stackShare: 0, stacks: 1, beltSpots: 8, traySlots: 4 },
  { id: 6, seed: 633, seats: 3, dishes: 3, customers: 14, order: [1, 3], plates: 6, stackShare: 0.5, beltSpots: 8, traySlots: 4 },
  { id: 7, seed: 799, seats: 3, dishes: 3, customers: 15, order: [1, 3], plates: 7, stackShare: 1, beltSpots: 6, traySlots: 4, pairs: 3 },
  { id: 8, seed: 864, seats: 3, dishes: 4, customers: 15, order: [1, 3], plates: 8, stackShare: 1, beltSpots: 6, traySlots: 4 },
  { id: 9, seed: 1079, seats: 3, dishes: 4, customers: 15, order: [1, 3], plates: 9, stackShare: 1, beltSpots: 6, traySlots: 4, frozen: 1 },
  { id: 10, seed: 1899, seats: 3, dishes: 4, customers: 16, order: [1, 3], plates: 11, stackShare: 1, beltSpots: 6, traySlots: 3, pairs: 2, frozen: 1, hard: true },
  { id: 11, seed: 1552, seats: 3, dishes: 5, customers: 20, order: [1, 3], plates: 7, stackShare: 1, beltSpots: 6, traySlots: 5 },
  { id: 12, seed: 1240, seats: 3, dishes: 5, customers: 20, order: [1, 3], plates: 9, stackShare: 1, beltSpots: 6, traySlots: 4, oneDishNobodyOrders: true },
  { id: 13, seed: 1433, seats: 3, dishes: 5, customers: 20, order: [1, 3], plates: 9, stackShare: 1, beltSpots: 6, traySlots: 4, frozen: 2 },
  { id: 14, seed: 1946, seats: 3, dishes: 5, customers: 22, order: [1, 3], plates: 10, stackShare: 1, beltSpots: 6, traySlots: 4, pairs: 3, frozen: 1 },
  { id: 15, seed: 2069, seats: 3, dishes: 5, customers: 22, order: [1, 3], plates: 14, stackShare: 1, beltSpots: 6, traySlots: 3, pairs: 2, frozen: 2, hard: true },
  { id: 16, seed: 2264, seats: 3, dishes: 6, customers: 20, order: [1, 3], plates: 7, stackShare: 1, beltSpots: 6, traySlots: 5 },
  { id: 17, seed: 1723, seats: 3, dishes: 6, customers: 22, order: [1, 3], plates: 10, stackShare: 1, beltSpots: 6, traySlots: 4, pairs: 4, oneDishNobodyOrders: true },
  { id: 18, seed: 1971, seats: 3, dishes: 6, customers: 24, order: [1, 3], plates: 11, stackShare: 1, beltSpots: 6, traySlots: 4, frozen: 2 },
  { id: 19, seed: 2111, seats: 3, dishes: 6, customers: 24, order: [1, 3], plates: 12, stackShare: 1, beltSpots: 6, traySlots: 4, pairs: 3, frozen: 2 },
  { id: 20, seed: 4895, seats: 3, dishes: 6, customers: 24, order: [1, 3], plates: 14, stackShare: 1, beltSpots: 6, traySlots: 3, pairs: 3, frozen: 2, hard: true },
];

/** Every level in play order. */
export const LEVELS: readonly LevelDef[] = LEVEL_ROWS.map((row) => generateLevel(row));

/** The level with this number, or undefined. */
export const levelByNumber = (n: number): LevelDef | undefined => LEVELS.find((l) => l.id === n);
