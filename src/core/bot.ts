// A simple greedy player for tests and for the headless browser check. SB-T07's checker bot grows from this
// (margin, reaction time, re-roll); keep it free of Phaser and the DOM.
import { Sim } from './sim';
import type { LevelDef } from './level';
import type { Tuning } from './tuning';

/** The belt spot the bot would tap now, or null to wait. */
export function chooseTap(sim: Sim): number | null {
  const { belt, customers, tray, kitchen } = sim;
  // 1. A plate a seated customer needs goes straight to them.
  for (let s = 0; s < belt.spots; s++) {
    const p = belt.slots[s];
    if (p && customers.seatNeeding(p.dish) >= 0) return s;
  }
  // 2. Near overflow, park a plate in the tray: first one the door customer wants, else any.
  const crowded = belt.count >= belt.spots - 1 || kitchen.warning !== null;
  if (!crowded || tray.freeSlot() < 0) return null;
  const door = customers.door;
  if (door) {
    for (let s = 0; s < belt.spots; s++) {
      const p = belt.slots[s];
      if (p && door.order.includes(p.dish)) return s;
    }
  }
  for (let s = 0; s < belt.spots; s++) if (belt.slots[s]) return s;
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
 * `idleAfterStart` makes it tap once and then do nothing, to test the overflow fail.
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
