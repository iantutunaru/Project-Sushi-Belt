// A level's sounds and haptics (SB-T09 Done when 1, 4): a listener on the Sim, like the effect modules (src/fx/), made
// by LevelScene, so the motion options page stays silent. The cue list is rules section 9; what sounds is SB-T09-Q5
// (the chef's set-down, the change-over and life at rest stay silent). The countdown's seconds have no core event, so
// `frame` ticks when the whole second shown changes (ChefView draws the same number). Haptics: a short buzz on a served
// dish, a double on the countdown's start (SB-T01-Q25).
import type { SimEvent } from '../core/events';
import type { Phase } from '../core/types';
import type { HapticCause } from './haptics';
import { RunPitch } from './runPitch';
import { AUDIO, type Sfx } from './sounds';

/** What the listener needs of the Sim (the real one, or a test's). */
export interface SoundSim {
  on(fn: (e: SimEvent) => void): unknown;
  readonly phase: Phase;
  readonly kitchen: { readonly warning: number | null };
  readonly tuning: { readonly ticksPerSecond: number };
}

/** What it plays on (GameAudio, or a test's). */
export interface SoundOut {
  play(cue: Sfx, detune?: number): void;
  /** The level music fades out (a win or a fail, SB-T09-Q6). */
  endMusic(): void;
  /** The level music from its start (Continue after a fail). */
  restartMusic(): void;
}

export interface Buzzer {
  buzz(cause: HapticCause): unknown;
}

export class SoundFx {
  private run = new RunPitch(AUDIO.runSteps, AUDIO.runWindowMs);
  private shownSecond: number | null = null;

  constructor(
    private sim: SoundSim,
    private out: SoundOut,
    private haptics: Buzzer,
  ) {
    sim.on((e) => this.onEvent(e));
  }

  private ms(tick: number) {
    return (tick * 1000) / this.sim.tuning.ticksPerSecond;
  }

  private onEvent(e: SimEvent) {
    const { out } = this;
    switch (e.type) {
      case 'plateSent':
        // The player's tap; a plate the tray sends by itself makes no tap sound.
        if (e.flight.from.kind === 'belt') out.play('tap');
        return;
      case 'plateLanded':
        if (e.flight.to.kind === 'seat') {
          out.play('served', this.run.next(this.ms(e.tick)));
          this.haptics.buzz('served');
        } else out.play('tray');
        return;
      case 'orderComplete':
        out.play('order');
        return;
      case 'tapRefused':
        out.play('refused');
        return;
      case 'frostMelted':
        out.play(e.stepsLeft > 0 ? 'crack' : 'thaw');
        return;
      case 'overflowWarning':
        this.haptics.buzz('warning');
        return;
      case 'strike':
        this.run.reset();
        out.play('strike');
        return;
      case 'won':
        this.run.reset();
        out.play('win');
        out.endMusic();
        return;
      case 'failed':
        this.run.reset();
        out.play('fail');
        out.endMusic();
        return;
      case 'continued':
        out.restartMusic();
        return;
    }
  }

  /** Every frame: the countdown's tick, once per whole second shown, the first as it starts. */
  frame() {
    const w = this.sim.kitchen.warning;
    if (w === null || this.sim.phase !== 'playing') {
      this.shownSecond = null;
      return;
    }
    const s = Math.ceil(w / this.sim.tuning.ticksPerSecond);
    if (s === this.shownSecond) return;
    this.shownSecond = s;
    this.out.play('tick');
  }
}
