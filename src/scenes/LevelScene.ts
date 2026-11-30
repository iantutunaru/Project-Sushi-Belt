// One level on screen: makes the Sim, the views and the panels, feeds the Sim time and taps, and turns its events
// into effects. Holds no rules (SB-T06-Q4).
import * as Phaser from 'phaser';
import type { SimEvent } from '../core/events';
import type { LevelDef } from '../core/level';
import { Sim } from '../core/sim';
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

  constructor() {
    super('level');
  }

  init(data: LevelSceneData) {
    this.level = data.level ?? LEVELS[0];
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

    this.sim = new Sim(this.level);
    this.belt = new BeltView(this, this.tex, DEPTH.belt);
    this.chef = new ChefView(this, this.tex, DEPTH.chef);
    this.tray = new TrayView(this, this.tex, DEPTH.tray, this.level.traySlots);
    this.customers = new CustomersView(this, this.tex, DEPTH.customers, this.level.seats);
    this.flights = new FlightsView(this, this.tex, DEPTH.flights);
    this.hud = new HudView(this, this.tex, DEPTH.hud, this.level.id);
    this.hint = new HintView(this, this.tex, DEPTH.hintRing, DEPTH.hintHand);
    this.sim.on((e) => this.onEvent(e));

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
    if (slot >= 0) {
      this.sim.tap(slot);
      this.hint.tapped();
    }
  }

  private onEvent(e: SimEvent) {
    this.dirty = true;
    switch (e.type) {
      case 'tapRefused':
        this.belt.shake(e.plate.id);
        break;
      case 'failed':
        this.belt.spill();
        this.cameras.main.shake(450, 0.012);
        this.time.delayedCall(PANEL_DELAY_MS.failed, () => this.showPanel('failed'));
        break;
      case 'won':
        this.time.delayedCall(PANEL_DELAY_MS.won, () => this.showPanel('won'));
        break;
    }
  }

  private showPanel(kind: 'won' | 'failed') {
    this.panel = new ResultPanel(this, this.tex, DEPTH.panel, kind, () => this.scene.restart({ level: this.level }));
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
