import { describe, expect, it } from 'vitest';
import { LEVELS, LEVEL_FULL_LOOP } from '../data/levels';
import { playLevel } from './bot';
import type { SimEvent } from './events';
import { validateLevel, type LevelDef } from './level';
import { Sim } from './sim';
import { TUNING } from './tuning';

const C = 'california';
const N = 'salmonNigiri';
const A = 'salmonAvocado';

/** A small level; tests override what they need. */
const mk = (o: Partial<LevelDef> = {}): LevelDef => ({
  id: 99,
  seats: 2,
  traySlots: 2,
  beltSpots: 6,
  startPlates: 0,
  kitchenSeconds: 1,
  plates: [C, N],
  customers: [[C], [N]],
  ...o,
});

const slotOf = (sim: Sim, dish: string) => sim.belt.slots.findIndex((p) => p?.dish === dish);
const run = (sim: Sim, ticks: number) => {
  for (let i = 0; i < ticks; i++) sim.step();
};
const record = (sim: Sim) => {
  const log: SimEvent[] = [];
  sim.on((e) => log.push(e));
  return log;
};
const types = (log: SimEvent[]) => log.map((e) => e.type);
const flight = Math.round(TUNING.flightSeconds * 60);
const eat = Math.round(TUNING.eatSeconds * 60);

describe('levels', () => {
  it('every shipped level is valid', () => {
    for (const l of LEVELS) expect(validateLevel(l)).toEqual([]);
  });

  it('catches a dish that is ordered but never cooked', () => {
    expect(validateLevel(mk({ plates: [N] })).join()).toMatch(/california/);
  });
});

describe('Sim: clock', () => {
  it('stays frozen until the first tap on a plate', () => {
    const sim = new Sim(mk({ startPlates: 1 }));
    run(sim, 300);
    expect(sim.belt.offset).toBe(0);
    expect(sim.belt.count).toBe(1);
    expect(sim.tap(3)).toBe('empty'); // an empty spot does not start the clock
    expect(sim.phase).toBe('ready');
    sim.tap(0);
    expect(sim.phase).toBe('playing');
    run(sim, 10);
    expect(sim.belt.offset).toBe(10);
  });

  it('turns real time into whole ticks and caps long gaps', () => {
    const sim = new Sim(mk({ startPlates: 1, customers: [[N]], plates: [C, N] }));
    sim.tap(0); // to the tray, starts the clock
    sim.advance(50); // 3 ticks at 60 per second, remainder kept
    expect(sim.tick).toBe(3);
    sim.advance(5000); // capped at 100 ms
    expect(sim.tick).toBe(9);
  });
});

describe('Sim: taps', () => {
  it('sends a plate to the leftmost seated customer who needs it', () => {
    const sim = new Sim(mk({ startPlates: 2, plates: [N, C], customers: [[C], [N]] }));
    expect(sim.tap(slotOf(sim, N))).toBe('seat');
    expect(sim.flights[0].to).toEqual({ kind: 'seat', seat: 1 });
  });

  it('with two customers needing the dish, the left one gets it', () => {
    const sim = new Sim(mk({ startPlates: 1, plates: [C], customers: [[C], [C]] }));
    sim.tap(0);
    expect(sim.flights[0].to).toEqual({ kind: 'seat', seat: 0 });
  });

  it('two taps of the same dish do not both go to one order line', () => {
    const sim = new Sim(mk({ startPlates: 2, plates: [C, C], customers: [[C], [C]] }));
    sim.tap(0);
    sim.tap(3);
    expect(sim.flights.map((f) => f.to)).toEqual([
      { kind: 'seat', seat: 0 },
      { kind: 'seat', seat: 1 },
    ]);
  });

  it('goes to the tray when no seated customer needs it, and is refused when the tray is full', () => {
    const sim = new Sim(mk({ startPlates: 3, traySlots: 2, plates: [A, A, A, C, N], customers: [[C], [N], [A]] }));
    const log = record(sim);
    expect(sim.tap(0)).toBe('tray');
    expect(sim.tap(2)).toBe('tray');
    expect(sim.tap(4)).toBe('refused');
    expect(sim.belt.slots[4]?.dish).toBe(A); // the refused plate stays on the belt
    expect(types(log)).toContain('tapRefused');
  });

  it('the door customer does not take plates', () => {
    const sim = new Sim(mk({ seats: 1, startPlates: 1, plates: [N, C], customers: [[C], [N]] }));
    expect(sim.tap(0)).toBe('tray');
  });
});

describe('Sim: customers and the tray', () => {
  it('a complete order: eat, leave, the door customer sits, the next comes to the door', () => {
    const sim = new Sim(mk({ seats: 1, startPlates: 1, plates: [C, N, A], customers: [[C], [N], [A]] }));
    const log = record(sim);
    sim.tap(0);
    run(sim, flight);
    expect(types(log)).toContain('orderComplete');
    expect(sim.customers.seats[0]?.state).toBe('eating');
    run(sim, eat);
    expect(types(log)).toEqual(expect.arrayContaining(['customerLeft', 'customerSeated']));
    expect(sim.customers.seats[0]?.order).toEqual([N]);
    expect(sim.customers.door?.order).toEqual([A]);
    expect(sim.customers.waiting).toBe(1);
  });

  it('a tray plate goes out by itself when a customer who needs it sits', () => {
    const sim = new Sim(mk({ seats: 1, startPlates: 2, plates: [N, C], customers: [[C], [N]] }));
    sim.tap(slotOf(sim, N)); // to the tray
    sim.tap(slotOf(sim, C)); // to the customer
    run(sim, flight); // both land; the customer starts eating
    expect(sim.tray.plateAt(0)?.dish).toBe(N);
    run(sim, eat); // the N customer sits; the tray sends in the same tick
    expect(sim.tray.slots[0]).toBeNull();
    expect(sim.flights[0]?.from).toEqual({ kind: 'tray', slot: 0 });
  });

  it('wins when the last customer is served', () => {
    const sim = new Sim(mk({ seats: 1, startPlates: 1, plates: [C], customers: [[C]] }));
    const log = record(sim);
    sim.tap(0);
    run(sim, flight);
    expect(sim.phase).toBe('won');
    expect(types(log).at(-1)).toBe('won');
    run(sim, 100);
    expect(sim.tick).toBe(flight); // nothing moves after the end
  });
});

describe('Sim: kitchen and overflow', () => {
  it('sets plates at the drop point and starts the list again when it ends', () => {
    const sim = new Sim(mk({ startPlates: 1, kitchenSeconds: 0.5, plates: [N, C, A], customers: [[N], [N]] }));
    const log = record(sim);
    sim.tap(0); // the N goes to seat 0
    // One plate per spot passing the drop point at most: 6 spots on a 16 s lap pass every 160 ticks.
    run(sim, 160 * 5);
    const added = log.filter((e) => e.type === 'plateAdded').map((e) => (e.type === 'plateAdded' ? e.plate.dish : ''));
    expect(added.slice(0, 4)).toEqual([C, A, N, C]);
  });

  it('warns when the belt is full and a plate is ready, then spills after the countdown (fail form A)', () => {
    const sim2 = new Sim(mk({ beltSpots: 3, startPlates: 3, traySlots: 1, kitchenSeconds: 0.5, plates: [N, N, N, N, N, C], customers: [[C]], seats: 1 }), { ...TUNING, strikes: 1 });
    const log2 = record(sim2);
    sim2.tap(0); // N to the tray: belt 2 of 3
    run(sim2, 1200);
    const warn = log2.find((e) => e.type === 'overflowWarning');
    const fail = log2.find((e) => e.type === 'failed');
    expect(warn).toBeDefined();
    expect(fail).toMatchObject({ cause: 'overflow' });
    expect(fail!.tick - warn!.tick).toBe(Math.round(TUNING.overflowSeconds * 60));
    expect(sim2.phase).toBe('failed');
  });

  it('a freed spot clears the warning', () => {
    const sim = new Sim(mk({ beltSpots: 3, startPlates: 3, traySlots: 2, kitchenSeconds: 0.5, plates: [N, N, N, N, N, C], customers: [[C]], seats: 1 }));
    const log = record(sim);
    sim.tap(0); // to the tray
    while (!types(log).includes('overflowWarning') && sim.tick < 2000) sim.step();
    expect(sim.kitchen.warning).not.toBeNull();
    sim.tap(sim.belt.slots.findIndex(Boolean)); // second tray slot: frees a spot
    run(sim, 1);
    expect(types(log)).toContain('overflowCleared');
    expect(sim.kitchen.warning).toBeNull();
  });
});

describe('Sim: the chef slides to a free spot (SB-T14-Q19)', () => {
  /** A 6-spot belt with only spot 2 free, the clock running, the chef's first plate ready at tick 60. */
  const setup = (chefReachSeconds: number) => {
    const sim = new Sim(mk(), { ...TUNING, chefReachSeconds });
    for (const s of [0, 1, 3, 4, 5]) sim.belt.put(s, [{ id: 100 + s, dish: C }]);
    sim.phase = 'playing';
    const log = record(sim);
    run(sim, 700);
    const added = log.filter((e) => e.type === 'plateAdded');
    return added[0]?.type === 'plateAdded' ? added[0] : null;
  };

  it('waits 4 s for the hatch spot, then slides the plate into the nearest free spot', () => {
    const e = setup(4);
    expect(e?.slot).toBe(2);
    expect(e?.slid).toBe(true);
    // Ready at tick 60, 240 ticks of waiting.
    expect(e!.tick).toBeGreaterThanOrEqual(298);
    expect(e!.tick).toBeLessThanOrEqual(302);
  });

  it('with no reach, waits until the free spot passes the hatch (a 16 s lap, 160 ticks a spot)', () => {
    const e = setup(0);
    expect(e?.slot).toBe(2);
    expect(e?.slid).toBe(false);
    expect(e!.tick).toBeGreaterThan(470);
  });

  it('a free spot at the hatch is taken at once, not slid', () => {
    const sim = new Sim(mk());
    sim.phase = 'playing';
    const log = record(sim);
    run(sim, 61);
    const e = log.find((x) => x.type === 'plateAdded');
    expect(e?.type === 'plateAdded' && e.slid).toBe(false);
  });
});

describe('Sim: strikes (SB-T07-Q9, fail form B)', () => {
  it('a countdown that runs out costs a strike and the plates at the drop point; the third fails', () => {
    const sim = new Sim(LEVEL_FULL_LOOP);
    expect(TUNING.strikes).toBe(3); // SB-T07-Q23
    const log: SimEvent[] = [];
    sim.on((e) => log.push(e));
    sim.tap(sim.belt.slots.findIndex(Boolean));
    while (sim.phase === 'playing' && sim.tick < 20000) sim.step();
    const strikes = log.filter((e) => e.type === 'strike');
    expect(strikes.map((e) => (e.type === 'strike' ? e.left : -1))).toEqual([2, 1]);
    for (const e of strikes) if (e.type === 'strike') expect(e.fallen.length).toBeGreaterThan(0);
    expect(sim.phase).toBe('failed');
    const fail = log.find((e) => e.type === 'failed')!;
    expect(fail.tick).toBeGreaterThan(strikes[1].tick + Math.round(TUNING.overflowSeconds * 60) - 1);
    // The belt stays full through a strike: one stack fell, the chef's went in.
    expect(sim.belt.count).toBe(sim.belt.spots);
  });

  it('Continue empties the tray, gives one strike back, restarts the countdown and waits for a tap (SB-T08-Q6)', () => {
    // Nobody orders N: two N plates go to the tray, then the belt fills and three countdowns fail the level.
    const sim = new Sim(mk({ beltSpots: 3, startPlates: 3, traySlots: 2, kitchenSeconds: 0.5, plates: [N, N, N, N, N, C], customers: [[C]], seats: 1 }));
    const log: SimEvent[] = [];
    sim.on((e) => log.push(e));
    expect(sim.continueAfterFail()).toBe(false); // only after a fail
    sim.tap(slotOf(sim, N));
    sim.tap(slotOf(sim, N));
    run(sim, flight + 1);
    expect(sim.tray.used).toBe(2);
    while (sim.phase === 'playing' && sim.tick < 20000) sim.step();
    expect(sim.phase).toBe('failed');
    const trayBefore = sim.tray.used;
    expect(trayBefore).toBeGreaterThan(0);
    expect(sim.canContinue).toBe(true);
    expect(sim.continueAfterFail()).toBe(true);
    const ev = log.at(-1)!;
    expect(ev.type).toBe('continued');
    if (ev.type === 'continued') expect(ev.cleared.length).toBe(trayBefore);
    expect(sim.tray.used).toBe(0);
    expect(sim.kitchen.strikesLeft).toBe(1);
    expect(sim.kitchen.warning).toBeNull();
    expect(sim.phase).toBe('ready');
    // Frozen until the next tap on a plate.
    const tick = sim.tick;
    for (let i = 0; i < 300; i++) sim.step();
    expect(sim.tick).toBe(tick);
    sim.tap(sim.belt.slots.findIndex(Boolean));
    expect(sim.phase).toBe('playing');
    // Once per attempt: a second fail offers no Continue.
    while (sim.phase === 'playing' && sim.tick < 40000) sim.step();
    if (sim.phase === 'failed') {
      expect(sim.canContinue).toBe(false);
      expect(sim.continueAfterFail()).toBe(false);
    }
  });

  it('with one strike (fail form A) the first countdown fails the level', () => {
    const sim = new Sim(LEVEL_FULL_LOOP, { ...TUNING, strikes: 1 });
    const log: SimEvent[] = [];
    sim.on((e) => log.push(e));
    sim.tap(sim.belt.slots.findIndex(Boolean));
    while (sim.phase === 'playing' && sim.tick < 20000) sim.step();
    expect(log.some((e) => e.type === 'strike')).toBe(false);
    expect(sim.phase).toBe('failed');
  });
});

describe('Sim: kitchen catch-up (SB-T06-Q16)', () => {
  it('a plate is ready within the rush time while the belt holds fewer plates than the limit', () => {
    const lvl = mk({ startPlates: 1, kitchenSeconds: 5, plates: [C, N], customers: [[C], [N]] });
    const slow = new Sim(lvl);
    const fast = new Sim({ ...lvl, kitchenRush: { below: 4, seconds: 0.5 } });
    const firstAdd = (sim: Sim) => {
      const log = record(sim);
      sim.tap(0); // the C goes to seat 0: the belt is empty
      while (!log.some((e) => e.type === 'plateAdded') && sim.tick < 1000) sim.step();
      return sim.tick;
    };
    expect(firstAdd(slow)).toBe(300);
    expect(firstAdd(fast)).toBe(30);
  });

  it('does not speed the kitchen on a fuller belt', () => {
    const lvl = mk({ beltSpots: 12, startPlates: 6, kitchenSeconds: 5, plates: [N], customers: [[C]], seats: 1 });
    const fast = new Sim({ ...lvl, plates: [N, C], kitchenRush: { below: 4, seconds: 0.5 } });
    const log = record(fast);
    fast.tap(0); // N to the tray: 5 plates stay on the belt, above the limit
    while (!log.some((e) => e.type === 'plateAdded') && fast.tick < 1000) fast.step();
    expect(fast.tick).toBeGreaterThanOrEqual(300);
  });
});

describe('Sim: fixed levels replay exactly (rules section 3, SB-T01-Q11)', () => {
  it('the same taps at the same ticks give the same events', () => {
    const play = () => {
      const sim = new Sim(LEVEL_FULL_LOOP);
      const log = record(sim);
      const taps = new Map([
        [0, 0],
        [40, 2],
        [90, 4],
        [200, 6],
        [333, 9],
      ]);
      sim.tap(0);
      for (let t = 1; t < 900; t++) {
        const s = taps.get(t);
        if (s !== undefined) sim.tap(s);
        sim.step();
      }
      return JSON.stringify(log);
    };
    expect(play()).toBe(play());
  });
});

describe('the hand-made level (SB-T06-Q1)', () => {
  it('a greedy player wins it', () => {
    const r = playLevel(LEVEL_FULL_LOOP);
    expect(r.phase).toBe('won');
    // Logged for the ticket: length of a good run in seconds.
    console.log(`full-loop level, greedy bot: won in ${(r.ticks / 60).toFixed(1)} s with ${r.taps} taps`);
  });

  it('a player who stops after the first tap loses to overflow', () => {
    const r = playLevel(LEVEL_FULL_LOOP, { idleAfterStart: true });
    expect(r.phase).toBe('failed');
    console.log(`full-loop level, idle after the first tap: failed at ${(r.ticks / 60).toFixed(1)} s`);
  });

  it('a slow player (1 s reaction) still has a chance or fails fairly', () => {
    const r = playLevel(LEVEL_FULL_LOOP, { thinkTicks: 60 });
    console.log(`full-loop level, bot with 1 s reaction: ${r.phase} at ${(r.ticks / 60).toFixed(1)} s`);
    expect(['won', 'failed']).toContain(r.phase);
  });
});
