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
const PINNED: Record<number, string> = { 1: '0fac1cc3', 6: '4b580761', 7: 'cc0db3da', 8: 'c636b1c0', 9: '595714ba', 10: '071ddf7d', 11: '83e860f0' };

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

  it('numbers are unique and the link parameter finds them', () => {
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
    expect(levelByNumber(10)?.hard).toBe(true);
    expect(levelByNumber(2)).toBeUndefined();
  });
});
