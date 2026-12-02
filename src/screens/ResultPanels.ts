// The Win and Fail panels (rules section 6, SB-T08-Q7), drawn with the kit and laid out by the menus' one rule
// (SB-T17-Q52, Q57, Q59): rows centred, the same margin inside the panel on every side, Home on the top-right corner.
// Win: the stars kept (SB-T07-Q27), the coins counted up, a big Next, x2 by the ad under it (version B swaps the two,
// see WinLayout).
// Fail: a big Retry (one tap, the same level), Continue by the ad under it (once per attempt).
// SB-T16: the Win panel pops in, its stars are stamped one by one, the coins count up; the buttons work from the first
// frame and a tap anywhere else jumps every part to its end (SB-T16-Q9).
import type * as Phaser from 'phaser';
import type { Motion } from '../fx/motion';
import { BUTTON_H, BUTTON_TEXT, coinImage, column, kitText, MENU, Overlay, panelCorner, ROW_H, TEXT_SIZE, type KitButton } from '../ui/kit';
import { COLOURS, PANEL } from '../view/layout';
import { addLook, starScale, STRIKE_STAR, STRIKE_STAR_LOST } from '../view/art';

/** The stars at the end of a level: strikes left of the level's strikes. */
export interface PanelStars {
  kept: number;
  of: number;
}

const { x: PX, y: PY } = PANEL;
/** The Win panel's stars across, design px (the code-drawn star's 1.35 x 2 x 34 = 91.8 before SB-T19-Q8). */
const PANEL_STAR_D = 92;

/** Row heights: the star row (the middle star raised), the coin line, the fail mark. */
const RH = { stars: 102, coins: 48, go: ROW_H.go, main: ROW_H.main, mark: 96 };
/** The main button's width, the panels' widest row: the panel is this plus the margin a side (Q59). */
const MAIN_W = 300;
const PW = MAIN_W + 2 * MENU.pad;
const HOME_D = 64;
/** Home on the panel's top-right corner, half over the border (Q57). */
const homeOnCorner = (h: number) => panelCorner(PX, PY, PW, h);

/**
 * The Win panel's layout, the A/B switch's one difference (SB-T11-Q2, Q5): A, a big Next with x2 under it; B, the
 * same two rows swapped size for size: x2 the big button, Next a "No thanks" under it (`docs/design/sb-t11-ab-win.png`).
 */
export type WinLayout = 'A' | 'B';

export interface WinActions {
  next: () => void;
  double: () => void;
  home: () => void;
}

export class WinPanel {
  readonly overlay: Overlay;
  private coinText!: Phaser.GameObjects.Text;
  private coinAt = { x: 0, y: 0 };
  private shown = 0;
  private x2!: KitButton;
  private nextButton!: KitButton;
  readonly home: KitButton;
  /** The parts still moving, each with what puts it at its end at once. */
  private moving: { tween: Phaser.Tweens.Tween; end: () => void }[] = [];

  constructor(
    private scene: Phaser.Scene,
    tex: number,
    depth: number,
    stars: PanelStars | null,
    coins: number,
    actions: WinActions,
    motion: Motion['win'] | null = null,
    private layout: WinLayout = 'A',
  ) {
    const o = (this.overlay = new Overlay(scene, depth, 0.45));
    /** The stars, stamped one by one after the panel's pop. */
    const stamps: { img: Phaser.GameObjects.Image; s: number }[] = [];
    const drawStars = (top: number) => {
      if (!stars) return;
      const gap = 104;
      for (let i = 0; i < stars.of; i++) {
        const sx = PX + (i - (stars.of - 1) / 2) * gap;
        // The middle star sits a little higher, as on a podium.
        const sy = top + 58 - (i === (stars.of - 1) / 2 ? 12 : 0);
        const s = starScale(PANEL_STAR_D);
        const img = o.add(addLook(scene, sx, sy, i < stars.kept ? STRIKE_STAR : STRIKE_STAR_LOST).setScale(s));
        stamps.push({ img, s });
      }
    };
    const drawCoins = (x: number, y: number) => {
      o.add(coinImage(scene, x, y, 24));
      this.coinText = o.add(kitText(scene, tex, x + 34, y, '+0', TEXT_SIZE.title, '#1b1d2a', false).setOrigin(0, 0.5));
      this.coinAt = { x, y };
    };
    const next = (y: number) =>
      o.button(tex, { id: 'next', x: PX, y, w: MAIN_W, h: BUTTON_H.go, label: 'Next', icon: 'play', role: 'go', onTap: actions.next });
    const x2 = (x: number, y: number, w: number) =>
      o.button(tex, { id: 'x2', x, y, w, h: BUTTON_H.main, label: 'x2', icon: 'ad', role: 'ad', textSize: BUTTON_TEXT.main, onTap: actions.double });
    const home = (x: number, y: number) => o.button(tex, { id: 'home', x, y, w: HOME_D, h: HOME_D, round: true, icon: 'home', onTap: actions.home });

    const { tops, h } = column([RH.stars, RH.coins, RH.go, RH.main], PY);
    o.panel(tex, PX, PY, PW, h);
    drawStars(tops[0]);
    drawCoins(PX - 56, tops[1] + RH.coins / 2);
    if (layout === 'B') {
      this.x2 = o.button(tex, { id: 'x2', x: PX, y: tops[2] + BUTTON_H.go / 2, w: MAIN_W, h: BUTTON_H.go, label: 'x2', icon: 'ad', role: 'ad', onTap: actions.double });
      this.nextButton = o.button(tex, {
        id: 'next', x: PX, y: tops[3] + BUTTON_H.main / 2, w: 220, h: BUTTON_H.main, label: 'No thanks', role: 'main', textSize: BUTTON_TEXT.main, onTap: actions.next,
      });
    } else {
      this.nextButton = next(tops[2] + BUTTON_H.go / 2);
      this.x2 = x2(PX, tops[3] + BUTTON_H.main / 2, 220);
    }
    const c = homeOnCorner(h);
    this.home = home(c.x, c.y);
    if (motion) {
      this.track(o.pop(motion.panelFrom, motion.panelMs, PX, PY), () => o.settle());
      stamps.forEach(({ img, s }, i) => {
        const end = () => img.setScale(s).setAlpha(1);
        img.setScale(s * motion.starFrom).setAlpha(0);
        this.track(
          scene.tweens.add({ targets: img, scale: s, alpha: 1, delay: motion.panelMs * 0.7 + i * motion.starGapMs, duration: motion.starMs, ease: 'Quad.easeIn' }),
          end,
        );
      });
      o.onBackdrop(() => this.finish());
    }
    this.countTo(coins);
  }

  /** A part that moves until `tween` ends; `end` puts it at its end at once (it may run twice). */
  track(tween: Phaser.Tweens.Tween, end: () => void) {
    this.moving.push({ tween, end });
  }

  /** A tap off the buttons: every part jumps to its end (SB-T16-Q9). */
  finish() {
    const moving = this.moving;
    this.moving = [];
    for (const { tween, end } of moving) {
      tween.stop();
      end();
    }
  }

  /** Count the coin line up to `n` (the win's coins; after x2, twice that). */
  countTo(n: number) {
    const from = { v: this.shown };
    const tween = this.scene.tweens.add({
      targets: from,
      v: n,
      duration: 500 + 20 * Math.abs(n - this.shown),
      ease: 'Quad.easeOut',
      onUpdate: () => this.coinText.setText(`+${Math.round(from.v)}`),
    });
    this.track(tween, () => this.coinText.setText(`+${n}`));
    this.shown = n;
  }

  /** Where the coin line is, for the coins that fly to the top bar. */
  get coinPoint() {
    return this.coinAt;
  }

  /** x2 was used (or skipped by No ads): grey, once per win. */
  doubled() {
    this.x2.setEnabled(false);
    // In B the way on no longer refuses anything (SB-T11-Q2).
    if (this.layout === 'B') this.nextButton.setLabel('Next');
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
    // A spill cross instead of words.
    const cross = (my: number) => {
      const g = o.add(scene.add.graphics());
      g.lineStyle(26, COLOURS.ink, 1);
      g.lineBetween(PX - 44, my - 44, PX + 44, my + 44);
      g.lineBetween(PX + 44, my - 44, PX - 44, my + 44);
      g.lineStyle(16, COLOURS.warn, 1);
      g.lineBetween(PX - 44, my - 44, PX + 44, my + 44);
      g.lineBetween(PX + 44, my - 44, PX - 44, my + 44);
    };
    const retry = (y: number) =>
      o.button(tex, { id: 'retry', x: PX, y, w: MAIN_W, h: BUTTON_H.go, label: 'Retry', icon: 'restart', role: 'go', onTap: actions.retry });
    const cont = (x: number, y: number) =>
      o
        .button(tex, { id: 'continue', x, y, w: 230, h: BUTTON_H.main, label: 'Continue', icon: 'ad', role: 'ad', textSize: TEXT_SIZE.body + 2, onTap: actions.continue })
        .setEnabled(canContinue);
    const home = (x: number, y: number) => o.button(tex, { id: 'home', x, y, w: HOME_D, h: HOME_D, round: true, icon: 'home', onTap: actions.home });

    const { tops, h } = column([RH.mark, RH.go, RH.main], PY);
    o.panel(tex, PX, PY, PW, h);
    cross(tops[0] + RH.mark / 2);
    retry(tops[1] + BUTTON_H.go / 2);
    cont(PX, tops[2] + BUTTON_H.main / 2);
    const c = homeOnCorner(h);
    this.home = home(c.x, c.y);
  }

  destroy() {
    this.overlay.destroy();
  }
}
