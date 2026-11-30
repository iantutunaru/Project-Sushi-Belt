// SB-T07 chat 4, after round 2: how close each round 2 level runs to a full belt, for the user's plays and for
// the bots. The user (a careful player who never lost a star) said r2a and r2b felt closer than r2c and r2d,
// while the bots' share for tapping everything ranks them the other way. Is "time on a crowded belt" the
// difficulty a planner feels?
// Per play: seconds the belt was full, seconds it had at most one free spot, seconds the reserve was full, the
// lowest number of free spots, the play's length. Bots: the careful planner at the user's round 1 gaps, and the
// planner at the user's round 2 serve speed (a look every 0.75 s), 20 runs each.
// Run: npx vitest run --config vitest.probe.config.ts tools/round2_pressure.probe.ts --reporter=verbose
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'vitest';
import type { TapFile } from '../src/analytics/tapFile';
import { Sim } from '../src/core/sim';
import { TUNING, type Tuning } from '../src/core/tuning';
import { ROUND_LEVELS } from '../src/data/roundLevels';
import { CAREFUL_GAPS, tapChoice, type Think } from './dig_bots';
import { rng } from './probe_gen';

const DIR = resolve(import.meta.dirname, '../docs/sessions/taps');
const LEVELS = ['r2a', 'r2b', 'r2c', 'r2d'];

interface Pressure {
  secs: number;
  full: number;
  nearFull: number;
  reserveFull: number;
  minFree: number;
  won: boolean;
}

function meter(sim: Sim) {
  const p = { full: 0, nearFull: 0, reserveFull: 0, minFree: sim.belt.spots };
  return {
    p,
    tick() {
      const free = sim.belt.spots - sim.belt.count;
      if (free === 0) p.full++;
      if (free <= 1) p.nearFull++;
      if (sim.tray.freeSlot() < 0) p.reserveFull++;
      p.minFree = Math.min(p.minFree, free);
    },
  };
}

const done = (sim: Sim, m: ReturnType<typeof meter>): Pressure => ({
  secs: sim.tick / 60,
  full: m.p.full / 60,
  nearFull: m.p.nearFull / 60,
  reserveFull: m.p.reserveFull / 60,
  minFree: m.p.minFree,
  won: sim.phase === 'won',
});

function replay(f: TapFile): Pressure {
  const rl = ROUND_LEVELS[f.level];
  const sim = new Sim(rl.level, { ...TUNING, ...rl.tuning });
  const m = meter(sim);
  for (const t of f.taps) {
    while (sim.tick < t.tick && sim.phase === 'playing') {
      sim.step();
      m.tick();
    }
    if (t.slot >= 0) sim.tap(t.slot);
  }
  while (sim.phase === 'playing' && sim.tick < f.endTick) {
    sim.step();
    m.tick();
  }
  return done(sim, m);
}

function bot(key: string, think: Think, seed: number): Pressure {
  const rl = ROUND_LEVELS[key];
  const tuning: Tuning = { ...TUNING, ...rl.tuning };
  const sim = new Sim(rl.level, tuning);
  const m = meter(sim);
  const r = rng(seed);
  const wait = () => (typeof think === 'number' ? think : think[Math.floor(r() * think.length)]);
  sim.tap(tapChoice(sim, 'plan', r) ?? sim.belt.slots.findIndex(Boolean));
  let next = wait();
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t >= next) {
      const s = tapChoice(sim, 'plan', r);
      if (s !== null) sim.tap(s);
      next = t + wait();
    }
    sim.step();
    m.tick();
  }
  return done(sim, m);
}

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const fmt = (ps: Pressure[]) =>
  `wins ${ps.filter((p) => p.won).length}/${ps.length}, length ${avg(ps.map((p) => p.secs)).toFixed(0)} s, belt full ${avg(ps.map((p) => p.full)).toFixed(1)} s, ` +
  `at most one spot free ${avg(ps.map((p) => p.nearFull)).toFixed(1)} s (${((100 * avg(ps.map((p) => p.nearFull))) / avg(ps.map((p) => p.secs))).toFixed(0)}% of the play), ` +
  `reserve full ${avg(ps.map((p) => p.reserveFull)).toFixed(1)} s, fewest free spots ${Math.min(...ps.map((p) => p.minFree))}`;

test('round 2 pressure: the user and the bots', () => {
  const files = readdirSync(DIR).filter((n) => n.includes('_r2_') && n.endsWith('.json'));
  const out: string[] = ['', 'ROUND 2 PRESSURE (averages per play)'];
  for (const key of LEVELS) {
    const plays = files.map((n) => JSON.parse(readFileSync(resolve(DIR, n), 'utf8')) as TapFile).filter((f) => f.level === key);
    out.push(`${key}: user (${plays.length} plays) ${fmt(plays.map(replay))}`);
    out.push(`     careful bot, round 1 gaps (20 runs): ${fmt(Array.from({ length: 20 }, (_, i) => bot(key, CAREFUL_GAPS, i + 1)))}`);
    out.push(`     planner, a look every 0.75 s (20 runs): ${fmt(Array.from({ length: 20 }, (_, i) => bot(key, 45, i + 1)))}`);
  }
  console.log(out.join('\n'));
}, 600000);
