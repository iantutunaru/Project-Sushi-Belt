// Shared types of the rules core. No Phaser, no DOM: the core runs the same in the browser, in tests and in a
// headless bot (SB-T06-Q4, Q10).

/** The six dishes, in the order they enter play (docs/design/rules.md section 8). */
export type DishId = 'california' | 'salmonNigiri' | 'salmonAvocado' | 'philadelphia' | 'shrimpTempura' | 'dragon';

export interface Plate {
  /** Unique within one Sim run, in the order plates were made. */
  readonly id: number;
  readonly dish: DishId;
  /** Lid blocker (rules section 4): the dish is hidden until a first tap lifts the lid. */
  lid?: boolean;
  /** Frozen plate blocker: ticks of play until it thaws and can be tapped; absent or 0, not frozen. */
  frost?: number;
  /**
   * Linked pair blocker: the second plate on the same board. Both sit in one belt spot and leave together; only
   * the plate in the spot carries the link (the second plate is in no spot of its own).
   */
  pair?: Plate;
}

/** A blocker the chef puts on the top plate of one drop (LevelDef.dropMods). */
export type DropMod = 'lid' | 'frost' | 'pair';

/**
 * Where a plate flies from and to. Seats and tray slots are indexes; a belt start is where the plate was on the
 * lap, 0..1 from the drop point.
 */
export type FlightFrom = { kind: 'belt'; lapFraction: number } | { kind: 'tray'; slot: number };
export type FlightTo = { kind: 'seat'; seat: number } | { kind: 'tray'; slot: number };

export interface Flight {
  readonly plate: Plate;
  readonly from: FlightFrom;
  readonly to: FlightTo;
  /** Ticks the whole flight takes, and ticks still to go. */
  readonly total: number;
  left: number;
}

export type Phase = 'ready' | 'playing' | 'won' | 'failed';
export type FailCause = 'overflow' | 'patience';

export interface Customer {
  /** Index in the level's queue. */
  readonly index: number;
  readonly order: readonly DishId[];
  /** order[i] has arrived. */
  readonly delivered: boolean[];
  /** order[i] has a plate flying to it. */
  readonly inbound: boolean[];
  state: 'ordering' | 'eating';
  /** Ticks of eating left (state 'eating'). */
  eatLeft: number;
  /**
   * Impatient customer blocker (rules section 4): ticks of patience in all and left. It drains while the customer
   * is seated and some line of the order is still open; empty, the level fails.
   */
  patience?: { total: number; left: number };
}
