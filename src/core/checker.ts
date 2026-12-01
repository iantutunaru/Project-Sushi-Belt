// The level checker (SB-T07, rules section 5 "Level making"): plays a generated level headless with the bots of
// bot.ts and holds it to the bar of SB-T07-Q32, sharpened by Q36 to Q39. A level that fails is re-rolled with the
// next seed, up to a cap, then reported. Every bot run is seeded from the level's seed, so a check repeats exactly.
import {
  CAREFUL_GAPS,
  FAST_TICKS,
  LENGTH_TICKS,
  MASH_TICKS,
  playBot,
  playLevel,
  SLOWED_GAPS,
  SLOWER_GAPS,
  type Run,
} from './bot';
import { generateLevel, validateRow, type LevelRow } from './generator';
import type { LevelDef } from './level';
import { validateLevel } from './level';
import { TUNING, type Tuning } from './tuning';

/** Runs per bot (SB-T07-Q32, Q37; SB-T14-Q8, Q9). */
export const RUNS = { careful: 20, carefulHard: 60, slowed: 5, neverDigs: 3, tapsAll: 20, slower: 100 } as const;
/** On other levels, at most this many of the 20 careful runs may lose a star (SB-T14-Q15). */
export const PLAIN_STAR_LOSS = 2;
/** On a Hard level, how many of the 60 careful runs lose at least one star: 20% to 50% (SB-T07-Q33, SB-T14-Q9). */
export const HARD_STAR_LOSS: readonly [number, number] = [12, 30];
/** How many seeds `findLevel` tries before it reports the row (level 20, Hard on 60 runs, needed 2,895). */
export const REROLL_CAP = 5000;

/** Wins of 20 plays tapping everything that level `id` allows (SB-T07-Q21, Q36, Q38). */
export function slopeBand(id: number): readonly [number, number] {
  if (id <= 5) return [20, 20];
  const bands: Record<number, readonly [number, number]> = { 6: [15, 20], 7: [11, 16], 8: [8, 13], 9: [5, 10], 10: [0, 5] };
  return bands[id] ?? [0, 1];
}

/**
 * The level's length in seconds, as the length planner plays it (rules section 5, SB-T07-Q32 (5)); null on the
 * teaching levels 1 to 5, which last as long as their lesson needs (SB-T07-Q42).
 */
export function lengthBand(id: number): readonly [number, number] | null {
  if (id <= 5) return null;
  return id <= 10 ? [30, 50] : [45, 90];
}

/**
 * Wins of 100 plays by the slower player (SB-T14-Q8, Q14) that level `id` allows: the second difficulty score, from level
 * 11, where tapping everything always loses. The band of the level's place in its block of five (SB-T14-Q12), moved
 * 5 wins lower for each later block until the 4th place reaches 30 to 50, from level 26 (SB-T14-Q13, Q14). Null: no band.
 */
export function slowerBand(id: number): readonly [number, number] | null {
  if (id <= 10) return null;
  const [lo, hi] = SLOWER_BANDS[id % 5];
  const shift = Math.min(5 * Math.floor((id - 11) / 5), SLOWER_MAX_SHIFT);
  return [Math.max(0, lo - shift), hi - shift];
}
/** The bands of levels 11 to 15 by place in the block (SB-T14-Q12, Q14): 1 the breather, 2 to 4 rising, 0 Hard. */
export const SLOWER_BANDS: Record<number, readonly [number, number]> = { 1: [75, 100], 2: [65, 85], 3: [55, 75], 4: [45, 65], 0: [35, 65] };
/** How far later blocks move the bands down at most (SB-T14-Q13): the 4th place stops at 30 to 50. */
export const SLOWER_MAX_SHIFT = 15;

export type SideName = 'valid' | 'idle' | 'fast' | 'careful' | 'slowed' | 'neverDigs' | 'tapsAll' | 'slower' | 'length';

export interface Side {
  name: SideName;
  ok: boolean;
  /** What was measured, in a few words. */
  detail: string;
}

export interface Check {
  ok: boolean;
  seed: number;
  level: LevelDef;
  /** The sides run, in order; with `full` false the check stops at the first that fails. */
  sides: Side[];
  /** The difficulty score: the share of 20 plays tapping everything wins (SB-T07-Q32 (6)); null if not run. */
  score: number | null;
  hard: boolean;
  /** Wins of 20 tapping everything; null if not run. */
  tapsAllWins: number | null;
  /** The length planner's time in seconds; null if not run or lost. */
  lengthSecs: number | null;
  /** Careful runs that lost at least one star, of how many; null if not run. */
  carefulStarLoss: { lost: number; of: number } | null;
  /** Wins of 100 by the slower player (SB-T14-Q8, Q14); null if not run (only from level 11, or with `full`). */
  slowerWins: number | null;
}

const count = (runs: Run[], f: (r: Run) => boolean) => runs.filter(f).length;
const runs = (n: number, f: (r: number) => Run) => Array.from({ length: n }, (_, r) => f(r));
const med = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

/**
 * Check one row at one seed. Bot seeds follow tools/round2_levels.probe.ts (careful, slowed and never-digs runs
 * `seed + r`, the fast and length planners `seed`, tapping everything `seed * 100 + r`), so round 2's levels give
 * the numbers recorded for them. `full` runs every side even after one fails (for a report).
 */
export function checkLevel(row: LevelRow, seed = row.seed, opts: { full?: boolean; tuning?: Tuning } = {}): Check {
  const tuning = opts.tuning ?? TUNING;
  const level = generateLevel(row, seed);
  const hard = !!row.hard;
  const check: Check = { ok: true, seed, level, sides: [], score: null, hard, tapsAllWins: null, lengthSecs: null, carefulStarLoss: null, slowerWins: null };
  const side = (name: SideName, ok: boolean, detail: string) => {
    check.sides.push({ name, ok, detail });
    if (!ok) check.ok = false;
    return ok || !!opts.full;
  };

  const errs = [...validateRow(row), ...validateLevel(level)];
  if (!side('valid', errs.length === 0, errs.join('; ') || 'row and level valid')) return check;

  // (2) A player who taps once and then does nothing loses.
  const idle = playLevel(level, { idleAfterStart: true, tuning });
  if (!side('idle', idle.phase !== 'won', `idle player ${idle.phase}`)) return check;

  // (1) Winnable: the fast planner wins (no dead end set by the seed).
  const fast = playBot(level, 'plan', FAST_TICKS, seed, tuning);
  if (!side('fast', fast.won, `fast planner ${fast.won ? 'won' : 'lost'} in ${fast.secs.toFixed(0)} s`)) return check;

  // (1) The careful bot at the user's speed wins every run; Hard costs it a star in 12 to 30 of 60 (Q33, SB-T14-Q9),
  // other levels at most 2 of 20 (SB-T14-Q15).
  const n = hard ? RUNS.carefulHard : RUNS.careful;
  const careful = runs(n, (r) => playBot(level, 'plan', CAREFUL_GAPS, seed + r, tuning));
  const wins = count(careful, (x) => x.won);
  const lost = count(careful, (x) => x.strikes > 0);
  check.carefulStarLoss = { lost, of: n };
  const starsOk = hard ? lost >= HARD_STAR_LOSS[0] && lost <= HARD_STAR_LOSS[1] : lost <= PLAIN_STAR_LOSS;
  const starsWant = hard ? `${HARD_STAR_LOSS[0]} to ${HARD_STAR_LOSS[1]}` : `at most ${PLAIN_STAR_LOSS}`;
  if (!side('careful', wins === n && starsOk, `careful won ${wins}/${n}, lost a star in ${lost} (want ${starsWant})`)) return check;

  // (1) The same slowed by half wins every run.
  const slow = runs(RUNS.slowed, (r) => playBot(level, 'plan', SLOWED_GAPS, seed + r, tuning));
  const slowWins = count(slow, (x) => x.won);
  if (!side('slowed', slowWins === RUNS.slowed, `slowed won ${slowWins}/${RUNS.slowed}`)) return check;

  // (3) From level 6, a player who never moves an unwanted plate loses.
  if (row.id >= 6) {
    const never = runs(RUNS.neverDigs, (r) => playBot(level, 'serveOnly', CAREFUL_GAPS, seed + r, tuning));
    const neverWins = count(never, (x) => x.won);
    if (!side('neverDigs', neverWins === 0, `never digs won ${neverWins}/${RUNS.neverDigs}`)) return check;
  }

  // (4) The slope: wins of 20 plays tapping everything inside the level's band (Q21, Q36, Q38). The score.
  const mash = runs(RUNS.tapsAll, (r) => playBot(level, 'human', MASH_TICKS, seed * 100 + r, tuning));
  const mashWins = count(mash, (x) => x.won);
  const band = slopeBand(row.id);
  check.tapsAllWins = mashWins;
  check.score = mashWins / RUNS.tapsAll;
  const bandOk = mashWins >= band[0] && mashWins <= band[1];
  if (!side('tapsAll', bandOk, `taps all won ${mashWins}/${RUNS.tapsAll} (band ${band[0]} to ${band[1]})`)) return check;

  // (4b) The second score from level 11 (SB-T14-Q8, Q14): wins of 100 by the slower player, inside the level type's band.
  const sb = slowerBand(row.id);
  if (row.id > 10 || opts.full) {
    const slower = runs(RUNS.slower, (r) => playBot(level, 'plan', SLOWER_GAPS, seed * 1000 + 500 + r, tuning));
    const slowerWins = count(slower, (x) => x.won);
    check.slowerWins = slowerWins;
    const ok = !sb || (slowerWins >= sb[0] && slowerWins <= sb[1]);
    if (!side('slower', ok, `slower won ${slowerWins}/${RUNS.slower}${sb ? ` (band ${sb[0]} to ${sb[1]})` : ''}`)) return check;
  }

  // (5) Length, by the planner looking every 1.0 s (SB-T14-Q16).
  const len = playBot(level, 'plan', LENGTH_TICKS, seed, tuning);
  const lb = lengthBand(row.id);
  check.lengthSecs = len.won ? len.secs : null;
  const lenOk = len.won && (!lb || (len.secs >= lb[0] && len.secs <= lb[1]));
  const target = lb ? `target ${lb[0]} to ${lb[1]}` : 'no target on a teaching level';
  side('length', lenOk, len.won ? `length ${len.secs.toFixed(0)} s (${target}; careful median ${med(careful.map((x) => x.secs)).toFixed(0)} s)` : 'length planner lost');
  return check;
}

export type Found =
  | { found: true; check: Check; rerolls: number; firstFail: Partial<Record<SideName, number>> }
  | { found: false; row: LevelRow; tried: number; firstFail: Partial<Record<SideName, number>> };

/**
 * Check the row at its seed, then seed + 1, ..., until a level passes or `cap` seeds are tried. `firstFail` counts
 * the side each rejected seed failed first: the side a row's levers miss most.
 */
export function findLevel(row: LevelRow, cap = REROLL_CAP, tuning: Tuning = TUNING): Found {
  const firstFail: Partial<Record<SideName, number>> = {};
  for (let i = 0; i < cap; i++) {
    const c = checkLevel(row, row.seed + i, { tuning });
    if (c.ok) return { found: true, check: c, rerolls: i, firstFail };
    const failed = c.sides.find((s) => !s.ok)!.name;
    firstFail[failed] = (firstFail[failed] ?? 0) + 1;
    if (failed === 'valid') break;
  }
  return { found: false, row, tried: Object.values(firstFail).reduce((a, b) => a + b, 0), firstFail };
}
