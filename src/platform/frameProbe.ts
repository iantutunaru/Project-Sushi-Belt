// The step split of a guided round (SB-T18 Done when 1): where one frame's time goes, so a slow step on the phone can
// be read on the PC. SB-T15's rounds showed that nearly every frame over 34 ms on the iPhone comes with a slow step of
// the game's own (Phaser's PRE_STEP to POST_RENDER), but not which part of it. This probe times, per frame:
//   - the two halves: logic (PRE_STEP to PRE_RENDER) and drawing (PRE_RENDER to POST_RENDER);
//   - the level scene's own parts (`lap`): the rules core, the redraw after a core event, the views;
//   - every WebGL call by name (count and ms), and how much of that fell in the logic half;
//   - renders into an off-screen texture (a Sketch commit, src/view/sketch.ts) and Text redraws, count and ms;
//   - objects put on screen and taken off, the core's events since the frame before, the time since the last touch.
// A frame worth reading (long, slow, or with work beyond the every-frame drawing) becomes one line; every 10 s one line
// sums all frames, as the baseline. The lines go to the PC (docs/sessions/frames/, read by tools/frame_read.py).
// Only in a round (link parameter `round`): `on` stays false in a normal run and every call here returns at once.
// No Phaser and no DOM in this file; src/platform/probeHooks.ts wires it to both.
// The iPhone's clock ticks in whole milliseconds (round 3's file holds no fraction): one short call reads 0 or 1 ms,
// sums over many calls come out right, and a stall of 10 ms or more is read to within 1 ms.

/** The level scene's parts of the logic half, timed by the scene itself. */
export type Part = 'sim' | 'refresh' | 'views';

/** A frame is logged when its gap or step reaches these, or when it held work beyond the every-frame drawing. */
export const LOG_GAP_MS = 25;
export const LOG_STEP_MS = 8;
/** As src/platform/frameRate.ts counts them. */
const LONG_GAP_MS = 34;
const SLOW_STEP_MS = 10;
const STOP_MS = 500;
const WINDOW_MS = 10_000;
/** WebGL calls whose count is written on every logged frame, under these short names. */
const COUNTED: Record<string, 'dr' | 'fb' | 'bs' | 'tx'> = {
  drawArrays: 'dr',
  drawElements: 'dr',
  bindFramebuffer: 'fb',
  bufferSubData: 'bs',
  bufferData: 'bs',
  texImage2D: 'tx',
  texSubImage2D: 'tx',
};

/** One line of the frames file; zero fields are left out. Times in ms. */
export type ProbeLine = Record<string, number | string>;

const r1 = (n: number) => Math.round(n * 10) / 10;

export class FrameProbe {
  /** False in a normal run: nothing is timed. */
  on = false;
  private clock: () => number = () => 0;
  private emit: (line: ProbeLine) => void = () => undefined;
  private scene: () => string = () => '';

  private glNames: string[] = [];
  private glShort: (string | undefined)[] = [];
  private glN: number[] = [];
  private glMs: number[] = [];
  private glUsed: number[] = [];
  private winGlN: number[] = [];
  private winGlMs: number[] = [];

  private stepAt = 0;
  private renderAt = 0;
  private lastEnd = -1;
  private lastTouch = -Infinity;
  private glAtRender = 0;
  private part = { sim: 0, refresh: 0, views: 0 };
  private dt = 0;
  private dtMs = 0;
  private text = 0;
  private textMs = 0;
  private made = 0;
  private gone = 0;
  private tags: string[] = [];
  private glTotalMs = 0;
  private glTotalN = 0;

  private winStart = -1;
  private win = { n: 0, long: 0, slow: 0, step: 0, logic: 0, sim: 0, refresh: 0, views: 0, dt: 0, dtMs: 0, text: 0, textMs: 0, made: 0, gone: 0, gl: 0, glMs: 0, glLogic: 0, logged: 0 };

  /** Turn the probe on: `clock` is `performance.now`, `emit` takes each line, `scene` names the scene on screen. */
  start(clock: () => number, emit: (line: ProbeLine) => void, scene: () => string) {
    this.clock = clock;
    this.emit = emit;
    this.scene = scene;
    this.on = true;
  }

  // ---- Called by the level scene. ----

  /** The clock, or 0 when the probe is off. */
  now(): number {
    return this.on ? this.clock() : 0;
  }

  /** Add the time since `since` to a part; returns the clock for the next part. */
  lap(part: Part, since: number): number {
    if (!this.on) return 0;
    const now = this.clock();
    this.part[part] += now - since;
    return now;
  }

  /** Something happened that the next logged frame should name (a core event's type). */
  note(tag: string) {
    if (this.on && this.tags.length < 12) this.tags.push(tag);
  }

  // ---- Called by the hooks. ----

  /** Register a WebGL function by name; its id goes to `gl`. */
  glId(name: string): number {
    this.glNames.push(name);
    this.glShort.push(COUNTED[name]);
    this.glN.push(0);
    this.glMs.push(0);
    this.winGlN.push(0);
    this.winGlMs.push(0);
    return this.glNames.length - 1;
  }

  /** One WebGL call took `ms`. */
  gl(id: number, ms: number) {
    if (this.glN[id]++ === 0) this.glUsed.push(id);
    this.glMs[id] += ms;
    this.glTotalMs += ms;
    this.glTotalN++;
  }

  dtRun(ms: number) {
    this.dt++;
    this.dtMs += ms;
  }

  textRun(ms: number) {
    this.text++;
    this.textMs += ms;
  }

  objectMade() {
    this.made++;
  }

  objectGone() {
    this.gone++;
  }

  touch(at: number) {
    this.lastTouch = at;
  }

  preStep(now: number) {
    this.stepAt = now;
  }

  preRender(now: number) {
    this.renderAt = now;
    this.glAtRender = this.glTotalMs;
  }

  postRender(now: number) {
    const gap = this.lastEnd < 0 ? 0 : now - this.lastEnd;
    const stopped = gap > STOP_MS;
    if (stopped || this.winStart < 0 || now - this.winStart >= WINDOW_MS) this.flush(stopped ? this.lastEnd : now);
    if (this.winStart < 0) this.winStart = stopped || this.lastEnd < 0 ? now : this.lastEnd;
    const step = now - this.stepAt;
    const logic = this.renderAt - this.stepAt;
    const w = this.win;
    w.n++;
    if (!stopped && gap > LONG_GAP_MS) w.long++;
    if (step >= SLOW_STEP_MS) w.slow++;
    w.step += step;
    w.logic += logic;
    w.sim += this.part.sim;
    w.refresh += this.part.refresh;
    w.views += this.part.views;
    w.dt += this.dt;
    w.dtMs += this.dtMs;
    w.text += this.text;
    w.textMs += this.textMs;
    w.made += this.made;
    w.gone += this.gone;
    w.gl += this.glTotalN;
    w.glMs += this.glTotalMs;
    w.glLogic += this.glAtRender;

    const worth = (!stopped && gap >= LOG_GAP_MS) || step >= LOG_STEP_MS || this.dt > 0 || this.text > 0 || this.tags.length > 0;
    const line: ProbeLine | null = worth ? { t: Math.round(now), gap: r1(gap), step: r1(step), logic: r1(logic) } : null;
    if (line) {
      w.logged++;
      if (stopped) line.stop = 1;
      const put = (k: string, v: number) => {
        if (v) line[k] = r1(v);
      };
      put('sim', this.part.sim);
      put('refresh', this.part.refresh);
      put('views', this.part.views);
      put('dt', this.dt);
      put('dtMs', this.dtMs);
      put('text', this.text);
      put('textMs', this.textMs);
      put('made', this.made);
      put('gone', this.gone);
      put('gl', this.glTotalN);
      put('glMs', this.glTotalMs);
      put('glLogic', this.glAtRender);
      if (this.tags.length) line.ev = this.tags.join(',');
      const since = this.stepAt - this.lastTouch;
      if (since < 10_000) line.touch = Math.round(since);
      line.scene = this.scene();
    }
    // This frame's WebGL calls: into the window, and the costly ones and the counted ones onto the line.
    const top: [string, number, number][] = [];
    for (const id of this.glUsed) {
      const n = this.glN[id];
      const ms = this.glMs[id];
      this.winGlN[id] += n;
      this.winGlMs[id] += ms;
      if (line) {
        const short = this.glShort[id];
        if (short) line[short] = ((line[short] as number | undefined) ?? 0) + n;
        if (ms >= 1) top.push([this.glNames[id], n, ms]);
      }
      this.glN[id] = 0;
      this.glMs[id] = 0;
    }
    this.glUsed.length = 0;
    if (line) {
      if (top.length) line.top = top.sort((a, b) => b[2] - a[2]).slice(0, 6).map(([name, n, ms]) => `${name}:${n}:${r1(ms)}`).join(',');
      this.emit(line);
    }

    this.lastEnd = now;
    this.part.sim = this.part.refresh = this.part.views = 0;
    this.dt = this.dtMs = this.text = this.textMs = this.made = this.gone = 0;
    this.glTotalMs = this.glTotalN = this.glAtRender = 0;
    this.tags.length = 0;
  }

  /** Write the window's sums over all its frames and start a new one (also when the page is hidden). */
  flush(end = this.lastEnd) {
    const w = this.win;
    if (w.n > 0) {
      const fns = this.glNames
        .map((name, id) => [name, this.winGlN[id], this.winGlMs[id]] as [string, number, number])
        .filter((f) => f[1] > 0)
        .sort((a, b) => b[2] - a[2] || b[1] - a[1])
        .slice(0, 16)
        .map(([name, n, ms]) => `${name}:${n}:${r1(ms)}`)
        .join(',');
      const line: ProbeLine = { w: 1, t: Math.round(end), ms: Math.round(end - this.winStart), scene: this.scene(), fns };
      for (const [k, v] of Object.entries(w)) line[k] = r1(v);
      this.emit(line);
    }
    for (const k of Object.keys(w) as (keyof typeof w)[]) w[k] = 0;
    this.winGlN.fill(0);
    this.winGlMs.fill(0);
    this.winStart = -1;
  }
}

/** The one probe: the level scene marks its parts on it, the hooks feed it; off unless a round turns it on. */
export const probe = new FrameProbe();
