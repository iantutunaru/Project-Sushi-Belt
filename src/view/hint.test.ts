import { describe, expect, it } from 'vitest';
import { LEVEL_FULL_LOOP } from '../data/levels';
import { Sim } from '../core/sim';
import { hintActive, wantedSlots } from './hint';

describe('tap hint (SB-T06-Q14)', () => {
  it('points only at plates a seated customer needs', () => {
    const sim = new Sim(LEVEL_FULL_LOOP);
    const wanted = wantedSlots(sim);
    expect(wanted.length).toBeGreaterThan(0);
    for (const s of wanted) expect(sim.customers.seatNeeding(sim.belt.slots[s]!.dish)).toBeGreaterThanOrEqual(0);
    const others = sim.belt.slots.map((p, s) => (p && !wanted.includes(s) ? s : -1)).filter((s) => s >= 0);
    for (const s of others) expect(sim.customers.seatNeeding(sim.belt.slots[s]!.dish)).toBe(-1);
  });

  it("'firstMove' runs until the first tap; 'always' until the end; no field means no hint", () => {
    const first = new Sim(LEVEL_FULL_LOOP);
    expect(hintActive(first)).toBe(true);
    first.tap(wantedSlots(first)[0]);
    expect(hintActive(first)).toBe(false);

    const always = new Sim({ ...LEVEL_FULL_LOOP, hint: 'always' });
    always.tap(wantedSlots(always)[0]);
    expect(hintActive(always)).toBe(true);

    expect(hintActive(new Sim({ ...LEVEL_FULL_LOOP, hint: undefined }))).toBe(false);
  });
});
