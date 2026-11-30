// Stacked plates on the belt (SB-T07, "digging"): the chef may set down a stack, only its top plate can be
// tapped, and the plate under it becomes the top when the top leaves.
import { describe, expect, it } from 'vitest';
import { Belt } from './belt';
import type { SimEvent } from './events';
import type { LevelDef } from './level';
import { validateLevel } from './level';
import { Sim } from './sim';

const C = 'california';
const N = 'salmonNigiri';
const A = 'salmonAvocado';

/** One seat wanting N then C; the belt opens with one stack: C under A (A on top, nobody wants A). */
const level = (over: Partial<LevelDef> = {}): LevelDef => ({
  id: 1,
  seats: 1,
  traySlots: 2,
  beltSpots: 4,
  startPlates: 1,
  kitchenSeconds: 5,
  plates: [C, A, N, N],
  stackSizes: [2, 1, 1],
  customers: [[C], [N]],
  ...over,
});

describe('stacked plates', () => {
  it('a belt spot gives its top plate first, then the one under it', () => {
    const b = new Belt(4, 960);
    b.put(0, [
      { id: 0, dish: C },
      { id: 1, dish: A },
    ]);
    expect(b.slots[0]?.dish).toBe(A);
    expect(b.count).toBe(1);
    expect(b.take(0)?.dish).toBe(A);
    expect(b.slots[0]?.dish).toBe(C);
    expect(b.take(0)?.dish).toBe(C);
    expect(b.slots[0]).toBeNull();
  });

  it('the level opens with the first drop as a stack, the last plate of the drop on top', () => {
    const sim = new Sim(level());
    expect(sim.belt.slots[0]?.dish).toBe(A);
    expect(sim.belt.under[0].map((p) => p.dish)).toEqual([C]);
  });

  it('moving the top plate to the reserve uncovers the wanted plate under it', () => {
    const sim = new Sim(level());
    expect(sim.tap(0)).toBe('tray'); // A: nobody wants it
    expect(sim.belt.slots[0]?.dish).toBe(C);
    expect(sim.tap(0)).toBe('seat'); // C: the seated customer's order
    expect(sim.belt.slots[0]).toBeNull();
  });

  it('the chef sets later drops down in the sizes the level gives, and says what a drop covers', () => {
    const sim = new Sim(level({ stackSizes: [1, 2] }));
    const added: Extract<SimEvent, { type: 'plateAdded' }>[] = [];
    sim.on((e) => {
      if (e.type === 'plateAdded') added.push(e);
    });
    sim.tap(0);
    for (let t = 0; t < 60 * 12 && added.length < 1; t++) sim.step();
    // Start drop took C alone (size 1); the next drop is A then N as a stack, N on top.
    expect(added[0].plate.dish).toBe(N);
    expect(added[0].covered.map((p) => p.dish)).toEqual([A]);
  });

  it('a level without stackSizes plays one plate per drop, as built', () => {
    const sim = new Sim(level({ stackSizes: undefined }));
    expect(sim.belt.under.every((u) => u.length === 0)).toBe(true);
    expect(sim.belt.slots[0]?.dish).toBe(C);
  });

  it('rejects stack sizes outside 1 to 3', () => {
    expect(validateLevel(level({ stackSizes: [4] }))).toContain('stackSizes must be 1 to 3 each');
    expect(validateLevel(level())).toEqual([]);
  });
});
