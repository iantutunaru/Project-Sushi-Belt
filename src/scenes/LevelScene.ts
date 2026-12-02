// One level on screen: makes the Sim and the views, feeds the Sim time and taps, turns its events into effects, and
// runs the level's screens (the start cards, Pause, Win, Fail, the mock ad). Holds no rules (SB-T06-Q4): coins,
// progress and the save go through Meta, Continue through the Sim.
import * as Phaser from 'phaser';
import type { LevelLog } from '../analytics/levelLog';
import { TapRecorder, type TapFile, type TapFileMeta } from '../analytics/tapFile';
import type { SimEvent } from '../core/events';
import type { LevelDef } from '../core/level';
import type { Sim } from '../core/sim';
import { TUNING, type Tuning } from '../core/tuning';
import { LEVELS } from '../data/levels';
import type { AdPlacement, Meta } from '../meta/Meta';
import { motionFor } from '../fx/motion';
import { probe } from '../platform/frameProbe';
import { BoardBanner, NewDishCard } from '../screens/LevelCards';
import { FailPanel, WinPanel, type WinLayout } from '../screens/ResultPanels';
import { AdScreen, PauseMenu } from '../screens/Sheets';
import { coinImage, topBar } from '../ui/kit';
import { setDeluxe } from '../view/art';
import { HUD } from '../view/layout';
import { gameAudio } from '../audio/GameAudio';
import type { Haptics } from '../audio/haptics';
import { SoundFx } from '../audio/SoundFx';
import { whenArt2 } from './artGate';
import { Board, DEPTH } from './board';
import { fadeIn, fitCamera, leave, textureScale } from './camera';
import type { HomeSceneData } from './HomeScene';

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
  /** The Win panel's layout, set by the A/B version (SB-T11-Q2); A when not given. */
  winLayout?: WinLayout;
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
  /** The board's views, the Sim, the effects (SB-T16). */
  private board!: Board;
  private banners: BoardBanner[] = [];
  /** Screens over the board: taps on the board are ignored while one is open, and the Sim stands still. */
  private blockers = 0;
  private offer: Offer | null = null;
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
  /** The Win panel on screen (a tap off its buttons lands the coins at once, SB-T16-Q9). */
  private winPanel: WinPanel | null = null;
  /** The level's sounds and haptics (SB-T09), when the game has its audio (not in a test). */
  private soundFx: SoundFx | null = null;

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
    this.winPanel = null;
  }

  create() {
    const { tex, meta } = this;
    setDeluxe(meta.deluxe);
    topBar(this, DEPTH.hud - 1);

    const { levelLog, round } = this.setup;
    this.board = new Board(this, {
      level: this.level,
      tuning: { ...TUNING, ...this.setup.tuning },
      tex,
      // The Motion switch (SB-T16-Q8): off thins the bursts and drops the shakes, the confetti and the idle motion.
      motion: motionFor(meta.progress.settings.motion),
      placed: meta.progress.placed,
      hud: { coins: meta.coins, onPause: () => this.openPause() },
    });
    this.sim = this.board.sim;
    this.shownCoins = meta.coins;
    this.sim.on((e) => this.onEvent(e));
    // SB-T09: the sounds and haptics listen like the effects; the level loop plays (from the start after a win or fail).
    const audio = gameAudio(this);
    const haptics = this.game.registry.get('haptics') as Haptics | undefined;
    this.soundFx = audio && haptics ? new SoundFx(this.sim, audio, haptics) : null;
    audio?.music('level');
    levelLog?.attach(this.sim);
    this.board.hint!.onShown(() => levelLog?.hintShown(this.level.id));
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
    fadeIn(this);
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
    const slot = this.board.views.belt.nearestSlot(this.sim, w.x, w.y);
    const tick = this.sim.tick;
    const dish = slot >= 0 ? (this.sim.belt.slots[slot]?.dish ?? null) : null;
    const result = slot >= 0 ? this.sim.tap(slot) : 'miss';
    if (slot >= 0) this.board.hint!.tapped();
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
        this.board.views.belt.shake(e.plate.id);
        break;
      case 'plateAdded':
        if (e.slid) this.board.views.belt.slide(e.plate.id);
        break;
      case 'strike':
        // SB-T07-Q26: the plates fall, a star flies to the chef; the shake is WarningFx's (SB-T16).
        this.board.views.belt.drop(e.fallen);
        this.board.hud!.strike(e.left);
        break;
      case 'failed':
        this.finishRecording('failed');
        this.board.views.belt.spill();
        this.time.delayedCall(PANEL_DELAY_MS.failed, () => this.showFail());
        break;
      case 'continued':
        this.board.views.belt.restore();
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
      restart: () =>
        leave(this, () => {
          this.leftPage();
          this.scene.restart({ level: this.level } satisfies LevelSceneData);
        }),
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
    }, this.board.motion.win, this.setup.winLayout);
    panel.home.setDot(!!this.meta.affordable);
    this.winPanel = panel;
    this.flyCoins(panel.coinPoint, paid);
  }

  /**
   * Next: the first purchase's one detour to Home (SB-T08-Q8), Home after the last level, else the next level; once
   * the second art group is in (SB-T15-Q4).
   */
  private next() {
    whenArt2(this, () => {
      if (this.meta.detourDue) {
        this.closeOffer();
        this.meta.markGuided();
        this.goHome({ guide: true });
        return;
      }
      if (this.meta.progress.finished) {
        this.goHome();
        return;
      }
      leave(this, () => {
        this.closeOffer();
        this.meta.enterLevel();
        this.scene.restart({ level: this.meta.levelToPlay } satisfies LevelSceneData);
      });
    });
  }

  /** Coins fly from the panel to the top bar's counter, which counts up as they land (SB-T08-Q13). */
  private flyCoins(from: { x: number; y: number }, amount: number) {
    const to = this.board.hud!.coinTarget;
    const n = Math.min(COIN_FLIGHT.count, Math.max(1, amount));
    const target = this.shownCoins + amount;
    const pulse = this.board.motion.win;
    for (let i = 0; i < n; i++) {
      const g = coinImage(this, from.x, from.y, 16).setDepth(DEPTH.coins);
      let landed = false;
      const land = () => {
        if (landed) return;
        landed = true;
        g.destroy();
        this.shownCoins = i === n - 1 ? target : Math.min(target, this.shownCoins + Math.ceil(amount / n));
        this.board.hud!.setCoins(this.shownCoins);
        this.board.hud!.pulseCoins(pulse.coinPulse, pulse.coinPulseMs);
        gameAudio(this)?.play('coin');
      };
      const tween = this.tweens.add({
        targets: g,
        x: to.x,
        y: to.y,
        scale: g.scale * 0.8,
        delay: i * COIN_FLIGHT.gapMs,
        duration: COIN_FLIGHT.ms,
        ease: 'Cubic.easeIn',
        onComplete: land,
      });
      this.winPanel?.track(tween, land);
    }
  }

  // ---- Fail (SB-T08-Q6, Q7). ----

  private showFail() {
    this.offer = { placement: 'continue', done: false };
    const panel = new FailPanel(this, this.tex, DEPTH.panel, this.sim.canContinue, {
      retry: () =>
        leave(this, () => {
          this.closeOffer();
          this.setup.levelLog?.retry(this.level.id);
          this.scene.restart({ level: this.level } satisfies LevelSceneData);
        }),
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
    whenArt2(this, () =>
      leave(this, () => {
        this.closeOffer();
        this.meta.leaveLevel();
        this.scene.start('home', data);
      }),
    );
  }

  update(time: number, delta: number) {
    // The frame probe's parts (SB-T18, a round only): the rules core, the redraw after a core event, the views.
    let at = probe.now();
    this.board.advance(delta, this.blockers === 0);
    this.soundFx?.frame();
    at = probe.lap('sim', at);
    if (this.board.refresh()) at = probe.lap('refresh', at);
    this.board.render(time);
    probe.lap('views', at);
  }
}
