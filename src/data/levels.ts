// Level data. SB-T06 has one hand-made level (SB-T06-Q1); SB-T07 replaces this file with the level table and the
// seeded generator, keeping the LevelDef shape.
import type { LevelDef } from '../core/level';

const C = 'california';
const N = 'salmonNigiri';
const A = 'salmonAvocado';

/**
 * The "full loop" level: 3 dishes, 3 seats, a 4-slot tray, a 12-spot belt, 8 customers ordering 1 or 2 dishes.
 * 13 dishes are ordered (C 4, N 5, A 4); the list holds 20 plates, so 7 of every 20 are more than anyone ordered
 * and build up on the belt. Winnable and losable to overflow. Numbers are tuning (SB-T06-Q7).
 */
export const LEVEL_FULL_LOOP: LevelDef = {
  id: 1,
  seats: 3,
  traySlots: 4,
  beltSpots: 12,
  startPlates: 6,
  kitchenSeconds: 2.5,
  plates: [C, N, A, N, C, A, N, C, A, N, C, N, A, C, N, A, C, N, A, C],
  customers: [[C], [N], [C, A], [A], [N, N], [C, N], [A, C], [N, A]],
};

export const LEVELS: readonly LevelDef[] = [LEVEL_FULL_LOOP];
