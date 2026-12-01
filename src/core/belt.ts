// The belt: a loop of fixed spots that move together, one unit per tick. Integer units keep every run exact.
// Loop position 0 is the chef's drop point; positions grow in the belt's direction of travel.
import type { Plate } from './types';

export class Belt {
  /** Units per spot, and units in the whole loop. */
  readonly spotLen: number;
  readonly loopLen: number;
  /** How far the belt has moved, in units, 0..loopLen-1. */
  offset = 0;
  /** The plate in each spot that can be tapped: the only plate there, or the top of a stack. */
  readonly slots: (Plate | null)[];
  /** The plates covered by the top plate in each spot, bottom first (empty unless the level stacks plates). */
  readonly under: Plate[][];

  constructor(readonly spots: number, lapTicks: number) {
    this.spotLen = Math.max(1, Math.round(lapTicks / spots));
    this.loopLen = this.spotLen * spots;
    this.slots = new Array<Plate | null>(spots).fill(null);
    this.under = Array.from({ length: spots }, () => []);
  }

  advance() {
    this.offset = (this.offset + 1) % this.loopLen;
  }

  /** Loop position (units) of a spot's centre. */
  centreOf(slot: number): number {
    return (slot * this.spotLen + this.offset + this.spotLen / 2) % this.loopLen;
  }

  /** Loop position as a fraction of the lap, 0..1, for drawing. */
  fractionOf(slot: number): number {
    return this.centreOf(slot) / this.loopLen;
  }

  /** The spot passing the drop point now (the spot whose span covers loop position 0). */
  slotAtDrop(): number {
    const n = this.spots;
    // Spot i spans [i*spotLen + offset, (i+1)*spotLen + offset). Once a spot's front edge has moved past 0,
    // the spot behind it covers the drop point, hence ceil.
    return (((-Math.ceil(this.offset / this.spotLen)) % n) + n) % n;
  }

  /**
   * The free spot nearest a spot along the belt, or -1 when the belt is full. At equal distance the spot arriving
   * (behind it, `from - k`) comes before the one that has passed (`from + k`).
   */
  nearestFree(from: number): number {
    const n = this.spots;
    if (!this.slots[from]) return from;
    for (let k = 1; k <= Math.floor(n / 2); k++) {
      for (const s of [(from - k + n) % n, (from + k) % n]) if (!this.slots[s]) return s;
    }
    return -1;
  }

  get count(): number {
    let c = 0;
    for (const p of this.slots) if (p) c++;
    return c;
  }

  get full(): boolean {
    return this.count === this.spots;
  }

  /** Take the top plate of a spot; the plate under it, if any, becomes the top. */
  take(slot: number): Plate | null {
    const p = this.slots[slot];
    this.slots[slot] = this.under[slot].pop() ?? null;
    return p;
  }

  /** Set a stack (bottom first) into an empty spot; its last plate is the top. */
  put(slot: number, stack: Plate[]) {
    this.slots[slot] = stack[stack.length - 1];
    this.under[slot] = stack.slice(0, -1);
  }
}
