// A level's data: everything that changes between levels. SB-T07's table and generator produce this shape.
import type { DishId, DropMod } from './types';

export interface LevelDef {
  /** Level number shown in the HUD. */
  id: number;
  /** Seats at the counter (at most 3). */
  seats: number;
  /** Tray slots on the counter. */
  traySlots: number;
  /** Plate spots on the belt. */
  beltSpots: number;
  /** Plates on the belt when the level opens (taken from the start of `plates`). */
  startPlates: number;
  /** Seconds between plates from the kitchen (the "kitchen rate"). */
  kitchenSeconds: number;
  /**
   * Optional catch-up: while the belt holds fewer than `below` plates, the next plate is ready within `seconds`
   * (the chef hurries when the belt runs low). Absent: the kitchen always runs at `kitchenSeconds`.
   */
  kitchenRush?: { below: number; seconds: number };
  /** The kitchen's plate list; it starts again from the top when it ends (SB-T06-Q2). */
  plates: DishId[];
  /**
   * Optional stacking (measured in SB-T07): how many plates from the list the chef sets down together, drop by
   * drop, starting again from the top like the list. The plates of one drop are stacked in list order, the last
   * on top; only the top plate of a stack can be tapped. Absent: one plate per drop.
   */
  stackSizes?: number[];
  /**
   * Optional blockers (rules section 4, SB-T14), one entry per drop, cycling with the drops like `stackSizes`:
   * 'lid' or 'frost' on the drop's top plate; 'pair' makes a drop of two plates a linked pair (side by side on one
   * board, in one spot) instead of a stack. Absent or null: a plain drop.
   */
  dropMods?: (DropMod | null)[];
  /** The customer queue, in arrival order; each entry is one customer's order (1 to 3 dishes). */
  customers: DishId[][];
  /** Optional Impatient customers (rules section 4): indexes in `customers`. */
  impatient?: number[];
  /** Seconds of patience of an Impatient customer; absent: `Tuning.patienceSeconds`. */
  patienceSeconds?: number;
  /** Every 5th level is Hard (rules section 5). */
  hard?: boolean;
  /**
   * The tap hint (rules section 5, SB-T06-Q14): wanted plates pulse and, after 2 s with no tap, a hand shows the
   * tap. 'firstMove' stops at the first tap; 'always' runs all level (teaching level L1). Absent: no hint.
   */
  hint?: 'firstMove' | 'always';
}

/** Problems that make a level unplayable; an empty list means the level is valid. */
export function validateLevel(l: LevelDef): string[] {
  const errs: string[] = [];
  if (l.seats < 1 || l.seats > 3) errs.push(`seats ${l.seats}: must be 1 to 3`);
  if (l.traySlots < 0) errs.push('traySlots below 0');
  if (l.beltSpots < 2) errs.push('beltSpots below 2');
  if (l.startPlates < 0 || l.startPlates > l.beltSpots) errs.push('startPlates outside 0..beltSpots');
  if (l.kitchenSeconds <= 0) errs.push('kitchenSeconds must be above 0');
  if (l.plates.length === 0) errs.push('plate list is empty');
  if (l.stackSizes && (l.stackSizes.length === 0 || l.stackSizes.some((n) => n < 1 || n > 3)))
    errs.push('stackSizes must be 1 to 3 each');
  if (l.customers.length === 0) errs.push('no customers');
  l.customers.forEach((o, i) => {
    if (o.length < 1 || o.length > 3) errs.push(`customer ${i}: order of ${o.length}, must be 1 to 3`);
  });
  const drops = l.stackSizes ?? l.plates.map(() => 1);
  l.dropMods?.forEach((m, i) => {
    if (m === 'pair' && drops[i % drops.length] !== 2) errs.push(`drop ${i}: a linked pair needs a drop of 2 plates`);
  });
  l.impatient?.forEach((i) => {
    if (i < 0 || i >= l.customers.length) errs.push(`impatient customer ${i}: no such customer`);
  });
  if (l.patienceSeconds !== undefined && l.patienceSeconds <= 0) errs.push('patienceSeconds must be above 0');
  const inList = new Set(l.plates);
  const wanted = new Set(l.customers.flat());
  for (const d of wanted) if (!inList.has(d)) errs.push(`dish ${d} is ordered but never comes from the kitchen`);
  return errs;
}
