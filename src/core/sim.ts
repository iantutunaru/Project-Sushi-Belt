// The core loop (docs/design/rules.md section 3): composes the belt, kitchen, customers and tray, routes taps,
// steps at a fixed rate and sends events. No Phaser, no DOM, no clock of its own: the caller feeds it time.
import { Belt } from './belt';
import { Customers } from './customers';
import { Emitter, type Listener, type SimEvent } from './events';
import { Kitchen } from './kitchen';
import { validateLevel, type LevelDef } from './level';
import { Tray } from './tray';
import { TUNING, toTicks, type Tuning } from './tuning';
import type { Flight, FlightFrom, FlightTo, Phase, Plate } from './types';

export type TapResult = 'seat' | 'tray' | 'lifted' | 'refused' | 'empty' | 'ignored';

export class Sim {
  readonly belt: Belt;
  readonly kitchen: Kitchen;
  readonly customers: Customers;
  readonly tray: Tray;
  readonly flights: Flight[] = [];
  phase: Phase = 'ready';
  /** Ticks since the first tap. */
  tick = 0;
  /** Continue was used in this attempt (once per attempt, SB-T08-Q6). */
  continued = false;

  private emitter = new Emitter();
  private plateIds = 0;
  private flightTicks: number;
  /** Real time not yet run, in ms x ticksPerSecond, so whole ticks come out exact (no float drift). */
  private acc = 0;

  constructor(
    readonly level: LevelDef,
    readonly tuning: Tuning = TUNING,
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
      tuning.strikes,
      level.dropMods ?? null,
      tuning.frostLaps * this.belt.loopLen,
    );
    const patience = level.impatient?.length
      ? { indexes: new Set(level.impatient), ticks: toTicks(level.patienceSeconds ?? tuning.patienceSeconds, tuning) }
      : null;
    this.customers = new Customers(level.customers, level.seats, toTicks(tuning.eatSeconds, tuning), patience);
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

  /**
   * Tap the plate in a belt spot. The first tap on a plate starts the clock (rules section 3). Blockers (section 4):
   * a frozen plate refuses the tap; a lid is lifted by the first tap; a linked pair leaves only if both plates have
   * a place.
   */
  tap(slot: number): TapResult {
    if (this.phase === 'won' || this.phase === 'failed') return 'ignored';
    const plate = this.belt.slots[slot];
    if (!plate) return 'empty';
    if (this.phase === 'ready') {
      this.phase = 'playing';
      this.emit({ type: 'started', tick: this.tick });
    }
    if (plate.frost) {
      this.emit({ type: 'tapRefused', tick: this.tick, plate, slot, why: 'frozen' });
      return 'refused';
    }
    if (plate.lid) {
      plate.lid = false;
      this.emit({ type: 'lidLifted', tick: this.tick, plate, slot });
      if (this.tuning.lidLift) return 'lifted';
    }
    const from: FlightFrom = { kind: 'belt', lapFraction: this.belt.fractionOf(slot) };
    if (plate.pair) return this.tapPair(slot, plate, from);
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
    this.emit({ type: 'tapRefused', tick: this.tick, plate, slot, why: 'full' });
    return 'refused';
  }

  /** A linked pair: each plate to a customer who needs it, else to a free tray slot; refused unless both have one. */
  private tapPair(slot: number, front: Plate, from: FlightFrom): TapResult {
    const plates = [front, front.pair!];
    const free = this.tray.slots.map((s, t) => (s === null ? t : -1)).filter((t) => t >= 0);
    const to: FlightTo[] = [];
    for (const p of plates) {
      const seat = this.customers.seatNeeding(p.dish);
      if (seat >= 0) {
        this.customers.reserve(seat, p.dish);
        to.push({ kind: 'seat', seat });
      } else if (free.length) {
        to.push({ kind: 'tray', slot: free.shift()! });
      } else {
        to.forEach((d, i) => d.kind === 'seat' && this.customers.unreserve(d.seat, plates[i].dish));
        this.emit({ type: 'tapRefused', tick: this.tick, plate: front, slot, why: 'full' });
        return 'refused';
      }
    }
    this.belt.take(slot);
    delete front.pair;
    plates.forEach((p, i) => {
      const d = to[i];
      if (d.kind === 'tray') this.tray.slots[d.slot] = 'inbound';
      this.launch(p, from, d);
    });
    return to.some((d) => d.kind === 'tray') ? 'tray' : 'seat';
  }

  /**
   * What a tap on this spot would do now, as far as the player can tell (the bots and the hint read this):
   * 'serve', a plate goes to a seated customer; 'park', to the tray only; 'lift', a lid comes off (its dish is not
   * known); 'blind', a lidded plate leaves unseen (the probe variant `Tuning.lidLift` false); 'refused'; null for an
   * empty spot.
   */
  preview(slot: number): 'serve' | 'park' | 'lift' | 'blind' | 'refused' | null {
    const p = this.belt.slots[slot];
    if (!p) return null;
    if (p.frost) return 'refused';
    if (p.lid) return this.tuning.lidLift ? 'lift' : 'blind';
    const free = this.tray.slots.filter((s) => s === null).length;
    if (!p.pair) return this.customers.seatNeeding(p.dish) >= 0 ? 'serve' : free > 0 ? 'park' : 'refused';
    const q = p.pair;
    const seated = q.dish === p.dish ? Math.min(2, this.openLines(p.dish)) : +(this.openLines(p.dish) > 0) + +(this.openLines(q.dish) > 0);
    if (2 - seated > free) return 'refused';
    return seated > 0 ? 'serve' : 'park';
  }

  /** Order lines for a dish, over the seated customers, with nothing arrived or flying to them. */
  openLines(dish: Plate['dish']): number {
    let n = 0;
    for (const c of this.customers.seats) {
      if (!c || c.state !== 'ordering') continue;
      c.order.forEach((d, i) => {
        if (d === dish && !c.delivered[i] && !c.inbound[i]) n++;
      });
    }
    return n;
  }

  /** Continue is offered: the level failed and Continue was not used in this attempt. */
  get canContinue(): boolean {
    return this.phase === 'failed' && !this.continued;
  }

  /**
   * Continue after a fail (the rewarded ad, SB-T08-Q6, SB-T07-Q18): the tray is emptied (plates flying there too),
   * one strike comes back, the countdown starts again from the top, and the level waits frozen for the next tap, as
   * at its start. Once per attempt; false when not offered.
   */
  continueAfterFail(): boolean {
    if (!this.canContinue) return false;
    const cleared: Plate[] = [];
    this.tray.slots.forEach((s, t) => {
      if (s && s !== 'inbound') cleared.push(s);
      this.tray.slots[t] = null;
    });
    for (let i = this.flights.length - 1; i >= 0; i--) {
      if (this.flights[i].to.kind !== 'tray') continue;
      cleared.push(this.flights[i].plate);
      this.flights.splice(i, 1);
    }
    this.kitchen.strikesLeft = 1;
    this.kitchen.warning = null;
    // A patience fail: the customer whose ring ran out gets it back full.
    for (const c of this.customers.seats) if (c?.patience && c.patience.left <= 0) c.patience.left = c.patience.total;
    this.continued = true;
    this.phase = 'ready';
    this.emit({ type: 'continued', tick: this.tick, cleared });
    return true;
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
    this.stepFrost();
    this.stepFlights();
    if (this.phase !== 'playing') return;
    this.stepCustomers();
    if (this.phase !== 'playing') return;
    this.stepTray();
    this.stepKitchen();
  }

  /** Frozen plates on the belt thaw one tick; the frost melts in steps of one lap (rules section 4). */
  private stepFrost() {
    const lap = this.belt.loopLen;
    for (let s = 0; s < this.belt.spots; s++) {
      const p = this.belt.slots[s];
      if (!p?.frost) continue;
      const before = Math.ceil(p.frost / lap);
      p.frost--;
      const after = Math.ceil(p.frost / lap);
      if (after < before) this.emit({ type: 'frostMelted', tick: this.tick, plate: p, slot: s, stepsLeft: after });
    }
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
      const sat = this.customers.seatFromDoor(seat);
      if (sat) this.emit({ type: 'customerSeated', tick: this.tick, customer: sat, seat });
    }
    const { warnings, emptied } = this.customers.stepPatience(this.tuning.patienceWarnings);
    for (const w of warnings) this.emit({ type: 'patienceWarning', tick: this.tick, ...w });
    if (emptied >= 0) {
      this.phase = 'failed';
      this.emit({ type: 'failed', tick: this.tick, cause: 'patience' });
    }
  }

  /** Tray plates go out by themselves to a seated customer who needs them, leftmost first. */
  private stepTray() {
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
      case 'pushed':
        this.emit({ type: 'strike', tick: this.tick, fallen: r.fallen, left: this.kitchen.strikesLeft, slot: r.slot });
        this.emit({ type: 'plateAdded', tick: this.tick, plate: r.plate, covered: r.covered, slot: r.slot });
        break;
      case 'spill':
        this.phase = 'failed';
        this.emit({ type: 'failed', tick: this.tick, cause: 'overflow' });
        break;
    }
  }
}
