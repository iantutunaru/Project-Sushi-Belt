// The restaurant behind the customers (SB-T15, SB-T17): the backdrop strip standing on the wall's foot, with its
// doorway, and the decor of the five slots (SB-T08-Q3), in every level and on Home. One purchase shows several copies
// (SB-T15-Q17, SB-T17-Q30 to Q32): four lanterns on a cord under the top beam, the wall picture, a plant at each end of
// the counter, the runner on the counter under the tray holes (the sign slot, SB-T17-Q29), the curtain across the
// doorway's top (a plain one when none is bought, SB-T17-Q12, Q23). On Home an empty slot shows a faint outline per
// copy and every copy can be tapped (it opens that slot's sheet); one slot can pulse for the first purchase (SB-T08-Q8).
import type * as Phaser from 'phaser';
import { DECOR_SLOTS, type DecorSlot } from '../meta/economy';
import { addLook, ART_SCALE, artScale, BACKDROP, BOARD_LAYERS, CURTAIN_PLAIN, decorFrame, setLook } from './art';
import type { Motion } from '../fx/motion';
import { drawEmptySlot } from './decorLook';
import { BOARD_DEPTH, COLOURS, DECOR_LAYOUT, WALL_FOOT } from './layout';
import { bakeTexture, type Box } from './sketch';

/** The backdrop strip's height in design px (its frame, tools/build_sprites.py). */
const BACKDROP_H = 172;
const CORD_KEY = 'decorCord';

/** One copy of a slot's decor: where its image goes (its frame's pivot) and its area (centre, size) on Home. */
interface Copy {
  x: number;
  y: number;
  box: Box;
}

const centred = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });

/** Every copy of a slot's decor (src/view/layout.ts DECOR_LAYOUT; the runner at its painted frame's place). */
export function decorCopies(slot: DecorSlot): Copy[] {
  const L = DECOR_LAYOUT;
  switch (slot) {
    case 'lantern':
      return L.lantern.xs.map((x) => ({ x, y: L.lantern.top, box: centred(x, L.lantern.top + L.lantern.h / 2, L.lantern.w, L.lantern.h) }));
    case 'wallArt':
      return [{ x: L.wallArt.x, y: L.wallArt.top, box: centred(L.wallArt.x, L.wallArt.top + L.wallArt.h / 2, L.wallArt.w, L.wallArt.h) }];
    case 'plant':
      return L.plant.xs.map((x) => ({ x, y: L.plant.base, box: centred(x, L.plant.base - L.plant.h / 2, L.plant.w, L.plant.h) }));
    case 'sign': {
      const r = BOARD_LAYERS.runner0;
      return [{ x: r.x, y: r.y, box: centred(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h) }];
    }
    case 'curtain':
      return [{ x: L.curtain.x, y: L.curtain.top, box: centred(L.curtain.x, L.curtain.top + L.curtain.h / 2, L.curtain.w, L.curtain.h) }];
  }
}

// The lanterns and their cord hang in front of the wall picture (SB-T21-Q1: the second lantern was hidden behind it).
const SLOT_DEPTH: Record<DecorSlot, number> = {
  lantern: BOARD_DEPTH.wallDecor + 0.02,
  wallArt: BOARD_DEPTH.wallDecor,
  plant: BOARD_DEPTH.plants,
  sign: BOARD_DEPTH.runner,
  curtain: BOARD_DEPTH.doorCurtain,
};

export class DecorView {
  /** Empty slots' outlines (Home only). */
  private g: Phaser.GameObjects.Graphics | null = null;
  /** The images of each slot's copies. */
  private items = new Map<DecorSlot, Phaser.GameObjects.Image[]>();
  private cord: Phaser.GameObjects.Image;
  private pulseSlot: DecorSlot | null = null;
  private placed: Record<DecorSlot, string | null>;

  constructor(
    private scene: Phaser.Scene,
    tex: number,
    placed: Record<DecorSlot, string | null>,
    home: { onSlot: (slot: DecorSlot) => void } | null = null,
  ) {
    this.placed = { ...placed };
    addLook(scene, 0, WALL_FOOT - BACKDROP_H, BACKDROP).setScale(ART_SCALE).setDepth(BOARD_DEPTH.backdrop);
    // The cord under the top beam and a short drop to each lantern; shown with the lanterns.
    const { cord, lantern } = DECOR_LAYOUT;
    bakeTexture(scene, CORD_KEY, { x: cord.x0, y: cord.y - 2, w: cord.x1 - cord.x0, h: lantern.top - cord.y + 4 }, tex, (g) => {
      g.lineStyle(1.6, COLOURS.ink, 1);
      g.lineBetween(cord.x0, cord.y, cord.x1, cord.y);
      g.lineStyle(1.4, COLOURS.ink, 1);
      for (const x of lantern.xs) g.lineBetween(x, cord.y, x, lantern.top + 1);
    });
    this.cord = scene.add.image(cord.x0, cord.y - 2, CORD_KEY).setOrigin(0).setScale(1 / tex).setDepth(BOARD_DEPTH.wallDecor + 0.01).setVisible(false);
    if (home) {
      this.g = scene.add.graphics().setDepth(BOARD_DEPTH.plants + 0.05);
      for (const slot of DECOR_SLOTS)
        for (const { box: b } of decorCopies(slot))
          scene.add
            .zone(b.x, b.y, Math.max(b.w, 56), Math.max(b.h, 56))
            .setDepth(BOARD_DEPTH.plants + 0.06)
            .setInteractive({ useHandCursor: true })
            .on('pointerup', () => home.onSlot(slot));
    }
    this.draw(0);
  }

  set(placed: Record<DecorSlot, string | null>) {
    this.placed = { ...placed };
    this.draw(0);
  }

  /**
   * SB-T16 (Done when 5): an item just placed in this slot drops into it and settles; returns where each copy lands, for
   * the burst.
   */
  landed(slot: DecorSlot, m: Motion['home']): { x: number; y: number }[] {
    const imgs = this.items.get(slot) ?? [];
    const copies = decorCopies(slot);
    const id = this.placed[slot] ?? (slot === 'curtain' ? CURTAIN_PLAIN : null);
    if (!id) return [];
    const s = artScale(id === CURTAIN_PLAIN ? id : decorFrame(id));
    return imgs.map((img, i) => {
      // The rest place from the layout, not the image: a drop still running would leave it mid-way (the fresh read).
      const y = copies[i].y;
      this.scene.tweens.killTweensOf(img);
      img.setScale(s).setY(y - m.drop).setAlpha(0);
      this.scene.tweens.chain({
        targets: img,
        tweens: [
          { y, alpha: 1, duration: m.dropMs, ease: 'Quad.easeIn' },
          { scaleY: s * (1 - m.settle), duration: m.settleMs, yoyo: true, ease: 'Quad.easeOut' },
        ],
      });
      return { x: img.x, y };
    });
  }

  /** Pulse one slot (the first purchase), or none. */
  pulse(slot: DecorSlot | null) {
    this.pulseSlot = slot;
    if (!slot) this.draw(0);
  }

  private draw(pulse: number) {
    this.g?.clear();
    for (const slot of DECOR_SLOTS) {
      // No curtain bought: the plain one still hangs in the doorway (SB-T17-Q12).
      const id = this.placed[slot] ?? (slot === 'curtain' ? CURTAIN_PLAIN : null);
      const copies = decorCopies(slot);
      let imgs = this.items.get(slot);
      if (id) {
        const key = id === CURTAIN_PLAIN ? id : decorFrame(id);
        if (!imgs) {
          imgs = copies.map((c) => addLook(this.scene, c.x, c.y, key).setScale(artScale(key)).setDepth(SLOT_DEPTH[slot]));
          this.items.set(slot, imgs);
        } else for (const img of imgs) setLook(img, key).setScale(artScale(key));
        for (const img of imgs) img.setVisible(true);
      } else {
        for (const img of imgs ?? []) img.setVisible(false);
        if (this.g) for (const c of copies) drawEmptySlot(this.g, c.box, slot === this.pulseSlot ? pulse : 0);
      }
      if (slot === 'lantern') this.cord.setVisible(!!id);
    }
  }

  render(time: number) {
    if (this.pulseSlot) this.draw(0.5 + 0.5 * Math.sin(time / 160));
  }
}
