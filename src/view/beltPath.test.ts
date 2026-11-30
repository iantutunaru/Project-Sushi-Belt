import { describe, expect, it } from 'vitest';
import { pathLength, pointAt } from './beltPath';

const B = { left: 0, right: 200, top: 0, bottom: 100, r: 20 };

describe('beltPath', () => {
  it('starts at the bottom centre and runs left first (clockwise on screen)', () => {
    expect(pointAt(B, 0)).toEqual({ x: 100, y: 100 });
    const a = pointAt(B, 0.01);
    expect(a.x).toBeLessThan(100);
    expect(a.y).toBeCloseTo(100);
  });

  it('is continuous: neighbouring fractions are close together', () => {
    const L = pathLength(B);
    let prev = pointAt(B, 0);
    for (let i = 1; i <= 1000; i++) {
      const p = pointAt(B, i / 1000);
      expect(Math.hypot(p.x - prev.x, p.y - prev.y)).toBeLessThan((L / 1000) * 1.01);
      prev = p;
    }
  });

  it('passes the top edge moving right, and wraps at 1', () => {
    const top = [0.4, 0.5].map((f) => pointAt(B, f));
    expect(top[0].y).toBeCloseTo(0);
    expect(top[1].x).toBeGreaterThan(top[0].x);
    expect(pointAt(B, 1.25)).toEqual(pointAt(B, 0.25));
  });
});
