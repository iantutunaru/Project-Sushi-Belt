// Home (rules section 7, SB-T08-Q2): the board at rest. The level's restaurant with its decor, empty seats and the
// belt; the Level button stands where the chef stands, Shop, Collection and Settings under it; the logo and the coins
// in the top bar. Tapping a decor slot opens its sheet. The first purchase's detour pulses the affordable item with
// the hint's hand (SB-T08-Q8). Holds no rules: everything goes through Meta.
import * as Phaser from 'phaser';
import type { DecorSlot } from '../meta/economy';
import type { Meta } from '../meta/Meta';
import { CollectionScreen, SettingsScreen, ShopScreen, SlotSheet, type ScreenCtx } from '../screens/MetaScreens';
import { coinImage, KIT, kitButton, kitText, TEXT_SIZE, topBar, type KitButton } from '../ui/kit';
import { BeltView } from '../view/BeltView';
import { BoardView } from '../view/BoardView';
import { CustomersView } from '../view/CustomersView';
import { decorCopies, DecorView } from '../view/DecorView';
import { BOARD_DEPTH, COLOURS, DESIGN_H, DESIGN_W, HOME, HOME_TITLE, HUD } from '../view/layout';
import { addLook, addSlice, ART_SCALE, artScale, LOGO, PAW, setDeluxe } from '../view/art';
import { makeTextures } from '../view/textures';
import { TrayView } from '../view/TrayView';
import { whenArt2 } from './artGate';
import { fitCamera, textureScale } from './camera';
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
  }

  create() {
    const { meta, tex } = this;
    makeTextures(this, tex);
    setDeluxe(meta.deluxe);
    this.add.rectangle(0, 0, DESIGN_W, DESIGN_H, COLOURS.floor).setOrigin(0).setDepth(DEPTH.wall);
    topBar(this, DEPTH.ui - 1);
    // SB-T17-Q43 (H1): the menu on the washi panel, the restaurant in full colour round it.
    const { panel, logo, bottomBar } = HOME;
    if (panel) addSlice(this, panel.x, panel.y, KIT.panel, panel.w, panel.h, KIT.panelCorner).setDepth(DEPTH.ui - 0.5);
    if (logo) addLook(this, logo.x, logo.y, LOGO).setScale((artScale(LOGO) * logo.w) / 440).setDepth(DEPTH.ui - 0.5);
    // The top bar's cloth turned over, so its light edge faces the board (one shared element for the row, navigation-079).
    if (bottomBar) addLook(this, DESIGN_W / 2, bottomBar.y + bottomBar.h / 2, KIT.bar).setOrigin(0.5).setFlipY(true).setDisplaySize(DESIGN_W, bottomBar.h).setDepth(DEPTH.ui - 0.5);

    new BoardView(this);
    new BeltView(this, tex);
    // The holes of the level to play (SB-T17-Q47).
    new TrayView(this, meta.levelToPlay.traySlots);
    new CustomersView(this, tex, DEPTH.customers, BOARD_DEPTH.customers, 3).empty();
    this.decor = new DecorView(this, tex, meta.progress.placed, { onSlot: (s) => this.openSlot(s) });

    if (!logo) kitText(this, tex, HOME_TITLE.x, HOME_TITLE.y, 'Sushi Parade', TEXT_SIZE.title, '#ffffff').setDepth(DEPTH.ui);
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
      ['settings', 'Settings', () => this.openScreen((ctx, done) => new SettingsScreen(ctx, done, () => this.reset(), (on) => (this.sound.mute = !on)))],
    ] as const;
    rounds.forEach(([id, caption, onTap], i) => {
      const b = kitButton(this, tex, { id, x: round.xs[i], y: round.y, w: round.d, h: round.d, round: true, icon: id, depth: DEPTH.ui, onTap });
      if (id === 'collection') this.collection = b;
      const onBar = !!bottomBar;
      kitText(this, tex, round.xs[i], round.captionY, caption, TEXT_SIZE.small, onBar ? '#ffffff' : '#1b1d2a', onBar).setDepth(DEPTH.ui);
    });

    const off = meta.onChange(() => this.refresh());
    this.events.once('shutdown', off);
    this.refresh();
    fitCamera(this, this.dpr);
  }

  /** Coins, decor and the dot follow the progress. */
  private refresh() {
    const { meta } = this;
    this.coinText.setText(meta.coins.toLocaleString('en-US'));
    this.decor.set(meta.progress.placed);
    this.collection.setDot(!!meta.affordable);
    this.updateGuide();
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
    whenArt2(this, () => {
      this.meta.enterLevel();
      this.scene.start('level', { level: this.meta.levelToPlay } satisfies LevelSceneData);
    });
  }

  /** Reset progress, confirmed: the game starts again as a first visit (level 1 with the logo). */
  private reset() {
    this.meta.reset();
    this.meta.enterLevel();
    this.scene.start('level', { level: this.meta.levels[0], logo: true } satisfies LevelSceneData);
  }

  update(time: number) {
    this.decor.render(time);
  }
}
