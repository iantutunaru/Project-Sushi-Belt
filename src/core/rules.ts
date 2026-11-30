// Rule switches measured in SB-T07 (the difficulty model). One place, so a variant is one value and the parts
// that read it stay small. The variants not picked are removed when SB-T07 logs its pick.

export interface RuleSet {
  /**
   * How the reserve (the tray) gives plates back.
   * 'slots': any parked plate goes out as soon as a seated customer needs it (the rule as built in SB-T06).
   * 'stack': the plates are stacked; only the top plate can go out, so the order of parking matters.
   */
  reserve: 'slots' | 'stack';
  /**
   * Who takes a free seat.
   * 'queue': the customer at the door, by themselves (the rule as built).
   * 'choice': the player picks one of the `waitingShown` customers at the door (`Sim.seat`); the seat stays empty
   * until then.
   */
  seating: 'queue' | 'choice';
  /** How many waiting customers stand at the door with their orders showing (1 as built). */
  waitingShown: number;
}

export const RULES_BUILT: RuleSet = { reserve: 'slots', seating: 'queue', waitingShown: 1 };
