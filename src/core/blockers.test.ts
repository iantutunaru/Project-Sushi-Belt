// The blockers (rules section 4, SB-T14-Q1 to Q4): Frozen plate, Linked pair, VIP customer.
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

describe('VIP customer', () => {
  it('a VIP order holds up to 5 dishes; others stay at 3', () => {
    const big = level({ customers: [[C, C, N, N, A], [N]], vip: [0] });
    expect(validateLevel(big)).toEqual([]);
    expect(validateLevel({ ...big, vip: [] })).toContain('customer 0: order of 5, must be 1 to 3');
    expect(validateLevel({ ...big, customers: [[C, C, N, N, A, A]] })).toContain('customer 0: order of 6, must be 1 to 5');
  });

  it('the VIP is marked on the customer and is served like any other', () => {
    const sim = new Sim(level({ plates: [C, C, N, A], customers: [[C, C, N, A], [N]], vip: [0], startPlates: 4, beltSpots: 4 }));
    expect(sim.customers.seats[0]!.vip).toBe(true);
    expect(sim.customers.door!.vip).toBeUndefined();
    for (let s = 0; s < 4; s++) expect(sim.tap(s)).toBe('seat');
    run(sim, 120); // flight 0.35 s, eating 1.2 s: then the door customer sits
    expect(sim.customers.seats[0]!.index).toBe(1);
  });
});

describe('the generator puts blockers on a level', () => {
  const row: LevelRow = { id: 9, seed: 9001, seats: 3, dishes: 5, customers: 16, order: [1, 3], plates: 8, stackShare: 0.5, beltSpots: 8, traySlots: 4 };

  it('without changing its plates or customers', () => {
    const plain = generateLevel(row);
    const blocked = generateLevel({ ...row, frozen: 2, pairs: 2 });
    expect(blocked.plates).toEqual(plain.plates);
    expect(blocked.customers).toEqual(plain.customers);
    expect(plain.dropMods).toBeUndefined();
    expect(plain.vip).toBeUndefined();
  });

  it('places the counts asked, one blocker a drop, and the level is valid', () => {
    const l = generateLevel({ ...row, frozen: 3, pairs: 2, vip: 2 });
    const count = (m: string) => l.dropMods!.filter((x) => x === m).length;
    expect([count('frost'), count('pair')]).toEqual([3, 2]);
    expect(l.stackSizes!.reduce((a, b) => a + b, 0)).toBe(l.plates.length);
    expect(l.vip).toHaveLength(2);
    for (const i of l.vip!) expect(l.customers[i]).toHaveLength(5);
    expect(validateLevel(l)).toEqual([]);
  });

  it('joins two single drops into a pair on a level without stacks', () => {
    const l = buildLevel({ ...rowSpec({ ...row, stackShare: 0 }), pairs: 2 }, 5);
    expect(l.dropMods!.filter((m) => m === 'pair')).toHaveLength(2);
    expect(validateLevel(l)).toEqual([]);
  });

  it('the same row and seed give the same blockers', () => {
    const r2 = { ...row, frozen: 2, pairs: 1, vip: 1, vipOrder: 4 };
    expect(generateLevel(r2)).toEqual(generateLevel(r2));
  });
});
