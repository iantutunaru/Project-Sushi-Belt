// The seeded level generator (SB-T07, rules section 5 "Level making"). A table row and its seed give a LevelDef;
// the same row and seed always give the same level (SB-T07-Q35). The method is the one the SB-T07 probes measured
// (it reproduces round 2's levels plate for plate): the customers' orders are drawn first, the kitchen's list is
// every ordered dish in queue order with each plate moved later by up to `disorder` places, the plates nobody orders
// are put in at random places, then drops are paired into stacks of two.
import type { LevelDef } from './level';
import { rng } from './rng';
import type { DishId, DropMod } from './types';

/** The six dishes, in the order they enter play (rules section 8): a level with n dishes uses the first n. */
export const DISH_ORDER: readonly DishId[] = ['california', 'salmonNigiri', 'salmonAvocado', 'philadelphia', 'shrimpTempura', 'dragon'];

/** One row of the level table: the levers of SB-T07-Q31 and the seed. */
export interface LevelRow {
  /** The level number (shown in the HUD; the checker's bar depends on it). */
  id: number;
  /** The seed; the checker moves it on (seed + 1, ...) until the level passes the bar. */
  seed: number;
  /** Seats at the counter, 1 to 3 (a small trim). */
  seats: number;
  /**
   * Dishes in play, 1 to 6: every dish that shows on the belt. With `oneDishNobodyOrders` the last of them is the
   * dish nobody orders, so the customers order from one fewer (round 2's r2d: 6 dishes, 5 ordered).
   */
  dishes: number;
  /** Customers in the queue (the length lever). */
  customers: number;
  /** Each customer orders `order[0]` to `order[1]` dishes, 1 to 3 (the second length lever). */
  order: readonly [number, number];
  /** Plates nobody orders when they arrive (4 to 16 from level 6; the main difficulty lever, SB-T07-Q18). */
  plates: number;
  /**
   * The level rule "a dish nobody orders" (SB-T07-Q30): every plate nobody orders is of one dish that no customer
   * in the level orders. Absent: those plates are of random dishes in play, so some are ordered later.
   */
  oneDishNobodyOrders?: boolean;
  /** The share of the chef's drops that are a stack of two, 0 to 1. */
  stackShare: number;
  /** Plate spots on the belt (a small trim). */
  beltSpots: number;
  /** Reserve (tray) slots, 2 to 5 from level 6. */
  traySlots: number;
  /** Every 5th level from level 10 (SB-T07-Q39). */
  hard?: boolean;
  /** Teaching levels only: plates on the belt at the start. Default: 6, at most one less than the belt holds. */
  startPlates?: number;
  /** Teaching levels only: seconds between plates (L1's slow kitchen). Default: the fixed rate, 1.6 s. */
  kitchenSeconds?: number;
  /** Teaching levels only: the tap hint (rules section 5). */
  hint?: LevelDef['hint'];
  /** Blockers (rules section 4, SB-T14): frozen plates. */
  frozen?: number;
  /** Linked pairs (each takes two plates of the list as one drop). */
  pairs?: number;
  /** VIP customers (SB-T14-Q3). */
  vip?: number;
  /** A VIP's order size, 4 or 5; default 5. */
  vipOrder?: number;
}

/** Values that are fixed, not levers (SB-T07-Q31): the kitchen's rate, its catch-up and how far out of order it runs. */
export const FIXED = {
  kitchenSeconds: 1.6,
  kitchenRush: { below: 4, seconds: 0.6 },
  disorder: 14,
  startPlates: 6,
} as const;

/**
 * Everything the generator reads, levers and fixed values alike. The table's rows go through `generateLevel`;
 * the probes in `tools/` build a spec directly to move a fixed value.
 */
export interface GenSpec {
  /** Dishes in play (see `LevelRow.dishes`). */
  dishes: number;
  customers: number;
  minOrder: number;
  maxOrder: number;
  /** How far out of order the kitchen's list runs, in places (0: exactly the queue's order). */
  disorder: number;
  /** Plates nobody orders. */
  junk: number;
  /** 'oneDish': the rule "a dish nobody orders"; 'any' (default): random dishes in play. */
  junkMode?: 'any' | 'oneDish';
  stackShare: number;
  seats: number;
  tray: number;
  belt: number;
  startPlates: number;
  kitchen: number;
  rush?: { below: number; seconds: number };
  /** Blockers (see `LevelRow`); placed by their own random source, so a level without them is unchanged. */
  frozen?: number;
  pairs?: number;
  vip?: number;
  vipOrder?: number;
}

/** The seed of the blockers' own random source: a different stream from the level's, the same for the same seed. */
const blockerSeed = (seed: number) => (seed ^ 0x5bd1e995) >>> 0;

/**
 * Put a spec's drop blockers on a built level (SB-T14). Linked pairs first: a stack of two becomes a pair, or two
 * single drops in a row join into one; then frost, on the top plate of a drop that has no blocker yet. A drop
 * carries one blocker at most. Every pick is random from the blockers' own stream `r`, so the level's plates are
 * the ones `buildLevel` drew.
 */
function addBlockers(level: LevelDef, c: GenSpec, r: () => number) {
  const pickIndex = (n: number) => Math.floor(r() * n);
  if ((c.pairs ?? 0) + (c.frozen ?? 0) > 0) {
    const drops = (level.stackSizes ?? level.plates.map(() => 1)).map((n) => ({ n, mod: null as DropMod | null }));
    for (let k = 0; k < (c.pairs ?? 0); k++) {
      const cands = drops
        .map((d, i) => (d.mod === null && (d.n === 2 || (d.n === 1 && drops[i + 1]?.n === 1 && drops[i + 1].mod === null)) ? i : -1))
        .filter((i) => i >= 0);
      if (!cands.length) break;
      const i = cands[pickIndex(cands.length)];
      if (drops[i].n === 1) {
        drops.splice(i + 1, 1);
        drops[i].n = 2;
      }
      drops[i].mod = 'pair';
    }
    for (let k = 0; k < (c.frozen ?? 0); k++) {
      const cands = drops.map((d, i) => (d.mod === null ? i : -1)).filter((i) => i >= 0);
      if (!cands.length) break;
      drops[cands[pickIndex(cands.length)]].mod = 'frost';
    }
    level.stackSizes = drops.map((d) => d.n);
    level.dropMods = drops.map((d) => d.mod);
  }
}

/** Builds a level from a full spec. The order of the random draws is fixed: changing it moves every level. */
export function buildLevel(c: GenSpec, seed: number, id = 99): LevelDef {
  const r = rng(seed);
  const br = rng(blockerSeed(seed));
  const one = c.junkMode === 'oneDish';
  const ds = DISH_ORDER.slice(0, one ? c.dishes - 1 : c.dishes);
  const pick = () => ds[Math.floor(r() * ds.length)];
  const pickJunk = one ? () => DISH_ORDER[c.dishes - 1] : pick;
  const customers: DishId[][] = [];
  for (let i = 0; i < c.customers; i++) {
    const n = c.minOrder + Math.floor(r() * (c.maxOrder - c.minOrder + 1));
    customers.push(Array.from({ length: n }, pick));
  }
  // VIP customers (SB-T14-Q3): picked and their orders grown from the blockers' stream, before the kitchen's list is
  // built from the orders, so the list follows them; a level without VIPs draws exactly as before.
  let vip: number[] | undefined;
  if ((c.vip ?? 0) > 0) {
    const idx = customers.map((_, i) => i);
    vip = [];
    for (let k = 0; k < Math.min(c.vip!, idx.length); k++) vip.push(idx.splice(Math.floor(br() * idx.length), 1)[0]);
    vip.sort((a, b) => a - b);
    for (const i of vip) while (customers[i].length < (c.vipOrder ?? 5)) customers[i].push(ds[Math.floor(br() * ds.length)]);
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
  const level: LevelDef = {
    id,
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
  if (vip) level.vip = vip;
  addBlockers(level, c, br);
  return level;
}

/** The full spec of a table row: its levers plus the fixed values. */
export function rowSpec(row: LevelRow): GenSpec {
  return {
    dishes: row.dishes,
    customers: row.customers,
    minOrder: row.order[0],
    maxOrder: row.order[1],
    disorder: FIXED.disorder,
    junk: row.plates,
    junkMode: row.oneDishNobodyOrders ? 'oneDish' : 'any',
    stackShare: row.stackShare,
    seats: row.seats,
    tray: row.traySlots,
    belt: row.beltSpots,
    startPlates: row.startPlates ?? Math.min(FIXED.startPlates, row.beltSpots - 1),
    kitchen: row.kitchenSeconds ?? FIXED.kitchenSeconds,
    rush: { ...FIXED.kitchenRush },
    frozen: row.frozen,
    pairs: row.pairs,
    vip: row.vip,
    vipOrder: row.vipOrder,
  };
}

/** Problems with a row before it is generated; an empty list means the row is usable. */
export function validateRow(row: LevelRow): string[] {
  const errs: string[] = [];
  const ordered = row.oneDishNobodyOrders ? row.dishes - 1 : row.dishes;
  if (row.dishes < 1 || row.dishes > DISH_ORDER.length) errs.push(`dishes ${row.dishes}: must be 1 to ${DISH_ORDER.length}`);
  if (ordered < 1) errs.push('the rule "a dish nobody orders" needs at least 2 dishes');
  if (row.customers < 1) errs.push('no customers');
  if (row.order[0] < 1 || row.order[1] > 3 || row.order[0] > row.order[1]) errs.push(`order ${row.order.join(' to ')}: must be within 1 to 3`);
  if (row.plates < 0) errs.push('plates nobody orders below 0');
  if (row.oneDishNobodyOrders && row.plates < 1) errs.push('the rule "a dish nobody orders" needs plates nobody orders');
  if (row.stackShare < 0 || row.stackShare > 1) errs.push('stackShare outside 0..1');
  for (const k of ['frozen', 'pairs', 'vip'] as const) if ((row[k] ?? 0) < 0) errs.push(`${k} below 0`);
  if ((row.vip ?? 0) > row.customers) errs.push('more VIP customers than customers');
  if (row.vipOrder !== undefined && (row.vipOrder < 4 || row.vipOrder > 5)) errs.push('vipOrder must be 4 or 5');
  return errs;
}

/** The level of a table row, built from its seed (the game calls this when a level opens). */
export function generateLevel(row: LevelRow, seed = row.seed): LevelDef {
  const level = buildLevel(rowSpec(row), seed, row.id);
  if (row.hard) level.hard = true;
  if (row.hint) level.hint = row.hint;
  return level;
}
