// SB-T14 chat 3: the two changes round t14r1 points at, measured on the table before the question round.
// (1) Length: the length planner at 1.0 s a look instead of 0.75 s (the user's round 1 times; tools/t14r1_read.probe.ts):
//     each row's length and whether it stays inside its target.
// (2) Frost: the thaw at 1, 1.5 and 2 laps on every row with frozen plates: does the row still pass the checker with
//     its seed (and which side fails), and fresh numbers (bot seeds 9001 on): slower planner wins, careful star loss,
//     tapping everything wins.
// Run: npx vitest run --config vitest.probe.config.ts tools/t14r1_fixes.probe.ts --silent=false
import { test } from 'vitest';
import { CAREFUL_GAPS, LENGTH_TICKS, MASH_TICKS, playBot, SLOWER_GAPS } from '../src/core/bot';
import { checkLevel, lengthBand } from '../src/core/checker';
import { generateLevel } from '../src/core/generator';
import { TUNING } from '../src/core/tuning';
import { LEVEL_ROWS } from '../src/data/levels';

const RUNS = Number(process.env.SB_RUNS ?? 200);
const pct = (n: number) => `${Math.round((100 * n) / RUNS)}%`;

test('length at 1.0 s a look', () => {
  const lines = ['| Level | Target | 0.75 s | 1.0 s |', '|---|---|---|---|'];
  for (const row of LEVEL_ROWS) {
    const level = generateLevel(row);
    const lb = lengthBand(row.id);
    const cell = (think: number) => {
      const r = playBot(level, 'plan', think, row.seed);
      const inBand = !lb || (r.won && r.secs >= lb[0] && r.secs <= lb[1]);
      return `${r.won ? r.secs.toFixed(0) + ' s' : 'lost'}${inBand ? '' : ' OUT'}`;
    };
    lines.push(`| ${row.id} | ${lb ? `${lb[0]} to ${lb[1]}` : 'none'} | ${cell(LENGTH_TICKS)} | ${cell(60)} |`);
  }
  console.log('\n' + lines.join('\n'));
}, 600000);

test('frost at 1, 1.5 and 2 laps', () => {
  const lines = ['| Level | Laps | Checker with its seed | Slower won | Careful lost a star | Taps all won |', '|---|---|---|---|---|---|'];
  for (const row of LEVEL_ROWS.filter((r) => r.frozen)) {
    for (const laps of [2, 1.5, 1]) {
      const tuning = { ...TUNING, frostLaps: laps };
      const c = checkLevel(row, row.seed, { tuning });
      const failed = c.sides.filter((s) => !s.ok).map((s) => `${s.name}: ${s.detail}`);
      const level = generateLevel(row);
      const seeds = Array.from({ length: RUNS }, (_, i) => 9001 + i);
      const slower = seeds.filter((s) => playBot(level, 'plan', SLOWER_GAPS, s, tuning).won).length;
      const lost = seeds.filter((s) => playBot(level, 'plan', CAREFUL_GAPS, s, tuning).strikes > 0).length;
      const mash = seeds.slice(0, 50).filter((s) => playBot(level, 'human', MASH_TICKS, s, tuning).won).length;
      lines.push(`| ${row.id}${row.hard ? ' Hard' : ''} | ${laps} | ${c.ok ? 'passes' : failed.join('; ')} | ${pct(slower)} | ${pct(lost)} | ${mash}/50 |`);
    }
  }
  console.log('\n' + lines.join('\n'));
}, 900000);
