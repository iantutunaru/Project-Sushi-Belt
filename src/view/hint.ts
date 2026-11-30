// Which plates the tap hint points at (rules section 5, SB-T06-Q14). Pure: reads the Sim, no Phaser.
import type { Sim } from '../core/sim';

/** Belt spots holding a plate that a seated customer needs now. */
export function wantedSlots(sim: Sim): number[] {
  const out: number[] = [];
  for (let s = 0; s < sim.belt.spots; s++) {
    const p = sim.belt.slots[s];
    if (p && sim.customers.seatNeeding(p.dish) >= 0) out.push(s);
  }
  return out;
}

/** Whether the level's hint runs now: 'firstMove' only before the first tap, 'always' until the level ends. */
export function hintActive(sim: Sim): boolean {
  const mode = sim.level.hint;
  if (!mode) return false;
  if (mode === 'firstMove') return sim.phase === 'ready';
  return sim.phase === 'ready' || sim.phase === 'playing';
}
