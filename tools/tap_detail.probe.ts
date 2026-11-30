// SB-T07 chat 3: a closer read of a guided round's tap files than tools/tap_read.probe.ts gives. Per play: how
// fast the player tapped (all taps, and taps that moved a plate), how full the reserve ran, what every move to
// the reserve was, and for a lost play the board at the fail. Then the bots on the same round levels, with a
// "human masher" (taps any top plate, no preference for a wanted one, at the tap rate measured here), so the
// bots' verdict on a level can be set against what the user's own careless play did on it.
// Run: npx vitest run --config vitest.probe.config.ts tools/tap_detail.probe.ts --reporter=verbose
// Env: SB_ROUND=<name> reads only that round's files.
import { test } from 'vitest';
import { RULES_BUILT } from '../src/core/rules';
import { Sim } from '../src/core/sim';
import { TUNING } from '../src/core/tuning';
import { ROUND_LEVELS } from '../src/data/roundLevels';
import { play, type Park } from './dig_bots';
import { rng } from './probe_gen';
import { loadPlays, quantiles } from './tap_read.probe';

const TPS = TUNING.ticksPerSecond;
const short: Record<string, string> = { california: 'C', salmonNigiri: 'N', salmonAvocado: 'A', philadelphia: 'P', shrimpTempura: 'T', dragon: 'D' };
const sh = (d: string | undefined | null) => (d ? short[d] : '.');

function board(sim: Sim): string {
  const belt = sim.belt.slots.map((p, s) => (p ? `${sh(p.dish)}${sim.belt.under[s].length ? '/' + sim.belt.under[s].map((u) => sh(u.dish)).join('') : ''}` : '.')).join(' ');
  const tray = sim.tray.slots.map((s) => (s === null ? '.' : s === 'inbound' ? '~' : sh(s.dish))).join(' ');
  const seats = sim.customers.seats
    .map((c) => (c ? (c.state === 'ordering' ? c.order.map((d, i) => (c.delivered[i] || c.inbound[i] ? sh(d).toLowerCase() : sh(d))).join('') : 'eats') : '-'))
    .join(' | ');
  const door = sim.customers.door ? sim.customers.door.order.map(sh).join('') : '-';
  return `belt top/under [${belt}] reserve [${tray}] seats [${seats}] door [${door}] chef holds ${sim.kitchen.readyStack ? sim.kitchen.readyStack.map((p) => sh(p.dish)).join('') : '-'}`;
}

/** A masher as a person does it: taps a random top plate every `think` ticks, wanted or not. */
function humanMasher(key: string, think: number, seed: number) {
  const rl = ROUND_LEVELS[key];
  const sim = new Sim(rl.level, { ...TUNING, ...rl.tuning }, RULES_BUILT);
  const r = rng(seed);
  sim.tap(sim.belt.slots.findIndex(Boolean));
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t % think === 0) {
      const occ = sim.belt.slots.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
      if (occ.length) sim.tap(occ[Math.floor(r() * occ.length)]);
    }
    sim.step();
  }
  return { won: sim.phase === 'won', secs: sim.tick / TPS };
}

test('tap files: detail and the bots on the same levels', () => {
  const lines: string[] = [];
  for (const p of loadPlays().filter((x) => x.ok)) {
    const { f } = p;
    const rl = ROUND_LEVELS[f.level];
    const sim = new Sim(rl.level, { ...TUNING, ...rl.tuning });
    const secs = f.endTick / TPS;
    const moved = f.taps.filter((t) => t.result === 'seat' || t.result === 'tray');
    const gaps = f.taps.slice(1).map((t, i) => (t.ms - f.taps[i].ms) / 1000);
    const movedGaps = moved.slice(1).map((t, i) => (t.tick - moved[i].tick) / TPS);
    let peak = 0;
    let fullTicks = 0;
    const parks: string[] = [];
    let lastBoard = '';
    const step = () => {
      sim.step();
      peak = Math.max(peak, sim.tray.used);
      if (sim.tray.used === sim.tray.slots.length) fullTicks++;
      if (sim.phase === 'playing') lastBoard = board(sim);
    };
    for (const t of f.taps) {
      while (sim.tick < t.tick && sim.phase === 'playing') step();
      if (t.slot < 0) continue;
      const plate = sim.belt.slots[t.slot];
      const below = sim.belt.under[t.slot][sim.belt.under[t.slot].length - 1];
      const wantedTops = sim.belt.slots.filter((q) => q && sim.customers.seatNeeding(q.dish) >= 0).length;
      const res = sim.tap(t.slot);
      if (res === 'tray' && plate) {
        const uncovers = below && sim.customers.seatNeeding(below.dish) >= 0;
        const door = sim.customers.door?.order.includes(plate.dish);
        const later = sim.customers.pool.some((c) => c.order.includes(plate.dish)) || sim.customers.seats.some((c) => c?.order.includes(plate.dish));
        parks.push(`${(t.tick / TPS).toFixed(1)}s ${sh(plate.dish)}${below ? '/' + sh(below.dish) : ''}${uncovers ? ' dig' : ''}${door ? ' door' : ''}${later ? '' : ' NOBODY-ORDERS-IT'}${wantedTops ? ` (${wantedTops} wanted on top)` : ''}`);
      }
    }
    while (sim.phase === 'playing' && sim.tick < f.endTick) step();
    lines.push(
      `\n${f.level} play ${f.play} (${f.taps.some((t) => t.touch) ? 'touch' : 'mouse'}): ${f.end} after ${secs.toFixed(1)} s` +
        `\n  taps: ${f.taps.length} in all (${(f.taps.length / secs).toFixed(1)} a second), ${moved.length} moved a plate (${(moved.length / secs).toFixed(1)} a second)` +
        `\n  between any two taps: ${quantiles(gaps)}` +
        `\n  between two taps that moved a plate: ${quantiles(movedGaps)}` +
        `\n  reserve: peak ${peak} of ${sim.tray.slots.length}, full for ${(fullTicks / TPS).toFixed(1)} s` +
        `\n  moves to the reserve (${parks.length}): ${parks.join('; ') || 'none'}` +
        (f.end === 'failed' ? `\n  the board one tick before the fail: ${lastBoard}` : ''),
    );
  }

  lines.push('\nBOTS on the round levels (wins of 20; seconds are the median of the wins)');
  const med = (xs: number[]) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)].toFixed(0) + ' s' : '-');
  for (const key of ['built', 'six', 'dig4', 'dig6']) {
    const rl = ROUND_LEVELS[key];
    const tuning = { ...TUNING, ...rl.tuning };
    const row: string[] = [];
    for (const [name, park, think] of [
      ['planner 0.33 s', 'plan', 20],
      ['planner 1 s', 'plan', 60],
      ['planner 2 s', 'plan', 120],
      ['never digs 0.33 s', 'serveOnly', 20],
      ['random move 0.67 s', 'random', 40],
      ['worst move 0.67 s', 'worst', 40],
      ['bot masher 0.67 s', 'masher', 40],
      ['bot masher 0.2 s', 'masher', 12],
    ] as [string, Park, number][]) {
      const rs = Array.from({ length: 20 }, (_, i) => play(rl.level, RULES_BUILT, park, 'first', think, i + 1, tuning));
      row.push(`${name} ${rs.filter((r) => r.won).length}/20 (${med(rs.filter((r) => r.won).map((r) => r.secs))})`);
    }
    for (const think of [12, 18, 30]) {
      const rs = Array.from({ length: 20 }, (_, i) => humanMasher(key, think, i + 1));
      row.push(`human masher ${(think / 60).toFixed(2)} s ${rs.filter((r) => r.won).length}/20 (${med(rs.filter((r) => r.won).map((r) => r.secs))})`);
    }
    lines.push(`${key}: ${row.join('; ')}`);
  }
  console.log('\n' + lines.join('\n'));
}, 120000);
