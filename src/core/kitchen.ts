// The chef: makes the next plate from the level's list every `interval` ticks and sets it on the belt at the
// drop point, into the first free spot that passes; after `reachTicks` of waiting while a spot is free elsewhere, he
// slides it into the nearest free spot (SB-T14-Q19). Also owns the overflow countdown (rules section 3).
import type { Belt } from './belt';
import type { DishId, DropMod, Plate } from './types';

export type KitchenStep =
  | { kind: 'none' }
  | { kind: 'placed'; plate: Plate; covered: Plate[]; slot: number; clearedWarning: boolean; slid: boolean }
  | { kind: 'warningStarted' }
  | { kind: 'warningCleared' }
  | { kind: 'pushed'; fallen: Plate[]; plate: Plate; covered: Plate[]; slot: number }
  | { kind: 'spill' };

export class Kitchen {
  private cursor = 0;
  private sizeCursor = 0;
  private dropCursor = 0;
  private nextId: () => number;
  /** Ticks until the next plate is ready (counts only while no plate is waiting). */
  timer: number;
  /** The stack in the chef's hands (bottom first; one plate unless the level stacks), waiting for a free spot. */
  readyStack: Plate[] | null = null;
  /** Ticks left on the overflow countdown, or null when no warning runs. */
  warning: number | null = null;
  /** Ticks the chef has held a plate with the hatch spot taken and another spot free (SB-T14-Q19). */
  waited = 0;

  constructor(
    private list: readonly DishId[],
    readonly interval: number,
    readonly warningTicks: number,
    nextId: () => number,
    /** Catch-up (LevelDef.kitchenRush), in ticks: below this many plates on the belt, ready within `ticks`. */
    readonly rush: { below: number; ticks: number } | null = null,
    /** LevelDef.stackSizes: plates per drop, cycling; null for one plate per drop. */
    private sizes: readonly number[] | null = null,
    /** Countdowns that may still run out before the level fails (Tuning.strikes). */
    public strikesLeft = 1,
    /** LevelDef.dropMods: the blocker of each drop, cycling with the drops; null for none. */
    private mods: readonly (DropMod | null)[] | null = null,
    /** Ticks a frozen plate needs to thaw (Tuning.frostLaps laps of the belt). */
    private frostTicks = 0,
    /** Ticks the chef waits for the hatch spot before sliding to the nearest free spot (Tuning.chefReachSeconds); 0 never. */
    readonly reachTicks = 0,
  ) {
    this.timer = interval;
    this.nextId = nextId;
  }

  /** The next plate from the list; the list starts again from the top when it ends (SB-T06-Q2). */
  take(): Plate {
    const dish = this.list[this.cursor % this.list.length];
    this.cursor++;
    return { id: this.nextId(), dish };
  }

  /** The top plate in the chef's hands, or null. */
  get ready(): Plate | null {
    return this.readyStack ? this.readyStack[this.readyStack.length - 1] : null;
  }

  /**
   * The chef's next drop: one plate, or a stack where the level says so (bottom first), with the drop's blocker:
   * frost on the top plate, or a linked pair (the first plate in the spot, carrying the second).
   */
  takeStack(): Plate[] {
    const n = this.sizes ? this.sizes[this.sizeCursor++ % this.sizes.length] : 1;
    const mod = this.mods ? this.mods[this.dropCursor % this.mods.length] : null;
    this.dropCursor++;
    const stack = Array.from({ length: n }, () => this.take());
    if (mod === 'pair' && stack.length === 2) {
      stack[0].pair = stack[1];
      return [stack[0]];
    }
    if (mod === 'frost') stack[stack.length - 1].frost = this.frostTicks;
    return stack;
  }

  /** The dish the chef will make after the one in hand (for drawing a preview). */
  peek(): DishId {
    return this.list[this.cursor % this.list.length];
  }

  step(belt: Belt): KitchenStep {
    if (!this.readyStack) {
      if (this.rush && belt.count < this.rush.below) this.timer = Math.min(this.timer, this.rush.ticks);
      this.timer--;
      if (this.timer <= 0) this.readyStack = this.takeStack();
    }
    if (!this.readyStack) return { kind: 'none' };

    const atDrop = belt.slotAtDrop();
    let slot = atDrop;
    if (belt.slots[atDrop] && !belt.full) {
      this.waited++;
      if (this.reachTicks > 0 && this.waited >= this.reachTicks) slot = belt.nearestFree(atDrop);
    } else if (belt.full) {
      this.waited = 0;
    }
    if (!belt.slots[slot]) {
      const stack = this.readyStack;
      belt.put(slot, stack);
      const plate = stack[stack.length - 1];
      this.readyStack = null;
      this.timer = this.interval;
      this.waited = 0;
      // A plate placed right after a spot freed ends a running warning in the same step.
      const clearedWarning = this.warning !== null;
      this.warning = null;
      return { kind: 'placed', plate, covered: stack.slice(0, -1), slot, clearedWarning, slid: slot !== atDrop };
    }

    if (belt.full) {
      if (this.warning === null) {
        this.warning = this.warningTicks;
        return { kind: 'warningStarted' };
      }
      this.warning--;
      if (this.warning > 0) return { kind: 'none' };
      this.strikesLeft--;
      if (this.strikesLeft <= 0) return { kind: 'spill' };
      // A strike (fail form B): the chef pushes his plates into the spot at the drop point; what was there falls.
      const fallen: Plate[] = [];
      for (let p = belt.take(slot); p; p = belt.take(slot)) {
        fallen.push(p);
        if (p.pair) fallen.push(p.pair);
      }
      const stack = this.readyStack;
      belt.put(slot, stack);
      this.readyStack = null;
      this.timer = this.interval;
      this.warning = null;
      return { kind: 'pushed', fallen, plate: stack[stack.length - 1], covered: stack.slice(0, -1), slot };
    }

    if (this.warning !== null) {
      this.warning = null;
      return { kind: 'warningCleared' };
    }
    return { kind: 'none' };
  }
}
