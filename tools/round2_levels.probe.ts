// SB-T07 chat 4: picks the four levels of round 2 (SB-T07-Q28, the chat 3 hand-over) and writes them to
// src/data/roundLevelsR2.ts. Rules: three strikes, countdown 6 s (SB-T07-Q23, Q10). Every level: 13 customers
// ordering 1 to 3, 6 dishes, every drop a stack of two, 8 plates nobody orders, belt 6, reserve 4, 3 seats.
// A level qualifies when the careful bot wins every one of 5 runs at the user's speed without losing a star, wins
// every one of 5 runs slowed by half, the fast planner wins (no dead end), and a player who never digs loses 3 of 3. Then, by 20 plays of tapping
// everything (one tap every 0.2 s, the user's rate in round 1):
//   r2a (i)   tapping everything wins 15 or more of 20;
//   r2b (ii)  it wins 8 to 12 of 20;
//   r2c (iii) it wins none;
//   r2d (iv)  it wins none, and every plate nobody orders is a dish nobody in the level orders (SB-T07-Q22).
// Run: npx vitest run --config vitest.probe.config.ts tools/round2_levels.probe.ts --reporter=verbose
// With SB_WRITE=1 it also writes the data file.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'vitest';
import type { LevelDef } from '../src/core/level';
import { TUNING, type Tuning } from '../src/core/tuning';
import { CAREFUL_GAPS, MASH_TICKS, play, slowed } from './dig_bots';
import { BASE_CFG, genLevel, type GenCfg } from './probe_gen';

const CFG: GenCfg = { ...BASE_CFG, dishes: 6, customers: 13, minOrder: 1, maxOrder: 3, disorder: 14, junk: 8, stackShare: 1, belt: 6, startPlates: 5, tray: 4, seats: 3 };
const R2_TUNING: Partial<Tuning> = { overflowSeconds: 6, strikes: 3 };
const TUN: Tuning = { ...TUNING, ...R2_TUNING };
const SLOW = slowed(CAREFUL_GAPS, 1.5);
const RUNS = 5;
const MASHES = 20;

interface Kind {
  key: string;
  id: number;
  about: string;
  cfg: Partial<GenCfg>;
  mash: (wins: number) => boolean;
}

const KINDS: Kind[] = [
  { key: 'r2a', id: 1, about: '(i) tapping everything usually wins', cfg: {}, mash: (w) => w >= 15 },
  { key: 'r2b', id: 2, about: '(ii) tapping everything wins about half the time', cfg: {}, mash: (w) => w >= 8 && w <= 12 },
  { key: 'r2c', id: 3, about: '(iii) tapping everything never wins', cfg: {}, mash: (w) => w === 0 },
  { key: 'r2d', id: 4, about: '(iv) tapping everything never wins; the extra plates are all of a dish nobody orders', cfg: { junkMode: 'oneDish' }, mash: (w) => w === 0 },
];

const med = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

function pick(k: Kind, taken: Set<number>) {
  for (let s = 1; s <= 2000; s++) {
    const seed = s * 7919;
    if (taken.has(seed)) continue;
    const level: LevelDef = { ...genLevel({ ...CFG, ...k.cfg }, seed), id: k.id };
    const careful = Array.from({ length: RUNS }, (_, r) => play(level, 'plan', CAREFUL_GAPS, seed + r, TUN));
    if (!careful.every((x) => x.won && x.strikes === 0)) continue;
    const slow = Array.from({ length: RUNS }, (_, r) => play(level, 'plan', SLOW, seed + r, TUN));
    if (!slow.every((x) => x.won)) continue;
    const fast = play(level, 'plan', 20, seed, TUN);
    if (!fast.won) continue;
    const mashes = Array.from({ length: MASHES }, (_, r) => play(level, 'human', MASH_TICKS, seed * 100 + r, TUN));
    const mashWins = mashes.filter((x) => x.won).length;
    if (!k.mash(mashWins)) continue;
    // The level needs digging: a player who serves wanted plates and never moves another one loses (3 runs).
    if (Array.from({ length: 3 }, (_, r) => play(level, 'serveOnly', CAREFUL_GAPS, seed + r, TUN)).some((x) => x.won)) continue;
    const mashStars = mashes.filter((x) => x.won).map((x) => 3 - x.strikes);
    const line =
      `${k.key} ${k.about}: seed ${seed}, ${level.plates.length} plates, ${level.customers.length} customers. ` +
      `Careful: ${RUNS}/${RUNS} wins, no star lost, median ${med(careful.map((x) => x.secs)).toFixed(0)} s, ` +
      `${med(careful.map((x) => x.parks))} plates to the reserve. Slowed by half: ${RUNS}/${RUNS} wins, median ` +
      `${med(slow.map((x) => x.secs)).toFixed(0)} s, stars lost ${slow.map((x) => x.strikes).join(' ')}. Fast planner: won in ` +
      `${fast.secs.toFixed(0)} s. Never digs: lost 3/3. Taps all: ${mashWins}/${MASHES}` +
      (mashStars.length ? `, stars at its wins ${mashStars.join(' ')}` : '') +
      `, median end ${med(mashes.map((x) => x.secs)).toFixed(0)} s.`;
    return { seed, level, line };
  }
  throw new Error(`no seed found for ${k.key}`);
}

const short: Record<string, string> = { california: 'C', salmonNigiri: 'N', salmonAvocado: 'A', philadelphia: 'P', shrimpTempura: 'T', dragon: 'D' };

function source(k: Kind, seed: number, l: LevelDef): string {
  const dishes = (a: readonly string[]) => a.map((d) => short[d]).join(', ');
  return `  ${k.key}: {
    // ${k.about}; tools/probe_gen.ts seed ${seed}.
    level: {
      id: ${l.id},
      seats: ${l.seats},
      traySlots: ${l.traySlots},
      beltSpots: ${l.beltSpots},
      startPlates: ${l.startPlates},
      kitchenSeconds: ${l.kitchenSeconds},
      kitchenRush: { below: ${l.kitchenRush!.below}, seconds: ${l.kitchenRush!.seconds} },
      plates: [${dishes(l.plates)}],
      stackSizes: [${l.stackSizes!.join(', ')}],
      customers: [${l.customers.map((o) => `[${dishes(o)}]`).join(', ')}],
    },
    tuning: ${JSON.stringify(R2_TUNING).replace(/"/g, '').replace(/([:,])/g, '$1 ').replace('{', '{ ').replace('}', ' }')},
  },`;
}

test('round 2 levels: pick seeds, print, write', () => {
  const taken = new Set<number>();
  const picked = KINDS.map((k) => {
    const p = pick(k, taken);
    taken.add(p.seed);
    return { k, ...p };
  });
  console.log('\n' + picked.map((p) => p.line).join('\n'));
  if (!process.env.SB_WRITE) return;
  const src = `// SB-T07 round 2's levels (SB-T07-Q28), generated by tools/round2_levels.probe.ts (SB_WRITE=1); do not edit.
// Removed with roundLevels.ts when SB-T07 closes.
import type { RoundLevel } from './roundLevels';

const C = 'california';
const N = 'salmonNigiri';
const A = 'salmonAvocado';
const P = 'philadelphia';
const T = 'shrimpTempura';
const D = 'dragon';

export const ROUND2_LEVELS: Record<string, RoundLevel> = {
${picked.map((p) => source(p.k, p.seed, p.level)).join('\n')}
};
`;
  writeFileSync(resolve(import.meta.dirname, '../src/data/roundLevelsR2.ts'), src);
}, 1800000);
