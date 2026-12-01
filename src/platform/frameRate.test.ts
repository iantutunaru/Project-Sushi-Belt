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

  it('says for its long frames whether a touch came just before or the step was slow (SB-T15-Q20)', () => {
    const out: FpsWindow[] = [];
    const fr = new FrameRate((w) => out.push(w), () => 'level');
    let t = 1000;
    for (let i = 0; i < 60; i++) fr.frame((t += 1000 / 60), 1);
    fr.touch(t - 5, 2.5); // a touch just before the next gap
    fr.frame((t += 40), 2); // long, near the touch, quick step
    for (let i = 0; i < 30; i++) fr.frame((t += 1000 / 60), 1);
    fr.frame((t += 50), 12); // long, no touch near, slow step
    for (let i = 0; i < 30; i++) fr.frame((t += 1000 / 60), 1);
    fr.flush();
    expect(out[0].long34).toBe(2);
    expect(out[0].longTouch).toBe(1);
    expect(out[0].longSlow).toBe(1);
    expect(out[0].touches).toBe(1);
    expect(out[0].inputMax).toBe(2.5);
    expect(out[0].stepMax).toBe(12);
    expect(out[0].stepAvg).toBeGreaterThan(1);
  });

  it('cuts the window where the game stopped drawing, and drops a window under a second', () => {
    const { out, fr } = run([...Array(150).fill(1000 / 60), 3000, ...Array(30).fill(1000 / 60)]);
    fr.flush();
    expect(out).toHaveLength(1);
    expect(out[0].s).toHaveLength(2);
    expect(out[0].maxGap).toBeLessThan(20);
  });
});
