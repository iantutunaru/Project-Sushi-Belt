// Start values that are not per level. All marked tuning in docs/design/rules.md; changed after play, never
// inside logic (SB-T06-Q7, Q10). Times in seconds here; the core converts them to ticks.

export interface Tuning {
  /** Fixed simulation rate. */
  ticksPerSecond: number;
  /** Seconds for one lap of the belt (about 120 px/s on the 540x960 layout). */
  lapSeconds: number;
  /** Seconds a plate flies to a customer or the tray. */
  flightSeconds: number;
  /** Seconds a customer eats after the order is complete, before the next customer sits. */
  eatSeconds: number;
  /** Seconds of the overflow countdown before a strike (6 since SB-T07-Q29). */
  overflowSeconds: number;
  /**
   * How many countdowns may run out (SB-T07-Q9); 3 since SB-T07-Q23. 1, fail form A: the first one fails the level. 3, fail form B:
   * the chef pushes his plates in, the plates in that spot fall off and a strike is lost; the third fails.
   */
  strikes: number;
  /**
   * Lid blocker: true, the rule of section 4 (the first tap lifts the lid, the second sends); false, a probe variant
   * (SB-T14): a tap sends the lidded plate at once, unseen, and the lid comes off as it leaves.
   */
  lidLift: boolean;
  /** Frozen plate blocker: laps of the belt a frozen plate needs to thaw (rules section 4). */
  frostLaps: number;
  /** Impatient customer blocker: seconds of patience when the level gives none of its own. */
  patienceSeconds: number;
  /** Impatient customer: the shares of patience left at which the ring warns (three warnings, rules section 4). */
  patienceWarnings: readonly number[];
}

export const TUNING: Tuning = {
  ticksPerSecond: 60,
  lapSeconds: 16,
  flightSeconds: 0.35,
  eatSeconds: 1.2,
  overflowSeconds: 6,
  strikes: 3,
  lidLift: true,
  frostLaps: 2,
  patienceSeconds: 15,
  patienceWarnings: [0.5, 0.25, 0.1],
};

export const toTicks = (seconds: number, t: Tuning) => Math.max(1, Math.round(seconds * t.ticksPerSecond));
