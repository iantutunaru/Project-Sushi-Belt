// SB-T14 chat 4: round 2's R4 ("the game drags when I wait for the chef to put a dish down, because he waits for a free
// space on the belt"), the options measured on the 20-row table before the question round (the pattern of
// tools/t14r1_fixes.probe.ts). Each option is applied by patching the core for the run, so nothing in src/ changes.
// The sweeps ran on commit 04171b8's rule; since SB-T14-Q19 the core itself has cap4 and a 2.0 s kitchen, so `base`
// now measures the rule as built and the other options stack on it. Results: docs/research/chef-wait-options.md.
//   base     the rule as built (before SB-T14-Q19: the chef puts a plate only into the spot passing the drop point);
//   lap12    a faster belt, one lap in 12 s instead of 16 (frost 2 laps, so the thaw stays 24 s);
//   near1    the chef also reaches the spot just before and just after the drop point (a short slide);
//   near2    the same, two spots each way;
//   nearAll  the chef puts a plate into the nearest free spot anywhere on the belt;
//   rush2x   the belt runs at double speed while the chef holds a plate and a spot is free (a visible speed-up);
//   capN     the chef waits for the gap at most N seconds, then reaches the nearest free spot (cap2, cap4);
//   <option>@f  that option with the kitchen f times slower (the chef's interval x f; the catch-up below 4 plates
//            unchanged), to give back the pressure the wait gave: e.g. nearAll@1.5, near1@1.25.
// Per row: the checker with the row's own seed (which side fails), fresh runs (bot seeds 9001 on, as in the curve
// table): slower planner wins, careful star loss, tapping everything wins of 50; the length planner's time (1.0 s a
// look, the row's seed) and, over 20 of its runs, the share of the level the chef held a plate with a spot free, the
// share with nothing to send either (the wait R4 names), the share with nothing to send for any reason, the share of the
// planner's looks that found no move at all, and the share of the chef's waiting spent in waits longer than 4 s.
// Run one option: SB_VARIANT=near1 npx vitest run --config vitest.probe.config.ts tools/chef_wait_options.probe.ts --silent=false
import { test } from 'vitest';
import { Belt } from '../src/core/belt';
import { Kitchen } from '../src/core/kitchen';
import { CAREFUL_GAPS, LENGTH_TICKS, MASH_TICKS, planTap, playBot, SLOWER_GAPS } from '../src/core/bot';
import { checkLevel, lengthBand, slowerBand } from '../src/core/checker';
import { generateLevel } from '../src/core/generator';
import type { LevelDef } from '../src/core/level';
import { rng } from '../src/core/rng';
import { Sim } from '../src/core/sim';
import { TUNING, type Tuning } from '../src/core/tuning';
import { LEVEL_ROWS } from '../src/data/levels';

const RUNS = Number(process.env.SB_RUNS ?? 200);
const VARIANTS = (process.env.SB_VARIANT ?? 'base,lap12,near1,near2,nearAll,rush2x').split(',');
const pct = (n: number, of: number) => `${Math.round((100 * n) / of)}%`;

const origDrop = Belt.prototype.slotAtDrop;
const origStep = Sim.prototype.step;
const origKitchen = Kitchen.prototype.step;

/** Patch the core for one option; returns the tuning to use and an undo. */
function apply(variant: string): { tuning: Tuning; undo: () => void } {
  const undo = () => {
    Belt.prototype.slotAtDrop = origDrop;
    Sim.prototype.step = origStep;
    Kitchen.prototype.step = origKitchen;
  };
  undo();
  const [v, f] = variant.split('@');
  const factor = f ? Number(f) : 1;
  if (factor !== 1) {
    Kitchen.prototype.step = function (this: Kitchen, belt: Belt) {
      // The first drop and every drop after a placement wait interval x factor; a catch-up may shorten it.
      if (!(this as unknown as { slowed?: boolean }).slowed) {
        (this as unknown as { slowed?: boolean }).slowed = true;
        this.timer = Math.round(this.interval * factor);
      }
      const r = origKitchen.call(this, belt);
      if (r.kind === 'placed' || r.kind === 'pushed') this.timer = Math.round(this.interval * factor);
      return r;
    };
  }
  if (v === 'lap12') return { tuning: { ...TUNING, lapSeconds: 12, frostLaps: 2 }, undo };
  const cap = v.startsWith('cap') ? Number(v.slice(3)) * TUNING.ticksPerSecond : 0;
  const reach = v === 'near1' ? 1 : v === 'near2' ? 2 : v === 'nearAll' || cap ? 99 : 0;
  if (cap) {
    const inner = Kitchen.prototype.step;
    Kitchen.prototype.step = function (this: Kitchen, belt: Belt) {
      const k = this as unknown as { waited?: number };
      const waiting = !!this.readyStack && !belt.full && !!belt.slots[origDrop.call(belt)];
      k.waited = waiting ? (k.waited ?? 0) + 1 : 0;
      (belt as unknown as { reach?: boolean }).reach = k.waited >= cap;
      return inner.call(this, belt);
    };
  }
  if (reach) {
    Belt.prototype.slotAtDrop = function (this: Belt) {
      const d = origDrop.call(this);
      if (!this.slots[d]) return d;
      if (cap && !(this as unknown as { reach?: boolean }).reach) return d;
      const n = this.spots;
      for (let k = 1; k <= Math.min(reach, Math.floor(n / 2)); k++) {
        // d - 1 is the spot arriving next, d + 1 the one that just passed.
        for (const s of [(d - k + n) % n, (d + k) % n]) if (!this.slots[s]) return s;
      }
      return d;
    };
  }
  if (v === 'rush2x') {
    Sim.prototype.step = function (this: Sim) {
      origStep.call(this);
      if (this.phase === 'playing' && this.kitchen.readyStack && this.belt.count < this.belt.spots) this.belt.advance();
    };
  }
  return { tuning: TUNING, undo };
}

/** The length planner's run with the chef-wait counts (as tools/chef_wait.probe.ts). */
function waitRun(level: LevelDef, seed: number, tuning: Tuning) {
  const sim = new Sim(level, tuning);
  const r = rng(seed);
  let chef = 0;
  let idle = 0;
  let none = 0;
  let looks = 0;
  let empty = 0;
  let ep = 0;
  let long = 0;
  sim.tap(planTap(sim, 'plan', r) ?? sim.belt.slots.findIndex(Boolean));
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t % LENGTH_TICKS === 0) {
      const s = planTap(sim, 'plan', r);
      looks++;
      if (s !== null) sim.tap(s);
      else empty++;
    }
    const canServe = sim.belt.slots.some((p, s) => p && sim.preview(s) === 'serve');
    if (!canServe) none++;
    if (sim.kitchen.readyStack && sim.belt.count < sim.belt.spots) {
      chef++;
      ep++;
      if (!canServe) idle++;
    } else {
      if (ep > 4 * 60) long += ep;
      ep = 0;
    }
    sim.step();
  }
  if (ep > 4 * 60) long += ep;
  return { chef: chef / sim.tick, idle: idle / sim.tick, none: none / sim.tick, empty: empty / looks, long: chef ? long / chef : 0 };
}

test('chef wait options', () => {
  for (const v of VARIANTS) {
    const { tuning, undo } = apply(v);
    const lines = [
      `\n### ${v}\n`,
      '| Level | Checker, own seed | Slower won | Careful lost a star | Taps all won | Length (target) | Chef waits, nothing to send; nothing to send at all | Looks with no move | Chef waiting in waits over 4 s |',
      '|---|---|---|---|---|---|---|---|---|',
    ];
    let pass = 0;
    for (const row of LEVEL_ROWS) {
      const c = checkLevel(row, row.seed, { tuning });
      if (c.ok) pass++;
      const failed = c.sides.filter((s) => !s.ok).map((s) => `${s.name}: ${s.detail}`);
      const level = generateLevel(row);
      const seeds = Array.from({ length: RUNS }, (_, i) => 9001 + i);
      const slower = seeds.filter((s) => playBot(level, 'plan', SLOWER_GAPS, s, tuning).won).length;
      const lost = seeds.filter((s) => playBot(level, 'plan', CAREFUL_GAPS, s, tuning).strikes > 0).length;
      const mash = seeds.slice(0, 50).filter((s) => playBot(level, 'human', MASH_TICKS, s, tuning).won).length;
      const len = playBot(level, 'plan', LENGTH_TICKS, row.seed, tuning);
      const lb = lengthBand(row.id);
      const sb = slowerBand(row.id);
      const waits = Array.from({ length: 20 }, (_, i) => waitRun(level, 9001 + i, tuning));
      const avg = (k: 'chef' | 'idle' | 'none' | 'empty' | 'long') => waits.reduce((a, w) => a + w[k], 0) / waits.length;
      lines.push(
        `| ${row.id}${row.hard ? ' Hard' : ''} | ${c.ok ? 'passes' : failed.join('; ')} | ${pct(slower, RUNS)}${sb ? ` (${sb[0]} to ${sb[1]})` : ''} | ${pct(lost, RUNS)} | ${mash}/50 | ${len.won ? len.secs.toFixed(0) + ' s' : 'lost'}${lb ? ` (${lb[0]} to ${lb[1]})` : ''} | ${pct(avg('chef'), 1)}, ${pct(avg('idle'), 1)}; ${pct(avg('none'), 1)} | ${pct(avg('empty'), 1)} | ${pct(avg('long'), 1)} |`,
      );
    }
    lines.push(`\n${pass} of ${LEVEL_ROWS.length} rows pass with their own seed.`);
    console.log(lines.join('\n'));
    undo();
  }
}, 3600000);
