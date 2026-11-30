// SB-T07 probe 1: under the rules as built, does it matter WHICH plates the player parks in the reserve (tray)?
// Five parking policies play the same levels at the same speed; the probe counts the levels on which any two
// policies end differently. Run: npx vitest run --config vitest.probe.config.ts tools/reserve_probe.probe.ts
import { test } from 'vitest';
import type { LevelDef } from '../src/core/level';
import { Sim } from '../src/core/sim';
import { TUNING } from '../src/core/tuning';
import type { DishId } from '../src/core/types';
import { BASE_CFG, genLevel, rng, type GenCfg } from './probe_gen';

type Policy = (sim: Sim, r: () => number) => number | null;

const occupied = (sim: Sim) => sim.belt.slots.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
const wanted = (sim: Sim) => occupied(sim).filter((s) => sim.customers.seatNeeding(sim.belt.slots[s]!.dish) >= 0);
const unwanted = (sim: Sim) => occupied(sim).filter((s) => sim.customers.seatNeeding(sim.belt.slots[s]!.dish) < 0);
const crowded = (sim: Sim) => sim.belt.count >= sim.belt.spots - 1 || sim.kitchen.warning !== null;

/** How many customers ahead (0 = the door) first orders this dish; Infinity when nobody waiting does. */
function waitFor(sim: Sim, dish: DishId): number {
  const door = sim.customers.door;
  if (!door) return Infinity;
  const orders = sim.level.customers;
  for (let i = door.index; i < orders.length; i++) if (orders[i].includes(dish)) return i - door.index;
  return Infinity;
}

/** Serve a wanted plate first; otherwise park by the given rule, either only on a crowded belt or always. */
function policy(park: 'door' | 'random' | 'soonest' | 'latest', when: 'crowded' | 'always'): Policy {
  return (sim, r) => {
    const w = wanted(sim);
    if (w.length) return w[0];
    if (when === 'crowded' && !crowded(sim)) return null;
    if (sim.tray.freeSlot() < 0) return null;
    const u = unwanted(sim);
    if (!u.length) return null;
    if (park === 'random') return u[Math.floor(r() * u.length)];
    if (park === 'door') {
      const door = sim.customers.door;
      return u.find((s) => door?.order.includes(sim.belt.slots[s]!.dish)) ?? u[0];
    }
    const scored = u.map((s) => ({ s, wait: waitFor(sim, sim.belt.slots[s]!.dish) }));
    scored.sort((a, b) => (park === 'soonest' ? a.wait - b.wait : b.wait - a.wait));
    return scored[0].s;
  };
}

const POLICIES: [string, Policy][] = [
  ['door first, when crowded', policy('door', 'crowded')],
  ['random, when crowded', policy('random', 'crowded')],
  ['wanted soonest (sees the whole queue), when crowded', policy('soonest', 'crowded')],
  ['wanted LATEST (the worst choice), when crowded', policy('latest', 'crowded')],
  ['random, at every chance (tap everything)', policy('random', 'always')],
];

function play(level: LevelDef, p: Policy, think: number, seed: number) {
  // Fail form A and a 3 s countdown, as when this probe's results were recorded (SB-T07-Q23, Q29 changed both).
  const sim = new Sim(level, { ...TUNING, strikes: 1, overflowSeconds: 3 });
  const r = rng(seed);
  sim.tap(p(sim, r) ?? sim.belt.slots.findIndex(Boolean));
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t % think === 0) {
      const s = p(sim, r);
      if (s !== null) sim.tap(s);
    }
    sim.step();
  }
  return sim.phase === 'won';
}

test('does the parking choice change who wins (rules as built)', () => {
  const lines: string[] = [];
  const N = 200;
  const cfgs: [string, Partial<GenCfg>][] = [];
  // Sweep 1: the supply levers at the built belt (12) and reserve (4, 2). Sweep 2: levels that can be lost
  // (many plates nobody orders, a short belt), where a choice would have room to show.
  for (const dishes of [4, 6])
    for (const disorder of [6, 24])
      for (const junk of [0, 10])
        for (const tray of [4, 2]) cfgs.push([`dishes=${dishes} disorder=${disorder} junk=${junk} tray=${tray} belt=12`, { dishes, disorder, junk, tray }]);
  for (const dishes of [4, 6])
    for (const junk of [15, 20, 30])
      for (const [belt, tray] of [[12, 4], [8, 4], [8, 2], [6, 3]])
        cfgs.push([`dishes=${dishes} disorder=14 junk=${junk} tray=${tray} belt=${belt}`, { dishes, disorder: 14, junk, tray, belt, startPlates: Math.min(6, belt - 2) }]);
  let differAll = 0;
  let levelsAll = 0;
  for (const [name, part] of cfgs) {
    const c = { ...BASE_CFG, ...part };
    const wins = POLICIES.map(() => 0);
    let differ = 0;
    for (let s = 1; s <= N; s++) {
      const level = genLevel(c, s * 7919);
      const res = POLICIES.map(([, p]) => play(level, p, 20, s));
      res.forEach((w, i) => (wins[i] += w ? 1 : 0));
      if (res.some((w) => w !== res[0])) differ++;
    }
    differAll += differ;
    levelsAll += N;
    lines.push(`${name} :: wins of ${N}: ${wins.join(' / ')} :: levels where policies differ: ${differ}`);
  }
  console.log('\npolicies, in column order:\n' + POLICIES.map(([n], i) => `  ${i + 1}. ${n}`).join('\n'));
  console.log(lines.join('\n'));
  console.log(`\nTOTAL: policies differ on ${differAll} of ${levelsAll} levels`);
}, 900000);
