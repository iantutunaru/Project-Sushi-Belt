// What every effect module (src/fx/*Fx.ts, SB-T16) gets: the scene, the Sim it listens to, the views it moves, the
// motion table, the effects' clock, and the particle emitters. The board composer (src/scenes/board.ts) is the one
// context; a listener never reaches into a scene. Effects draw over the core's state and never change it (SB-T16-Q13).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { BeltView } from '../view/BeltView';
import type { ChefView } from '../view/ChefView';
import type { CustomersView } from '../view/CustomersView';
import type { FlightsView } from '../view/FlightsView';
import type { HudView } from '../view/HudView';
import type { TrayView } from '../view/TrayView';
import type { FxClock } from './clock';
import type { Motion } from './motion';

export interface FxViews {
  belt: BeltView;
  tray: TrayView;
  customers: CustomersView;
  chef: ChefView;
  flights: FlightsView;
  hud: HudView | null;
}

/** Depths the effects draw at (the scene's draw order, src/scenes/board.ts `DEPTH`). */
export interface FxDepths {
  /** Over the board, the counter and the customers' bodies; under every plate, the chef and the bubbles (rule 4). */
  underPlates: number;
  /** The plates in flight (a plate set down at a seat). */
  flights: number;
}

export interface FxContext {
  readonly scene: Phaser.Scene;
  readonly sim: Sim;
  readonly motion: Motion;
  readonly clock: FxClock;
  readonly views: FxViews;
  readonly depths: FxDepths;
  /** The last plate of the level while it flies and lands (src/fx/FinishFx.ts), else null. */
  finishPlate: number | null;
  /**
   * A particle emitter on `art1` showing `frame` (one of the `fx:` pieces), emitting only on `explode`, its pool
   * reserved and capped at `cap`; it follows the game's speed (`setSpeed`).
   */
  emitter(frame: string, depth: number, config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig, cap: number): Phaser.GameObjects.Particles.ParticleEmitter;
  /** The game's speed for the views' motion, the rules core, the tweens and the particles (1 normal; the finish beat). */
  setSpeed(scale: number): void;
}

/** An effect module: a listener on `sim.on`, attached by the board; `frame` runs once a frame with real ms. */
export interface Fx {
  frame?(realMs: number): void;
}

/**
 * Bursts that each keep their own depth. An emitter's depth moves every live piece of it, so a burst set at the depth
 * of one plate on the belt would carry the pieces still flying from another plate with it (over the plates between, or
 * under their own plate and lost; SB-T16's fresh read). Each burst takes the emitter whose last burst is the oldest.
 */
export class DepthBursts {
  private last: number[];

  constructor(
    private emitters: Phaser.GameObjects.Particles.ParticleEmitter[],
    private clock: FxClock,
  ) {
    this.last = emitters.map(() => -Infinity);
  }

  /** The emitter the next burst takes, at `depth`. */
  next(depth: number): Phaser.GameObjects.Particles.ParticleEmitter {
    let i = 0;
    for (let j = 1; j < this.last.length; j++) if (this.last[j] < this.last[i]) i = j;
    this.last[i] = this.clock.now;
    return this.emitters[i].setDepth(depth);
  }
}

/** The pieces' frames on art1 (tools/build_sprites.py `FX`), white, tinted per burst. */
export const PIECE = { bit: 'fx:bit', confetti: 'fx:confetti', spark: 'fx:spark', puff: 'fx:puff', ring: 'fx:ring', dot: 'fx:dot' } as const;

/** Gold, for a deluxe dish's sparks (the strike stars' colour). */
export const GOLD = 0xf6c13b;
