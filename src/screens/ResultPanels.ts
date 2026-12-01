// The Win and Fail panels (rules section 6, SB-T08-Q7), drawn with the kit.
// Win: the stars kept (SB-T07-Q27), the coins counted up, a big Next, x2 by the ad, a small Home.
// Fail: a big Retry (one tap, the same level), Continue by the ad (once per attempt), a small Home.
import type * as Phaser from 'phaser';
import { BUTTON_H, BUTTON_TEXT, coinImage, kitText, Overlay, TEXT_SIZE, type KitButton } from '../ui/kit';
import { COLOURS, PANEL } from '../view/layout';
import { STAR_KEY, STAR_LOST_KEY, STAR_ORIGIN } from '../view/textures';

/** The stars at the end of a level: strikes left of the level's strikes. */
export interface PanelStars {
  kept: number;
  of: number;
}

const { x: PX, y: PY, w: PW, h: PH } = PANEL;
const TOP = PY - PH / 2;
/** Rows of the panels, in design pixels. */
const ROW = { mark: TOP + 90, coins: TOP + 190, main: TOP + 285, second: TOP + 370 };

export interface WinActions {
  next: () => void;
  double: () => void;
  home: () => void;
}

export class WinPanel {
  readonly overlay: Overlay;
  private coinText: Phaser.GameObjects.Text;
  private shown = 0;
  private x2: KitButton;
  readonly home: KitButton;

  constructor(
    private scene: Phaser.Scene,
    tex: number,
    depth: number,
    stars: PanelStars | null,
    coins: number,
    actions: WinActions,
  ) {
    const o = (this.overlay = new Overlay(scene, depth, 0.45));
    o.panel(tex, PX, PY, PW, PH);
    if (stars) {
      const gap = 104;
      for (let i = 0; i < stars.of; i++) {
        const sx = PX + (i - (stars.of - 1) / 2) * gap;
        // The middle star sits a little higher, as on a podium.
        const sy = ROW.mark - (i === (stars.of - 1) / 2 ? 12 : 0);
        o.add(scene.add.image(sx, sy, i < stars.kept ? STAR_KEY : STAR_LOST_KEY).setOrigin(STAR_ORIGIN.x, STAR_ORIGIN.y).setScale(1.35 / tex));
      }
    }
    o.add(coinImage(scene, PX - 56, ROW.coins, 24));
    this.coinText = o.add(kitText(scene, tex, PX - 22, ROW.coins, '+0', TEXT_SIZE.title, '#1b1d2a', false).setOrigin(0, 0.5));
    o.button(tex, { id: 'next', x: PX, y: ROW.main, w: 300, h: BUTTON_H.go, label: 'Next', icon: 'play', role: 'go', onTap: actions.next });
    this.x2 = o.button(tex, { id: 'x2', x: PX - 60, y: ROW.second, w: 200, h: BUTTON_H.main, label: 'x2', icon: 'ad', role: 'ad', textSize: BUTTON_TEXT.main, onTap: actions.double });
    this.home = o.button(tex, { id: 'home', x: PX + 125, y: ROW.second, w: 64, h: 64, round: true, icon: 'home', onTap: actions.home });
    this.countTo(coins);
  }

  /** Count the coin line up to `n` (the win's coins; after x2, twice that). */
  countTo(n: number) {
    const from = { v: this.shown };
    this.scene.tweens.add({
      targets: from,
      v: n,
      duration: 500 + 20 * Math.abs(n - this.shown),
      ease: 'Quad.easeOut',
      onUpdate: () => this.coinText.setText(`+${Math.round(from.v)}`),
    });
    this.shown = n;
  }

  /** Where the coin line is, for the coins that fly to the top bar. */
  get coinPoint() {
    return { x: PX - 56, y: ROW.coins };
  }

  /** x2 was used (or skipped by No ads): grey, once per win. */
  doubled() {
    this.x2.setEnabled(false);
  }

  destroy() {
    this.overlay.destroy();
  }
}

export interface FailActions {
  retry: () => void;
  continue: () => void;
  home: () => void;
}

export class FailPanel {
  readonly overlay: Overlay;
  readonly home: KitButton;

  constructor(scene: Phaser.Scene, tex: number, depth: number, canContinue: boolean, actions: FailActions) {
    const o = (this.overlay = new Overlay(scene, depth, 0.45));
    o.panel(tex, PX, PY, PW, PH - 90);
    // A spill cross instead of words.
    const g = o.add(scene.add.graphics());
    const my = ROW.mark + 40;
    g.lineStyle(26, COLOURS.ink, 1);
    g.lineBetween(PX - 44, my - 44, PX + 44, my + 44);
    g.lineBetween(PX + 44, my - 44, PX - 44, my + 44);
    g.lineStyle(16, COLOURS.warn, 1);
    g.lineBetween(PX - 44, my - 44, PX + 44, my + 44);
    g.lineBetween(PX + 44, my - 44, PX - 44, my + 44);
    o.button(tex, { id: 'retry', x: PX, y: ROW.main - 40, w: 300, h: BUTTON_H.go, label: 'Retry', icon: 'restart', role: 'go', onTap: actions.retry });
    o.button(tex, { id: 'continue', x: PX - 60, y: ROW.second - 40, w: 230, h: BUTTON_H.main, label: 'Continue', icon: 'ad', role: 'ad', textSize: TEXT_SIZE.body + 2, onTap: actions.continue }).setEnabled(canContinue);
    this.home = o.button(tex, { id: 'home', x: PX + 135, y: ROW.second - 40, w: 64, h: 64, round: true, icon: 'home', onTap: actions.home });
  }

  destroy() {
    this.overlay.destroy();
  }
}
