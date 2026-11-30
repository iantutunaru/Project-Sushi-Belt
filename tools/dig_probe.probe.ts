// SB-T07 probe 4: "digging". Some of the chef's drops are a stack of two plates; only the top can be tapped, so a
// wanted plate under an unwanted one is reached by moving the top to a customer or into the reserve. Does the
// choice of which plates to move change who wins? Alone, and together with the player picking who sits.
// Run: npx vitest run --config vitest.probe.config.ts tools/dig_probe.probe.ts --reporter=verbose
import { test } from 'vitest';
import type { LevelDef } from '../src/core/level';
import { RULES_BUILT, type RuleSet } from '../src/core/rules';
import { Sim } from '../src/core/sim';
import { TUNING } from '../src/core/tuning';
import type { Customer, DishId } from '../src/core/types';
import { BASE_CFG, genLevel, rng, type GenCfg } from './probe_gen';

const UNKNOWN = 100;
type Park = 'plan' | 'planForced' | 'random' | 'worst' | 'masher';
type Pick = 'first' | 'best' | 'random';

const needs = (sim: Sim, d: DishId) => sim.customers.seatNeeding(d) >= 0;
const crowded = (sim: Sim) => sim.belt.count >= sim.belt.spots - 1 || sim.kitchen.warning !== null;

/** How many customers ahead (0 = the first at the door) first orders this dish, among those whose orders show. */
function wait(sim: Sim, dish: DishId): number {
  const i = sim.customers.pool.findIndex((c) => c.order.includes(dish));
  return i < 0 ? UNKNOWN : i;
}

function tapChoice(sim: Sim, park: Park, r: () => number): number | null {
  const { belt, tray } = sim;
  const occ = belt.slots.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
  const w = occ.find((s) => needs(sim, belt.slots[s]!.dish));
  if (w !== undefined) return w;
  if (tray.freeSlot() < 0 || !occ.length) return null;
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

function seatChoice(sim: Sim, pick: Pick, r: () => number): number {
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

function play(level: LevelDef, rules: RuleSet, park: Park, pick: Pick, think: number, seed: number) {
  const sim = new Sim(level, TUNING, rules);
  const r = rng(seed);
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
  return { won: sim.phase === 'won', secs: sim.tick / 60 };
}

const CHOICE3: RuleSet = { ...RULES_BUILT, seating: 'choice', waitingShown: 3 };
const SEE3: RuleSet = { ...RULES_BUILT, waitingShown: 3 };
const COLS: [string, RuleSet, Park, Pick][] = [
  ['plan: digs for wanted plates', RULES_BUILT, 'plan', 'first'],
  ['plan, digs only on a crowded belt', RULES_BUILT, 'planForced', 'first'],
  ['random move, on a crowded belt', RULES_BUILT, 'random', 'first'],
  ['worst move, on a crowded belt', RULES_BUILT, 'worst', 'first'],
  ['tap everything', RULES_BUILT, 'masher', 'first'],
  ['plan, 3 orders showing at the door (queue seats itself)', SEE3, 'plan', 'first'],
  ['plan + picks who sits (3 shown, best fit)', CHOICE3, 'plan', 'best'],
  ['random move + random seating (3 shown)', CHOICE3, 'random', 'random'],
];

function sweep(title: string, cfgs: [string, Partial<GenCfg>][], N = 200) {
  const lines: string[] = [];
  for (const [name, part] of cfgs) {
    const c = { ...BASE_CFG, ...part };
    const wins = COLS.map(() => 0);
    const secs = COLS.map(() => 0);
    for (let s = 1; s <= N; s++) {
      const level = genLevel(c, s * 7919);
      COLS.forEach(([, rules, park, pick], i) => {
        const res = play(level, rules, park, pick, 20, s);
        if (res.won) {
          wins[i]++;
          secs[i] += res.secs;
        }
      });
    }
    lines.push(`${name} :: ${wins.map((w, i) => `${w}${w ? ' (' + (secs[i] / w).toFixed(0) + 's)' : ''}`).join(' / ')}`);
  }
  console.log(`\n${title}: wins of ${N} (mean seconds of a win). Columns:\n` + COLS.map(([n], i) => `  ${i + 1}. ${n}`).join('\n'));
  console.log(lines.join('\n'));
}

test('digging: does the choice of which plate to move change who wins', () => {
  const cfgs: [string, Partial<GenCfg>][] = [];
  for (const dishes of [4, 6])
    for (const stackShare of [0.5, 1])
      for (const junk of [0, 5, 10])
        for (const [belt, tray] of [[12, 4], [8, 4], [8, 3], [6, 3]])
          cfgs.push([`dishes=${dishes} stacks=${stackShare} junk=${junk} belt=${belt} reserve=${tray}`, { dishes, stackShare, disorder: 14, junk, tray, belt, startPlates: Math.min(6, belt - 2) }]);
  sweep('DIG', cfgs);
}, 900000);
