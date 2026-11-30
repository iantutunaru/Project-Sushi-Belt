// The bots of SB-T07's digging probes: which plate to move when no top plate is wanted, and who to seat. Shared by
// tools/dig_probe.probe.ts and the later sweeps; chat 3 of SB-T07 moves the planner into src/core/bot.ts.
import type { LevelDef } from '../src/core/level';
import { type RuleSet } from '../src/core/rules';
import { Sim } from '../src/core/sim';
import { TUNING, type Tuning } from '../src/core/tuning';
import type { Customer, DishId } from '../src/core/types';
import { rng } from './probe_gen';

export const UNKNOWN = 100;
/** 'serveOnly' taps wanted plates and never moves anything else: the player who does not dig. */
export type Park = 'plan' | 'planForced' | 'random' | 'worst' | 'masher' | 'serveOnly';
export type Pick = 'first' | 'best' | 'random';

const needs = (sim: Sim, d: DishId) => sim.customers.seatNeeding(d) >= 0;
const crowded = (sim: Sim) => sim.belt.count >= sim.belt.spots - 1 || sim.kitchen.warning !== null;

/** How many customers ahead (0 = the first at the door) first orders this dish, among those whose orders show. */
function wait(sim: Sim, dish: DishId): number {
  const i = sim.customers.pool.findIndex((c) => c.order.includes(dish));
  return i < 0 ? UNKNOWN : i;
}

export function tapChoice(sim: Sim, park: Park, r: () => number): number | null {
  const { belt, tray } = sim;
  const occ = belt.slots.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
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

/** Plates in view that no seated customer has a claim on, per dish (tops, covered plates and the reserve). */
function spare(sim: Sim): Map<DishId, number> {
  const m = new Map<DishId, number>();
  const add = (d: DishId, n: number) => m.set(d, (m.get(d) ?? 0) + n);
  sim.belt.slots.forEach((p, s) => {
    if (p) add(p.dish, 1);
    for (const u of sim.belt.under[s]) add(u.dish, 1);
  });
  for (let t = 0; t < sim.tray.slots.length; t++) {
    const p = sim.tray.plateAt(t);
    if (p) add(p.dish, 1);
  }
  for (const c of sim.customers.seats) {
    if (!c || c.state !== 'ordering') continue;
    c.order.forEach((d, i) => {
      if (!c.delivered[i] && !c.inbound[i]) add(d, -1);
    });
  }
  return m;
}

function cover(c: Customer, sp: Map<DishId, number>): number {
  const left = new Map(sp);
  let hit = 0;
  for (const d of c.order) {
    const n = left.get(d) ?? 0;
    if (n > 0) {
      hit++;
      left.set(d, n - 1);
    }
  }
  return hit / c.order.length;
}

export function seatChoice(sim: Sim, pick: Pick, r: () => number): number {
  const pool = sim.customers.pool;
  if (pick === 'first' || pool.length === 1) return 0;
  if (pick === 'random') return Math.floor(r() * pool.length);
  const sp = spare(sim);
  let k = 0;
  let best = cover(pool[0], sp);
  for (let i = 1; i < pool.length; i++) {
    const c = cover(pool[i], sp);
    if (c > best) [k, best] = [i, c];
  }
  return k;
}

export function play(level: LevelDef, rules: RuleSet, park: Park, pick: Pick, think: number, seed: number, tuning: Tuning = TUNING) {
  const sim = new Sim(level, tuning, rules);
  const r = rng(seed);
  let parks = 0;
  sim.on((e) => {
    if (e.type === 'plateSent' && e.flight.from.kind === 'belt' && e.flight.to.kind === 'tray') parks++;
  });
  sim.tap(tapChoice(sim, park, r) ?? sim.belt.slots.findIndex(Boolean));
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t % think === 0) {
      if (rules.seating === 'choice' && sim.customers.seats.includes(null) && sim.customers.pool.length) {
        sim.seat(seatChoice(sim, pick, r));
      } else {
        const s = tapChoice(sim, park, r);
        if (s !== null) sim.tap(s);
      }
    }
    sim.step();
  }
  return { won: sim.phase === 'won', secs: sim.tick / 60, parks };
}
