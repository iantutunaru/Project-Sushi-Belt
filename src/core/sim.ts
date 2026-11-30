// The core loop (docs/design/rules.md section 3): composes the belt, kitchen, customers and tray, routes taps,
// steps at a fixed rate and sends events. No Phaser, no DOM, no clock of its own: the caller feeds it time.
import { Belt } from './belt';
import { Customers } from './customers';
import { Emitter, type Listener, type SimEvent } from './events';
import { Kitchen } from './kitchen';
import { validateLevel, type LevelDef } from './level';
import { RULES_BUILT, type RuleSet } from './rules';
import { Tray } from './tray';
import { TUNING, toTicks, type Tuning } from './tuning';
import type { Flight, FlightFrom, FlightTo, Phase, Plate } from './types';

export type TapResult = 'seat' | 'tray' | 'refused' | 'empty' | 'ignored';

export class Sim {
  readonly belt: Belt;
  readonly kitchen: Kitchen;
  readonly customers: Customers;
  readonly tray: Tray;
  readonly flights: Flight[] = [];
  phase: Phase = 'ready';
  /** Ticks since the first tap. */
  tick = 0;

  private emitter = new Emitter();
  private plateIds = 0;
  private flightTicks: number;
  /** Real time not yet run, in ms x ticksPerSecond, so whole ticks come out exact (no float drift). */
  private acc = 0;

  constructor(
    readonly level: LevelDef,
    readonly tuning: Tuning = TUNING,
    readonly rules: RuleSet = RULES_BUILT,
  ) {
    const errs = validateLevel(level);
    if (errs.length) throw new Error(`Level ${level.id} is invalid: ${errs.join('; ')}`);
    this.flightTicks = toTicks(tuning.flightSeconds, tuning);
    this.belt = new Belt(level.beltSpots, toTicks(tuning.lapSeconds, tuning));
    this.kitchen = new Kitchen(
      level.plates,
      toTicks(level.kitchenSeconds, tuning),
      toTicks(tuning.overflowSeconds, tuning),
      () => this.plateIds++,
      level.kitchenRush
        ? { below: level.kitchenRush.below, ticks: toTicks(level.kitchenRush.seconds, tuning) }
        : null,
      level.stackSizes ?? null,
    );
    this.customers = new Customers(level.customers, level.seats, toTicks(tuning.eatSeconds, tuning), rules.waitingShown);
    this.tray = new Tray(level.traySlots);
    // Start plates spread evenly over the belt (SB-T06-Q6).
    const n = level.startPlates;
    for (let k = 0; k < n; k++) this.belt.put(Math.floor((k * level.beltSpots) / n), this.kitchen.takeStack());
  }

  on(fn: Listener): () => void {
    return this.emitter.on(fn);
  }

  private emit(e: SimEvent) {
    this.emitter.emit(e);
  }

  /** Feed real time (ms); runs whole ticks and keeps the remainder. Long gaps are capped at 100 ms. */
  advance(ms: number) {
    this.acc += Math.round(Math.min(Math.max(ms, 0), 100) * this.tuning.ticksPerSecond);
    while (this.acc >= 1000) {
      this.acc -= 1000;
      this.step();
    }
  }

  /** Tap the plate in a belt spot. The first tap on a plate starts the clock (rules section 3). */
  tap(slot: number): TapResult {
    if (this.phase === 'won' || this.phase === 'failed') return 'ignored';
    const plate = this.belt.slots[slot];
    if (!plate) return 'empty';
    if (this.phase === 'ready') {
      this.phase = 'playing';
      this.emit({ type: 'started', tick: this.tick });
    }
    const from: FlightFrom = { kind: 'belt', lapFraction: this.belt.fractionOf(slot) };
    const seat = this.customers.seatNeeding(plate.dish);
    if (seat >= 0) {
      this.belt.take(slot);
      this.customers.reserve(seat, plate.dish);
      this.launch(plate, from, { kind: 'seat', seat });
      return 'seat';
    }
    const t = this.tray.freeSlot();
    if (t >= 0) {
      this.belt.take(slot);
      this.tray.slots[t] = 'inbound';
      this.launch(plate, from, { kind: 'tray', slot: t });
      return 'tray';
    }
    this.emit({ type: 'tapRefused', tick: this.tick, plate, slot });
    return 'refused';
  }

  private launch(plate: Plate, from: FlightFrom, to: FlightTo) {
    const flight: Flight = { plate, from, to, total: this.flightTicks, left: this.flightTicks };
    this.flights.push(flight);
    this.emit({ type: 'plateSent', tick: this.tick, flight });
  }

  /** One fixed tick. Does nothing before the first tap or after the level ends. */
  step() {
    if (this.phase !== 'playing') return;
    this.tick++;
    this.belt.advance();
    this.stepFlights();
    if (this.phase !== 'playing') return;
    this.stepCustomers();
    this.stepTray();
    this.stepKitchen();
  }

  private stepFlights() {
    for (let i = 0; i < this.flights.length; ) {
      const f = this.flights[i];
      f.left--;
      if (f.left > 0) {
        i++;
        continue;
      }
      this.flights.splice(i, 1);
      if (f.to.kind === 'tray') {
        this.tray.slots[f.to.slot] = f.plate;
        this.emit({ type: 'plateLanded', tick: this.tick, flight: f });
        continue;
      }
      const seat = f.to.seat;
      const done = this.customers.deliver(seat, f.plate.dish);
      this.emit({ type: 'plateLanded', tick: this.tick, flight: f });
      if (done) {
        this.emit({ type: 'orderComplete', tick: this.tick, customer: this.customers.seats[seat]!, seat });
        if (this.customers.allServed()) {
          this.phase = 'won';
          this.emit({ type: 'won', tick: this.tick });
          return;
        }
      }
    }
  }

  private stepCustomers() {
    for (const { seat, customer } of this.customers.stepEating()) {
      this.emit({ type: 'customerLeft', tick: this.tick, customer, seat });
      if (this.rules.seating !== 'queue') continue;
      const sat = this.customers.seatFromDoor(seat);
      if (sat) this.emit({ type: 'customerSeated', tick: this.tick, customer: sat, seat });
    }
  }

  /** 'choice' seating: the player sends the `which`-th customer at the door to the leftmost empty seat. */
  seat(which: number): boolean {
    if (this.phase !== 'playing' && this.phase !== 'ready') return false;
    const seat = this.customers.seats.indexOf(null);
    if (seat < 0) return false;
    const sat = this.customers.seatFromDoor(seat, which);
    if (!sat) return false;
    this.emit({ type: 'customerSeated', tick: this.tick, customer: sat, seat });
    return true;
  }

  /**
   * Tray plates go out by themselves to a seated customer who needs them, leftmost first. With the 'stack'
   * reserve only the top plate can go (and the one under it once it has gone); a plate still flying to the stack
   * covers what is under it.
   */
  private stepTray() {
    if (this.rules.reserve === 'stack') {
      for (let t = this.tray.slots.length - 1; t >= 0; t--) {
        const top = this.tray.slots[t];
        if (top === null) continue;
        if (top === 'inbound') return;
        const seat = this.customers.seatNeeding(top.dish);
        if (seat < 0) return;
        this.tray.slots[t] = null;
        this.customers.reserve(seat, top.dish);
        this.launch(top, { kind: 'tray', slot: t }, { kind: 'seat', seat });
      }
      return;
    }
    for (let t = 0; t < this.tray.slots.length; t++) {
      const plate = this.tray.plateAt(t);
      if (!plate) continue;
      const seat = this.customers.seatNeeding(plate.dish);
      if (seat < 0) continue;
      this.tray.slots[t] = null;
      this.customers.reserve(seat, plate.dish);
      this.launch(plate, { kind: 'tray', slot: t }, { kind: 'seat', seat });
    }
  }

  private stepKitchen() {
    const r = this.kitchen.step(this.belt);
    switch (r.kind) {
      case 'placed':
        if (r.clearedWarning) this.emit({ type: 'overflowCleared', tick: this.tick });
        this.emit({ type: 'plateAdded', tick: this.tick, plate: r.plate, covered: r.covered, slot: r.slot });
        break;
      case 'warningStarted':
        this.emit({ type: 'overflowWarning', tick: this.tick, ticksLeft: this.kitchen.warning! });
        break;
      case 'warningCleared':
        this.emit({ type: 'overflowCleared', tick: this.tick });
        break;
      case 'spill':
        this.phase = 'failed';
        this.emit({ type: 'failed', tick: this.tick, cause: 'overflow' });
        break;
    }
  }
}
