// The Win and Fail panels (rules section 6, SB-T08-Q7), drawn with the kit.
// Win: the stars kept (SB-T07-Q27), the coins counted up, a big Next, x2 by the ad, a small Home.
// Fail: a big Retry (one tap, the same level), Continue by the ad (once per attempt), a small Home.
import type * as Phaser from 'phaser';
import { BUTTON_H, BUTTON_TEXT, coinImage, kitText, Overlay, TEXT_SIZE, type KitButton } from '../ui/kit';
import { COLOURS, LAYOUT_PICK, PANEL } from '../view/layout';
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

/**
 * The menus' one rule (SB-T17-Q52): the same margin inside the panel on every side, the same gap between rows, every
 * row centred. Rows are given by height top to bottom; returns each row's top and the panel's height.
 */
export const MENU = { pad: 44, gap: 26 } as const;
export function column(heights: readonly number[], centreY: number, pad: number = MENU.pad, gap: number = MENU.gap) {
  const h = 2 * pad + heights.reduce((a, b) => a + b, 0) + gap * (heights.length - 1);
  const tops: number[] = [];
  let y = centreY - h / 2 + pad;
  for (const rh of heights) {
    tops.push(y);
    y += rh + gap;
  }
  return { tops, h };
}
/** Row heights: the star row (the middle star raised), the coin line, a go and a main button with their lip, a round
 * button, the fail mark. */
const RH = { stars: 102, coins: 48, go: BUTTON_H.go + 5, main: BUTTON_H.main + 5, round: 64, mark: 96 };
const HOME_D = 64;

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
    const drawStars = (top: number) => {
      if (!stars) return;
      const gap = 104;
      for (let i = 0; i < stars.of; i++) {
        const sx = PX + (i - (stars.of - 1) / 2) * gap;
        // The middle star sits a little higher, as on a podium.
        const sy = top + 58 - (i === (stars.of - 1) / 2 ? 12 : 0);
        o.add(scene.add.image(sx, sy, i < stars.kept ? STAR_KEY : STAR_LOST_KEY).setOrigin(STAR_ORIGIN.x, STAR_ORIGIN.y).setScale(1.35 / tex));
      }
    };
    const drawCoins = (x: number, y: number) => {
      o.add(coinImage(scene, x, y, 24));
      this.coinText = o.add(kitText(scene, tex, x + 34, y, '+0', TEXT_SIZE.title, '#1b1d2a', false).setOrigin(0, 0.5));
      this.coinAt = { x, y };
    };
    const next = (y: number) =>
      o.button(tex, { id: 'next', x: PX, y, w: 300, h: BUTTON_H.go, label: 'Next', icon: 'play', role: 'go', onTap: actions.next });
    const x2 = (x: number, y: number, w: number) =>
      o.button(tex, { id: 'x2', x, y, w, h: BUTTON_H.main, label: 'x2', icon: 'ad', role: 'ad', textSize: BUTTON_TEXT.main, onTap: actions.double });
    const home = (x: number, y: number) => o.button(tex, { id: 'home', x, y, w: HOME_D, h: HOME_D, round: true, icon: 'home', onTap: actions.home });

    if (LAYOUT_PICK === 1) {
      // W1: one column, the ad offer and Home as a centred pair under Next.
      const { tops, h } = column([RH.stars, RH.coins, RH.go, RH.round], PY);
      o.panel(tex, PX, PY, PW, h);
      drawStars(tops[0]);
      drawCoins(PX - 56, tops[1] + RH.coins / 2);
      next(tops[2] + BUTTON_H.go / 2);
      const pairW = 200 + 24 + HOME_D;
      this.x2 = x2(PX - pairW / 2 + 100, tops[3] + RH.round / 2, 200);
      this.home = home(PX + pairW / 2 - HOME_D / 2, tops[3] + RH.round / 2);
    } else if (LAYOUT_PICK === 2) {
      // W2: x2 beside the coins it doubles, Next, then Home alone, small, centred.
      const { tops, h } = column([RH.stars, RH.main, RH.go, RH.round], PY);
      o.panel(tex, PX, PY, PW, h);
      drawStars(tops[0]);
      const cy = tops[1] + BUTTON_H.main / 2;
      drawCoins(PX - 150, cy);
      this.x2 = x2(PX + 80, cy, 170);
      next(tops[2] + BUTTON_H.go / 2);
      this.home = home(PX, tops[3] + RH.round / 2);
    } else if (LAYOUT_PICK === 3) {
      // W3: Home on the panel's top-right corner, as a modal's own close (layout-192); Next, then x2 centred.
      const { tops, h } = column([RH.stars, RH.coins, RH.go, RH.main], PY);
      o.panel(tex, PX, PY, PW, h);
      drawStars(tops[0]);
      drawCoins(PX - 56, tops[1] + RH.coins / 2);
      next(tops[2] + BUTTON_H.go / 2);
      this.x2 = x2(PX, tops[3] + BUTTON_H.main / 2, 220);
      this.home = home(PX + PW / 2 - 14, PY - h / 2 + 14);
    } else {
      o.panel(tex, PX, PY, PW, PH);
      drawStars(ROW.mark - 58);
      drawCoins(PX - 56, ROW.coins);
      next(ROW.main);
      this.x2 = x2(PX - 60, ROW.second, 200);
      this.home = home(PX + 125, ROW.second);
    }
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
    return this.coinAt;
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
      o.button(tex, { id: 'retry', x: PX, y, w: 300, h: BUTTON_H.go, label: 'Retry', icon: 'restart', role: 'go', onTap: actions.retry });
    const cont = (x: number, y: number) =>
      o
        .button(tex, { id: 'continue', x, y, w: 230, h: BUTTON_H.main, label: 'Continue', icon: 'ad', role: 'ad', textSize: TEXT_SIZE.body + 2, onTap: actions.continue })
        .setEnabled(canContinue);
    const home = (x: number, y: number) => o.button(tex, { id: 'home', x, y, w: HOME_D, h: HOME_D, round: true, icon: 'home', onTap: actions.home });

    if (LAYOUT_PICK === 1) {
      // F1: one column, Continue and Home as a centred pair under Retry.
      const { tops, h } = column([RH.mark, RH.go, RH.round], PY);
      o.panel(tex, PX, PY, PW, h);
      cross(tops[0] + RH.mark / 2);
      retry(tops[1] + BUTTON_H.go / 2);
      const pairW = 230 + 24 + HOME_D;
      cont(PX - pairW / 2 + 115, tops[2] + RH.round / 2);
      this.home = home(PX + pairW / 2 - HOME_D / 2, tops[2] + RH.round / 2);
    } else if (LAYOUT_PICK === 2) {
      // F2: one column: Retry, Continue, then Home alone, small, centred.
      const { tops, h } = column([RH.mark, RH.go, RH.main, RH.round], PY);
      o.panel(tex, PX, PY, PW, h);
      cross(tops[0] + RH.mark / 2);
      retry(tops[1] + BUTTON_H.go / 2);
      cont(PX, tops[2] + BUTTON_H.main / 2);
      this.home = home(PX, tops[3] + RH.round / 2);
    } else if (LAYOUT_PICK === 3) {
      // F3: Home on the panel's top-right corner; Retry, then Continue centred.
      const { tops, h } = column([RH.mark, RH.go, RH.main], PY);
      o.panel(tex, PX, PY, PW, h);
      cross(tops[0] + RH.mark / 2);
      retry(tops[1] + BUTTON_H.go / 2);
      cont(PX, tops[2] + BUTTON_H.main / 2);
      this.home = home(PX + PW / 2 - 14, PY - h / 2 + 14);
    } else {
      o.panel(tex, PX, PY, PW, PH - 90);
      cross(ROW.mark + 40);
      retry(ROW.main - 40);
      cont(PX - 60, ROW.second - 40);
      this.home = home(PX + 135, ROW.second - 40);
    }
  }

  destroy() {
    this.overlay.destroy();
  }
}
