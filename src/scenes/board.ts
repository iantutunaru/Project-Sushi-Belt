// The board composer (SB-T16): the views a level draws (the painted board, the decor, the belt, the chef, the tray, the
// customers, the flights, and in the game the top bar and the hint), a Sim fed with time, the effects' clock, the motion
// table and the effect modules (src/fx/), each a listener on the Sim. LevelScene and the motion options page
// (src/lab/motionLab.ts) both draw with it, so the page shows the game's own drawing.
import type * as Phaser from 'phaser';
import { Sim } from '../core/sim';
import type { LevelDef } from '../core/level';
import { TUNING, type Tuning } from '../core/tuning';
import type { DecorSlot } from '../meta/economy';
import { ChangeOverFx } from '../fx/ChangeOverFx';
import { FxClock } from '../fx/clock';
import type { Fx, FxContext, FxDepths, FxViews } from '../fx/context';
import { FinishFx } from '../fx/FinishFx';
import { FrostFx } from '../fx/FrostFx';
import { MOTION, type Motion } from '../fx/motion';
import { OrderFx } from '../fx/OrderFx';
import { RefusedFx } from '../fx/RefusedFx';
import { SetDownFx } from '../fx/SetDownFx';
import { TapFx } from '../fx/TapFx';
import { WarningFx } from '../fx/WarningFx';
import { WinFx } from '../fx/WinFx';
import { BeltView } from '../view/BeltView';
import { BoardView } from '../view/BoardView';
import { ChefView } from '../view/ChefView';
import { CustomersView } from '../view/CustomersView';
import { DecorView } from '../view/DecorView';
import { FlightsView } from '../view/FlightsView';
import { HintView } from '../view/HintView';
import { HudView } from '../view/HudView';
import { BOARD_DEPTH, FAR_DEPTH } from '../view/layout';
import { TrayView } from '../view/TrayView';

/** Draw order, back to front: the floor colour, the board (src/view/layout.ts BOARD_DEPTH, the plates and the chef by
 * their depth), then the overlays: the chef's bubble, the order bubbles, flights, the top bar, the screens. */
export const DEPTH = { wall: 0, chef: 39, customers: 40, flights: 50, hud: 60, hintHand: 70, banner: 90, panel: 100, coins: 150 };

/** Over the counter and the customers' bodies, under the far run's plates (rule 4 of SB-T16). */
const UNDER_PLATES = Math.min(BOARD_DEPTH.slats + 0.5, FAR_DEPTH - 0.05);

export interface BoardSetup {
  level: LevelDef;
  tuning?: Tuning;
  tex: number;
  motion?: Motion;
  placed: Record<DecorSlot, string | null>;
  /** The top bar: the game's, not the options page's. */
  hud?: { coins: number; onPause: () => void } | null;
  /** The tap hint, where the level has one. */
  hint?: boolean;
}

export class Board implements FxContext {
  readonly sim: Sim;
  readonly motion: Motion;
  readonly clock = new FxClock();
  readonly views: FxViews;
  readonly depths: FxDepths = { underPlates: UNDER_PLATES, flights: DEPTH.flights };
  readonly decor: DecorView;
  readonly hud: HudView | null;
  readonly hint: HintView | null;
  finishPlate: number | null = null;
  private emitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private fx: Fx[] = [];
  private dirty = true;

  constructor(
    readonly scene: Phaser.Scene,
    setup: BoardSetup,
  ) {
    const { level, tex } = setup;
    const motion = (this.motion = setup.motion ?? MOTION);
    const clock = this.clock;
    this.sim = new Sim(level, setup.tuning ?? TUNING);
    new BoardView(scene);
    this.decor = new DecorView(scene, tex, setup.placed);
    const belt = new BeltView(scene, tex, motion, clock);
    const chef = new ChefView(scene, tex, DEPTH.chef, motion, clock);
    const tray = new TrayView(scene, level.traySlots, motion, clock);
    const customers = new CustomersView(scene, tex, DEPTH.customers, BOARD_DEPTH.customers, level.seats, level.customers.map((o) => o.length), motion, clock);
    const flights = new FlightsView(scene, DEPTH.flights, motion, clock);
    this.hud = setup.hud ? new HudView(scene, tex, DEPTH.hud, level.id, this.sim.tuning.strikes, this.sim.belt.spots, setup.hud.coins, setup.hud.onPause) : null;
    this.hint = setup.hint === false ? null : new HintView(scene, tex, DEPTH.hintHand);
    this.views = { belt, tray, customers, chef, flights, hud: this.hud };
    this.sim.on(() => (this.dirty = true));
    // The effect modules, each a listener on the Sim; those with per-frame work are kept.
    new TapFx(this);
    new SetDownFx(this);
    new ChangeOverFx(this);
    new OrderFx(this);
    new WinFx(this);
    // Tier 2 (SB-T16 Done when 4).
    new FrostFx(this);
    new RefusedFx(this);
    new WarningFx(this);
    this.fx = [new FinishFx(this)];
    scene.events.once('shutdown', () => (scene.tweens.timeScale = 1));
  }

  emitter(frame: string, depth: number, config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig, cap: number) {
    const e = this.scene.add.particles(0, 0, 'art1', { frame, emitting: false, ...config });
    e.setDepth(depth);
    e.reserve(cap);
    e.maxAliveParticles = cap;
    e.timeScale = this.clock.scale;
    this.emitters.push(e);
    return e;
  }

  setSpeed(scale: number) {
    this.clock.scale = scale;
    this.scene.tweens.timeScale = scale;
    for (const e of this.emitters) e.timeScale = scale;
  }

  /** Real time passes: the effects' clock, and the Sim when `run` (no screen over the board), at the game's speed. */
  advance(deltaMs: number, run: boolean) {
    this.clock.tick(deltaMs);
    if (run) this.sim.advance(deltaMs * this.clock.scale);
    for (const f of this.fx) f.frame?.(deltaMs);
  }

  /** After a core event: the bubbles, the queue count and the top bar in line with the Sim. True when it ran. */
  refresh(): boolean {
    if (!this.dirty) return false;
    this.dirty = false;
    this.views.customers.refresh(this.sim);
    this.hud?.refresh(this.sim);
    return true;
  }

  /** Every frame: the views' per-frame drawing. */
  render(time: number) {
    const { sim, views } = this;
    views.belt.render(sim);
    views.tray.render(sim);
    views.flights.render(sim);
    views.chef.render(sim, time);
    views.customers.render(time);
    this.hud?.render(time);
    this.hint?.render(sim, time);
    this.decor.render(time);
  }
}
