// SB-T14 Done when 2: the checker accepts levels with each kept blocker. Finds the first passing seed of sample
// rows with pairs and frost (the sample rows of src/data/levels.ts with blockers added) and prints how many seeds
// it took, so src/core/checker.test.ts can pin one passing level of each.
import { test } from 'vitest';
import { findLevel } from '../src/core/checker';
import type { LevelRow } from '../src/core/generator';

const ROWS: LevelRow[] = [
  { id: 7, seed: 7000, seats: 3, dishes: 4, customers: 16, order: [1, 3], plates: 7, stackShare: 0.5, beltSpots: 8, traySlots: 4, pairs: 3 },
  { id: 9, seed: 9000, seats: 3, dishes: 5, customers: 16, order: [1, 3], plates: 9, stackShare: 1, beltSpots: 6, traySlots: 4, frozen: 1 },
  { id: 11, seed: 11000, seats: 3, dishes: 5, customers: 22, order: [1, 3], plates: 8, stackShare: 1, beltSpots: 6, traySlots: 4, pairs: 3, frozen: 1 },
];

test('blocker rows: first passing seed', () => {
  for (const row of ROWS) {
    const t0 = Date.now();
    const f = findLevel(row);
    const ms = Date.now() - t0;
    if (f.found)
      console.log(`L${row.id} pairs ${row.pairs ?? 0} frozen ${row.frozen ?? 0}: seed ${f.check.seed} passes after ${f.rerolls} rejected (${ms} ms); taps all ${f.check.tapsAllWins}/20, length ${f.check.lengthSecs?.toFixed(0)} s; first sides failed ${JSON.stringify(f.firstFail)}`);
    else console.log(`L${row.id}: no seed in ${f.tried}; ${JSON.stringify(f.firstFail)}`);
  }
}, 1800000);
