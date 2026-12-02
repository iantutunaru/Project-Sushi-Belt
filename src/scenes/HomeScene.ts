// Home (rules section 7, SB-T08-Q2, SB-T17-Q56, Q58): the board at rest. The level's restaurant with its decor, empty
// seats and the belt; the painted logo over the chef's station, the Level button under it; Shop and Collection in a
// bottom bar; Settings and the coins in the top bar. Tapping a decor slot opens its sheet. The first purchase's detour
// pulses the affordable item with the hint's hand (SB-T08-Q8). Holds no rules: everything goes through Meta.
import * as Phaser from 'phaser';
import { DISHES } from '../data/dishes';
import { GOLD, PIECE } from '../fx/context';
import { MOTION, motionFor } from '../fx/motion';
import { DECOR_SLOTS, type DecorSlot } from '../meta/economy';
import type { Meta } from '../meta/Meta';
import { CollectionScreen, SettingsScreen, ShopScreen, SlotSheet, type ScreenCtx } from '../screens/MetaScreens';
import { coinImage, KIT, kitButton, kitText, TEXT_SIZE, topBar, type KitButton } from '../ui/kit';
import { BeltView } from '../view/BeltView';
import { BoardView } from '../view/BoardView';
import { CustomersView } from '../view/CustomersView';
import { decorCopies, DecorView } from '../view/DecorView';
import { BOARD_DEPTH, DESIGN_W, HOME, HUD } from '../view/layout';
import { addLook, ART_SCALE, artScale, LOGO, PAW, setDeluxe } from '../view/art';
import { TrayView } from '../view/TrayView';
import { gameAudio } from '../audio/GameAudio';
import { whenArt2 } from './artGate';
import { fadeIn, fitCamera, leave, textureScale } from './camera';
import type { LevelSceneData } from './LevelScene';

export interface HomeSceneData {
  /** The first purchase's one detour (SB-T08-Q8). */
  guide?: boolean;
}

const DEPTH = { wall: 0, customers: 40, ui: 60, hand: 90 };

export class HomeScene extends Phaser.Scene {
  private meta!: Meta;
  private tex = 1;
  private dpr = 1;
  private decor!: DecorView;
  private coinText!: Phaser.GameObjects.Text;
  private collection!: KitButton;
  private hand: Phaser.GameObjects.Image | null = null;
  private guideOn = false;
  private open = false;
  /** What each decor slot showed at the last refresh: a slot that gains an item drops it in (SB-T16). */
  private shown: Record<DecorSlot, string | null> | null = null;
  private burst: Phaser.GameObjects.Particles.ParticleEmitter | null = null;

  constructor() {
    super('home');
  }

  init(data: HomeSceneData) {
    this.meta = this.game.registry.get('meta') as Meta;
    this.dpr = (this.game.registry.get('dpr') as number) || 1;
    this.tex = textureScale(this.dpr);
    this.guideOn = !!data.guide;
    this.open = false;
    this.hand = null;
    this.shown = null;
  }

  create() {
    const { meta, tex } = this;
    setDeluxe(meta.deluxe);
    topBar(this, DEPTH.ui - 1);
    // SB-T17-Q43 (H1): the menu on the washi panel, the restaurant in full colour round it.
    const { logo, bottomBar } = HOME;
    addLook(this, logo.x, logo.y, LOGO).setScale((artScale(LOGO) * logo.w) / 440).setDepth(DEPTH.ui - 0.5);
    // The top bar's cloth turned over, its light edge facing the board: one shared element for the row (navigation-079).
    addLook(this, DESIGN_W / 2, bottomBar.y + bottomBar.h / 2, KIT.bar).setOrigin(0.5).setFlipY(true).setDisplaySize(DESIGN_W, bottomBar.h).setDepth(DEPTH.ui - 0.5);

    new BoardView(this);
    new BeltView(this, tex);
    // The holes of the level to play (SB-T17-Q47).
    new TrayView(this, meta.levelToPlay.traySlots);
    new CustomersView(this, tex, DEPTH.customers, BOARD_DEPTH.customers, 3).empty();
    this.decor = new DecorView(this, tex, meta.progress.placed, { onSlot: (s) => this.openSlot(s) });
    // A bought item's burst (SB-T16 Done when 5): paper bits over the board, under the menus' overlays.
    this.burst = this.add.particles(0, 0, 'art1', {
      frame: PIECE.bit,
      emitting: false,
      speed: MOTION.home.burstSpeed,
      angle: { min: 200, max: 340 },
      lifespan: MOTION.home.burstMs,
      gravityY: MOTION.home.burstGravity,
      rotate: { min: 0, max: 360 },
      scale: { start: ART_SCALE * 0.9, end: ART_SCALE * 0.5 },
      alpha: { start: 1, end: 0, ease: 'Cubic.easeIn' },
    });
    this.burst.setDepth(DEPTH.ui - 1);

    coinImage(this, HUD.coins.iconX, HUD.y, HUD.coins.r).setDepth(DEPTH.ui);
    this.coinText = kitText(this, tex, HUD.coins.textX, HUD.y, '', TEXT_SIZE.body).setOrigin(0, 0.5).setDepth(DEPTH.ui);

    const level = meta.levelToPlay;
    const finished = meta.progress.finished;
    kitButton(this, tex, {
      id: 'play',
      ...HOME.level,
      label: finished ? 'More levels soon' : `Level ${level.id}`,
      textSize: finished ? TEXT_SIZE.body : TEXT_SIZE.title,
      role: 'go',
      tag: level.hard ? 'HARD' : undefined,
      depth: DEPTH.ui,
      onTap: () => this.play(),
    });
    const { round } = HOME;
    const rounds = [
      ['shop', 'Shop', () => this.openScreen((ctx, done) => new ShopScreen(ctx, done))],
      ['collection', 'Collection', () => this.openScreen((ctx, done) => new CollectionScreen(ctx, done))],
    ] as const;
    rounds.forEach(([id, caption, onTap], i) => {
      const b = kitButton(this, tex, { id, x: round.xs[i], y: round.y, w: round.d, h: round.d, round: true, icon: id, depth: DEPTH.ui, onTap });
      if (id === 'collection') this.collection = b;
      kitText(this, tex, round.xs[i], round.captionY, caption, TEXT_SIZE.small).setDepth(DEPTH.ui);
    });
    // Settings where the pause button stands in play (SB-T17-Q58).
    kitButton(this, tex, {
      id: 'settings',
      x: HUD.pause.x,
      y: HUD.y,
      w: HUD.pause.d,
      h: HUD.pause.d,
      round: true,
      icon: 'settings',
      depth: DEPTH.ui,
      onTap: () =>
        this.openScreen((ctx, done) =>
          new SettingsScreen(ctx, done, () => this.reset(), (key) => {
            if (key === 'sound') gameAudio(this)?.soundChanged();
            if (key === 'music') gameAudio(this)?.musicChanged();
          }),
        ),
    });

    const off = meta.onChange(() => this.refresh());
    this.events.once('shutdown', off);
    // SB-T09: Home's own loop; the level's fades out in 0.4 s as it starts (and the other way round).
    gameAudio(this)?.music('home');
    this.refresh();
    fitCamera(this, this.dpr);
    fadeIn(this);
  }

  /** Coins, decor and the dot follow the progress. */
  private refresh() {
    const { meta } = this;
    this.coinText.setText(meta.coins.toLocaleString('en-US'));
    // A purchase or a placing from an open screen drops in when it closes (its done calls this again): under the open
    // screen's dim the drop and its burst were over before anyone saw them (SB-T16's fresh read). Until then the wall
    // keeps what it showed, so above a low sheet the item does not show, vanish and then drop (round check 2).
    this.decor.set(this.open && this.shown ? this.shown : meta.progress.placed);
    if (!this.open) this.dropNew(meta.progress.placed);
    this.collection.setDot(!!meta.affordable);
    this.updateGuide();
  }

  /** A slot that gained an item since the last refresh: it drops in with a burst (none at the scene's start). */
  private dropNew(placed: Record<DecorSlot, string | null>) {
    const before = this.shown;
    this.shown = { ...placed };
    if (!before) return;
    const m = motionFor(this.meta.progress.settings.motion).home;
    const colours = [GOLD, ...Object.values(DISHES).map((d) => d.colour)];
    for (const slot of DECOR_SLOTS) {
      if (!placed[slot] || placed[slot] === before[slot]) continue;
      const points = this.decor.landed(slot, m);
      this.time.delayedCall(m.dropMs, () => {
        // SB-T09-Q5: the order-complete sound as the item lands, with or without its burst.
        gameAudio(this)?.play('order');
        if (!this.burst || m.burst <= 0) return;
        for (const p of points)
          for (let i = 0; i < m.burst; i++) {
            this.burst!.setParticleTint(colours[i % colours.length]);
            this.burst!.explode(1, p.x, p.y);
          }
      });
    }
  }

  /** The first purchase (SB-T08-Q8): the affordable item's slot (or Collection, for a deluxe dish) pulses, the hand
   * taps it; gone once something is bought. */
  private updateGuide() {
    const item = this.guideOn ? this.meta.affordable : null;
    if (!item || this.meta.progress.owned.length > 0) {
      this.guideOn = false;
      this.decor.pulse(null);
      this.hand?.destroy();
      this.hand = null;
      return;
    }
    const at = item.kind === 'decor' ? decorCopies(item.slot)[0].box : { x: HOME.round.xs[1], y: HOME.round.y };
    if (item.kind === 'decor') this.decor.pulse(item.slot);
    if (!this.hand) {
      this.hand = addLook(this, at.x, at.y, PAW).setScale(0.9 * ART_SCALE).setDepth(DEPTH.hand);
      this.tweens.add({ targets: this.hand, y: at.y + 16, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  private openScreen(make: (ctx: ScreenCtx, done: () => void) => unknown) {
    if (this.open) return;
    this.open = true;
    this.hand?.setVisible(false);
    make({ scene: this, tex: this.tex, meta: this.meta }, () => {
      this.open = false;
      this.hand?.setVisible(true);
      this.refresh();
    });
  }

  private openSlot(slot: DecorSlot) {
    this.openScreen((ctx, done) => new SlotSheet(ctx, slot, done));
  }

  private play() {
    if (this.open) return;
    whenArt2(this, () =>
      leave(this, () => {
        this.meta.enterLevel();
        this.scene.start('level', { level: this.meta.levelToPlay } satisfies LevelSceneData);
      }),
    );
  }

  /** Reset progress, confirmed: the game starts again as a first visit (level 1 with the logo). */
  private reset() {
    leave(this, () => {
      this.meta.reset();
      this.meta.enterLevel();
      this.scene.start('level', { level: this.meta.levels[0], logo: true } satisfies LevelSceneData);
    });
  }

  update(time: number) {
    this.decor.render(time);
  }
}
