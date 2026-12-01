// The core's bots: a greedy player for the headless browser check (`chooseTap`, `playLevel`), and the players the
// checker measures a level with (`planTap`, `playBot`; SB-T07, moved here from tools/dig_bots.ts). No Phaser, no DOM.
import { Sim } from './sim';
import type { LevelDef } from './level';
import { rng, type Rng } from './rng';
import { TUNING, type Tuning } from './tuning';
import type { DishId, FailCause } from './types';

/**
 * The belt spot the greedy bot would tap now, or null to wait. It never digs, so it cannot win a level with stacks.
 * Blockers: it never taps a frozen plate and parks a linked pair only with room for both.
 */
export function chooseTap(sim: Sim): number | null {
  const { belt, customers, tray, kitchen } = sim;
  // 1. A plate a seated customer needs goes straight to them.
  for (let s = 0; s < belt.spots; s++) if (sim.preview(s) === 'serve') return s;
  // 2. Near overflow, park a plate in the tray: first one the door customer wants, else any.
  const crowded = belt.count >= belt.spots - 1 || kitchen.warning !== null;
  if (!crowded || tray.freeSlot() < 0) return null;
  const parkable = (s: number) => sim.preview(s) === 'park';
  const door = customers.door;
  if (door) {
    for (let s = 0; s < belt.spots; s++) {
      const p = belt.slots[s];
      if (p && parkable(s) && door.order.includes(p.dish)) return s;
    }
  }
  for (let s = 0; s < belt.spots; s++) if (parkable(s)) return s;
  return null;
}

export interface BotResult {
  phase: Sim['phase'];
  /** Ticks from the first tap to the end. */
  ticks: number;
  taps: number;
}

/**
 * Play a level to the end: the bot looks every `thinkTicks` ticks (its reaction time) and taps at most once.
 * `idleAfterStart` makes it tap once and then do nothing: the idle player of the checker's bar.
 */
export function playLevel(
  level: LevelDef,
  opts: { thinkTicks?: number; maxTicks?: number; tuning?: Tuning; idleAfterStart?: boolean } = {},
): BotResult {
  const sim = new Sim(level, opts.tuning);
  const think = opts.thinkTicks ?? 20;
  const max = opts.maxTicks ?? 60 * 60 * 10;
  let taps = 0;
  const first = chooseTap(sim) ?? sim.belt.slots.findIndex(Boolean);
  sim.tap(first);
  taps++;
  for (let t = 0; t < max && sim.phase === 'playing'; t++) {
    if (!opts.idleAfterStart && t % think === 0) {
      const s = chooseTap(sim);
      if (s !== null) {
        sim.tap(s);
        taps++;
      }
    }
    sim.step();
  }
  return { phase: sim.phase, ticks: sim.tick, taps };
}

// ---- The checker's players (SB-T07-Q32) ----

/**
 * The user's speeds, from round 1's tap files (docs/sessions/SB-T07-r1.md). Measured: the gaps between the taps
 * of the one careful play (`dig6` play 2), in ticks; a bot given this list waits a gap drawn from it before every
 * look. Inferred: that a gap between taps is the time a look takes (some of it was waiting for a plate), which
 * makes the bot a little slower than the user, on purpose for the winnable side.
 */
export const CAREFUL_GAPS: readonly number[] = [25, 50, 57, 11, 68, 30, 119, 127, 81, 269, 127, 120, 112, 32, 99, 30, 121, 28, 91, 62, 80, 64, 56, 217, 11, 96, 15, 141, 22, 275, 186, 19, 60, 38, 55, 103];
/** Every gap times `factor`. */
export const slowed = (gaps: readonly number[], factor: number): number[] => gaps.map((g) => Math.round(g * factor));
/** The careful gaps slowed by half: the margin of the winnable side. */
export const SLOWED_GAPS: readonly number[] = slowed(CAREFUL_GAPS, 1.5);
/**
 * The slower player of the second difficulty score (SB-T14-Q8): the careful gaps doubled, a stand-in for a newer
 * player [inferred], checked against the user's play.
 */
export const SLOWER_GAPS: readonly number[] = slowed(CAREFUL_GAPS, 2);
/** The fast planner: a look every 0.33 s. A level it loses is a dead end (or beyond this planner). */
export const FAST_TICKS = 20;
/**
 * The length planner: a look every 1.0 s. SB-T14-Q16: on SB-T14 round 1's levels 6 to 20 its times were 0.99 of the
 * user's (median; 0.76 to 1.65 a level), where 0.75 s (SB-T07 round 2's speed) gave 0.84.
 */
export const LENGTH_TICKS = 60;
/** Tapping everything: one tap every 0.2 s, measured in round 1. */
export const MASH_TICKS = 12;

/**
 * 'plan' taps a wanted plate, else digs for one as soon as it can (keeping one reserve slot back), else, on a
 * crowded belt, parks the plate the door customer wants; 'planForced' digs only when crowded (a probe variant);
 * 'serveOnly' taps wanted plates and never moves anything else (the player who never digs); 'human' taps any top
 * plate, wanted or not, also with the reserve full (tapping everything, as the user did in round 1).
 */
export type Policy = 'plan' | 'planForced' | 'serveOnly' | 'human';

/** Ticks between looks: a fixed number, or a list to draw each wait from. */
export type Think = number | readonly number[];

/** A wait that marks a plate as not wanted soon (only the door customer's order shows beside the seats'). */
const UNKNOWN = 100;
const needs = (sim: Sim, d: DishId) => sim.customers.seatNeeding(d) >= 0;
const crowded = (sim: Sim) => sim.belt.count >= sim.belt.spots - 1 || sim.kitchen.warning !== null;
const wait = (sim: Sim, dish: DishId) => (sim.customers.door?.order.includes(dish) ? 0 : UNKNOWN);

/**
 * The belt spot a checker player taps now, or null to wait. `r` is used only by 'human'. Blockers: the planners
 * see what the player sees: a frozen plate cannot be moved; a linked pair needs room for both.
 */
export function planTap(sim: Sim, policy: Policy, r: Rng): number | null {
  const { belt, tray } = sim;
  const occ = belt.slots.map((p, s) => (p ? s : -1)).filter((s) => s >= 0);
  if (policy === 'human') return occ.length ? occ[Math.floor(r() * occ.length)] : null;
  const wanted = occ.filter((s) => sim.preview(s) === 'serve');
  if (policy === 'serveOnly') {
    // It never moves an unwanted plate: a linked pair only when both plates go to customers.
    const both = (s: number) => {
      const p = belt.slots[s]!;
      const q = p.pair;
      if (!q) return true;
      return q.dish === p.dish ? sim.openLines(p.dish) >= 2 : sim.openLines(p.dish) > 0 && sim.openLines(q.dish) > 0;
    };
    const w = wanted.find(both);
    if (w !== undefined) return w;
  } else if (wanted.length) return wanted[0];
  const movable = occ.filter((s) => sim.preview(s) === 'park');
  if (policy === 'serveOnly' || tray.freeSlot() < 0 || !movable.length) return null;
  const isCrowded = crowded(sim);
  // What a move would uncover, and how soon the moved plate itself is wanted.
  const scored = movable.map((s) => {
    const p = belt.slots[s]!;
    const below = belt.under[s][belt.under[s].length - 1];
    const w = p.pair ? Math.min(wait(sim, p.dish), wait(sim, p.pair.dish)) : wait(sim, p.dish);
    return { s, uncovers: !!below && !below.frost && needs(sim, below.dish), w };
  });
  const soonest = (a: typeof scored) => a.reduce((m, x) => (x.w < m.w ? x : m));
  const digs = scored.filter((x) => x.uncovers);
  if (digs.length && (isCrowded || (policy === 'plan' && tray.used <= tray.slots.length - 2))) return soonest(digs).s;
  if (!isCrowded) return null;
  return soonest(scored).s;
}

export interface Run {
  won: boolean;
  /** Seconds of play from the first tap to the end. */
  secs: number;
  /** Plates moved from the belt to the reserve. */
  parks: number;
  /** Stars lost to `strike` events; the countdown that fails the level is the `failed` event and is not counted. */
  strikes: number;
  /** Why a lost run failed; null when won or out of time. */
  cause: FailCause | null;
}

/** A player's choice, given the level's state and the run's random source. */
export type Chooser = (sim: Sim, r: Rng) => number | null;

/**
 * Play a level with any chooser: one look after a wait drawn from `think` (the first look comes at once with a
 * fixed number), at most one tap a look; seeded, so a run repeats exactly. Ten minutes at most.
 */
export function playWith(level: LevelDef, choose: Chooser, think: Think, seed: number, tuning: Tuning = TUNING): Run {
  const sim = new Sim(level, tuning);
  const r = rng(seed);
  let parks = 0;
  let strikes = 0;
  let cause: FailCause | null = null;
  sim.on((e) => {
    if (e.type === 'plateSent' && e.flight.from.kind === 'belt' && e.flight.to.kind === 'tray') parks++;
    if (e.type === 'strike') strikes++;
    if (e.type === 'failed') cause = e.cause;
  });
  const nextWait = () => (typeof think === 'number' ? think : think[Math.floor(r() * think.length)]);
  sim.tap(choose(sim, r) ?? sim.belt.slots.findIndex(Boolean));
  let next = typeof think === 'number' ? 0 : nextWait();
  for (let t = 0; t < 60 * 600 && sim.phase === 'playing'; t++) {
    if (t >= next) {
      const s = choose(sim, r);
      if (s !== null) sim.tap(s);
      next = t + nextWait();
    }
    sim.step();
  }
  return { won: sim.phase === 'won', secs: sim.tick / 60, parks, strikes, cause };
}

/** Play a level as one of the checker's players. */
export function playBot(level: LevelDef, policy: Policy, think: Think, seed: number, tuning: Tuning = TUNING): Run {
  return playWith(level, (sim, r) => planTap(sim, policy, r), think, seed, tuning);
}
