// SB-T09-Q4: repeated success raises the pitch. Each serve within `windowMs` of the last plays one step higher, up to
// the last step; a longer gap starts again from the base, and so does `reset` (a strike, the level's end). Time is the
// game's (the Sim's ticks), so a pause does not break or stretch a run. Pure, tested.

export class RunPitch {
  private step = -1;
  private last = -Infinity;

  constructor(
    private steps: readonly number[],
    private windowMs: number,
  ) {}

  /** A serve at `nowMs`: the detune in cents to play it at. */
  next(nowMs: number): number {
    this.step = nowMs - this.last <= this.windowMs ? Math.min(this.step + 1, this.steps.length - 1) : 0;
    this.last = nowMs;
    return this.steps[this.step];
  }

  reset() {
    this.step = -1;
    this.last = -Infinity;
  }
}
