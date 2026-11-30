// One level on screen: makes the Sim, the views and the panels, feeds the Sim time and taps, and turns its events
// into effects. Holds no rules (SB-T06-Q4).
import * as Phaser from 'phaser';
import type { LevelLog } from '../analytics/levelLog';
import { TapRecorder, type TapFile, type TapFileMeta } from '../analytics/tapFile';
import type { SimEvent } from '../core/events';
import type { LevelDef } from '../core/level';
import { Sim } from '../core/sim';
import { TUNING, type Tuning } from '../core/tuning';
import { LEVELS } from '../data/levels';
import { ResultPanel } from '../screens/ResultPanel';
import { BeltView } from '../view/BeltView';
import { ChefView } from '../view/ChefView';
import { CustomersView } from '../view/CustomersView';
import { FlightsView } from '../view/FlightsView';
import { HintView } from '../view/HintView';
import { HudView } from '../view/HudView';
import { COLOURS, COUNTER, DESIGN_H, DESIGN_W, fitDesign } from '../view/layout';
import { makeTextures } from '../view/textures';
import { TrayView } from '../view/TrayView';

/** Draw order, back to front. */
const DEPTH = { wall: 0, belt: 10, hintRing: 10.15, chef: 20, tray: 30, customers: 40, flights: 50, hud: 60, hintHand: 70, panel: 100 };
/** Pause before a panel shows, so the last bite or the spill can be seen. */
const PANEL_DELAY_MS = { won: 900, failed: 900 };

export interface LevelSceneData {
  level?: LevelDef;
}

/** What main.ts hands the scene once, through the game registry (`setup`); every part is optional. */
export interface LevelSetup {
  /** The level to open instead of the first (the `level` link parameter, SB-T07-Q41). */
  level?: LevelDef;
  /** Tuning that differs from the game's (none today; a special level with one strike would set it). */
  tuning?: Partial<Tuning>;
  levelLog?: LevelLog;
  /** Play time in ms, standing still while the game is paused. */
  clock?: () => number;
  /** Called at the first tap that starts a level, once per page load (`first_tap`). */
  firstTap?: () => void;
  /** Set in a guided round: every play's taps are recorded and posted. */
  round?: { meta: Omit<TapFileMeta, 'play'>; post: (file: TapFile) => void } | null;
}

export class LevelScene extends Phaser.Scene {
  sim!: Sim;
  private dpr = 1;
  private tex = 1;
  private belt!: BeltView;
  private tray!: TrayView;
  private customers!: CustomersView;
  private chef!: ChefView;
  private flights!: FlightsView;
  private hud!: HudView;
  private hint!: HintView;
  private panel: ResultPanel | null = null;
  private dirty = true;
  private level!: LevelDef;
  private setup: LevelSetup = {};
  private recorder: TapRecorder | null = null;
  /** Clock reading when the level was shown. */
  private shownAt = 0;
  /** Wall-clock reading when the level was shown (the clock above stands still in a pause). */
  private shownWall = 0;
  private plays = 0;

  constructor() {
    super('level');
  }

  init(data: LevelSceneData) {
    this.setup = (this.game.registry.get('setup') as LevelSetup | undefined) ?? {};
    this.level = data.level ?? this.setup.level ?? LEVELS[0];
    this.dpr = (this.game.registry.get('dpr') as number) || 1;
    // Textures are drawn this many times larger than design size and shown scaled down, so they stay sharp at
    // device pixels on the biggest likely zoom (fit scale x device pixel ratio).
    const f = fitDesign(window.innerWidth, window.innerHeight);
    this.tex = Math.max(1, Math.ceil(f.scale * this.dpr));
    this.panel = null;
    this.dirty = true;
  }

  create() {
    makeTextures(this, this.tex);
    const wall = this.add.graphics().setDepth(DEPTH.wall);
    wall.fillStyle(COLOURS.wall, 1);
    wall.fillRect(0, 0, DESIGN_W, DESIGN_H);
    wall.fillStyle(COLOURS.beltFrame, 1);
    wall.fillRect(0, 0, DESIGN_W, 80);
    wall.fillStyle(COLOURS.counterEdge, 0.25);
    wall.fillRect(0, COUNTER.bottom, DESIGN_W, DESIGN_H - COUNTER.bottom);

    const { levelLog, round } = this.setup;
    this.sim = new Sim(this.level, { ...TUNING, ...this.setup.tuning });
    this.belt = new BeltView(this, this.tex, DEPTH.belt);
    this.chef = new ChefView(this, this.tex, DEPTH.chef);
    this.tray = new TrayView(this, this.tex, DEPTH.tray, this.level.traySlots);
    this.customers = new CustomersView(this, this.tex, DEPTH.customers, this.level.seats);
    this.flights = new FlightsView(this, this.tex, DEPTH.flights);
    this.hud = new HudView(this, this.tex, DEPTH.hud, this.level.id, this.sim.tuning.strikes);
    this.hint = new HintView(this, this.tex, DEPTH.hintRing, DEPTH.hintHand);
    this.sim.on((e) => this.onEvent(e));
    levelLog?.attach(this.sim);
    this.hint.onShown(() => levelLog?.hintShown(this.level.id));
    this.shownAt = this.now();
    this.shownWall = performance.now();
    this.plays++;
    this.recorder = round ? new TapRecorder({ ...round.meta, play: this.plays }, round.post) : null;

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.onPointer(p));
    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
  }

  /** Fit the 540x960 design into the window, centred; the canvas runs at device pixels (SB-T04). */
  layout() {
    const f = fitDesign(window.innerWidth, window.innerHeight);
    const cam = this.cameras.main;
    cam.setZoom(f.scale * this.dpr);
    cam.centerOn(DESIGN_W / 2, DESIGN_H / 2);
  }

  /** Design pixels -> CSS pixels in the page (for the headless check). */
  toPage(x: number, y: number) {
    const cam = this.cameras.main;
    return { x: ((x - cam.worldView.x) * cam.zoom) / this.dpr, y: ((y - cam.worldView.y) * cam.zoom) / this.dpr };
  }

  private onPointer(p: Phaser.Input.Pointer) {
    if (this.panel || this.sim.phase === 'won' || this.sim.phase === 'failed') return;
    const w = this.cameras.main.getWorldPoint(p.x, p.y);
    const slot = this.belt.nearestSlot(this.sim, w.x, w.y);
    const tick = this.sim.tick;
    const dish = slot >= 0 ? (this.sim.belt.slots[slot]?.dish ?? null) : null;
    const result = slot >= 0 ? this.sim.tap(slot) : 'miss';
    if (slot >= 0) this.hint.tapped();
    this.recorder?.tap({ tick, ms: Math.round(this.now() - this.shownAt), slot, dish, result, x: Math.round(w.x), y: Math.round(w.y), touch: p.wasTouch });
  }

  private now() {
    return this.setup.clock?.() ?? performance.now();
  }

  /** The page was hidden or closed: a round play still running is sent as it stands. */
  leftPage() {
    this.notePaused();
    this.recorder?.snapshot(this.sim.tick, this.now() - this.shownAt);
  }

  private notePaused() {
    if (this.recorder) this.recorder.pausedMs = performance.now() - this.shownWall - (this.now() - this.shownAt);
  }

  private finishRecording(end: 'won' | 'failed') {
    this.notePaused();
    this.recorder?.finish(end, this.sim.tick, this.now() - this.shownAt);
  }

  private onEvent(e: SimEvent) {
    this.dirty = true;
    switch (e.type) {
      case 'started':
        if (!this.game.registry.get('firstTapLogged')) {
          this.game.registry.set('firstTapLogged', true);
          this.setup.firstTap?.();
        }
        break;
      case 'tapRefused':
        this.belt.shake(e.plate.id);
        break;
      case 'strike':
        // SB-T07-Q26: the plates fall, a star flies to the chef, a shake smaller than the fail's.
        this.belt.drop(e.fallen);
        this.hud.strike(e.left);
        this.cameras.main.shake(260, 0.006);
        break;
      case 'failed':
        this.finishRecording('failed');
        this.belt.spill();
        this.cameras.main.shake(450, 0.012);
        this.time.delayedCall(PANEL_DELAY_MS.failed, () => this.showPanel('failed'));
        break;
      case 'won':
        this.finishRecording('won');
        this.time.delayedCall(PANEL_DELAY_MS.won, () => this.showPanel('won'));
        break;
    }
  }

  private showPanel(kind: 'won' | 'failed') {
    const strikes = this.sim.tuning.strikes;
    const stars = strikes > 1 ? { kept: this.sim.kitchen.strikesLeft, of: strikes } : null;
    this.panel = new ResultPanel(this, this.tex, DEPTH.panel, kind, stars, () => {
      if (kind === 'failed') this.setup.levelLog?.retry(this.level.id);
      this.scene.restart({ level: this.level });
    });
  }

  update(time: number, delta: number) {
    this.sim.advance(delta);
    if (this.dirty) {
      this.dirty = false;
      this.customers.refresh(this.sim);
      this.hud.refresh(this.sim);
    }
    this.belt.render(this.sim);
    this.tray.render(this.sim);
    this.flights.render(this.sim);
    this.chef.render(this.sim, time);
    this.customers.render(time);
    this.hud.render(time);
    this.hint.render(this.sim, time);
  }
}
