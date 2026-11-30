// SB-T07 probe 2: if the reserve is a STACK (only the top plate can go out), does the order of parking change who
// wins, and how far ahead must the player see to park well? Same levels and speed for every policy.
// Run: npx vitest run --config vitest.probe.config.ts tools/stack_probe.probe.ts --reporter=verbose
import { test } from 'vitest';
import type { LevelDef } from '../src/core/level';
import { RULES_BUILT, type RuleSet } from '../src/core/rules';
import { Sim } from '../src/core/sim';
import { TUNING } from '../src/core/tuning';
import type { DishId } from '../src/core/types';
import { BASE_CFG, genLevel, rng, type GenCfg } from './probe_gen';

type Policy = (sim: Sim, r: () => number) => number | null;
const UNKNOWN = 100;

const occupied = (sim: Sim) => sim.belt.slots.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
const isWanted = (sim: Sim, s: number) => sim.customers.seatNeeding(sim.belt.slots[s]!.dish) >= 0;
const crowded = (sim: Sim) => sim.belt.count >= sim.belt.spots - 1 || sim.kitchen.warning !== null;

/** How many customers ahead (0 = the door) first orders this dish, looking at `see` waiting customers. */
function wait(sim: Sim, dish: DishId, see: number): number {
  const door = sim.customers.door;
  if (!door) return UNKNOWN;
  const orders = sim.level.customers;
  for (let i = door.index; i < Math.min(orders.length, door.index + see); i++) if (orders[i].includes(dish)) return i - door.index;
  return UNKNOWN;
}

function topWait(sim: Sim, see: number): number {
  for (let t = sim.tray.slots.length - 1; t >= 0; t--) {
    const p = sim.tray.slots[t];
    if (p === null) continue;
    return p === 'inbound' ? -1 : wait(sim, p.dish, see);
  }
  return Infinity; // empty stack: anything may go first
}

/**
 * Serve a wanted plate first. Park only on a crowded belt (or always, for 'masher').
 * 'plan': keep the stack in order, the plate wanted soonest on top; when every choice buries the top, the least bad.
 * 'worst': the opposite. 'random': any unwanted plate.
 */
function policy(kind: 'plan' | 'worst' | 'random' | 'masher', see = UNKNOWN): Policy {
  return (sim, r) => {
    const occ = occupied(sim);
    const w = occ.find((s) => isWanted(sim, s));
    if (w !== undefined) return w;
    if (kind !== 'masher' && !crowded(sim)) return null;
    if (sim.tray.freeSlot() < 0) return null;
    const u = occ.filter((s) => !isWanted(sim, s));
    if (!u.length) return null;
    if (kind === 'random' || kind === 'masher') return u[Math.floor(r() * u.length)];
    const top = topWait(sim, see);
    const scored = u.map((s) => ({ s, w: wait(sim, sim.belt.slots[s]!.dish, see) }));
    const fits = scored.filter((x) => x.w <= top);
    const buries = scored.filter((x) => x.w > top);
    const max = (a: typeof scored) => a.reduce((m, x) => (x.w > m.w ? x : m));
    const min = (a: typeof scored) => a.reduce((m, x) => (x.w < m.w ? x : m));
    if (kind === 'plan') return (fits.length ? max(fits) : min(buries)).s;
    return (buries.length ? max(buries) : min(fits)).s;
  };
}

const POLICIES: [string, Policy][] = [
  ['plan, sees the whole queue', policy('plan')],
  ['plan, sees 3 ahead', policy('plan', 3)],
  ['plan, sees 2 ahead', policy('plan', 2)],
  ['plan, sees the door only', policy('plan', 1)],
  ['random, when crowded', policy('random')],
  ['worst order, when crowded', policy('worst')],
  ['tap everything', policy('masher')],
];

function play(level: LevelDef, rules: RuleSet, p: Policy, think: number, seed: number) {
  const sim = new Sim(level, TUNING, rules);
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

test('stack reserve: does the order of parking change who wins', () => {
  const N = 200;
  const lines: string[] = [];
  const cfgs: [string, Partial<GenCfg>][] = [];
  for (const dishes of [4, 6])
    for (const junk of [0, 5, 10, 15])
      for (const [belt, tray] of [[12, 4], [8, 4], [8, 3], [6, 3]])
        cfgs.push([`dishes=${dishes} junk=${junk} belt=${belt} stack=${tray}`, { dishes, disorder: 14, junk, tray, belt, startPlates: Math.min(6, belt - 2) }]);
  for (const [name, part] of cfgs) {
    const c = { ...BASE_CFG, ...part };
    const wins = POLICIES.map(() => 0);
    let slotsWins = 0;
    for (let s = 1; s <= N; s++) {
      const level = genLevel(c, s * 7919);
      POLICIES.forEach(([, p], i) => (wins[i] += play(level, { ...RULES_BUILT, reserve: 'stack' }, p, 20, s) ? 1 : 0));
      slotsWins += play(level, RULES_BUILT, POLICIES[0][1], 20, s) ? 1 : 0;
    }
    lines.push(`${name} :: as built ${slotsWins} :: stack: ${wins.join(' / ')}`);
  }
  console.log('\nwins of ' + N + '. "as built": today\'s reserve, any policy. Stack columns:\n' + POLICIES.map(([n], i) => `  ${i + 1}. ${n}`).join('\n'));
  console.log(lines.join('\n'));
}, 900000);
