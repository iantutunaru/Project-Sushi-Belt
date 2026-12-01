import { describe, expect, it } from 'vitest';
import { buildLevel, DISH_ORDER, FIXED, generateLevel, rowSpec, validateRow, type LevelRow } from './generator';
import { validateLevel } from './level';

const C = 'california';
const N = 'salmonNigiri';
const A = 'salmonAvocado';
const P = 'philadelphia';
const T = 'shrimpTempura';
const D = 'dragon';

/** Round 2's levels as rows (SB-T07-Q28): 6 dishes, 13 customers ordering 1 to 3, 8 plates nobody orders, all stacked. */
const R2: Omit<LevelRow, 'id' | 'seed'> = { seats: 3, dishes: 6, customers: 13, order: [1, 3], plates: 8, stackShare: 1, beltSpots: 6, traySlots: 4 };
const row = (o: Partial<LevelRow> = {}): LevelRow => ({ ...R2, id: 6, seed: 7919, ...o });

describe('generator', () => {
  it('gives the same level for the same row and seed', () => {
    expect(generateLevel(row())).toEqual(generateLevel(row()));
    expect(generateLevel(row(), 42)).toEqual(generateLevel(row({ seed: 42 })));
  });

  it('gives a different level for the next seed', () => {
    expect(generateLevel(row({ seed: 7920 })).plates).not.toEqual(generateLevel(row()).plates);
  });

  it('rebuilds round 2\'s r2a plate for plate (the method the probes measured)', () => {
    const l = generateLevel(row());
    expect(l.plates).toEqual([T, T, T, N, A, P, A, A, T, T, N, T, C, N, T, N, P, T, T, D, A, C, A, D, T, D, N, C, A, N, T, C, A, D]);
    expect(l.customers).toEqual([[T, A, T], [T], [A], [T, N], [N], [A, P], [A], [C, T], [A, C], [P, T, A], [D, C, N], [T, D, A], [T, D]]);
    expect(l.stackSizes).toEqual(Array(17).fill(2));
    // Round 2 ran the kitchen at 1.6 s; the fixed rate is 2.0 s since SB-T14-Q19 (the plates and queue are unchanged).
    expect([l.seats, l.traySlots, l.beltSpots, l.startPlates, l.kitchenSeconds]).toEqual([3, 4, 6, 5, FIXED.kitchenSeconds]);
    expect(l.kitchenRush).toEqual(FIXED.kitchenRush);
  });

  it('lists every ordered dish once plus the plates nobody orders', () => {
    for (const seed of [1, 2, 3]) {
      const l = generateLevel(row({ seed, plates: 11 }));
      expect(l.plates.length).toBe(l.customers.flat().length + 11);
      expect(validateLevel(l)).toEqual([]);
    }
  });

  it('uses the first n dishes of the dish order', () => {
    const l = generateLevel(row({ dishes: 3, plates: 6 }));
    expect(new Set(l.plates)).toEqual(new Set(DISH_ORDER.slice(0, 3)));
  });

  it('with "a dish nobody orders", every extra plate is the last dish in play and nobody orders it', () => {
    for (const seed of [1, 2, 3]) {
      const l = generateLevel(row({ seed, dishes: 5, oneDishNobodyOrders: true }));
      const odd = DISH_ORDER[4];
      expect(l.customers.flat()).not.toContain(odd);
      expect(l.plates.filter((d) => d === odd).length).toBe(8);
    }
  });

  it('makes no stacks at a share of 0 and pairs every drop at a share of 1', () => {
    expect(generateLevel(row({ stackShare: 0 })).stackSizes).toBeUndefined();
    const l = generateLevel(row());
    expect(l.stackSizes!.reduce((a, b) => a + b, 0)).toBe(l.plates.length);
  });

  it('keeps the fixed values unless a teaching row overrides them', () => {
    expect(rowSpec(row()).kitchen).toBe(FIXED.kitchenSeconds);
    expect(rowSpec(row()).disorder).toBe(FIXED.disorder);
    expect(rowSpec(row({ beltSpots: 12 })).startPlates).toBe(6);
    const teach = generateLevel(row({ kitchenSeconds: 3, startPlates: 2, hint: 'always' }));
    expect([teach.kitchenSeconds, teach.startPlates, teach.hint]).toEqual([3, 2, 'always']);
  });

  it('carries the Hard flag and the level number', () => {
    const l = generateLevel(row({ id: 10, hard: true }));
    expect([l.id, l.hard]).toEqual([10, true]);
  });

  it('a spec moved off the fixed values still builds (the probes)', () => {
    const spec = { ...rowSpec(row()), disorder: 0 };
    const l = buildLevel({ ...spec, junk: 0, stackShare: 0 }, 5);
    expect(l.plates).toEqual(l.customers.flat());
  });

  it('flags rows it cannot build', () => {
    expect(validateRow(row())).toEqual([]);
    expect(validateRow(row({ dishes: 7 })).join()).toMatch(/dishes 7/);
    expect(validateRow(row({ order: [2, 4] })).join()).toMatch(/order/);
    expect(validateRow(row({ oneDishNobodyOrders: true, plates: 0 })).join()).toMatch(/nobody orders/);
    expect(validateRow(row({ dishes: 1, oneDishNobodyOrders: true })).join()).toMatch(/at least 2/);
  });
});
