// SB-T07 probe 4: "digging". Some of the chef's drops are a stack of two plates; only the top can be tapped, so a
// wanted plate under an unwanted one is reached by moving the top to a customer or into the reserve. Does the
// choice of which plates to move change who wins? (The columns for 3 orders showing and for the player picking who
// sits left with those rule switches, SB-T07-Q14; their numbers are in docs/research/dig-probe-2026-11-30.txt.)
// Run: npx vitest run --config vitest.probe.config.ts tools/dig_probe.probe.ts --reporter=verbose
import { test } from 'vitest';
import { FORM_A, play, type Park } from './dig_bots';
import { BASE_CFG, genLevel, type GenCfg } from './probe_gen';

const COLS: [string, Park][] = [
  ['plan: digs for wanted plates', 'plan'],
  ['plan, digs only on a crowded belt', 'planForced'],
  ['random move, on a crowded belt', 'random'],
  ['worst move, on a crowded belt', 'worst'],
  ['tap everything', 'masher'],
];

function sweep(title: string, cfgs: [string, Partial<GenCfg>][], N = 200) {
  const lines: string[] = [];
  for (const [name, part] of cfgs) {
    const c = { ...BASE_CFG, ...part };
    const wins = COLS.map(() => 0);
    const secs = COLS.map(() => 0);
    for (let s = 1; s <= N; s++) {
      const level = genLevel(c, s * 7919);
      COLS.forEach(([, park], i) => {
        const res = play(level, park, 20, s, FORM_A);
        if (res.won) {
          wins[i]++;
          secs[i] += res.secs;
        }
      });
    }
    lines.push(`${name} :: ${wins.map((w, i) => `${w}${w ? ' (' + (secs[i] / w).toFixed(0) + 's)' : ''}`).join(' / ')}`);
  }
  console.log(`\n${title}: wins of ${N} (mean seconds of a win). Columns:\n` + COLS.map(([n], i) => `  ${i + 1}. ${n}`).join('\n'));
  console.log(lines.join('\n'));
}

test('digging: does the choice of which plate to move change who wins', () => {
  const cfgs: [string, Partial<GenCfg>][] = [];
  for (const dishes of [4, 6])
    for (const stackShare of [0.5, 1])
      for (const junk of [0, 5, 10])
        for (const [belt, tray] of [[12, 4], [8, 4], [8, 3], [6, 3]])
          cfgs.push([`dishes=${dishes} stacks=${stackShare} junk=${junk} belt=${belt} reserve=${tray}`, { dishes, stackShare, disorder: 14, junk, tray, belt, startPlates: Math.min(6, belt - 2) }]);
  sweep('DIG', cfgs);
}, 900000);
