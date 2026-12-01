// The level flow over the level table: which level follows, which dishes a level brings for the first time (the
// new-dish card, SB-T08-Q9), which dishes the player has met (Collection, SB-T08-Q11). Pure; no Phaser.
import type { LevelDef } from '../core/level';
import type { DishId } from '../core/types';

/** The dishes a level uses (its plate list and its orders). */
export function dishesOf(l: LevelDef): Set<DishId> {
  return new Set<DishId>([...l.plates, ...l.customers.flat()]);
}

/** The id of the level after this one, or null after the last. */
export function levelAfter(levels: readonly LevelDef[], id: number): number | null {
  const i = levels.findIndex((l) => l.id === id);
  return i >= 0 && i + 1 < levels.length ? levels[i + 1].id : null;
}

/**
 * The dishes this level brings for the first time in play order. The first level's dishes are taught by the level
 * itself (its hint), so they get no card and count as met from the start.
 */
export function newDishesAt(levels: readonly LevelDef[], id: number): DishId[] {
  const i = levels.findIndex((l) => l.id === id);
  if (i <= 0) return [];
  const before = new Set<DishId>();
  for (let k = 0; k < i; k++) for (const d of dishesOf(levels[k])) before.add(d);
  return [...dishesOf(levels[i])].filter((d) => !before.has(d));
}

/**
 * The dishes met by a player whose next level is `id`: the first level's (met from the start) and every dish of the
 * levels before `id`; all of them once the last level is won (`finished`).
 */
export function metDishes(levels: readonly LevelDef[], id: number, finished = false): Set<DishId> {
  const out = new Set<DishId>(levels.length ? dishesOf(levels[0]) : []);
  for (const l of levels) {
    if (l.id === id && !finished) break;
    for (const d of dishesOf(l)) out.add(d);
  }
  return out;
}
