// The table's levels are built from row and seed when they open (SB-T07-Q35). These tests pin every level, so a
// change to the generator or a row that moves a level fails here, and check that every row passes the checker.
import { describe, expect, it } from 'vitest';
import { checkLevel } from '../core/checker';
import { LEVELS, LEVEL_ROWS, levelByNumber } from './levels';

/** FNV-1a of the level's data: a short fingerprint. */
const fingerprint = (o: unknown) => {
  const s = JSON.stringify(o);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
};

/**
 * Update a fingerprint only on purpose: a row changed (its new seed from `npm run levels`) or the generator was
 * meant to move levels, which then need SB-T14's playtest again.
 */
const PINNED: Record<number, string> = {
  // Levels 5 to 20 moved with the 2.0 s kitchen and their seeds re-rolled for the chef's reach (SB-T14-Q19).
  1: 'fc4bff15', 2: 'ff332702', 3: 'b5b32cb6', 4: '94f07724', 5: '94d09605', 6: '388c57a3', 7: '552e5f8b', 8: 'c6c8f509', 9: 'e6520f69', 10: '0d77f4a5',
  11: '20c3f3b7', 12: '42ab1457', 13: '129610b9', 14: '9ecfdbfa', 15: '06612095', 16: 'e05ac762', 17: 'b255be18', 18: 'de1f2b7d', 19: '7b76a703', 20: '4bf12cef',
};

describe('the level table', () => {
  it('builds every level exactly as pinned', () => {
    expect(Object.fromEntries(LEVELS.map((l) => [l.id, fingerprint(l)]))).toEqual(PINNED);
  });

  it('every row passes the checker at its seed', () => {
    for (const row of LEVEL_ROWS) {
      const c = checkLevel(row);
      expect(c.sides.filter((s) => !s.ok).map((s) => `level ${row.id}: ${s.detail}`)).toEqual([]);
    }
  });

  it('numbers run 1 to 20 or more and the link parameter finds them', () => {
    expect(LEVELS.map((l) => l.id)).toEqual(LEVELS.map((_, i) => i + 1));
    expect(LEVELS.length).toBeGreaterThanOrEqual(20);
    expect(LEVELS.filter((l) => l.hard).map((l) => l.id)).toEqual(LEVELS.map((l) => l.id).filter((n) => n >= 10 && n % 5 === 0));
    expect(levelByNumber(LEVELS.length + 1)).toBeUndefined();
  });

  it('the teaching levels hold what they teach (rules section 5, SB-T14-Q11)', () => {
    const l1 = levelByNumber(1)!;
    expect([l1.seats, l1.customers.length, new Set(l1.plates).size, l1.hint]).toEqual([1, 3, 1, 'always']);
    const l2 = levelByNumber(2)!;
    expect([l2.seats, new Set(l2.plates).size]).toEqual([2, 2]);
    expect(levelByNumber(3)!.seats).toBe(1);
    expect((levelByNumber(5)!.stackSizes ?? []).filter((n) => n === 2)).toHaveLength(1);
    for (const n of [1, 2, 3, 4]) expect(levelByNumber(n)!.stackSizes ?? []).not.toContain(2);
    // Blockers enter at 7 (pair) and 9 (frost), not before (SB-T14-Q7).
    for (const n of [1, 2, 3, 4, 5, 6, 8]) expect((levelByNumber(n)!.dropMods ?? []).some(Boolean)).toBe(false);
    expect(levelByNumber(7)!.dropMods).toContain('pair');
    expect(levelByNumber(9)!.dropMods).toContain('frost');
  });
});
