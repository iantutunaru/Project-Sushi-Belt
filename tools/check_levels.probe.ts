// `npm run levels`: checks every row of the level table (src/data/levels.ts, LEVEL_ROWS) against the checker's bar
// (src/core/checker.ts, SB-T07-Q32, Q36 to Q38) and prints one line per level plus the difficulty curve in numbers.
// A row that fails is re-rolled from the next seed up to the cap; the line then gives the seed to put in the row
// (and its new fingerprint goes into src/data/levels.test.ts), or which sides the rejected seeds failed.
import { test } from 'vitest';
import { checkLevel, findLevel, REROLL_CAP, type Check } from '../src/core/checker';
import { LEVEL_ROWS } from '../src/data/levels';

const line = (c: Check) =>
  `taps all ${c.tapsAllWins}/20 (score ${c.score?.toFixed(2)}), careful lost a star ${c.carefulStarLoss?.lost}/${c.carefulStarLoss?.of}, ` +
  `${c.slowerWins !== null ? `slower won ${c.slowerWins}/100, ` : ''}length ${c.lengthSecs?.toFixed(0)} s`;

test('level table: check every row', () => {
  const out: string[] = [];
  const curve: string[] = [];
  let failed = 0;
  for (const row of LEVEL_ROWS) {
    const tag = `L${row.id}${row.hard ? ' Hard' : ''}`;
    const c = checkLevel(row, row.seed, { full: true });
    if (c.ok) {
      out.push(`${tag}: seed ${row.seed} passes. ${line(c)}`);
      curve.push(`${tag} ${c.score!.toFixed(2)}`);
      continue;
    }
    failed++;
    const why = c.sides.filter((s) => !s.ok).map((s) => s.detail).join('; ');
    const f = findLevel({ ...row, seed: row.seed + 1 });
    if (f.found) {
      out.push(`${tag}: seed ${row.seed} FAILS (${why}). Next seed that passes: ${f.check.seed} (${f.rerolls + 1} on). ${line(f.check)}`);
      curve.push(`${tag} ${f.check.score!.toFixed(2)}*`);
    } else {
      out.push(`${tag}: seed ${row.seed} FAILS (${why}); no seed of the next ${REROLL_CAP} passes. First side failed: ${JSON.stringify(f.firstFail)}`);
      curve.push(`${tag} -`);
    }
  }
  console.log(['', ...out, '', `Curve (share tapping everything wins; * at the new seed): ${curve.join(', ')}`, `${failed} of ${LEVEL_ROWS.length} rows need a change.`].join('\n'));
}, 1800000);
