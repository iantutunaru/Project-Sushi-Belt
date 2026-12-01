import { describe, expect, it } from 'vitest';
import { Belt } from './belt';

describe('Belt', () => {
  it('splits the lap into whole units per spot', () => {
    const b = new Belt(12, 960);
    expect(b.spotLen).toBe(80);
    expect(b.loopLen).toBe(960);
  });

  it('knows which spot passes the drop point as it moves', () => {
    const b = new Belt(4, 40); // 10 units per spot
    expect(b.slotAtDrop()).toBe(0);
    b.advance();
    expect(b.slotAtDrop()).toBe(3); // spot 0 has moved past; spot 3 covers position 0
    for (let i = 1; i < 10; i++) b.advance();
    expect(b.offset).toBe(10);
    expect(b.slotAtDrop()).toBe(3);
    b.advance();
    expect(b.slotAtDrop()).toBe(2);
  });

  it('comes back to the start after one lap', () => {
    const b = new Belt(4, 40);
    for (let i = 0; i < 40; i++) b.advance();
    expect(b.offset).toBe(0);
    expect(b.fractionOf(0)).toBeCloseTo(5 / 40);
  });

  it('finds the nearest free spot, the arriving side first at equal distance (SB-T14-Q19)', () => {
    const b = new Belt(6, 60);
    const plate = (id: number) => ({ id, dish: 'california' as const });
    for (const s of [0, 1, 3, 4, 5]) b.put(s, [plate(s)]);
    expect(b.nearestFree(0)).toBe(2); // two spots ahead
    expect(b.nearestFree(4)).toBe(2); // two spots behind
    b.take(5);
    expect(b.nearestFree(0)).toBe(5); // one behind beats two ahead
    b.take(1);
    expect(b.nearestFree(0)).toBe(5); // equal distance: the arriving spot (0 - 1)
    b.take(0);
    expect(b.nearestFree(0)).toBe(0);
    for (const s of [0, 1, 2, 5]) b.put(s, [plate(10 + s)]);
    expect(b.nearestFree(0)).toBe(-1);
  });

  it('counts plates and reports full', () => {
    const b = new Belt(2, 20);
    b.slots[0] = { id: 0, dish: 'california' };
    expect(b.count).toBe(1);
    expect(b.full).toBe(false);
    b.slots[1] = { id: 1, dish: 'california' };
    expect(b.full).toBe(true);
    expect(b.take(0)?.id).toBe(0);
    expect(b.count).toBe(1);
  });
});
