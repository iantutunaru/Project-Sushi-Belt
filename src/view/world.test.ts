// The camera against the numbers art/pipeline/t17_world.py printed for the painted board (`python
// art/pipeline/t17_world.py fit`, SB-T17 chat 3): if these drift, the plates leave the painted belt.
import { describe, expect, it } from 'vitest';
import { beltScreen, CAM, CHEF_SCREEN, project, scaleAt, trayScreen, WALL_FOOT_Y } from './world';

describe('world camera (SB-T17-Q8)', () => {
  it('fits as the Blender render', () => {
    expect(CAM.f).toBeCloseTo(2129.1, 1);
    expect(CAM.cz).toBeCloseTo(1755.4, 1);
    expect(CAM.h0).toBeCloseTo(-1173.4, 1);
    expect(CAM.yn).toBeCloseTo(1774.3, 1);
    expect(CAM.yf).toBeCloseTo(2314.3, 1);
  });

  it('projects the measured points', () => {
    const near = project(0, CAM.yn, 40);
    expect(near.x).toBeCloseTo(270, 5);
    expect(near.y).toBeCloseTo(885, 1);
    expect(project(0, CAM.yf, 40).y).toBeCloseTo(404.7, 1);
    expect(WALL_FOOT_Y).toBeCloseTo(244.2, 1);
    // The fourth hole of the painted counter D (world x -120) is slot 0 of 4.
    const t = trayScreen(0, 4);
    expect(t.x).toBeCloseTo(165.5, 1);
    expect(t.y).toBeCloseTo(311.7, 1);
    expect(scaleAt(CAM.yn)).toBeCloseTo(1.2, 5);
  });

  it('keeps every plate between 85 and 112 px (SB-T17-Q8, Q17)', () => {
    let lo = Infinity;
    let hi = 0;
    for (let i = 0; i < 480; i++) {
      const s = beltScreen(i / 480).s * 93.2;
      lo = Math.min(lo, s);
      hi = Math.max(hi, s);
    }
    expect(lo).toBeGreaterThan(85);
    expect(hi).toBeLessThan(112);
    // Fraction 0 is the near run's middle, in front of the chef; a quarter on is on the left run.
    expect(beltScreen(0).x).toBeCloseTo(270, 5);
    expect(beltScreen(0.25).x).toBeLessThan(120);
  });

  it('stands the chef as the composed board', () => {
    expect(CHEF_SCREEN.s).toBeCloseTo(1.108, 2);
    // t17_world.py report, steel: hat top at screen y 608 (155 px figure); the game's sprite is 150 tall.
    expect(CHEF_SCREEN.feet - 155 * CHEF_SCREEN.s).toBeCloseTo(608, 0);
  });
});
