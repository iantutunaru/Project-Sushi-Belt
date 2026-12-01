// SB-T07's rounds only, behind the link parameter `round`: every tap with its tick and result, sent to the PC as
// a file when the play ends (the dev and preview servers write it to docs/sessions/taps/, vite.config.ts). The
// taps and their ticks are enough to replay the play on the rules core (tools/tap_read.probe.ts). No Phaser.
import type { TapResult } from '../core/sim';
import type { DishId } from '../core/types';

export interface TapRecord {
  /** Sim tick when the tap landed (0 until the first tap starts the clock). */
  tick: number;
  /** Milliseconds since the level was shown. */
  ms: number;
  /** The belt spot tapped, or -1 when the tap hit no plate. */
  slot: number;
  dish: DishId | null;
  result: TapResult | 'miss';
  /** Where the tap landed, in design pixels. */
  x: number;
  y: number;
  touch: boolean;
}

export interface TapFile {
  kind: 'taps';
  round: string;
  level: string;
  stackLook: string;
  failForm: string;
  ab: string;
  browser: string;
  viewport: { w: number; h: number; dpr: number };
  /** Which play of this level since the page loaded (1 = the first). */
  play: number;
  startedAt: string;
  /** How the play ended; 'left' when the page was hidden or closed first, or the play was left from Pause. */
  end: 'won' | 'failed' | 'left';
  endTick: number;
  endMs: number;
  /** Milliseconds the page spent paused (hidden or unfocused) during this play. */
  pausedMs: number;
  taps: TapRecord[];
}

export type TapFileMeta = Pick<TapFile, 'round' | 'level' | 'stackLook' | 'failForm' | 'ab' | 'browser' | 'viewport' | 'play'>;

export class TapRecorder {
  readonly taps: TapRecord[] = [];
  private sent = false;
  private startedAt: string;
  pausedMs = 0;

  constructor(
    private meta: TapFileMeta,
    private post: (file: TapFile) => void,
    now: Date = new Date(),
  ) {
    this.startedAt = now.toISOString();
  }

  tap(r: TapRecord) {
    this.taps.push(r);
  }

  /** The play ended: build the file and send it, once; later calls do nothing. */
  finish(end: 'won' | 'failed', endTick: number, endMs: number): TapFile | null {
    if (this.sent) return null;
    this.sent = true;
    return this.send(end, endTick, endMs);
  }

  /**
   * The page was hidden or is closing mid-play: send the play as it stands, marked 'left'. The play may go on
   * when the page shows again and then ends with `finish`; the reader keeps the last file of a play.
   */
  snapshot(endTick: number, endMs: number): TapFile | null {
    if (this.sent || !this.taps.length) return null;
    return this.send('left', endTick, endMs);
  }

  private send(end: TapFile['end'], endTick: number, endMs: number): TapFile {
    const file: TapFile = {
      kind: 'taps',
      ...this.meta,
      startedAt: this.startedAt,
      end,
      endTick,
      endMs: Math.round(endMs),
      pausedMs: Math.round(this.pausedMs),
      taps: this.taps.slice(),
    };
    this.post(file);
    return file;
  }
}
