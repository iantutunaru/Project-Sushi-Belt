// SB-T14 Done when 1: each blocker measured before it is built in full. For each blocker and count, the same
// seeds of two base rows are played by the checker's bots (src/core/bot.ts) with and without the blocker:
// does it make the level harder (the difficulty score: the share of plays tapping everything wins; the careful
// bot's star losses), are its fails fair (a level the fast planner loses is a dead end set by the seed), and does
// the checker still accept levels with it (every side of its bar but the slope band and the length, which the level
// table tunes with the other levers). Results: docs/research/blocker-probe.md.
//   npx vitest run --config vitest.probe.config.ts --reporter=verbose tools/blocker_probe.probe.ts
import { test } from 'vitest';
import { CAREFUL_GAPS, FAST_TICKS, MASH_TICKS, playBot, SLOWED_GAPS, type Run } from '../src/core/bot';
import { checkLevel } from '../src/core/checker';
import { generateLevel, type LevelRow } from '../src/core/generator';
import { TUNING, type Tuning } from '../src/core/tuning';

const SEEDS = Number(process.env.SB_SEEDS ?? 150);
const MASH_PLAYS = 5;

/**
 * Two base rows (levers of SB-T07-Q31), hard enough that tapping everything wins about half its plays (first) and
 * a minority (second), as the slope's middle and its end; the lever sweep's numbers (docs/research/lever-sweep.md)
 * gave the start values.
 */
const BASES: LevelRow[] = [
  { id: 8, seed: 0, seats: 3, dishes: 5, customers: 16, order: [1, 3], plates: 12, stackShare: 1, beltSpots: 6, traySlots: 4 },
  { id: 11, seed: 0, seats: 3, dishes: 6, customers: 20, order: [1, 3], plates: 14, stackShare: 1, beltSpots: 6, traySlots: 3 },
];

interface Line {
  name: string;
  add: Partial<LevelRow>;
  tuning?: Partial<Tuning>;
}

const LINES: Line[] = [
  { name: 'none', add: {} },
  { name: 'lids 2', add: { lids: 2 } },
  { name: 'lids 4', add: { lids: 4 } },
  { name: 'lids 8', add: { lids: 8 } },
  { name: 'lids 4, blind tap', add: { lids: 4 }, tuning: { lidLift: false } },
  { name: 'lids 8, blind tap', add: { lids: 8 }, tuning: { lidLift: false } },
  { name: 'frozen 1', add: { frozen: 1 } },
  { name: 'frozen 2', add: { frozen: 2 } },
  { name: 'frozen 4', add: { frozen: 4 } },
  { name: 'frozen 2, thaw 1 lap', add: { frozen: 2 }, tuning: { frostLaps: 1 } },
  { name: 'pairs 2', add: { pairs: 2 } },
  { name: 'pairs 4', add: { pairs: 4 } },
  { name: 'pairs 6', add: { pairs: 6 } },
  { name: 'impatient 2, 15 s', add: { impatient: 2 } },
  { name: 'impatient 4, 15 s', add: { impatient: 4 } },
  { name: 'impatient 2, 10 s', add: { impatient: 2, patienceSeconds: 10 } },
  { name: 'impatient 2, 20 s', add: { impatient: 2, patienceSeconds: 20 } },
];

const pct = (n: number, of: number) => `${Math.round((100 * n) / of)}`.padStart(3);
const med = (xs: number[]) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : NaN);

function measure(base: LevelRow, line: Line) {
  const tuning: Tuning = { ...TUNING, ...line.tuning };
  let careful = 0, starLoss = 0, slowed = 0, fast = 0, never = 0, mash = 0, pass = 0;
  let unfair = 0, carefulLost = 0, patienceFails = 0, lostRuns = 0;
  const secs: number[] = [];
  for (let i = 1; i <= SEEDS; i++) {
    const seed = i * 7919;
    const row = { ...base, ...line.add, seed };
    const level = generateLevel(row);
    const c: Run = playBot(level, 'plan', CAREFUL_GAPS, seed, tuning);
    const s = playBot(level, 'plan', SLOWED_GAPS, seed, tuning);
    const f = playBot(level, 'plan', FAST_TICKS, seed, tuning);
    const n = playBot(level, 'serveOnly', CAREFUL_GAPS, seed, tuning);
    careful += +c.won;
    starLoss += +(c.won && c.strikes > 0);
    slowed += +s.won;
    fast += +f.won;
    never += +n.won;
    if (c.won) secs.push(c.secs);
    for (const r of [c, s]) {
      if (r.won) continue;
      lostRuns++;
      if (r.cause === 'patience') patienceFails++;
    }
    // A careful or slowed loss on a level the fast planner wins had a better line of play: a fail the player
    // could have avoided. A level the fast planner loses is a dead end.
    if (!c.won || !s.won) {
      carefulLost++;
      if (!f.won) unfair++;
    }
    for (let k = 0; k < MASH_PLAYS; k++) mash += +playBot(level, 'human', MASH_TICKS, seed * 100 + k, tuning).won;
    const chk = checkLevel(row, seed, { tuning, full: true });
    pass += +chk.sides.every((x) => x.ok || x.name === 'tapsAll' || x.name === 'length');
  }
  return [
    line.name.padEnd(22),
    pct(mash, SEEDS * MASH_PLAYS),
    pct(careful, SEEDS),
    pct(starLoss, SEEDS),
    pct(slowed, SEEDS),
    pct(fast, SEEDS),
    pct(never, SEEDS),
    `${unfair}/${carefulLost}`.padStart(7),
    `${patienceFails}/${lostRuns}`.padStart(7),
    pct(pass, SEEDS),
    `${med(secs).toFixed(0)} s`.padStart(5),
  ].join(' | ');
}

test('blocker probe', () => {
  const head = [
    'line'.padEnd(22),
    'tap all %',
    'careful %',
    'careful lost a star %',
    'slowed %',
    'fast %',
    'never digs %',
    'dead ends / careful or slowed lost',
    'patience / lost runs',
    'checker fair sides pass %',
    'careful median',
  ].join(' | ');
  const out: string[] = [`Blocker probe, ${SEEDS} seeds a line (seed i x 7919), tapping everything ${MASH_PLAYS} plays a seed.`];
  for (const base of BASES) {
    out.push('', `Base L${base.id}: ${JSON.stringify(base)}`, head);
    for (const line of LINES) out.push(measure(base, line));
  }
  console.log(out.join('\n'));
}, 3600000);
