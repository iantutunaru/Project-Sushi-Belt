// SB-T14 chat 3: finds the level a tap file was played on when its label is wrong (round t14r1 says L1 for every
// play). Replays each file on every level of the table and prints the levels on which the taps, the end and the end
// tick all match; the result goes into tools/rounds/t14r1Levels.ts.
// Run: npx vitest run --config vitest.probe.config.ts tools/tap_match.probe.ts --silent=false
// Env: SB_ROUND=<name> (default t14r1).
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'vitest';
import type { TapFile } from '../src/analytics/tapFile';
import { LEVELS } from '../src/data/levels';
import { readPlay } from './tap_read.probe';

const DIR = resolve(import.meta.dirname, '../docs/sessions/taps');

test('tap files: which level each was played on', () => {
  const round = process.env.SB_ROUND ?? 't14r1';
  const lines: string[] = [];
  for (const n of readdirSync(DIR).filter((x) => x.endsWith('.json')).sort()) {
    const f = JSON.parse(readFileSync(resolve(DIR, n), 'utf-8')) as TapFile;
    if (f.kind !== 'taps' || f.round !== round) continue;
    const hits = LEVELS.filter((level) => readPlay(n, f, { level }).ok).map((l) => l.id);
    lines.push(`'${n}': ${hits.length === 1 ? hits[0] : `[${hits.join(', ')}]`}, // ${f.end} at ${(f.endTick / 60).toFixed(1)} s, ${f.taps.length} taps`);
  }
  console.log('\n' + lines.join('\n'));
}, 120000);
