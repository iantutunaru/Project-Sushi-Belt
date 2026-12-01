import { describe, expect, it } from 'vitest';
import { checkLevel, findLevel, lengthBand, slopeBand, slowerBand, type SideName } from './checker';
import type { LevelRow } from './generator';
import { TUNING } from './tuning';

/** Round 2's levels as rows (SB-T07-Q28); the generator rebuilds them plate for plate (generator.test.ts). */
const R2: Omit<LevelRow, 'id' | 'seed'> = { seats: 3, dishes: 6, customers: 13, order: [1, 3], plates: 8, stackShare: 1, beltSpots: 6, traySlots: 4 };
const ok = (c: ReturnType<typeof checkLevel>, name: SideName) => c.sides.find((s) => s.name === name)?.ok;
const firstFail = (c: ReturnType<typeof checkLevel>) => c.sides.find((s) => !s.ok)?.name;
/**
 * The drop rule these numbers were recorded under, before SB-T14-Q19: the chef waits for the spot at the hatch and the
 * kitchen makes a plate every 1.6 s. A row takes it as `{ ...row, ...OLD_KITCHEN }`, a check as `{ tuning: OLD_DROP }`.
 */
const OLD_KITCHEN = { kitchenSeconds: 1.6 } as const;
const OLD_DROP = { ...TUNING, chefReachSeconds: 0 };

describe('checker: the bar (SB-T07-Q32, Q36 to Q38)', () => {
  it('has the slope bands of SB-T07-Q36 and Q38', () => {
    expect([1, 5, 6, 7, 8, 9, 10, 11, 25].map(slopeBand)).toEqual([
      [20, 20], [20, 20], [15, 20], [11, 16], [8, 13], [5, 10], [0, 5], [0, 1], [0, 1],
    ]);
    expect([lengthBand(5), lengthBand(6), lengthBand(10), lengthBand(11)]).toEqual([null, [30, 50], [30, 50], [45, 90]]);
  });

  it('holds a teaching level to no length but still wants the length planner to win (SB-T07-Q42)', () => {
    const row: LevelRow = { id: 1, seed: 1, seats: 1, dishes: 1, customers: 3, order: [1, 1], plates: 0, stackShare: 0, beltSpots: 12, traySlots: 2, startPlates: 2, kitchenSeconds: 3 };
    const c = checkLevel(row, row.seed, { full: true });
    expect(ok(c, 'length')).toBe(true);
    expect(c.lengthSecs!).toBeLessThan(30);
  });

  it('gives round 2\'s levels the numbers recorded for them (tapping everything 17, 9, 0, 0 of 20)', () => {
    const levels: [LevelRow, number][] = [
      [{ ...R2, ...OLD_KITCHEN, id: 6, seed: 7919 }, 17],
      [{ ...R2, ...OLD_KITCHEN, id: 8, seed: 118785 }, 9],
      [{ ...R2, ...OLD_KITCHEN, id: 11, seed: 285084 }, 0],
      [{ ...R2, ...OLD_KITCHEN, id: 11, seed: 31676, oneDishNobodyOrders: true }, 0],
    ];
    for (const [row, mash] of levels) {
      const c = checkLevel(row, row.seed, { full: true, tuning: OLD_DROP });
      expect(c.tapsAllWins).toBe(mash);
      for (const side of ['valid', 'idle', 'fast', 'careful', 'slowed', 'neverDigs', 'tapsAll'] as const) expect(ok(c, side)).toBe(true);
      // The length side is left out: SB-T14-Q16 moved the length planner to 1.0 s a look after these were recorded.
    }
  });

  it('rejects a level that dead-ends (the fast planner loses it)', () => {
    const row: LevelRow = { ...R2, id: 11, seed: 3, oneDishNobodyOrders: true };
    const c = checkLevel(row);
    expect(c.ok).toBe(false);
    expect(firstFail(c)).toBe('fast');
  });

  it('rejects a level an idle player wins', () => {
    const row: LevelRow = { id: 1, seed: 1, seats: 1, dishes: 1, customers: 1, order: [1, 1], plates: 0, stackShare: 0, beltSpots: 6, traySlots: 2, startPlates: 3 };
    const c = checkLevel(row);
    expect(c.ok).toBe(false);
    expect(firstFail(c)).toBe('idle');
  });

  it('rejects a level the player who never digs wins, from level 6', () => {
    const row: LevelRow = { id: 6, seed: 1, seats: 3, dishes: 3, customers: 14, order: [1, 2], plates: 0, stackShare: 0, beltSpots: 12, traySlots: 4 };
    expect(firstFail(checkLevel(row))).toBe('neverDigs');
  });

  it('on a Hard level wants the careful bot to lose a star in 12 to 30 of 60 runs', () => {
    const plain = checkLevel({ ...R2, id: 10, seed: 7919, hard: true });
    expect(plain.carefulStarLoss).toEqual({ lost: 0, of: 60 });
    expect(firstFail(plain)).toBe('careful');
  });

  it('gives the slower player a band from level 11, a sawtooth moving 5 lower a block until level 26', () => {
    expect(slowerBand(10)).toBeNull();
    expect([11, 12, 13, 14, 15].map(slowerBand)).toEqual([[75, 100], [65, 85], [55, 75], [45, 65], [35, 65]]);
    expect(slowerBand(16)).toEqual([70, 95]);
    expect(slowerBand(20)).toEqual([30, 60]);
    expect(slowerBand(29)).toEqual([30, 50]);
    expect(slowerBand(99)).toEqual(slowerBand(29));
  });

  it('repeats exactly: the same row and seed give the same check', () => {
    const row: LevelRow = { ...R2, id: 8, seed: 118785 };
    expect(checkLevel(row, row.seed, { full: true }).sides).toEqual(checkLevel(row, row.seed, { full: true }).sides);
  });

  it('re-rolls with the next seed and says which side the rejected seeds failed', () => {
    const row: LevelRow = { ...R2, id: 11, seed: 1, customers: 22, dishes: 5 };
    const f = findLevel(row, 2000);
    expect(f.found).toBe(true);
    if (!f.found) return;
    expect(f.check.seed).toBe(row.seed + f.rerolls);
    expect(Object.values(f.firstFail).reduce((a, b) => a + b, 0)).toBe(f.rerolls);
  });

  // Level 11's seed moved from 11034 to 11098 with SB-T14-Q12's band for the slower player.
  it('accepts levels with the blockers (SB-T14 Done when 2): the seeds tools/blocker_seeds.probe.ts found (L9 re-rolled for the 1.5-lap thaw, SB-T14-Q17; under the drop rule before SB-T14-Q19)', () => {
    const rows: LevelRow[] = [
      { id: 7, seed: 7107, seats: 3, dishes: 4, customers: 16, order: [1, 3], plates: 7, stackShare: 0.5, beltSpots: 8, traySlots: 4, pairs: 3, ...OLD_KITCHEN },
      { id: 9, seed: 9251, seats: 3, dishes: 5, customers: 16, order: [1, 3], plates: 9, stackShare: 1, beltSpots: 6, traySlots: 4, frozen: 1, ...OLD_KITCHEN },
      { id: 11, seed: 11098, seats: 3, dishes: 5, customers: 22, order: [1, 3], plates: 8, stackShare: 1, beltSpots: 6, traySlots: 4, pairs: 3, frozen: 1, ...OLD_KITCHEN },
    ];
    for (const row of rows) {
      const c = checkLevel(row, row.seed, { tuning: OLD_DROP });
      expect(c.sides.filter((x) => !x.ok).map((x) => `L${row.id}: ${x.detail}`)).toEqual([]);
      expect(c.level.dropMods?.some(Boolean)).toBe(true);
    }
  });

  it('reports a row no seed within the cap passes', () => {
    const row: LevelRow = { id: 1, seed: 1, seats: 1, dishes: 1, customers: 1, order: [1, 1], plates: 0, stackShare: 0, beltSpots: 6, traySlots: 2, startPlates: 3 };
    const f = findLevel(row, 5);
    expect(f).toMatchObject({ found: false, tried: 5, firstFail: { idle: 5 } });
  });
});
