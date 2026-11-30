// The tray on the counter: a few slots that hold plates nobody seated needs yet (rules section 3).
import type { Plate } from './types';

export class Tray {
  /** A plate in the slot, or 'inbound' while one flies there. */
  readonly slots: (Plate | 'inbound' | null)[];

  constructor(size: number) {
    this.slots = new Array<Plate | 'inbound' | null>(size).fill(null);
  }

  /** The leftmost free slot, or -1 when full. */
  freeSlot(): number {
    return this.slots.indexOf(null);
  }

  get used(): number {
    return this.slots.filter((s) => s !== null).length;
  }

  plateAt(slot: number): Plate | null {
    const s = this.slots[slot];
    return s && s !== 'inbound' ? s : null;
  }
}
