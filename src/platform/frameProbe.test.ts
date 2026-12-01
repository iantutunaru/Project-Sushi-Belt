import { describe, expect, it } from 'vitest';
import { FrameProbe, type ProbeLine } from './frameProbe';

function setup() {
  const out: ProbeLine[] = [];
  const p = new FrameProbe();
  let t = 0;
  p.start(() => t, (l) => out.push(l), () => 'level');
  /** One frame: `gap` ms after the last one's end, its step split into logic and drawing. */
  const frame = (gap: number, logic = 1, draw = 1, during: () => void = () => undefined) => {
    t += gap - logic - draw;
    p.preStep(t);
    during();
    t += logic;
    p.preRender(t);
    t += draw;
    p.postRender(t);
  };
  return { p, out, frame, at: (ms: number) => (t = ms) };
}

describe('FrameProbe', () => {
  it('is off until started: the scene calls cost nothing and log nothing', () => {
    const p = new FrameProbe();
    expect(p.now()).toBe(0);
    expect(p.lap('sim', 0)).toBe(0);
    p.note('plateSent');
    expect(p.on).toBe(false);
  });

  it('logs no line for a plain frame, and one window line per 10 s with every frame in it', () => {
    const { out, frame } = setup();
    for (let i = 0; i < 700; i++) frame(16);
    const wins = out.filter((l) => l.w);
    expect(out.filter((l) => !l.w)).toHaveLength(0);
    expect(wins).toHaveLength(1);
    expect(wins[0].n).toBeGreaterThan(600);
    expect(wins[0].long).toBe(0);
    expect(wins[0].scene).toBe('level');
  });

  it('splits a slow step into its parts and names the WebGL function the time landed in', () => {
    const { p, out, frame } = setup();
    const sub = p.glId('bufferSubData');
    const draw = p.glId('drawElements');
    frame(16);
    p.note('plateSent');
    p.touch(10);
    frame(50, 30, 12, () => {
      p.lap('refresh', p.now() - 20);
      p.dtRun(18);
      p.dtRun(1);
      p.gl(sub, 17);
      p.gl(sub, 0);
      p.gl(draw, 0.2);
      p.objectMade();
    });
    const line = out.find((l) => !l.w)!;
    expect(line).toMatchObject({ gap: 50, step: 42, logic: 30, refresh: 20, dt: 2, dtMs: 19, made: 1, gl: 3, ev: 'plateSent', scene: 'level', bs: 2, dr: 1 });
    expect(line.glLogic).toBeCloseTo(17.2);
    expect(line.top).toBe('bufferSubData:2:17');
    expect(line.touch).toBeGreaterThanOrEqual(0);
    // The next plain frame starts clean.
    frame(16);
    expect(out.filter((l) => !l.w)).toHaveLength(1);
  });

  it('counts long frames and slow steps in the window, and cuts it where the game stopped drawing', () => {
    const { p, out, frame } = setup();
    for (let i = 0; i < 10; i++) frame(16);
    frame(60, 20, 20);
    frame(3000); // a pause: not a long frame
    frame(16);
    p.flush();
    const wins = out.filter((l) => l.w);
    expect(wins).toHaveLength(2);
    expect(wins[0]).toMatchObject({ n: 11, long: 1, slow: 1 });
    expect(wins[1]).toMatchObject({ n: 2, long: 0 });
  });
});
