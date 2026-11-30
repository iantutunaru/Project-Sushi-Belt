// SB-T07 chat 2: picked the levels of the timing round and wrote them to src/data/roundLevels.ts. For each level
// kind it takes the first seed the planning bot wins at every look interval from 0.33 s to 1.5 s and, for a dig
// level, on which a player who never moves an unwanted plate loses and the planner moves at least `minParks`
// plates to the reserve; it prints what the careless bots do on it. Run: npx vitest run --config vitest.probe.config.ts tools/round_levels.probe.ts
// --reporter=verbose. Its writer is retired: round 1's levels are frozen in tools/rounds/roundLevels.ts (fail form A);
// round 2's picker is tools/round2_levels.probe.ts.
import { test } from 'vitest';
import type { LevelDef } from '../src/core/level';
import { TUNING, type Tuning } from '../src/core/tuning';
import { play, type Park } from './dig_bots';
import { BASE_CFG, genLevel, type GenCfg } from './probe_gen';

interface Kind {
  key: string;
  id: number;
  about: string;
  cfg: Partial<GenCfg>;
  /** Seconds of the full-belt countdown in this round level (the game's is TUNING.overflowSeconds). */
  overflowSeconds: number;
  /** Dig levels: the planner's moves to the reserve at one look a second, at least. */
  minParks?: number;
}

// The dig levels run a long countdown on purpose: the round measures how long a dig decision takes, and a 3 s
// clock would cut the long ones off (SB-T07-Q10 sets the real length from this measurement).
const KINDS: Kind[] = [
  { key: 'six', id: 2, about: '6 dishes, no stacks, the rules as built: search time against the 3-dish level', cfg: { dishes: 6, customers: 24, minOrder: 1, maxOrder: 2, disorder: 6, junk: 4 }, overflowSeconds: 3 },
  { key: 'dig4', id: 3, about: '4 dishes, every drop stacked, 8 plates nobody orders, belt 8, reserve 4', cfg: { dishes: 4, customers: 14, disorder: 14, junk: 8, stackShare: 1, belt: 8, startPlates: 6 }, overflowSeconds: 8, minParks: 5 },
  { key: 'dig6', id: 4, about: '6 dishes, every drop stacked, 8 plates nobody orders, belt 6, reserve 4', cfg: { dishes: 6, customers: 14, disorder: 14, junk: 8, stackShare: 1, belt: 6, startPlates: 5 }, overflowSeconds: 8, minParks: 7 },
];

const THINKS = [20, 40, 60, 90];
const CARELESS: Park[] = ['random', 'worst', 'masher'];

function pickSeed(k: Kind): { seed: number; level: LevelDef; line: string } {
  const tuning: Tuning = { ...TUNING, overflowSeconds: k.overflowSeconds, strikes: 1 };
  for (let s = 1; s <= 400; s++) {
    const seed = s * 7919;
    const level = { ...genLevel({ ...BASE_CFG, ...k.cfg }, seed), id: k.id };
    const plan = THINKS.map((t) => play(level, 'plan', t, s, tuning));
    if (!plan.every((r) => r.won)) continue;
    if (k.minParks) {
      if (plan[2].parks < k.minParks) continue;
      if (play(level, 'serveOnly', 20, s, tuning).won) continue;
    }
    const others = CARELESS.map((p) => {
      let wins = 0;
      for (let r = 1; r <= 20; r++) if (play(level, p, 40, r, tuning).won) wins++;
      return `${p} ${wins}/20`;
    });
    const line = `${k.key}: seed ${seed}; planner wins in ${plan.map((r, i) => `${r.secs.toFixed(0)} s (${r.parks} to the reserve) at a look every ${(THINKS[i] / 60).toFixed(2)} s`).join(', ')}; careless at 0.67 s: ${others.join(', ')}; ${level.plates.length} plates, ${level.customers.length} customers`;
    return { seed, level, line };
  }
  throw new Error(`no seed found for ${k.key}`);
}

test('round 1 levels: pick seeds, print', () => {
  const picked = KINDS.map((k) => ({ k, ...pickSeed(k) }));
  console.log('\n' + picked.map((p) => p.line).join('\n'));
}, 600000);
