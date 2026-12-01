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
  /** Frozen plate blocker: laps of the belt a frozen plate needs to thaw (rules section 4). */
  frostLaps: number;
  /**
   * Seconds the chef waits for a free spot to pass the hatch while another spot is free; then he slides his plate into
   * the nearest free spot (SB-T14-Q19, rules section 1). 0: he always waits for the spot at the hatch.
   */
  chefReachSeconds: number;
}

export const TUNING: Tuning = {
  ticksPerSecond: 60,
  lapSeconds: 16,
  flightSeconds: 0.35,
  eatSeconds: 1.2,
  overflowSeconds: 6,
  strikes: 3,
  frostLaps: 1.5,
  chefReachSeconds: 4,
};

export const toTicks = (seconds: number, t: Tuning) => Math.max(1, Math.round(seconds * t.ticksPerSecond));
