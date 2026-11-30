// The levels of SB-T07's guided rounds (link parameter `level`); not the game's levels: SB-T14 builds those with
// SB-T07's generator. Removed when SB-T07 closes.
// Round 1's levels (picked by tools/round_levels.probe.ts, now frozen): played with fail form A, so their tuning
// keeps one strike and its countdown, and their tap files replay as played. Round 2's are generated into roundLevelsR2.ts by
// tools/round2_levels.probe.ts (SB_WRITE=1).
import type { LevelDef } from '../core/level';
import type { Tuning } from '../core/tuning';
import { LEVEL_FULL_LOOP } from './levels';
import { ROUND2_LEVELS } from './roundLevelsR2';

const C = 'california';
const N = 'salmonNigiri';
const A = 'salmonAvocado';
const P = 'philadelphia';
const T = 'shrimpTempura';
const D = 'dragon';

export interface RoundLevel {
  level: LevelDef;
  /** Tuning that differs from the game's in this round level. */
  tuning?: Partial<Tuning>;
}

export const ROUND_LEVELS: Record<string, RoundLevel> = {
  // The level as built in SB-T06 (3 dishes, no stacks).
  built: { level: LEVEL_FULL_LOOP, tuning: { overflowSeconds: 3, strikes: 1 } },
  six: {
    // 6 dishes, no stacks, the rules as built: search time against the 3-dish level; tools/probe_gen.ts seed 7919.
    level: {
      id: 2,
      seats: 3,
      traySlots: 4,
      beltSpots: 12,
      startPlates: 6,
      kitchenSeconds: 1.6,
      kitchenRush: { below: 4, seconds: 0.6 },
      plates: [T, N, A, T, T, T, N, A, A, C, N, N, P, A, A, A, C, T, T, T, D, D, A, T, C, P, N, T, A, C, N, A, T, P, P, T, A, D, C, N, C],
      customers: [[T, A], [N, T], [A], [T, N], [N], [A], [N, A], [C], [P, A], [T], [T, A], [D, C], [T], [D, A], [T], [N, P], [T, A], [T], [N, C], [P, P], [T, A], [D], [N], [C]],
    },
    tuning: { overflowSeconds: 3, strikes: 1 },
  },
  dig4: {
    // 4 dishes, every drop stacked, 8 plates nobody orders, belt 8, reserve 4; tools/probe_gen.ts seed 696872.
    level: {
      id: 3,
      seats: 3,
      traySlots: 4,
      beltSpots: 8,
      startPlates: 6,
      kitchenSeconds: 1.6,
      kitchenRush: { below: 4, seconds: 0.6 },
      plates: [P, A, P, A, A, A, P, A, N, N, P, A, P, C, N, N, A, C, P, C, C, N, P, P, P, A, C, C, A, P, N, A, P, P, P, N, P, P, P, P, C],
      stackSizes: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
      customers: [[A, P, A], [N, P], [A], [P, N, C], [C], [A, P], [C, P, P], [P, C], [N, P, N], [C, P], [P, A], [P, P, A], [P, P, P], [N, C, P]],
    },
    tuning: { overflowSeconds: 8, strikes: 1 },
  },
  dig6: {
    // 6 dishes, every drop stacked, 8 plates nobody orders, belt 6, reserve 4; tools/probe_gen.ts seed 229651.
    level: {
      id: 4,
      seats: 3,
      traySlots: 4,
      beltSpots: 6,
      startPlates: 5,
      kitchenSeconds: 1.6,
      kitchenRush: { below: 4, seconds: 0.6 },
      plates: [D, N, D, D, N, A, N, P, P, A, D, N, A, D, A, D, T, D, A, C, N, D, A, A, A, T, T, A, A, A, C, T, N, A, A, P, C, P, N, A, P, T],
      stackSizes: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      customers: [[N, P, A], [D, D], [N, D], [N, A, A], [N, A, T], [A, P, C], [D, N, D], [A], [C], [A, N], [A, A], [D, N, A], [A, C, T], [P, T, P]],
    },
    tuning: { overflowSeconds: 8, strikes: 1 },
  },
  ...ROUND2_LEVELS,
};
