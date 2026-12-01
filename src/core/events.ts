// Every event the core sends. Views, effects, sound and analytics listen; none of them changes the rules
// (SB-T06-Q10). A new listener needs no change here; a new rule adds its event to this union.
import type { Customer, FailCause, Flight, Plate } from './types';

export type SimEvent =
  /** The first tap: the clock starts. */
  | { type: 'started'; tick: number }
  /** The chef set a plate on the belt; `covered` are the plates under it when the level stacks plates. */
  | { type: 'plateAdded'; tick: number; plate: Plate; covered: Plate[]; slot: number }
  /** A plate left the belt or the tray (tap, or the tray sending by itself). */
  | { type: 'plateSent'; tick: number; flight: Flight }
  /** A plate landed at a seat or in the tray. */
  | { type: 'plateLanded'; tick: number; flight: Flight }
  /**
   * A tap the rules refused: `why` 'full', no customer needs the dish and the tray has no room (for a linked pair,
   * room for both); 'frozen', the plate has not thawed (rules section 4).
   */
  | { type: 'tapRefused'; tick: number; plate: Plate; slot: number; why: 'full' | 'frozen' }
  /** Lid blocker: a first tap lifted the lid; the dish shows and the plate stays on the belt. */
  | { type: 'lidLifted'; tick: number; plate: Plate; slot: number }
  /** Frozen plate blocker: the frost melted one step; `stepsLeft` 0 means thawed, it can be tapped now. */
  | { type: 'frostMelted'; tick: number; plate: Plate; slot: number; stepsLeft: number }
  /** Impatient customer blocker: the patience ring crossed warning `step` (1 to 3) as it runs low. */
  | { type: 'patienceWarning'; tick: number; customer: Customer; seat: number; step: number }
  /** A customer's order is complete; they start eating. */
  | { type: 'orderComplete'; tick: number; customer: Customer; seat: number }
  /** A customer finished eating and left the seat. */
  | { type: 'customerLeft'; tick: number; customer: Customer; seat: number }
  /** The door customer sat down. */
  | { type: 'customerSeated'; tick: number; customer: Customer; seat: number }
  /** The belt is full while the kitchen has a plate ready: the countdown runs. */
  | { type: 'overflowWarning'; tick: number; ticksLeft: number }
  /** A spot freed before the countdown ended. */
  | { type: 'overflowCleared'; tick: number }
  /** A countdown ran out with strikes left (fail form B): `fallen` left the belt, `left` strikes remain. */
  | { type: 'strike'; tick: number; fallen: Plate[]; left: number; slot: number }
  | { type: 'won'; tick: number }
  | { type: 'failed'; tick: number; cause: FailCause }
  /**
   * Continue after a fail (the ad, SB-T08-Q6): `cleared` left the tray, one strike is back, the countdown starts
   * again from the top, and the board waits for the next tap.
   */
  | { type: 'continued'; tick: number; cleared: Plate[] };

export type SimEventType = SimEvent['type'];
export type Listener = (e: SimEvent) => void;

export class Emitter {
  private listeners = new Set<Listener>();

  on(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(e: SimEvent) {
    for (const fn of this.listeners) fn(e);
  }
}
