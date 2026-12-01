// SB-T14 chat 3: reads round t14r1 (the user played levels 1 to 20 on the phone, docs/sessions/SB-T14-r1.md). Per
// level: the user's time, strikes (stars lost), refused taps, countdowns, the tap pace, and for each frozen plate how
// long it rode frozen and how long it waited after the thaw; then the bots on the same level with fresh seeds (bot
// seeds 9001 on, which the checker never used): the length planner (0.75 s a look, the checker's length side), the
// careful bot (the user's round 1 gaps), the slower planner (those gaps doubled).
// Run: npx vitest run --config vitest.probe.config.ts tools/t14r1_read.probe.ts --silent=false -t t14r1
import { test } from 'vitest';
import { CAREFUL_GAPS, LENGTH_TICKS, playBot, SLOWER_GAPS } from '../src/core/bot';
import { Sim } from '../src/core/sim';
import { TUNING } from '../src/core/tuning';
import { loadPlays, levelFor, quantiles } from './tap_read.probe';

const TPS = TUNING.ticksPerSecond;
const RUNS = Number(process.env.SB_RUNS ?? 100);
const med = (xs: number[]) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : NaN);
const pct = (n: number, of: number) => `${Math.round((100 * n) / of)}%`;

test('t14r1: the user against the bots, level by level', () => {
  const plays = loadPlays('t14r1').filter((p) => p.ok && p.f.taps.some((t) => t.touch));
  const lines: string[] = [];
  const allGaps: number[] = [];
  const header = '| Level | User | Strikes | Refused (frozen/full) | Countdowns | Taps a second | Length planner | Careful bot (median, won, lost a star) | Slower won |';
  const table: string[] = [header, '|---|---|---|---|---|---|---|---|---|'];
  for (const p of plays) {
    const { f } = p;
    const level = levelFor(p.file, f)!.level;
    const sim = new Sim(level, TUNING);
    let strikes = 0;
    const refused = { frozen: 0, full: 0 };
    const frozen = new Map<number, { added: number; thawed?: number; sent?: number; dish: string }>();
    sim.on((e) => {
      if (e.type === 'strike') strikes++;
      if (e.type === 'tapRefused') refused[e.why]++;
      if (e.type === 'plateAdded' && e.plate.frost) frozen.set(e.plate.id, { added: e.tick, dish: e.plate.dish });
      if (e.type === 'frostMelted' && e.stepsLeft === 0) {
        const fr = frozen.get(e.plate.id);
        if (fr) fr.thawed = e.tick;
      }
      if (e.type === 'plateSent') {
        const fr = frozen.get(e.flight.plate.id);
        if (fr && fr.sent === undefined) fr.sent = e.tick;
      }
    });
    // Plates on the belt at the start are placed before the listener: their frost is read off the belt.
    for (const q of sim.belt.slots) if (q?.frost) frozen.set(q.id, { added: 0, dish: q.dish });
    for (const t of f.taps) {
      while (sim.tick < t.tick && sim.phase === 'playing') sim.step();
      if (t.slot >= 0) sim.tap(t.slot);
    }
    while (sim.phase === 'playing' && sim.tick < f.endTick) sim.step();
    const gaps = f.taps.slice(1).map((t, i) => (t.ms - f.taps[i].ms) / 1000);
    allGaps.push(...gaps);
    const secs = f.endTick / TPS;

    const seeds = Array.from({ length: RUNS }, (_, i) => 9001 + i);
    const len = seeds.slice(0, 20).map((s) => playBot(level, 'plan', LENGTH_TICKS, s));
    const careful = seeds.map((s) => playBot(level, 'plan', CAREFUL_GAPS, s));
    const slower = seeds.map((s) => playBot(level, 'plan', SLOWER_GAPS, s));
    const cw = careful.filter((r) => r.won);
    table.push(
      `| ${level.id}${level.hard ? ' Hard' : ''} | ${f.end} ${secs.toFixed(0)} s | ${strikes} | ${refused.frozen}/${refused.full} | ${p.warnings.length} | ${(f.taps.length / secs).toFixed(2)} | ` +
        `${med(len.filter((r) => r.won).map((r) => r.secs)).toFixed(0)} s | ${med(cw.map((r) => r.secs)).toFixed(0)} s, ${pct(cw.length, RUNS)}, ${pct(careful.filter((r) => r.strikes > 0).length, RUNS)} | ${pct(slower.filter((r) => r.won).length, RUNS)} |`,
    );
    if (frozen.size)
      lines.push(
        `L${level.id} frozen plates: ` +
          [...frozen.values()]
            .map((fr) => `${fr.dish} frozen ${(((fr.thawed ?? f.endTick) - fr.added) / TPS).toFixed(1)} s, then ${fr.sent === undefined ? 'never moved' : `moved ${((fr.sent - (fr.thawed ?? fr.sent)) / TPS).toFixed(1)} s after the thaw`}`)
            .join('; '),
      );
  }
  lines.push(`\nGaps between the user's taps, all levels: ${quantiles(allGaps)}`);
  lines.push(`Careful bot's gaps (CAREFUL_GAPS): ${quantiles(CAREFUL_GAPS.map((g) => g / TPS))}`);

  // Which length player tracks the user's times: the planner at a fixed look time (the checker's length side uses
  // 0.75 s), and the planner drawing each wait from the user's own gaps on levels 6 to 20 of this round.
  const later = plays.filter((p) => levelFor(p.file, p.f)!.level.id >= 6);
  const userGaps = later.flatMap((p) => p.f.taps.slice(1).map((t, i) => Math.max(1, Math.round(((t.ms - p.f.taps[i].ms) / 1000) * TPS))));
  const players: [string, number | number[]][] = [['0.75 s', 45], ['1.0 s', 60], ['1.25 s', 75], ["user's gaps", userGaps]];
  const ratioRows: string[] = ['| Level | User | ' + players.map(([n]) => n).join(' | ') + ' |', '|---|---|' + players.map(() => '---|').join('')];
  const ratios = players.map(() => [] as number[]);
  for (const p of later) {
    const level = levelFor(p.file, p.f)!.level;
    const user = p.f.endTick / TPS;
    const cells = players.map(([, think], k) => {
      const m = med(Array.from({ length: 20 }, (_, i) => playBot(level, 'plan', think, 9001 + i)).filter((r) => r.won).map((r) => r.secs));
      ratios[k].push(m / user);
      return `${m.toFixed(0)} s (${(m / user).toFixed(2)})`;
    });
    ratioRows.push(`| ${level.id} | ${user.toFixed(0)} s | ${cells.join(' | ')} |`);
  }
  ratioRows.push(`| median bot/user | | ${ratios.map((r) => med(r).toFixed(2)).join(' | ')} |`);
  lines.push('\nLength players against the user (median of 20 wins; bot time / user time):\n' + ratioRows.join('\n'));
  console.log('\n' + table.join('\n') + '\n\n' + lines.join('\n'));
}, 600000);
