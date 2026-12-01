// The frame rate in a guided round (SB-T15 Done when 6, SB-T14-Q18): frames rendered per second, logged as one
// `fps` event per 10 s window, so the PC gets them with the round's event log (docs/sessions/events/) and nothing
// shows on screen. `tools/fps_read.py` turns a round's file into SB-T04's numbers (average, worst second) for the
// first 30 s of each level, each whole level, and the trend over the session (a phone that heats slows down).
// Only in a round (link parameter `round`); a normal run logs nothing.
// SB-T15-Q20 (chat 4): the phone drops about 1.2 frames a second over 34 ms, and only while the player taps (round 2:
// the windows with no tap ran at 60.0 with none). Headless Chrome slowed 6x shows no long frame and a light step, so
// each window also says, for its long frames, whether the game's own step was slow or a touch came just before.

/** One window of frames, cut when it is full or when the game stops drawing (a pause, a hidden page). */
export interface FpsWindow {
  /** Frames in each whole second of the window. */
  s: number[];
  /** Frames in the window over its length, per second. */
  avg: number;
  /** Frames that took longer than 34 ms (two frames at 60 Hz), and the longest gap, in ms. */
  long34: number;
  maxGap: number;
  /** Which scene drew: 'level', 'home', 'boot'. */
  scene: string;
  /** Touch events (start and end) in the window, and the longest one's handling (the game's input), in ms. */
  touches: number;
  inputMax: number;
  /** Long frames with a touch event in their gap or one frame before it. */
  longTouch: number;
  /** Long frames whose own step (Phaser's update and render, JS) took at least SLOW_STEP_MS. */
  longSlow: number;
  /** Phaser's step over the window: average and longest, in ms. */
  stepAvg: number;
  stepMax: number;
}

const WINDOW_S = 10;
/** A gap this long means the game stopped drawing (paused, hidden); the window is cut there. */
const STOP_MS = 500;
/** A step this long, with the browser's own work around it, leaves no room in a 16.7 ms frame. */
export const SLOW_STEP_MS = 10;
/** A touch this close before a long frame's gap counts as near it: one frame at 60 Hz. */
const NEAR_MS = 17;

export class FrameRate {
  private start = 0;
  private last = 0;
  private counts: number[] = [];
  private frames = 0;
  private long34 = 0;
  private maxGap = 0;
  private touches = 0;
  private inputMax = 0;
  private lastTouch = -Infinity;
  private longTouch = 0;
  private longSlow = 0;
  private stepSum = 0;
  private stepMax = 0;

  constructor(
    private log: (w: FpsWindow) => void,
    private scene: () => string,
  ) {}

  /** Call after each rendered frame with `performance.now()` and how long its step took (ms). */
  frame(now: number, stepMs = 0) {
    if (this.frames === 0) {
      this.start = this.last = now;
      this.frames = 1;
      this.counts = [1];
      this.step(stepMs);
      return;
    }
    const gap = now - this.last;
    if (gap > STOP_MS) {
      this.flush();
      this.frame(now, stepMs);
      return;
    }
    if (gap > 34) {
      this.long34++;
      if (this.lastTouch >= this.last - NEAR_MS) this.longTouch++;
      if (stepMs >= SLOW_STEP_MS) this.longSlow++;
    }
    this.last = now;
    this.frames++;
    this.maxGap = Math.max(this.maxGap, gap);
    const sec = Math.floor((now - this.start) / 1000);
    if (sec >= WINDOW_S) {
      this.flush();
      this.frame(now, stepMs);
      return;
    }
    this.counts[sec] = (this.counts[sec] ?? 0) + 1;
    this.step(stepMs);
  }

  /** Call for each touch event with when its handling began and how long it took (ms). */
  touch(at: number, ms: number) {
    this.lastTouch = Math.max(this.lastTouch, at);
    this.touches++;
    this.inputMax = Math.max(this.inputMax, ms);
  }

  private step(ms: number) {
    this.stepSum += ms;
    this.stepMax = Math.max(this.stepMax, ms);
  }

  /** Log the window so far (whole seconds only) and start a new one. */
  flush() {
    const ms = this.last - this.start;
    const whole = Math.floor(ms / 1000);
    if (whole >= 1)
      this.log({
        s: this.counts.slice(0, whole).map((c) => c ?? 0),
        avg: Math.round((this.frames / ms) * 100000) / 100,
        long34: this.long34,
        maxGap: Math.round(this.maxGap * 10) / 10,
        scene: this.scene(),
        touches: this.touches,
        inputMax: Math.round(this.inputMax * 10) / 10,
        longTouch: this.longTouch,
        longSlow: this.longSlow,
        stepAvg: Math.round((this.stepSum / this.frames) * 100) / 100,
        stepMax: Math.round(this.stepMax * 10) / 10,
      });
    this.frames = 0;
    this.counts = [];
    this.long34 = 0;
    this.maxGap = 0;
    this.touches = 0;
    this.inputMax = 0;
    this.longTouch = 0;
    this.longSlow = 0;
    this.stepSum = 0;
    this.stepMax = 0;
  }
}
