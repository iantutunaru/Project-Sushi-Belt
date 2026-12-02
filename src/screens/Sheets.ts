// Small overlays drawn with the kit: the Pause menu (rules section 7), the mock rewarded ad (rules section 6), and a
// message sheet with buttons (the "no payment is taken" sheet, the reset confirm).
import type * as Phaser from 'phaser';
import { BUTTON_H, BUTTON_TEXT, column, MENU, Overlay, ROW_H, TEXT_SIZE, type ButtonRole } from '../ui/kit';
import { DESIGN_W } from '../view/layout';

/** Draw order of overlays above the board's panels. */
export const SHEET_DEPTH = { menu: 110, ad: 200, sheet: 300 };

const CX = DESIGN_W / 2;
/** The menus' centre line. */
const CY = 480;

/** The Pause menu: Resume, Restart, Home (SB-T08-Q12); no title, the icons and words carry it. */
export class PauseMenu {
  readonly overlay: Overlay;

  constructor(scene: Phaser.Scene, tex: number, homeDot: boolean, actions: { resume: () => void; restart: () => void; home: () => void }) {
    const o = (this.overlay = new Overlay(scene, SHEET_DEPTH.menu, 0.5));
    // The menus' rule (SB-T17-Q52): as wide as Resume plus the margin a side.
    const w = 290;
    const { tops, h } = column([ROW_H.go, ROW_H.main, ROW_H.main], CY);
    o.panel(tex, CX, CY, w + 2 * MENU.pad, h);
    o.button(tex, { id: 'resume', x: CX, y: tops[0] + BUTTON_H.go / 2, w, h: BUTTON_H.go, label: 'Resume', icon: 'play', role: 'go', onTap: actions.resume });
    o.button(tex, { id: 'restart', x: CX, y: tops[1] + BUTTON_H.main / 2, w: 250, h: BUTTON_H.main, label: 'Restart', icon: 'restart', textSize: BUTTON_TEXT.main, onTap: actions.restart });
    o.button(tex, { id: 'pauseHome', x: CX, y: tops[2] + BUTTON_H.main / 2, w: 250, h: BUTTON_H.main, label: 'Home', icon: 'home', textSize: BUTTON_TEXT.main, onTap: actions.home }).setDot(homeDot);
  }

  destroy() {
    this.overlay.destroy();
  }
}

/** Seconds the mock ad runs before its close button shows (rules section 6). */
export const AD_SECONDS = 5;

/**
 * The mock rewarded ad: full screen, "An ad would play here", a 5 s countdown, then Close; no real brand. The reward
 * is given on close. Its countdown runs on the scene's clock, so it stands still while the game is paused.
 */
export class AdScreen {
  readonly overlay: Overlay;

  constructor(scene: Phaser.Scene, tex: number, onClose: () => void) {
    const o = (this.overlay = new Overlay(scene, SHEET_DEPTH.ad, 0.88));
    o.panel(tex, CX, 470, 440, 460, 0x2b2f3d);
    o.text(tex, CX, 330, 'An ad would play here', TEXT_SIZE.body + 4, '#ffffff');
    const count = o.text(tex, CX, 480, String(AD_SECONDS), TEXT_SIZE.logo + 40, '#ffffff');
    o.text(tex, CX, 655, 'Portfolio demo: no real ad', TEXT_SIZE.small, '#c9cdd8');
    let left = AD_SECONDS;
    scene.time.addEvent({
      delay: 1000,
      repeat: AD_SECONDS - 1,
      callback: () => {
        left--;
        if (left > 0) {
          count.setText(String(left));
          return;
        }
        count.destroy();
        o.button(tex, { id: 'adClose', x: CX, y: 480, w: 240, h: BUTTON_H.main, label: 'Close', icon: 'close', role: 'main', textSize: BUTTON_TEXT.main, onTap: () => {
          this.destroy();
          onClose();
        } });
      },
    });
  }

  destroy() {
    this.overlay.destroy();
  }
}

export interface SheetButton {
  id: string;
  label: string;
  role?: ButtonRole;
  onTap: () => void;
}

/** A message with one or two buttons; any button closes it first. */
export class MessageSheet {
  readonly overlay: Overlay;

  constructor(scene: Phaser.Scene, tex: number, message: string, buttons: SheetButton[]) {
    const o = (this.overlay = new Overlay(scene, SHEET_DEPTH.sheet, 0.55));
    // The menus' rule (SB-T17-Q52): the text and the button row centred, the panel's height from them.
    const pw = 440;
    const inner = pw - 2 * MENU.pad;
    const text = o.text(tex, CX, 0, message, TEXT_SIZE.body, '#1b1d2a').setWordWrapWidth(inner).setLineSpacing(4);
    const rowH = buttons.some((b) => b.role === 'go') ? ROW_H.go : ROW_H.main;
    const { tops, h } = column([text.height, rowH], CY);
    o.panel(tex, CX, CY, pw, h);
    text.setY(tops[0] + text.height / 2);
    o.inner.bringToTop(text);
    const gap = 24;
    const w = buttons.length > 1 ? (inner - gap) / 2 : 220;
    buttons.forEach((b, i) => {
      const x = CX + (i - (buttons.length - 1) / 2) * (w + gap);
      const role = b.role ?? 'main';
      const bh = role === 'go' ? BUTTON_H.go : BUTTON_H.main;
      o.button(tex, { id: b.id, x, y: tops[1] + bh / 2, w, h: bh, label: b.label, role, textSize: role === 'go' ? undefined : BUTTON_TEXT.main, onTap: () => {
        this.destroy();
        b.onTap();
      } });
    });
  }

  destroy() {
    this.overlay.destroy();
  }
}
