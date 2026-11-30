// Level generator for the SB-T07 probes (tools/*.probe.ts). A measuring instrument, not the game's generator:
// chat 2 of SB-T07 builds that in src/core/ from what the probes find. Seeded, so every run gives the same levels.
import type { LevelDef } from '../src/core/level';
import type { DishId } from '../src/core/types';

export const ALL_DISHES: DishId[] = ['california', 'salmonNigiri', 'salmonAvocado', 'philadelphia', 'shrimpTempura', 'dragon'];

/** mulberry32: a small seeded random number generator. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface GenCfg {
  dishes: number;
  customers: number;
  minOrder: number;
  maxOrder: number;
  /**
   * How far out of order the kitchen's list runs, in plates. The list starts as every ordered dish in queue order;
   * each plate's place is then moved later by up to this many places (0: exactly the queue's order).
   */
  disorder: number;
  /** Plates nobody orders, of random dishes, put at random places in the list. */
  junk: number;
  /**
   * 'any' (default): the extra plates are of random dishes, so some are ordered later. 'oneDish': the last dish is
   * ordered by nobody in this level and every extra plate is of that dish (a rule the player can spot, SB-T07-Q22).
   */
  junkMode?: 'any' | 'oneDish';
  /** The share of the chef's drops that are a stack of two plates (0: none). Which of the two is on top is random. */
  stackShare: number;
  seats: number;
  tray: number;
  belt: number;
  startPlates: number;
  kitchen: number;
  rush?: { below: number; seconds: number };
}

export const BASE_CFG: GenCfg = {
  dishes: 4,
  customers: 20,
  minOrder: 1,
  maxOrder: 3,
  disorder: 6,
  junk: 0,
  stackShare: 0,
  seats: 3,
  tray: 4,
  belt: 12,
  startPlates: 6,
  kitchen: 1.6,
  rush: { below: 4, seconds: 0.6 },
};

export function genLevel(c: GenCfg, seed: number): LevelDef {
  const r = rng(seed);
  const one = c.junkMode === 'oneDish';
  const ds = ALL_DISHES.slice(0, one ? c.dishes - 1 : c.dishes);
  const pick = () => ds[Math.floor(r() * ds.length)];
  const pickJunk = one ? () => ALL_DISHES[c.dishes - 1] : pick;
  const customers: DishId[][] = [];
  for (let i = 0; i < c.customers; i++) {
    const n = c.minOrder + Math.floor(r() * (c.maxOrder - c.minOrder + 1));
    customers.push(Array.from({ length: n }, pick));
  }
  const keyed = customers.flat().map((dish, i) => ({ dish, key: i + r() * c.disorder }));
  keyed.sort((a, b) => a.key - b.key);
  const plates = keyed.map((k) => k.dish);
  for (let j = 0; j < c.junk; j++) plates.splice(Math.floor(r() * (plates.length + 1)), 0, pickJunk());
  let stackSizes: number[] | undefined;
  if (c.stackShare > 0) {
    stackSizes = [];
    for (let i = 0; i < plates.length; ) {
      if (i + 1 < plates.length && r() < c.stackShare) {
        if (r() < 0.5) [plates[i], plates[i + 1]] = [plates[i + 1], plates[i]];
        stackSizes.push(2);
        i += 2;
      } else {
        stackSizes.push(1);
        i += 1;
      }
    }
  }
  return {
    id: 99,
    seats: c.seats,
    traySlots: c.tray,
    beltSpots: c.belt,
    startPlates: Math.min(c.startPlates, c.belt),
    kitchenSeconds: c.kitchen,
    kitchenRush: c.rush,
    plates,
    stackSizes,
    customers,
  };
}
