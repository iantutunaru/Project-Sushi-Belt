import { describe, expect, it } from 'vitest';
import { FrameRate, type FpsWindow } from './frameRate';

function run(frameMs: number[], scene = 'level') {
  const out: FpsWindow[] = [];
  const fr = new FrameRate((w) => out.push(w), () => scene);
  let t = 1000;
  fr.frame(t);
  for (const d of frameMs) fr.frame((t += d));
  return { out, fr };
}

describe('FrameRate', () => {
  it('logs a 10 s window of steady 60 fps as 60 a second', () => {
    const { out } = run(Array(60 * 10 + 1).fill(1000 / 60));
    expect(out).toHaveLength(1);
    expect(out[0].s).toHaveLength(10);
    expect(Math.min(...out[0].s)).toBeGreaterThanOrEqual(59);
    expect(out[0].avg).toBeCloseTo(60, 0);
    expect(out[0].long34).toBe(0);
    expect(out[0].scene).toBe('level');
  });

  it('counts frames over 34 ms and the longest gap', () => {
    const { out, fr } = run([...Array(120).fill(1000 / 60), 50, 40, ...Array(60).fill(1000 / 60)]);
    fr.flush();
    expect(out[0].long34).toBe(2);
    expect(out[0].maxGap).toBe(50);
  });

  it('cuts the window where the game stopped drawing, and drops a window under a second', () => {
    const { out, fr } = run([...Array(150).fill(1000 / 60), 3000, ...Array(30).fill(1000 / 60)]);
    fr.flush();
    expect(out).toHaveLength(1);
    expect(out[0].s).toHaveLength(2);
    expect(out[0].maxGap).toBeLessThan(20);
  });
});
