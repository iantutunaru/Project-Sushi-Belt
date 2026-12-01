// SB-T14 balance check of the blocker probe (docs/research/blocker-probe.md): the effect of each blocker as a
// paired difference, level by level on the same seeds, with its 95% range, so a real effect is told from noise.
// Per seed: wins of 10 plays tapping everything and of 5 careful runs, with and without the blocker.
//   npx vitest run --config vitest.probe.config.ts --reporter=verbose tools/blocker_paired.probe.ts
import { test } from 'vitest';
import { CAREFUL_GAPS, MASH_TICKS, playBot } from '../src/core/bot';
import { generateLevel, type LevelRow } from '../src/core/generator';

const SEEDS = Number(process.env.SB_SEEDS ?? 300);
const MASH = 10;
const CAREFUL = 5;

const BASES: LevelRow[] = [
  { id: 8, seed: 0, seats: 3, dishes: 5, customers: 16, order: [1, 3], plates: 12, stackShare: 1, beltSpots: 6, traySlots: 4 },
  { id: 11, seed: 0, seats: 3, dishes: 6, customers: 20, order: [1, 3], plates: 14, stackShare: 1, beltSpots: 6, traySlots: 3 },
];
const LINES: [string, Partial<LevelRow>][] = [
  ['pairs 6', { pairs: 6 }],
  ['frozen 2', { frozen: 2 }],
  ['frozen 4', { frozen: 4 }],
  ['vip 1', { vip: 1 }],
  ['vip 2', { vip: 2 }],
  ['vip 3', { vip: 3 }],
];

/** Mean and 95% half-range of per-seed differences, in percentage points. */
function paired(d: number[]) {
  const n = d.length;
  const mean = d.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
  const half = (1.96 * sd) / Math.sqrt(n);
  const f = (x: number) => `${x >= 0 ? '+' : ''}${(100 * x).toFixed(1)}`;
  const verdict = mean + half < 0 ? 'lower' : mean - half > 0 ? 'higher' : 'no effect shown';
  return `${f(mean)} pts (95% ${f(mean - half)} to ${f(mean + half)}): ${verdict}`;
}

function shares(row: LevelRow, seed: number) {
  const level = generateLevel({ ...row, seed });
  let mash = 0;
  for (let k = 0; k < MASH; k++) mash += +playBot(level, 'human', MASH_TICKS, seed * 100 + k).won;
  let careful = 0;
  for (let k = 0; k < CAREFUL; k++) careful += +playBot(level, 'plan', CAREFUL_GAPS, seed + k).won;
  return { mash: mash / MASH, careful: careful / CAREFUL };
}

test('blocker effects, paired by seed', () => {
  const out = [`Paired blocker effects, ${SEEDS} seeds (i x 7919), ${MASH} plays tapping everything and ${CAREFUL} careful runs a seed.`];
  for (const base of BASES) {
    const plain = Array.from({ length: SEEDS }, (_, i) => shares(base, (i + 1) * 7919));
    out.push('', `Base L${base.id}`);
    for (const [name, add] of LINES) {
      const withIt = Array.from({ length: SEEDS }, (_, i) => shares({ ...base, ...add }, (i + 1) * 7919));
      out.push(
        `${name.padEnd(9)} taps all ${paired(withIt.map((w, i) => w.mash - plain[i].mash))}; careful ${paired(withIt.map((w, i) => w.careful - plain[i].careful))}`,
      );
    }
  }
  console.log(out.join('\n'));
}, 3600000);
