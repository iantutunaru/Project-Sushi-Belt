// SB-T14 chat 3: re-rolls a row until a seed passes the checker AND its fresh numbers (200 slower-planner runs with bot
// seeds 9001 on, which the checker never uses; SB-T14-Q14) land inside the row's slower band. The checker keeps seeds
// whose own runs land in the band, some by luck (the ticket's gotcha): level 13's first seed for the 1.5-lap thaw
// passed at 68 of 100 and won 84% fresh. Both fresh sets (this probe's and the curve table's) must land in the band.
// Run: SB_ROW=13 npx vitest run --config vitest.probe.config.ts tools/fresh_reroll.probe.ts --silent=false
import { test } from 'vitest';
import { playBot, SLOWER_GAPS } from '../src/core/bot';
import { findLevel, slowerBand } from '../src/core/checker';
import { LEVEL_ROWS } from '../src/data/levels';

const FRESH = 200;

test('re-roll a row on fresh numbers', () => {
  const row = LEVEL_ROWS.find((r) => r.id === Number(process.env.SB_ROW ?? 13))!;
  const band = slowerBand(row.id)!;
  let seed = row.seed;
  for (let k = 0; k < 20; k++) {
    const f = findLevel({ ...row, seed });
    if (!f.found) {
      console.log(`no seed from ${seed}`);
      return;
    }
    const lvl = f.check.level;
    // Two fresh sets: this probe's bot seeds and the curve table's (tools/table_draft.probe.ts); both must land in the
    // band, since at a band edge they differed by up to 6 points (SB-T14 chat 4).
    const share = (base: number) =>
      Math.round((100 * Array.from({ length: FRESH }, (_, i) => playBot(lvl, 'plan', SLOWER_GAPS, base + i).won).filter(Boolean).length) / FRESH);
    const shares = [share(9001), share(900_000_000)];
    const ok = shares.every((x) => x >= band[0] && x <= band[1]);
    console.log(`L${row.id} seed ${f.check.seed}: checker slower ${f.check.slowerWins}/100, fresh ${shares.join('% and ')}% (band ${band[0]} to ${band[1]})${ok ? ' KEEP' : ''}`);
    if (ok) return;
    seed = f.check.seed + 1;
  }
}, 1800000);
