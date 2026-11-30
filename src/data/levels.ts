// Level data. SB-T06 has one hand-made level (SB-T06-Q1); SB-T07 replaces this file with the level table and the
// seeded generator, keeping the LevelDef shape.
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

export const LEVELS: readonly LevelDef[] = [LEVEL_FULL_LOOP];
