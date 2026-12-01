// Which plates the tap hint points at (rules section 5, SB-T06-Q14). Pure: reads the Sim, no Phaser.
import type { Sim } from '../core/sim';

/** Belt spots whose tap now sends a plate to a seated customer (not a frozen plate; a linked pair with room). */
export function wantedSlots(sim: Sim): number[] {
  const out: number[] = [];
  for (let s = 0; s < sim.belt.spots; s++) if (sim.preview(s) === 'serve') out.push(s);
  return out;
}

/** Whether the level's hint runs now: 'firstMove' only before the first tap, 'always' until the level ends. */
export function hintActive(sim: Sim): boolean {
  const mode = sim.level.hint;
  if (!mode) return false;
  if (mode === 'firstMove') return sim.phase === 'ready';
  return sim.phase === 'ready' || sim.phase === 'playing';
}
