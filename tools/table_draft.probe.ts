// SB-T14 chat 2: the level table (LEVEL_ROWS in src/data/levels.ts, or tools/table_rows.ts's VARIANTS) through the checker, each row from its seed to the
// first seed that passes, then the numbers of the curve table measured on fresh bot runs, with bot seeds the checker
// never used (SB-T14-Q14): the slower player's wins of 200, the careful player's star loss of 200, and whether each
// teaching level's lesson happens (the careful bot parks on L3, sees the warning on L4; L5 has one stack).
// Run: npx vitest run --config vitest.probe.config.ts --reporter=verbose --silent=false tools/table_draft.probe.ts
// SB_ROWS=3,4 limits the rows; SB_VAR=1 runs VARIANTS instead of the table.
import { test } from 'vitest';
import { CAREFUL_GAPS, planTap, SLOWER_GAPS, type Policy, type Think } from '../src/core/bot';
import { findLevel } from '../src/core/checker';
import type { LevelRow } from '../src/core/generator';
import type { LevelDef } from '../src/core/level';
import { rng } from '../src/core/rng';
import { Sim } from '../src/core/sim';
import { LEVEL_ROWS } from '../src/data/levels';
import { NEW, VARIANTS } from './table_rows';

interface R { won: boolean; secs: number; strikes: number; parks: number; warnings: number }

/** One bot play that also counts parks and warnings (the same loop as `playWith` in src/core/bot.ts). */
function run(level: LevelDef, policy: Policy, think: Think, seed: number): R {
  const sim = new Sim(level);
  const r = rng(seed);
  const out = { won: false, secs: 0, strikes: 0, parks: 0, warnings: 0 };
  sim.on((e) => {
    if (e.type === 'plateSent' && e.flight.from.kind === 'belt' && e.flight.to.kind === 'tray') out.parks++;
    if (e.type === 'strike') out.strikes++;
    if (e.type === 'overflowWarning') out.warnings++;
  });
  const nextWait = () => (typeof think === 'number' ? think : think[Math.floor(r() * think.length)]);
  sim.tap(planTap(sim, policy, r) ?? sim.belt.slots.findIndex(Boolean));
  let next = typeof think === 'number' ? 0 : nextWait();
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t >= next) {
      const s = planTap(sim, policy, r);
      if (s !== null) sim.tap(s);
      next = t + nextWait();
    }
    sim.step();
  }
  return { ...out, won: sim.phase === 'won', secs: sim.tick / 60 };
}

/** Fresh runs: bot seeds far from the checker's (seed + r, seed * 100 + r, seed * 1000 + 500 + r). */
const FRESH = 200;
const fresh = (level: LevelDef, think: Think) => Array.from({ length: FRESH }, (_, i) => run(level, 'plan', think, 900_000_000 + i));
const pct = (n: number) => `${Math.round((100 * n) / FRESH)}%`;

test('draft table', () => {
  const only = process.env.SB_ROWS?.split(',').map(Number);
  const md: string[] = ['| Level | New | Seed | Taps all wins /20 | Slower wins (fresh) | Careful lost a star (fresh) | Length | Lesson |', '|---|---|---|---|---|---|---|---|'];
  const log: string[] = [];
  for (const row of (process.env.SB_VAR ? VARIANTS : LEVEL_ROWS) as readonly LevelRow[]) {
    if (only && !only.includes(row.id)) continue;
    const t0 = Date.now();
    const f = findLevel(row, 6000);
    if (!f.found) {
      log.push(`L${row.id}: NO SEED in ${f.tried}; first fails ${JSON.stringify(f.firstFail)}`);
      continue;
    }
    const c = f.check;
    const lv = c.level;
    const careful = fresh(lv, CAREFUL_GAPS);
    const slower = fresh(lv, SLOWER_GAPS);
    const n = (rs: R[], p: (x: R) => boolean) => rs.filter(p).length;
    const stacks = (lv.stackSizes ?? []).filter((k) => k === 2).length;
    const lesson =
      row.id === 3 ? `careful parks in ${pct(n(careful, (x) => x.parks > 0))}, slower sees a warning in ${pct(n(slower, (x) => x.warnings > 0))}`
      : row.id === 4 ? `warning: careful ${pct(n(careful, (x) => x.warnings > 0))}, slower ${pct(n(slower, (x) => x.warnings > 0))}`
      : row.id === 5 ? `${stacks} stack`
      : '';
    md.push(
      `| ${row.id}${row.hard ? ' Hard' : ''} | ${NEW[row.id] ?? ''} | ${c.seed} | ${c.tapsAllWins} | ${pct(n(slower, (x) => x.won))} | ${pct(n(careful, (x) => x.strikes > 0))} | ${c.lengthSecs?.toFixed(0)} s | ${lesson} |`,
    );
    log.push(`L${row.id}: seed ${c.seed} (+${f.rerolls}, ${((Date.now() - t0) / 1000).toFixed(1)} s); checker: ${c.sides.map((s) => s.detail).join('; ')}; rejected ${JSON.stringify(f.firstFail)}`);
  }
  console.log(['', ...log, '', ...md].join('\n'));
}, 7200000);
