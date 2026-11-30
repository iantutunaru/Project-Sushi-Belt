// SB-T07 round 2's levels (SB-T07-Q28), picked by tools/round2_levels.probe.ts; frozen with roundLevels.ts
// (SB-T07-Q40); do not edit.
import type { RoundLevel } from './roundLevels';

const C = 'california';
const N = 'salmonNigiri';
const A = 'salmonAvocado';
const P = 'philadelphia';
const T = 'shrimpTempura';
const D = 'dragon';

export const ROUND2_LEVELS: Record<string, RoundLevel> = {
  r2a: {
    // (i) tapping everything usually wins; tools/probe_gen.ts seed 7919.
    level: {
      id: 1,
      seats: 3,
      traySlots: 4,
      beltSpots: 6,
      startPlates: 5,
      kitchenSeconds: 1.6,
      kitchenRush: { below: 4, seconds: 0.6 },
      plates: [T, T, T, N, A, P, A, A, T, T, N, T, C, N, T, N, P, T, T, D, A, C, A, D, T, D, N, C, A, N, T, C, A, D],
      stackSizes: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      customers: [[T, A, T], [T], [A], [T, N], [N], [A, P], [A], [C, T], [A, C], [P, T, A], [D, C, N], [T, D, A], [T, D]],
    },
    tuning: { overflowSeconds: 6, strikes: 3 },
  },
  r2b: {
    // (ii) tapping everything wins about half the time; tools/probe_gen.ts seed 118785.
    level: {
      id: 2,
      seats: 3,
      traySlots: 4,
      beltSpots: 6,
      startPlates: 5,
      kitchenSeconds: 1.6,
      kitchenRush: { below: 4, seconds: 0.6 },
      plates: [P, N, P, P, N, N, N, A, T, A, A, T, P, A, N, N, C, N, A, C, C, C, D, P, A, N, T, C, C, P, N, C, T, D],
      stackSizes: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      customers: [[P, N, T], [N], [A, N], [A], [T, N], [P, C, A], [P, A, C], [C], [A, C], [D, C], [T, N], [C], [D, C, P]],
    },
    tuning: { overflowSeconds: 6, strikes: 3 },
  },
  r2c: {
    // (iii) tapping everything never wins; tools/probe_gen.ts seed 285084.
    level: {
      id: 3,
      seats: 3,
      traySlots: 4,
      beltSpots: 6,
      startPlates: 5,
      kitchenSeconds: 1.6,
      kitchenRush: { below: 4, seconds: 0.6 },
      plates: [N, A, N, C, N, C, N, P, A, C, P, T, N, N, A, D, A, C, D, N, N, P, N, C, A, P, D, A, T, P, C, D, T, P],
      stackSizes: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      customers: [[N, N], [A], [N, A], [T, P], [C, D, A], [A, P], [C, P], [N, N, D], [D], [A, D, P], [A], [T, C], [T, P]],
    },
    tuning: { overflowSeconds: 6, strikes: 3 },
  },
  r2d: {
    // (iv) tapping everything never wins; the extra plates are all of a dish nobody orders; tools/probe_gen.ts seed 31676.
    level: {
      id: 4,
      seats: 3,
      traySlots: 4,
      beltSpots: 6,
      startPlates: 5,
      kitchenSeconds: 1.6,
      kitchenRush: { below: 4, seconds: 0.6 },
      plates: [T, T, D, T, T, T, A, N, P, D, P, P, N, P, A, A, D, D, C, N, A, D, D, P, P, D, T, P, T, N, N, N, D, C],
      stackSizes: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      customers: [[P], [T, T, P], [A, T, N], [T, T], [A, N, A], [C], [P, P], [N], [T, A], [P], [P, P, N], [N], [N, T, C]],
    },
    tuning: { overflowSeconds: 6, strikes: 3 },
  },
};
