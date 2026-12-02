// The effects' clock (SB-T16): milliseconds that run at the game's speed, so the finish beat (src/fx/FinishFx.ts) slows
// the views' own motion with the rules core, the tweens and the particles. Advanced once a frame by the scene.
export class FxClock {
  now = 0;
  /** 1 normal; below 1 during the finish beat. */
  scale = 1;

  tick(deltaMs: number) {
    this.now += deltaMs * this.scale;
  }
}

/** 0 to 1 over `ms` from `start`; 1 once done (or for a zero duration). */
export const progress = (now: number, start: number, ms: number) => (ms <= 0 ? 1 : Math.min(1, Math.max(0, (now - start) / ms)));
export const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
export const easeInQuad = (t: number) => t * t;
export const easeInOutSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
/** Overshoots a little past 1 and settles: a pop. */
export const easeOutBack = (t: number) => {
  const c = 1.70158;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};
/** One hump, 0 at both ends, 1 in the middle. */
export const hump = (t: number) => Math.sin(Math.PI * t);
