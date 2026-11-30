// SB-T07 probe 3: if the PLAYER picks which waiting customer takes a free seat (2 or 3 stand at the door with
// their orders showing), does that choice change who wins? Same levels and speed for every policy; plates are
// served and parked the same way throughout (a wanted plate first, any plate to the reserve on a crowded belt).
// Run: npx vitest run --config vitest.probe.config.ts tools/seat_probe.probe.ts --reporter=verbose
import { test } from 'vitest';
import type { LevelDef } from '../src/core/level';
import { RULES_BUILT, type RuleSet } from '../src/core/rules';
import { Sim } from '../src/core/sim';
import { TUNING } from '../src/core/tuning';
import type { Customer, DishId } from '../src/core/types';
import { BASE_CFG, genLevel, rng, type GenCfg } from './probe_gen';

type Pick = 'first' | 'best' | 'worst' | 'random';

/** Plates on the belt and in the reserve that no seated customer has a claim on, per dish. */
function spare(sim: Sim): Map<DishId, number> {
  const m = new Map<DishId, number>();
  const add = (d: DishId, n: number) => m.set(d, (m.get(d) ?? 0) + n);
  for (const p of sim.belt.slots) if (p) add(p.dish, 1);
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

/** The share of a customer's order that the spare plates cover. */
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

function choose(sim: Sim, pick: Pick, r: () => number): number {
  const pool = sim.customers.pool;
  if (pick === 'first' || pool.length === 1) return 0;
  if (pick === 'random') return Math.floor(r() * pool.length);
  const sp = spare(sim);
  const scores = pool.map((c) => cover(c, sp));
  let k = 0;
  for (let i = 1; i < pool.length; i++) if (pick === 'best' ? scores[i] > scores[k] : scores[i] < scores[k]) k = i;
  return k;
}

function tapChoice(sim: Sim, r: () => number): number | null {
  const occ = sim.belt.slots.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
  const w = occ.find((s) => sim.customers.seatNeeding(sim.belt.slots[s]!.dish) >= 0);
  if (w !== undefined) return w;
  const crowded = sim.belt.count >= sim.belt.spots - 1 || sim.kitchen.warning !== null;
  if (!crowded || sim.tray.freeSlot() < 0 || !occ.length) return null;
  return occ[Math.floor(r() * occ.length)];
}

function play(level: LevelDef, rules: RuleSet, pick: Pick, think: number, seed: number) {
  const sim = new Sim(level, TUNING, rules);
  const r = rng(seed);
  sim.tap(tapChoice(sim, r) ?? sim.belt.slots.findIndex(Boolean));
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t % think === 0) {
      // Seating and tapping share the bot's one action per look, so a seating choice costs the time of a tap.
      if (rules.seating === 'choice' && sim.customers.seats.includes(null) && sim.customers.pool.length) {
        sim.seat(choose(sim, pick, r));
      } else {
        const s = tapChoice(sim, r);
        if (s !== null) sim.tap(s);
      }
    }
    sim.step();
  }
  return { won: sim.phase === 'won', secs: sim.tick / 60 };
}

test('seating choice: does picking who sits change who wins', () => {
  const N = 200;
  const cols: [string, RuleSet, Pick][] = [
    ['as built (the queue seats itself)', RULES_BUILT, 'first'],
    ['2 shown, best fit', { ...RULES_BUILT, seating: 'choice', waitingShown: 2 }, 'best'],
    ['2 shown, random', { ...RULES_BUILT, seating: 'choice', waitingShown: 2 }, 'random'],
    ['2 shown, worst fit', { ...RULES_BUILT, seating: 'choice', waitingShown: 2 }, 'worst'],
    ['3 shown, best fit', { ...RULES_BUILT, seating: 'choice', waitingShown: 3 }, 'best'],
    ['3 shown, random', { ...RULES_BUILT, seating: 'choice', waitingShown: 3 }, 'random'],
    ['3 shown, worst fit', { ...RULES_BUILT, seating: 'choice', waitingShown: 3 }, 'worst'],
  ];
  const lines: string[] = [];
  const cfgs: [string, Partial<GenCfg>][] = [];
  for (const dishes of [4, 6])
    for (const junk of [0, 10, 15, 20])
      for (const [belt, tray] of [[12, 4], [8, 4], [8, 2], [6, 3]])
        cfgs.push([`dishes=${dishes} junk=${junk} belt=${belt} reserve=${tray}`, { dishes, disorder: 14, junk, tray, belt, startPlates: Math.min(6, belt - 2) }]);
  for (const [name, part] of cfgs) {
    const c = { ...BASE_CFG, ...part };
    const wins = cols.map(() => 0);
    const secs = cols.map(() => 0);
    for (let s = 1; s <= N; s++) {
      const level = genLevel(c, s * 7919);
      cols.forEach(([, rules, pick], i) => {
        const res = play(level, rules, pick, 20, s);
        if (res.won) {
          wins[i]++;
          secs[i] += res.secs;
        }
      });
    }
    lines.push(`${name} :: ${wins.map((w, i) => `${w}${w ? ' (' + (secs[i] / w).toFixed(0) + 's)' : ''}`).join(' / ')}`);
  }
  console.log('\nwins of ' + N + ' (mean seconds of a win). Columns:\n' + cols.map(([n], i) => `  ${i + 1}. ${n}`).join('\n'));
  console.log(lines.join('\n'));
}, 900000);
