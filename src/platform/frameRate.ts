// The frame rate in a guided round (SB-T15 Done when 6, SB-T14-Q18): frames rendered per second, logged as one
// `fps` event per 10 s window, so the PC gets them with the round's event log (docs/sessions/events/) and nothing
// shows on screen. `tools/fps_read.py` turns a round's file into SB-T04's numbers (average, worst second) for the
// first 30 s of each level, each whole level, and the trend over the session (a phone that heats slows down).
// Only in a round (link parameter `round`); a normal run logs nothing.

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
}

const WINDOW_S = 10;
/** A gap this long means the game stopped drawing (paused, hidden); the window is cut there. */
const STOP_MS = 500;

export class FrameRate {
  private start = 0;
  private last = 0;
  private counts: number[] = [];
  private frames = 0;
  private long34 = 0;
  private maxGap = 0;

  constructor(
    private log: (w: FpsWindow) => void,
    private scene: () => string,
  ) {}

  /** Call after each rendered frame with `performance.now()`. */
  frame(now: number) {
    if (this.frames === 0) {
      this.start = this.last = now;
      this.frames = 1;
      this.counts = [1];
      return;
    }
    const gap = now - this.last;
    if (gap > STOP_MS) {
      this.flush();
      this.frame(now);
      return;
    }
    this.last = now;
    this.frames++;
    if (gap > 34) this.long34++;
    this.maxGap = Math.max(this.maxGap, gap);
    const sec = Math.floor((now - this.start) / 1000);
    if (sec >= WINDOW_S) {
      this.flush();
      this.frame(now);
      return;
    }
    this.counts[sec] = (this.counts[sec] ?? 0) + 1;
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
      });
    this.frames = 0;
    this.counts = [];
    this.long34 = 0;
    this.maxGap = 0;
  }
}
