// The four blockers (rules section 4, SB-T14): Lid, Frozen plate, Linked pair, Impatient customer.
import { describe, expect, it } from 'vitest';
import type { SimEvent } from './events';
import { buildLevel, generateLevel, rowSpec, type LevelRow } from './generator';
import type { LevelDef } from './level';
import { validateLevel } from './level';
import { Sim } from './sim';
import { TUNING } from './tuning';

const C = 'california';
const N = 'salmonNigiri';
const A = 'salmonAvocado';

/** One seat wanting C, then N; the belt opens with the first drop only; the kitchen is slow. */
const level = (over: Partial<LevelDef> = {}): LevelDef => ({
  id: 1,
  seats: 1,
  traySlots: 2,
  beltSpots: 4,
  startPlates: 1,
  kitchenSeconds: 30,
  plates: [C, N, A, A],
  customers: [[C], [N]],
  ...over,
});

const events = (sim: Sim) => {
  const out: SimEvent[] = [];
  sim.on((e) => out.push(e));
  return out;
};
const run = (sim: Sim, ticks: number) => {
  for (let t = 0; t < ticks; t++) sim.step();
};

describe('Lid', () => {
  it('the first tap lifts the lid and the plate stays; the second sends it', () => {
    const sim = new Sim(level({ dropMods: ['lid', null, null, null] }));
    const ev = events(sim);
    expect(sim.belt.slots[0]?.lid).toBe(true);
    expect(sim.preview(0)).toBe('lift');
    expect(sim.tap(0)).toBe('lifted');
    expect(ev.map((e) => e.type)).toEqual(['started', 'lidLifted']);
    expect(sim.belt.slots[0]?.lid).toBe(false);
    expect(sim.preview(0)).toBe('serve');
    expect(sim.tap(0)).toBe('seat');
    expect(sim.belt.slots[0]).toBeNull();
  });

  it('a lid on the top of a stack hides only the top plate', () => {
    const sim = new Sim(level({ plates: [C, A, N, N], stackSizes: [2, 1, 1], dropMods: ['lid', null, null] }));
    expect(sim.belt.slots[0]?.dish).toBe(A);
    expect(sim.belt.slots[0]?.lid).toBe(true);
    expect(sim.belt.under[0][0].lid).toBeUndefined();
  });
});

describe('Frozen plate', () => {
  it('refuses taps until it has gone round the belt twice, melting in two steps', () => {
    const sim = new Sim(level({ plates: [A, C, N, N], dropMods: [null, 'frost', null, null], startPlates: 2 }));
    const ev = events(sim);
    const lap = sim.belt.loopLen;
    expect(sim.belt.slots[2]?.frost).toBe(TUNING.frostLaps * lap);
    expect(sim.preview(2)).toBe('refused');
    expect(sim.tap(2)).toBe('refused'); // also starts the clock
    expect(ev.find((e) => e.type === 'tapRefused')).toMatchObject({ why: 'frozen' });
    run(sim, lap);
    expect(ev.filter((e) => e.type === 'frostMelted').map((e) => (e as { stepsLeft: number }).stepsLeft)).toEqual([1]);
    expect(sim.tap(2)).toBe('refused');
    run(sim, lap);
    expect(ev.filter((e) => e.type === 'frostMelted').map((e) => (e as { stepsLeft: number }).stepsLeft)).toEqual([1, 0]);
    expect(sim.tap(2)).toBe('seat');
  });

  it('does not thaw before the first tap (the clock is frozen)', () => {
    const sim = new Sim(level({ dropMods: ['frost', null, null, null] }));
    const before = sim.belt.slots[0]!.frost;
    run(sim, 500);
    expect(sim.belt.slots[0]!.frost).toBe(before);
  });
});

describe('Linked pair', () => {
  const pairLevel = (over: Partial<LevelDef> = {}) =>
    level({ plates: [C, N, A, A], stackSizes: [2, 1, 1], dropMods: ['pair', null, null], customers: [[C], [N]], ...over });

  it('two plates share one spot and leave together: one to the customer, one to the tray', () => {
    const sim = new Sim(pairLevel());
    expect(sim.belt.slots[0]?.dish).toBe(C);
    expect(sim.belt.slots[0]?.pair?.dish).toBe(N);
    expect(sim.belt.count).toBe(1);
    expect(sim.preview(0)).toBe('serve');
    expect(sim.tap(0)).toBe('tray');
    expect(sim.belt.slots[0]).toBeNull();
    expect(sim.flights.map((f) => [f.plate.dish, f.to.kind])).toEqual([
      [C, 'seat'],
      [N, 'tray'],
    ]);
  });

  it('takes two tray slots when nobody wants either plate', () => {
    const sim = new Sim(pairLevel({ plates: [A, A, C, N], customers: [[C], [N]] }));
    expect(sim.preview(0)).toBe('park');
    expect(sim.tap(0)).toBe('tray');
    expect(sim.tray.slots).toEqual(['inbound', 'inbound']);
  });

  it('is refused unless both plates have a place, and the customer still needs the dish after', () => {
    const sim = new Sim(pairLevel({ traySlots: 0 }));
    const ev = events(sim);
    expect(sim.preview(0)).toBe('refused');
    expect(sim.tap(0)).toBe('refused');
    expect(ev.find((e) => e.type === 'tapRefused')).toMatchObject({ why: 'full' });
    expect(sim.customers.seats[0]!.inbound).toEqual([false]);
    expect(sim.belt.slots[0]?.pair?.dish).toBe(N);
  });

  it('two plates of one dish go to two order lines', () => {
    const sim = new Sim(pairLevel({ plates: [C, C, N, N], customers: [[C, C], [N, N]], traySlots: 0 }));
    expect(sim.preview(0)).toBe('serve');
    expect(sim.tap(0)).toBe('seat');
    expect(sim.customers.seats[0]!.inbound).toEqual([true, true]);
  });

  it('falls as two plates in a strike', () => {
    // Both spots hold a pair of A nobody wants; the tray has no room; the chef's C waits until the countdown ends.
    const sim = new Sim(
      pairLevel({ plates: [A, A, A, A, C], stackSizes: [2, 2, 1], dropMods: ['pair', 'pair', null], beltSpots: 2, startPlates: 2, kitchenSeconds: 0.1, traySlots: 0, customers: [[C]] }),
    );
    const ev = events(sim);
    expect(sim.tap(0)).toBe('refused'); // starts the clock
    run(sim, 60 * 8);
    const strike = ev.find((e) => e.type === 'strike') as Extract<SimEvent, { type: 'strike' }> | undefined;
    expect(strike?.fallen.map((p) => p.dish)).toEqual([A, A]);
  });

  it('validation: a pair needs a drop of two plates', () => {
    expect(validateLevel(level({ dropMods: ['pair', null, null, null] }))).toContain('drop 0: a linked pair needs a drop of 2 plates');
  });
});

describe('Impatient customer', () => {
  const impatient = (over: Partial<LevelDef> = {}) =>
    level({ plates: [A, A, A, C, N], startPlates: 2, impatient: [0], patienceSeconds: 2, kitchenSeconds: 30, ...over });

  it('patience drains while seated and waiting, warns three times, and the level fails when it empties', () => {
    const sim = new Sim(impatient());
    const ev = events(sim);
    sim.tap(0); // A to the tray, starts the clock
    expect(sim.customers.seats[0]!.patience).toEqual({ total: 120, left: 120 });
    run(sim, 119);
    expect(ev.filter((e) => e.type === 'patienceWarning').map((e) => (e as { step: number }).step)).toEqual([1, 2, 3]);
    expect(sim.phase).toBe('playing');
    run(sim, 1);
    expect(sim.phase).toBe('failed');
    expect(ev[ev.length - 1]).toMatchObject({ type: 'failed', cause: 'patience' });
  });

  it('stops draining once every line has arrived or is flying', () => {
    const sim = new Sim(impatient({ plates: [C, A, A, N], startPlates: 1 }));
    sim.tap(0); // C flies to the impatient customer
    const left = sim.customers.seats[0]!.patience!.left;
    run(sim, 5);
    expect(sim.customers.seats[0]!.patience!.left).toBe(left);
  });

  it('only the listed customers are impatient; the door customer waits without draining', () => {
    const sim = new Sim(impatient({ impatient: [1] }));
    sim.tap(0);
    run(sim, 30);
    expect(sim.customers.seats[0]!.patience).toBeUndefined();
    expect(sim.customers.door!.patience).toEqual({ total: 120, left: 120 });
  });

  it('Continue after a patience fail gives the ring back full', () => {
    const sim = new Sim(impatient());
    sim.tap(0);
    run(sim, 120);
    expect(sim.phase).toBe('failed');
    expect(sim.continueAfterFail()).toBe(true);
    expect(sim.customers.seats[0]!.patience!.left).toBe(120);
  });
});

describe('the generator puts blockers on a level', () => {
  const row: LevelRow = { id: 9, seed: 9001, seats: 3, dishes: 5, customers: 16, order: [1, 3], plates: 8, stackShare: 0.5, beltSpots: 8, traySlots: 4 };

  it('without changing its plates or customers', () => {
    const plain = generateLevel(row);
    const blocked = generateLevel({ ...row, lids: 3, frozen: 2, pairs: 2, impatient: 3 });
    expect(blocked.plates).toEqual(plain.plates);
    expect(blocked.customers).toEqual(plain.customers);
    expect(plain.dropMods).toBeUndefined();
    expect(plain.impatient).toBeUndefined();
  });

  it('places the counts asked, one blocker a drop, and the level is valid', () => {
    const l = generateLevel({ ...row, lids: 3, frozen: 2, pairs: 2, impatient: 3, patienceSeconds: 12 });
    const count = (m: string) => l.dropMods!.filter((x) => x === m).length;
    expect([count('lid'), count('frost'), count('pair')]).toEqual([3, 2, 2]);
    expect(l.stackSizes!.reduce((a, b) => a + b, 0)).toBe(l.plates.length);
    expect(l.impatient).toHaveLength(3);
    expect(l.patienceSeconds).toBe(12);
    expect(validateLevel(l)).toEqual([]);
  });

  it('joins two single drops into a pair on a level without stacks', () => {
    const l = buildLevel({ ...rowSpec({ ...row, stackShare: 0 }), pairs: 2 }, 5);
    expect(l.dropMods!.filter((m) => m === 'pair')).toHaveLength(2);
    expect(validateLevel(l)).toEqual([]);
  });

  it('the same row and seed give the same blockers', () => {
    const r2 = { ...row, lids: 2, frozen: 2, pairs: 1, impatient: 2 };
    expect(generateLevel(r2)).toEqual(generateLevel(r2));
  });
});
