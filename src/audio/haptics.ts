// Haptics (SB-T09 Done when 4; SB-T01-Q25): a short buzz on a served dish, a double buzz on a warning, only where the
// browser has vibration and the Haptics switch is on. One pattern per cause, very short for the frequent one
// (docs/research/juice-feedback.md section 8: a keyclick lasts 10 to 20 ms). iPhone browsers have no
// `navigator.vibrate`; Phaser assigns the name itself at boot, so support is tested with `typeof`, not `in`
// (SB-T04, docs/research/iphone-web.md). No Phaser, no DOM types beyond the one function.

/** Each cause's pattern in ms (on, off, on ...). */
export const HAPTIC = {
  served: [15],
  warning: [30, 70, 30],
} as const;

export type HapticCause = keyof typeof HAPTIC;

/** The part of `navigator` this needs. */
export interface Vibrator {
  vibrate?: unknown;
}

export class Haptics {
  constructor(
    private nav: Vibrator | undefined,
    /** The Haptics switch, read at each buzz so a change in Settings holds at once. */
    private on: () => boolean,
  ) {}

  /** Whether this browser can vibrate at all. */
  get supported(): boolean {
    return typeof this.nav?.vibrate === 'function';
  }

  /** Buzz for `cause`; true when the browser was asked to. */
  buzz(cause: HapticCause): boolean {
    if (!this.on() || !this.supported) return false;
    try {
      return (this.nav!.vibrate as (p: number[]) => boolean).call(this.nav, [...HAPTIC[cause]]) !== false;
    } catch {
      return false;
    }
  }
}
