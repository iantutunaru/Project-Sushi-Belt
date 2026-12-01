// What shows over a level before its first tap (rules section 7, SB-T08-Q9): the logo on a first visit, the HARD
// banner on a Hard level (both fade on the first tap), and the new-dish card on a dish's first level (a tap closes
// it; the board then still waits for the first tap on a plate).
import type * as Phaser from 'phaser';
import type { DishId } from '../core/types';
import { DISHES } from '../data/dishes';
import { kitText, Overlay, registerTap, sticker, TEXT_SIZE } from '../ui/kit';
import { addLook, ART_SCALE, cardPlate, LOGO_CHEF } from '../view/art';
import { Sketch } from '../view/sketch';
import { COLOURS, DESIGN_H, DESIGN_W } from '../view/layout';

const CX = DESIGN_W / 2;
const FADE_MS = 260;

/** A plaque over the frozen board that fades on the first tap: the logo, or the HARD banner. */
export class BoardBanner {
  private root: Phaser.GameObjects.Container;

  constructor(
    private scene: Phaser.Scene,
    tex: number,
    depth: number,
    kind: 'logo' | 'hard',
  ) {
    const plaque = new Sketch(scene, { x: CX - 220, y: 380, w: 470, h: 180 }, tex);
    const g = plaque.g;
    const parts: Phaser.GameObjects.GameObject[] = [plaque.image];
    if (kind === 'logo') {
      // The lettering with the logo chef beside it (SB-T10-Q9), standing over the plaque's left end.
      sticker(g, CX + 10, 470, 440, 140, 30, COLOURS.wall, 8);
      parts.push(addLook(scene, CX - 170, 452, LOGO_CHEF).setScale(ART_SCALE));
      parts.push(kitText(scene, tex, CX + 52, 462, 'Sushi Belt', TEXT_SIZE.logo + 12, '#cf2422', false).setStroke('#1b1d2a', 8));
    } else {
      sticker(g, CX, 470, 300, 100, 24, COLOURS.warn, 8);
      parts.push(kitText(scene, tex, CX, 468, 'HARD', TEXT_SIZE.logo));
    }
    plaque.commit();
    this.root = scene.add.container(0, 0, parts).setDepth(depth);
  }

  /** The first tap: fade and go. */
  fade() {
    if (!this.root.active) return;
    this.scene.tweens.add({ targets: this.root, alpha: 0, duration: FADE_MS, onComplete: () => this.root.destroy() });
  }
}

/** The new-dish card: the plate, "New dish", its name. A tap anywhere closes it. */
export class NewDishCard {
  private overlay: Overlay;

  constructor(scene: Phaser.Scene, tex: number, depth: number, dishes: DishId[], onClose: () => void) {
    const o = (this.overlay = new Overlay(scene, depth, 0.5));
    const h = 260 + dishes.length * 120;
    o.panel(tex, CX, 480, 400, h);
    const top = 480 - h / 2;
    o.text(tex, CX, top + 60, 'New dish', TEXT_SIZE.title, '#cf2422');
    dishes.forEach((d, i) => {
      const y = top + 175 + i * 120;
      o.add(addLook(scene, CX, y - 10, cardPlate(d)).setScale(ART_SCALE));
      o.text(tex, CX, y + 62, DISHES[d].name, TEXT_SIZE.body);
    });
    const zone = o.add(scene.add.zone(CX, DESIGN_H / 2, DESIGN_W * 3, DESIGN_H * 3).setInteractive());
    let closed = false;
    zone.once('pointerup', () => {
      closed = true;
      this.overlay.destroy();
      onClose();
    });
    registerTap('card', { scene, get isEnabled() { return !closed; }, point: () => ({ x: CX, y: 480 }) }, zone);
  }
}
