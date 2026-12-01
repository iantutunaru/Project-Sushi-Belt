// One level on screen: makes the Sim and the views, feeds the Sim time and taps, turns its events into effects, and
// runs the level's screens (the start cards, Pause, Win, Fail, the mock ad). Holds no rules (SB-T06-Q4): coins,
// progress and the save go through Meta, Continue through the Sim.
import * as Phaser from 'phaser';
import type { LevelLog } from '../analytics/levelLog';
import { TapRecorder, type TapFile, type TapFileMeta } from '../analytics/tapFile';
import type { SimEvent } from '../core/events';
import type { LevelDef } from '../core/level';
import { Sim } from '../core/sim';
import { TUNING, type Tuning } from '../core/tuning';
import { LEVELS } from '../data/levels';
import type { AdPlacement, Meta } from '../meta/Meta';
import { probe } from '../platform/frameProbe';
import { BoardBanner, NewDishCard } from '../screens/LevelCards';
import { FailPanel, WinPanel } from '../screens/ResultPanels';
import { AdScreen, PauseMenu } from '../screens/Sheets';
import { coinImage } from '../ui/kit';
import { setDeluxe } from '../view/art';
import { BeltView } from '../view/BeltView';
import { ChefView } from '../view/ChefView';
import { CustomersView } from '../view/CustomersView';
import { DecorView } from '../view/DecorView';
import { FlightsView } from '../view/FlightsView';
import { HintView } from '../view/HintView';
import { HudView } from '../view/HudView';
import { COLOURS, COUNTER, DESIGN_H, DESIGN_W, HUD } from '../view/layout';
import { makeTextures } from '../view/textures';
import { TrayView } from '../view/TrayView';
import { whenArt2 } from './artGate';
import { fitCamera, textureScale } from './camera';
import type { HomeSceneData } from './HomeScene';

/** Draw order, back to front. */
const DEPTH = { wall: 0, decor: 5, belt: 10, hintRing: 10.15, chef: 20, customerBody: 29, tray: 30, decorFront: 39.95, customers: 40, flights: 50, hud: 60, hintHand: 70, banner: 90, panel: 100, coins: 150 };
/** Pause before a panel shows, so the last bite or the spill can be seen. */
const PANEL_DELAY_MS = { won: 900, failed: 900 };
/** Coins that fly from the Win panel to the top bar (SB-T08-Q13). */
const COIN_FLIGHT = { count: 5, ms: 520, gapMs: 70 };

export interface LevelSceneData {
  level?: LevelDef;
  /** The first visit: the logo over the live board, fading on the first tap (rules section 7). */
  logo?: boolean;
}

/** What main.ts hands the scene once, through the game registry (`setup`); every part is optional. */
export interface LevelSetup {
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

/** A rewarded-ad offer on screen: logged once when it leaves (rules section 10). */
interface Offer {
  placement: AdPlacement;
  done: boolean;
}

export class LevelScene extends Phaser.Scene {
  sim!: Sim;
  private meta!: Meta;
  private dpr = 1;
  private tex = 1;
  private belt!: BeltView;
  private tray!: TrayView;
  private customers!: CustomersView;
  private chef!: ChefView;
  private flights!: FlightsView;
  private hud!: HudView;
  private hint!: HintView;
  private decor!: DecorView;
  private banners: BoardBanner[] = [];
  /** Screens over the board: taps on the board are ignored while one is open, and the Sim stands still. */
  private blockers = 0;
  private offer: Offer | null = null;
  private dirty = true;
  private level!: LevelDef;
  private logo = false;
  private setup: LevelSetup = {};
  private recorder: TapRecorder | null = null;
  /** Clock reading when the level was shown. */
  private shownAt = 0;
  /** Wall-clock reading when the level was shown (the clock above stands still in a pause). */
  private shownWall = 0;
  private plays = 0;
  /** Coins shown in the top bar while coins fly to it. */
  private shownCoins = 0;

  constructor() {
    super('level');
  }

  init(data: LevelSceneData) {
    this.setup = (this.game.registry.get('setup') as LevelSetup | undefined) ?? {};
    this.meta = this.game.registry.get('meta') as Meta;
    this.level = data.level ?? LEVELS[0];
    this.logo = !!data.logo;
    this.dpr = (this.game.registry.get('dpr') as number) || 1;
    this.tex = textureScale(this.dpr);
    this.blockers = 0;
    this.banners = [];
    this.offer = null;
    this.dirty = true;
  }

  create() {
    const { tex, meta } = this;
    makeTextures(this, tex);
    setDeluxe(meta.deluxe);
    const wall = this.add.graphics().setDepth(DEPTH.wall);
    wall.fillStyle(COLOURS.wall, 1);
    wall.fillRect(0, 0, DESIGN_W, DESIGN_H);
    wall.fillStyle(COLOURS.beltFrame, 1);
    wall.fillRect(0, 0, DESIGN_W, HUD.h);
    wall.fillStyle(COLOURS.counterEdge, 0.25);
    wall.fillRect(0, COUNTER.bottom, DESIGN_W, DESIGN_H - COUNTER.bottom);

    const { levelLog, round } = this.setup;
    this.sim = new Sim(this.level, { ...TUNING, ...this.setup.tuning });
    this.decor = new DecorView(this, DEPTH.decor, DEPTH.decorFront, meta.progress.placed);
    this.belt = new BeltView(this, tex, DEPTH.belt);
    this.chef = new ChefView(this, tex, DEPTH.chef);
    this.tray = new TrayView(this, tex, DEPTH.tray, this.level.traySlots);
    this.customers = new CustomersView(this, tex, DEPTH.customers, DEPTH.customerBody, this.level.seats);
    // SB-T18's experiment switch `x=lean` (src/main.ts).
    this.customers.lean = ((this.game.registry.get('x') as string[] | undefined) ?? []).includes('lean');
    this.flights = new FlightsView(this, DEPTH.flights);
    this.shownCoins = meta.coins;
    this.hud = new HudView(this, tex, DEPTH.hud, this.level.id, this.sim.tuning.strikes, meta.coins, () => this.openPause());
    this.hint = new HintView(this, tex, DEPTH.hintRing, DEPTH.hintHand);
    this.sim.on((e) => this.onEvent(e));
    levelLog?.attach(this.sim);
    this.hint.onShown(() => levelLog?.hintShown(this.level.id));
    this.shownAt = this.now();
    this.shownWall = performance.now();
    this.plays++;
    // The level played, not the one the link opened (SB-T14 round 1 labelled every play after Next as L1).
    this.recorder = round ? new TapRecorder({ ...round.meta, level: `L${this.level.id}`, play: this.plays }, round.post) : null;

    // Before the first tap (SB-T08-Q9): the logo on a first visit, HARD on a Hard level, the new-dish card.
    if (this.logo) this.banners.push(new BoardBanner(this, tex, DEPTH.banner, 'logo'));
    if (this.level.hard) this.banners.push(new BoardBanner(this, tex, DEPTH.banner, 'hard'));
    const fresh = meta.takeNewDishCard(this.level.id);
    if (fresh.length) {
      this.blockers++;
      new NewDishCard(this, tex, DEPTH.panel, fresh, () => this.blockers--);
    }

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.onPointer(p));
    fitCamera(this, this.dpr);
  }

  /** Design pixels -> CSS pixels in the page (for the headless check). */
  toPage(x: number, y: number) {
    const cam = this.cameras.main;
    return { x: ((x - cam.worldView.x) * cam.zoom) / this.dpr, y: ((y - cam.worldView.y) * cam.zoom) / this.dpr };
  }

  private onPointer(p: Phaser.Input.Pointer) {
    if (this.blockers > 0 || this.sim.phase === 'won' || this.sim.phase === 'failed') return;
    const w = this.cameras.main.getWorldPoint(p.x, p.y);
    // The top bar is not part of the board (the Pause button lives there).
    if (w.y < HUD.h) return;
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

  /** The page was hidden or closed, or the play left from Pause: a round play still running is sent as it stands. */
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
    probe.note(e.type);
    switch (e.type) {
      case 'started':
        for (const b of this.banners) b.fade();
        this.banners = [];
        if (!this.game.registry.get('firstTapLogged')) {
          this.game.registry.set('firstTapLogged', true);
          this.setup.firstTap?.();
        }
        break;
      case 'tapRefused':
        this.belt.shake(e.plate.id);
        break;
      case 'plateAdded':
        if (e.slid) this.belt.slide(e.plate.id);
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
        this.time.delayedCall(PANEL_DELAY_MS.failed, () => this.showFail());
        break;
      case 'continued':
        this.belt.restore();
        break;
      case 'won':
        this.finishRecording('won');
        this.time.delayedCall(PANEL_DELAY_MS.won, () => this.showWin());
        break;
    }
  }

  // ---- Pause (rules section 7): resume, restart, home. ----

  private openPause() {
    if (this.blockers > 0 || this.sim.phase === 'won' || this.sim.phase === 'failed') return;
    this.blockers++;
    const menu = new PauseMenu(this, this.tex, !!this.meta.affordable, {
      resume: () => {
        menu.destroy();
        this.blockers--;
      },
      // A round play left from Pause is sent as it stands (SB-T14 round 1's restarts sent nothing).
      restart: () => {
        this.leftPage();
        this.scene.restart({ level: this.level } satisfies LevelSceneData);
      },
      home: () => {
        this.leftPage();
        this.goHome();
      },
    });
  }

  // ---- Win (SB-T08-Q5, Q7, Q8). ----

  private showWin() {
    const strikes = this.sim.tuning.strikes;
    const kept = this.sim.kitchen.strikesLeft;
    const paid = this.meta.win(this.level, strikes > 1 ? kept : 3);
    this.offer = { placement: 'x2', done: false };
    const panel = new WinPanel(this, this.tex, DEPTH.panel, strikes > 1 ? { kept, of: strikes } : null, paid, {
      next: () => this.next(),
      double: () =>
        this.rewarded('x2', () => {
          this.meta.double(paid);
          panel.countTo(paid * 2);
          panel.doubled();
          this.flyCoins(panel.coinPoint, paid);
        }),
      home: () => this.goHome(),
    });
    panel.home.setDot(!!this.meta.affordable);
    this.flyCoins(panel.coinPoint, paid);
  }

  /**
   * Next: the first purchase's one detour to Home (SB-T08-Q8), Home after the last level, else the next level; once
   * the second art group is in (SB-T15-Q4).
   */
  private next() {
    whenArt2(this, () => {
      this.closeOffer();
      if (this.meta.detourDue) {
        this.meta.markGuided();
        this.goHome({ guide: true });
        return;
      }
      if (this.meta.progress.finished) {
        this.goHome();
        return;
      }
      this.meta.enterLevel();
      this.scene.restart({ level: this.meta.levelToPlay } satisfies LevelSceneData);
    });
  }

  /** Coins fly from the panel to the top bar's counter, which counts up as they land (SB-T08-Q13). */
  private flyCoins(from: { x: number; y: number }, amount: number) {
    const to = this.hud.coinTarget;
    const n = Math.min(COIN_FLIGHT.count, Math.max(1, amount));
    const target = this.shownCoins + amount;
    for (let i = 0; i < n; i++) {
      const g = coinImage(this, from.x, from.y, 16).setDepth(DEPTH.coins);
      this.tweens.add({
        targets: g,
        x: to.x,
        y: to.y,
        scale: g.scale * 0.8,
        delay: i * COIN_FLIGHT.gapMs,
        duration: COIN_FLIGHT.ms,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          g.destroy();
          this.shownCoins = i === n - 1 ? target : Math.min(target, this.shownCoins + Math.ceil(amount / n));
          this.hud.setCoins(this.shownCoins);
        },
      });
    }
  }

  // ---- Fail (SB-T08-Q6, Q7). ----

  private showFail() {
    this.offer = { placement: 'continue', done: false };
    const panel = new FailPanel(this, this.tex, DEPTH.panel, this.sim.canContinue, {
      retry: () => {
        this.closeOffer();
        this.setup.levelLog?.retry(this.level.id);
        this.scene.restart({ level: this.level } satisfies LevelSceneData);
      },
      continue: () =>
        this.rewarded('continue', () => {
          panel.destroy();
          this.sim.continueAfterFail();
        }),
      home: () => this.goHome(),
    });
    panel.home.setDot(!!this.meta.affordable);
  }

  // ---- The rewarded ad (rules section 6): the mock ad, or at once with No ads (SB-T08-Q10). ----

  private rewarded(placement: AdPlacement, reward: () => void) {
    const offer = this.offer;
    if (!offer || offer.done) return;
    if (this.meta.progress.noAds) {
      offer.done = true;
      this.meta.adOffer(placement, false, true);
      reward();
      return;
    }
    new AdScreen(this, this.tex, () => {
      offer.done = true;
      this.meta.adOffer(placement, true, true);
      reward();
    });
  }

  /** The offer left the screen without the reward: logged as offered, not watched. */
  private closeOffer() {
    if (this.offer && !this.offer.done) this.meta.adOffer(this.offer.placement, false, false);
    this.offer = null;
  }

  /** Home, once the second art group is in (SB-T15-Q4). */
  private goHome(data: HomeSceneData = {}) {
    whenArt2(this, () => {
      this.closeOffer();
      this.meta.leaveLevel();
      this.scene.start('home', data);
    });
  }

  update(time: number, delta: number) {
    // The frame probe's parts (SB-T18, a round only): the rules core, the redraw after a core event, the views.
    let at = probe.now();
    if (this.blockers === 0) this.sim.advance(delta);
    at = probe.lap('sim', at);
    if (this.dirty) {
      this.dirty = false;
      this.customers.refresh(this.sim);
      this.hud.refresh(this.sim);
      at = probe.lap('refresh', at);
    }
    this.belt.render(this.sim);
    this.tray.render(this.sim);
    this.flights.render(this.sim);
    this.chef.render(this.sim, time);
    this.customers.render(time);
    this.hud.render(time);
    this.hint.render(this.sim, time);
    this.decor.render(time);
    probe.lap('views', at);
  }
}
