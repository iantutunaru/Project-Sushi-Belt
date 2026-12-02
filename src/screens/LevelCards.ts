// What shows over a level before its first tap (rules section 7, SB-T08-Q9): the logo on a first visit (SB-T17-Q55), the HARD
// banner on a Hard level (both fade on the first tap), and the new-dish card on a dish's first level (a tap closes
// it; the board then still waits for the first tap on a plate).
import type * as Phaser from 'phaser';
import type { DishId } from '../core/types';
import { DISHES } from '../data/dishes';
import { MOTION } from '../fx/motion';
import { column, kitText, Overlay, registerTap, sticker, TEXT_SIZE } from '../ui/kit';
import { addLook, ART_SCALE, artScale, cardPlate, LOGO } from '../view/art';
import { Sketch } from '../view/sketch';
import { COLOURS, DESIGN_H, DESIGN_W } from '../view/layout';

const CX = DESIGN_W / 2;
const FADE_MS = 260;
/** The first-visit logo's centre: where the old plaque stood, over the station (SB-T17 chat 11 sheet). */
const LOGO_Y = 465;

/** Over the frozen board until the first tap, then it fades: the logo, or the HARD banner on its plaque. */
export class BoardBanner {
  private root: Phaser.GameObjects.Container;

  constructor(
    private scene: Phaser.Scene,
    tex: number,
    depth: number,
    kind: 'logo' | 'hard',
  ) {
    if (kind === 'logo') {
      // The painted logo alone (SB-T17-Q53, Q55): the chef stands on the board right under it.
      this.root = scene.add.container(0, 0, [addLook(scene, CX, LOGO_Y, LOGO).setScale(artScale(LOGO))]).setDepth(depth);
      return;
    }
    const plaque = new Sketch(scene, { x: CX - 220, y: 380, w: 470, h: 180 }, tex);
    sticker(plaque.g, CX, 470, 300, 100, 24, COLOURS.warn, 8);
    const parts: Phaser.GameObjects.GameObject[] = [plaque.image, kitText(scene, tex, CX, 468, 'HARD', TEXT_SIZE.logo)];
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
    // The menus' rule (SB-T17-Q52): the title, then each dish (its plate over its name) as a row, the panel round them.
    const plates = dishes.map((d) => addLook(scene, CX, 0, cardPlate(d)).setOrigin(0.5).setScale(ART_SCALE));
    const NAME_H = 32;
    const NAME_GAP = 8;
    const rows = [50, ...plates.map((p) => p.displayHeight + NAME_GAP + NAME_H)];
    const { tops, h } = column(rows, 480);
    o.panel(tex, CX, 480, 400, h);
    o.text(tex, CX, tops[0] + 25, 'New dish', TEXT_SIZE.title, '#cf2422');
    dishes.forEach((d, i) => {
      const p = plates[i];
      o.add(p.setY(tops[i + 1] + p.displayHeight / 2));
      o.text(tex, CX, tops[i + 1] + p.displayHeight + NAME_GAP + NAME_H / 2, DISHES[d].name, TEXT_SIZE.body);
      // SB-T16 (Done when 5): the dish pops in after the panel, one after another.
      const m = MOTION.home;
      if (m.cardMs > 0) {
        p.setScale(ART_SCALE * m.cardFrom);
        scene.tweens.add({ targets: p, scale: ART_SCALE, duration: m.cardMs, delay: m.cardDelayMs * (i + 1), ease: 'Back.easeOut' });
      }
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
