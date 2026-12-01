// SB-T14 chat 3: round 2, R4 ("the game drags when I wait for the chef to put a dish down, because he waits for a free
// space on the belt"). The chef puts a plate only into the spot passing the drop point (src/core/kitchen.ts), so a spot
// the player freed elsewhere takes up to a lap to arrive. Replays rounds t14r1 and t14r2 and measures, per play:
//   - chef waits: seconds the chef held a plate while some belt spot was free (the wait the drop rule causes);
//   - idle in them: of those, seconds with no plate on the belt the player could send to a customer (nothing to do);
//   - the same for the length planner (1.0 s a look) on the same level, 20 runs, for a bot comparison.
// Run: npx vitest run --config vitest.probe.config.ts tools/chef_wait.probe.ts --silent=false -t chef
import { test } from 'vitest';
import { LENGTH_TICKS, planTap } from '../src/core/bot';
import type { LevelDef } from '../src/core/level';
import { rng } from '../src/core/rng';
import { Sim } from '../src/core/sim';
import { TUNING } from '../src/core/tuning';
import { levelFor, loadPlays } from './tap_read.probe';

const TPS = TUNING.ticksPerSecond;

interface Wait { chef: number; idle: number; secs: number }

function measure(sim: Sim, w: Wait) {
  if (sim.phase !== 'playing') return;
  if (sim.kitchen.readyStack && sim.belt.count < sim.belt.spots) {
    w.chef++;
    const canServe = sim.belt.slots.some((_, s) => sim.belt.slots[s] && sim.preview(s) === 'serve');
    if (!canServe) w.idle++;
  }
}

function botWait(level: LevelDef, seed: number): Wait {
  const sim = new Sim(level);
  const r = rng(seed);
  const w = { chef: 0, idle: 0, secs: 0 };
  sim.tap(planTap(sim, 'plan', r) ?? sim.belt.slots.findIndex(Boolean));
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t % LENGTH_TICKS === 0) {
      const s = planTap(sim, 'plan', r);
      if (s !== null) sim.tap(s);
    }
    measure(sim, w);
    sim.step();
  }
  w.secs = sim.tick / TPS;
  return w;
}

test('chef waits, rounds t14r1 and t14r2', () => {
  const rows = ['| Round | Level | End | Length | Chef waits (free spot elsewhere) | Of them, nothing to serve | Bot 1.0 s: chef waits, nothing to serve |', '|---|---|---|---|---|---|---|'];
  for (const round of ['t14r1', 't14r2']) {
    for (const p of loadPlays(round).filter((x) => x.ok && x.f.taps.some((t) => t.touch))) {
      const level = levelFor(p.file, p.f)!.level;
      const sim = new Sim(level, TUNING);
      const w = { chef: 0, idle: 0, secs: 0 };
      let strikes = 0;
      sim.on((e) => {
        if (e.type === 'strike') strikes++;
      });
      for (const t of p.f.taps) {
        while (sim.tick < t.tick && sim.phase === 'playing') {
          measure(sim, w);
          sim.step();
        }
        if (t.slot >= 0) sim.tap(t.slot);
      }
      while (sim.phase === 'playing' && sim.tick < p.f.endTick) {
        measure(sim, w);
        sim.step();
      }
      const secs = p.f.endTick / TPS;
      const bots = Array.from({ length: 20 }, (_, i) => botWait(level, 9001 + i));
      const avg = (k: 'chef' | 'idle') => bots.reduce((a, b) => a + b[k] / TPS / b.secs, 0) / bots.length;
      const pc = (x: number) => `${Math.round(100 * x)}%`;
      rows.push(
        `| ${round} | ${level.id} | ${p.f.end}${strikes ? `, ${strikes} strike` : ''} | ${secs.toFixed(0)} s | ${(w.chef / TPS).toFixed(0)} s (${pc(w.chef / TPS / secs)}) | ${(w.idle / TPS).toFixed(0)} s (${pc(w.idle / TPS / secs)}) | ${pc(avg('chef'))}, ${pc(avg('idle'))} |`,
      );
    }
  }
  console.log('\n' + rows.join('\n'));
}, 600000);
