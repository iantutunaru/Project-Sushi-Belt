// The bots of SB-T07's digging probes: which plate to move when no top plate is wanted. Shared by
// tools/dig_probe.probe.ts and the later sweeps; SB-T07's checker bot moves into src/core/bot.ts.
import type { LevelDef } from '../src/core/level';
import { Sim } from '../src/core/sim';
import { TUNING, type Tuning } from '../src/core/tuning';
import type { DishId } from '../src/core/types';
import { rng } from './probe_gen';

export const UNKNOWN = 100;
/**
 * 'serveOnly' taps wanted plates and never moves anything else: the player who does not dig.
 * 'human' taps any top plate, wanted or not, also when the reserve is full: tapping everything as a person does
 * it (SB-T07 round 1). 'masher' is the older bot that still serves a wanted plate first.
 */
export type Park = 'plan' | 'planForced' | 'random' | 'worst' | 'masher' | 'human' | 'serveOnly';

/**
 * The user's speeds, from round 1's tap files (docs/sessions/SB-T07-r1.md). Measured: the gaps between the taps
 * of the one careful play (`dig6` play 2), in ticks; a bot given this list waits a gap drawn from it before
 * every look. Measured: 0.2 s between taps when tapping everything. Inferred: that a gap between taps is the time
 * a look takes (some of it was waiting for a plate), which makes the bot a little slower than the user.
 */
export const CAREFUL_GAPS: readonly number[] = [25, 50, 57, 11, 68, 30, 119, 127, 81, 269, 127, 120, 112, 32, 99, 30, 121, 28, 91, 62, 80, 64, 56, 217, 11, 96, 15, 141, 22, 275, 186, 19, 60, 38, 55, 103];
export const MASH_TICKS = 12;
/** Fail form A (the first countdown fails) with the 3 s countdown: the tuning of the probes recorded before SB-T07-Q23, Q29. */
export const FORM_A: Tuning = { ...TUNING, strikes: 1, overflowSeconds: 3 };
/** Ticks between looks: a fixed number, or a list to draw each wait from. */
export type Think = number | readonly number[];
export const slowed = (gaps: readonly number[], factor: number): number[] => gaps.map((g) => Math.round(g * factor));

const needs = (sim: Sim, d: DishId) => sim.customers.seatNeeding(d) >= 0;
const crowded = (sim: Sim) => sim.belt.count >= sim.belt.spots - 1 || sim.kitchen.warning !== null;

/** 0 when the customer at the door orders this dish (the only order showing beside the seats'), else unknown. */
function wait(sim: Sim, dish: DishId): number {
  return sim.customers.door?.order.includes(dish) ? 0 : UNKNOWN;
}

export function tapChoice(sim: Sim, park: Park, r: () => number): number | null {
  const { belt, tray } = sim;
  const occ = belt.slots.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
  if (park === 'human') return occ.length ? occ[Math.floor(r() * occ.length)] : null;
  const w = occ.find((s) => needs(sim, belt.slots[s]!.dish));
  if (w !== undefined) return w;
  if (park === 'serveOnly' || tray.freeSlot() < 0 || !occ.length) return null;
  const isCrowded = crowded(sim);
  if (park === 'masher') return occ[Math.floor(r() * occ.length)];
  if (park === 'random') return isCrowded ? occ[Math.floor(r() * occ.length)] : null;
  // What a move would uncover, and how soon the moved plate itself is wanted.
  const scored = occ.map((s) => {
    const below = belt.under[s][belt.under[s].length - 1];
    return { s, uncovers: !!below && needs(sim, below.dish), w: wait(sim, belt.slots[s]!.dish) };
  });
  const soonest = (a: typeof scored) => a.reduce((m, x) => (x.w < m.w ? x : m));
  const latest = (a: typeof scored) => a.reduce((m, x) => (x.w > m.w ? x : m));
  const digs = scored.filter((x) => x.uncovers);
  if (park === 'worst') {
    if (!isCrowded) return null;
    const blind = scored.filter((x) => !x.uncovers);
    return latest(blind.length ? blind : scored).s;
  }
  // 'plan' digs for a wanted plate as soon as it can, keeping one reserve slot back; 'planForced' only when crowded.
  if (digs.length && (isCrowded || (park === 'plan' && tray.used <= tray.slots.length - 2))) return soonest(digs).s;
  if (!isCrowded) return null;
  return soonest(scored).s;
}

export function play(level: LevelDef, park: Park, think: Think, seed: number, tuning: Tuning = TUNING) {
  const sim = new Sim(level, tuning);
  const r = rng(seed);
  let parks = 0;
  sim.on((e) => {
    if (e.type === 'plateSent' && e.flight.from.kind === 'belt' && e.flight.to.kind === 'tray') parks++;
  });
  let strikes = 0;
  sim.on((e) => {
    if (e.type === 'strike') strikes++;
  });
  const wait = () => (typeof think === 'number' ? think : think[Math.floor(r() * think.length)]);
  sim.tap(tapChoice(sim, park, r) ?? sim.belt.slots.findIndex(Boolean));
  let next = typeof think === 'number' ? 0 : wait();
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t >= next) {
      const s = tapChoice(sim, park, r);
      if (s !== null) sim.tap(s);
      next = t + wait();
    }
    sim.step();
  }
  return { won: sim.phase === 'won', secs: sim.tick / 60, parks, strikes };
}
