// Difficulty probe: do the level levers of docs/design/rules.md section 5 make a level harder under the current
// rules, and does careful play beat "tap everything"? Plays generated levels with four simple bots on the rules
// core (no Phaser). Run: npm run probe. Results of 2026-11-30: docs/research/difficulty-probe.md.
// Not part of npm test (vitest.probe.config.ts). SB-T07 grows its generator and checker from the findings, not
// from this file's throwaway generator.
import { test } from 'vitest';
import { chooseTap } from '../src/core/bot';
import type { LevelDef } from '../src/core/level';
import { Sim } from '../src/core/sim';
import { TUNING } from '../src/core/tuning';
import type { DishId } from '../src/core/types';

const ALL: DishId[] = ['california', 'salmonNigiri', 'salmonAvocado', 'philadelphia', 'shrimpTempura', 'dragon'];

/** mulberry32: a small seeded random number generator, so every run gives the same levels. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Cfg {
  dishes: number;
  /** Seconds between plates from the kitchen. */
  kitchen: number;
  maxOrder: number;
  /**
   * 'uniform': the kitchen's list is 60 random dishes, unrelated to the orders.
   * A number: the list is the ordered dishes in queue order, shuffled within a window of 6, plus this fraction of
   * random extra plates nobody ordered (the surplus).
   */
  supply: 'uniform' | number;
  tray: number;
  customers: number;
}

function makeLevel(c: Cfg, seed: number): LevelDef {
  const r = rng(seed);
  const ds = ALL.slice(0, c.dishes);
  const pick = () => ds[Math.floor(r() * ds.length)];
  const customers: DishId[][] = [];
  for (let i = 0; i < c.customers; i++) {
    const n = 1 + Math.floor(r() * c.maxOrder);
    customers.push(Array.from({ length: n }, pick));
  }
  let plates: DishId[];
  if (c.supply === 'uniform') {
    plates = Array.from({ length: 60 }, pick);
  } else {
    plates = [];
    for (const d of customers.flat()) {
      plates.push(d);
      if (r() < c.supply) plates.push(pick());
    }
    for (let i = 0; i < plates.length; i++) {
      const j = Math.min(plates.length - 1, i + Math.floor(r() * 6));
      [plates[i], plates[j]] = [plates[j], plates[i]];
    }
  }
  for (const d of ds) if (!plates.includes(d)) plates.push(d);
  return {
    id: 99,
    seats: 3,
    traySlots: c.tray,
    beltSpots: 12,
    startPlates: 6,
    kitchenSeconds: c.kitchen,
    kitchenRush: { below: 4, seconds: 0.6 },
    plates,
    customers,
  };
}

type Bot = (sim: Sim) => number | null;

/** "Tap everything": a wanted plate if there is one, else any plate (the tray takes it or the tap is refused). */
const masher: Bot = (sim) => {
  const { belt, customers } = sim;
  for (let s = 0; s < belt.spots; s++) {
    const p = belt.slots[s];
    if (p && customers.seatNeeding(p.dish) >= 0) return s;
  }
  for (let s = 0; s < belt.spots; s++) if (belt.slots[s]) return s;
  return null;
};

/** No reading at all: the first plate in belt order, wanted or not. */
const blind: Bot = (sim) => {
  for (let s = 0; s < sim.belt.spots; s++) if (sim.belt.slots[s]) return s;
  return null;
};

/** Only wanted plates; never uses the tray by choice. */
const wantedOnly: Bot = (sim) => {
  const { belt, customers } = sim;
  for (let s = 0; s < belt.spots; s++) {
    const p = belt.slots[s];
    if (p && customers.seatNeeding(p.dish) >= 0) return s;
  }
  return null;
};

/** `careful` is src/core/bot.ts: wanted plates first, the tray only near overflow, the door customer's dish first. */
const BOTS: [string, Bot][] = [
  ['careful', chooseTap],
  ['masher', masher],
  ['blind', blind],
  ['wantedOnly', wantedOnly],
];

/** One look and at most one tap every `think` ticks (the bot's reaction time). */
function play(level: LevelDef, bot: Bot, think: number) {
  // Fail form A and a 3 s countdown, as when this probe's results were recorded (SB-T07-Q23, Q29 changed both).
  const sim = new Sim(level, { ...TUNING, strikes: 1, overflowSeconds: 3 });
  sim.tap(bot(sim) ?? sim.belt.slots.findIndex(Boolean));
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t % think === 0) {
      const s = bot(sim);
      if (s !== null) sim.tap(s);
    }
    sim.step();
  }
  return { won: sim.phase === 'won', secs: sim.tick / 60 };
}

/** Win rate and mean winning time per bot over `seeds` generated levels. */
function row(c: Cfg, think: number, seeds = 40) {
  return BOTS.map(([name, bot]) => {
    let wins = 0;
    let secs = 0;
    for (let s = 1; s <= seeds; s++) {
      const r = play(makeLevel(c, s * 7919), bot, think);
      if (r.won) {
        wins++;
        secs += r.secs;
      }
    }
    return `${name} ${Math.round((100 * wins) / seeds)}%${wins ? ' ' + (secs / wins).toFixed(0) + 's' : ''}`;
  }).join(' | ');
}

test('sweep A: supply, dishes, kitchen rate, a fast player', () => {
  const lines: string[] = [];
  for (const supply of ['uniform', 0, 0.25, 0.5] as const)
    for (const dishes of [3, 4, 6])
      for (const kitchen of [1.6, 1.1, 0.8])
        for (const think of [20, 45]) {
          const c: Cfg = { dishes, kitchen, maxOrder: 3, supply, tray: 4, customers: 20 };
          lines.push(`supply=${supply} dishes=${dishes} kitchen=${kitchen} react=${(think / 60).toFixed(2)}s :: ${row(c, think)}`);
        }
  console.log('\n' + lines.join('\n'));
}, 600000);

test('sweep B: a slow player, kitchen rate, tray size (surplus 0.25)', () => {
  const lines: string[] = [];
  for (const tray of [4, 2])
    for (const dishes of [4, 6])
      for (const kitchen of [1.6, 1.1, 0.8, 0.6])
        for (const think of [60, 90, 120]) {
          const c: Cfg = { dishes, kitchen, maxOrder: 3, supply: 0.25, tray, customers: 20 };
          lines.push(`tray=${tray} dishes=${dishes} kitchen=${kitchen} react=${(think / 60).toFixed(2)}s :: ${row(c, think)}`);
        }
  console.log('\n' + lines.join('\n'));
}, 600000);
