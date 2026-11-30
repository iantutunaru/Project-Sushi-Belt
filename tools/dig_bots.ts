// The bots of SB-T07's digging probes. The checker's players (the planner, the player who never digs, tapping
// everything) and the user's speeds live in src/core/bot.ts; this file adds the probe-only variants and keeps the
// names the probes were written with.
import { CAREFUL_GAPS, MASH_TICKS, planTap, playWith, slowed, type Think } from '../src/core/bot';
import type { LevelDef } from '../src/core/level';
import type { Sim } from '../src/core/sim';
import { TUNING, type Tuning } from '../src/core/tuning';
import type { Rng } from '../src/core/rng';
import type { DishId } from '../src/core/types';

export { CAREFUL_GAPS, MASH_TICKS, slowed, type Think };
export const UNKNOWN = 100;
/**
 * 'plan', 'planForced', 'serveOnly' and 'human' are the core's (`planTap`). Probe-only: 'random' parks a random
 * plate when crowded, 'worst' parks the plate wanted latest, 'masher' is the older bot that serves a wanted plate
 * first and else taps any plate.
 */
export type Park = 'plan' | 'planForced' | 'random' | 'worst' | 'masher' | 'human' | 'serveOnly';
/** Fail form A (the first countdown fails) with the 3 s countdown: the tuning of the probes recorded before SB-T07-Q23, Q29. */
export const FORM_A: Tuning = { ...TUNING, strikes: 1, overflowSeconds: 3 };

const needs = (sim: Sim, d: DishId) => sim.customers.seatNeeding(d) >= 0;
const crowded = (sim: Sim) => sim.belt.count >= sim.belt.spots - 1 || sim.kitchen.warning !== null;
const wait = (sim: Sim, dish: DishId) => (sim.customers.door?.order.includes(dish) ? 0 : UNKNOWN);

export function tapChoice(sim: Sim, park: Park, r: Rng): number | null {
  if (park === 'plan' || park === 'planForced' || park === 'serveOnly' || park === 'human') return planTap(sim, park, r);
  const { belt, tray } = sim;
  const occ = belt.slots.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
  const w = occ.find((s) => needs(sim, belt.slots[s]!.dish));
  if (w !== undefined) return w;
  if (tray.freeSlot() < 0 || !occ.length) return null;
  const isCrowded = crowded(sim);
  if (park === 'masher') return occ[Math.floor(r() * occ.length)];
  if (park === 'random') return isCrowded ? occ[Math.floor(r() * occ.length)] : null;
  // 'worst': when crowded, park the plate that uncovers nothing and is wanted latest.
  if (!isCrowded) return null;
  const scored = occ.map((s) => {
    const below = belt.under[s][belt.under[s].length - 1];
    return { s, uncovers: !!below && needs(sim, below.dish), w: wait(sim, belt.slots[s]!.dish) };
  });
  const blind = scored.filter((x) => !x.uncovers);
  return (blind.length ? blind : scored).reduce((m, x) => (x.w > m.w ? x : m)).s;
}

export function play(level: LevelDef, park: Park, think: Think, seed: number, tuning: Tuning = TUNING) {
  return playWith(level, (sim, r) => tapChoice(sim, park, r), think, seed, tuning);
}
