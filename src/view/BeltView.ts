// The belt: its band (baked once, src/view/sketch.ts), moving slats (images of one baked slat), and the plates riding on it. Also finds the plate under a tap.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { Plate } from '../core/types';
import { pointAt, type Point } from './beltPath';
import { ART_SCALE, plateKey } from './art';
import { BELT, CHEF, COLOURS, HIT_R, PAIR } from './layout';
import { bakeTexture, Sketch } from './sketch';
import { KeyedSprites } from './sprites';
import { stackOffsetY } from './stackLook';
import { BOARD_KEY, BOARD_ORIGIN, frostKey } from './textures';

const SLATS = 36;
const SLAT_KEY = 'slat';
/** A slat's half length across the band. */
const SLAT_H = BELT.band * 0.42;
/** Keys of a plate's extra images in the plate set (plate ids are 0 and up): its pair's board, its frost. */
const boardId = (plateId: number) => -1 - plateId;
const frostId = (plateId: number) => -1_000_000 - plateId;
const SHAKE_MS = 300;
/**
 * A plate the chef sets into a free spot away from the hatch (SB-T14-Q19) goes straight there from his hands, the
 * belt running round him (SB-T14-Q20; round 3 found a glide along the belt from the hatch odd).
 */
const SLIDE_MS = 260;

export class BeltView {
  private slats: Phaser.GameObjects.Image[] = [];
  private plates: KeyedSprites;
  /** Plate id -> time its refused-tap shake ends. */
  private shakes = new Map<number, number>();
  /** Plate id -> time the chef set it down away from the hatch. */
  private slides = new Map<number, number>();
  private spilled = false;

  constructor(
    private scene: Phaser.Scene,
    private tex: number,
    private depth: number,
  ) {
    const hb = BELT.band / 2;
    const m = 9; // the outer ink edge (7) and a little room for its antialiasing
    const band = new Sketch(scene, { x: BELT.left - hb - m, y: BELT.top - hb - m, w: BELT.right - BELT.left + 2 * (hb + m), h: BELT.bottom - BELT.top + 2 * (hb + m) }, tex, depth);
    const g = band.g;
    const rr = (inset: number, colour: number) => {
      g.fillStyle(colour, 1);
      g.fillRoundedRect(
        BELT.left - hb + inset,
        BELT.top - hb + inset,
        BELT.right - BELT.left + 2 * hb - 2 * inset,
        BELT.bottom - BELT.top + 2 * hb - 2 * inset,
        Math.max(4, BELT.r + hb - inset),
      );
    };
    rr(-7, COLOURS.ink);
    rr(-4, COLOURS.beltFrame);
    rr(0, COLOURS.beltSurface);
    rr(BELT.band, COLOURS.beltFrame);
    rr(BELT.band + 4, COLOURS.ink);
    rr(BELT.band + 7, COLOURS.counter);
    band.commit();
    bakeTexture(scene, SLAT_KEY, { x: -SLAT_H - 2, y: -3, w: 2 * SLAT_H + 4, h: 6 }, tex, (s) => {
      s.lineStyle(3, COLOURS.beltSlat, 1);
      s.lineBetween(-SLAT_H, 0, SLAT_H, 0);
    });
    for (let k = 0; k < SLATS; k++) this.slats.push(scene.add.image(0, 0, SLAT_KEY).setScale(1 / tex).setDepth(depth + 0.1));
    this.plates = new KeyedSprites(scene, depth + 0.2);
  }

  /** Belt position of a spot's plate, in design pixels. */
  static slotPoint(sim: Sim, slot: number): Point {
    return pointAt(BELT, sim.belt.fractionOf(slot));
  }

  shake(plateId: number) {
    this.shakes.set(plateId, this.scene.time.now + SHAKE_MS);
  }

  /** The chef set this plate into a spot away from the hatch: draw it moving from his hands to its spot. */
  slide(plateId: number) {
    this.slides.set(plateId, this.scene.time.now);
  }

  /** Where to draw a spot's plate: its spot, or on the way there from the chef's hands while he sets it down. */
  private drawPoint(plateId: number, p: Point, now: number): Point {
    const start = this.slides.get(plateId);
    if (start === undefined) return p;
    const t = (now - start) / SLIDE_MS;
    if (t >= 1) {
      this.slides.delete(plateId);
      return p;
    }
    const k = 1 - (1 - t) * (1 - t);
    return { x: CHEF.x + (p.x - CHEF.x) * k, y: CHEF.bubbleY + (p.y - CHEF.bubbleY) * k };
  }

  /** Plates tumble off the belt (overflow fail, rules section 9). */
  spill() {
    this.spilled = true;
    for (const img of this.plates.live.values()) {
      this.scene.tweens.add({
        targets: img,
        y: img.y + 260 + Math.random() * 120,
        x: img.x + (Math.random() - 0.5) * 160,
        angle: (Math.random() - 0.5) * 540,
        alpha: 0,
        duration: 700,
        ease: 'Quad.easeIn',
      });
    }
  }

  /** Continue after a fail (SB-T08-Q6): the spilled plates are back where the core has them. */
  restore() {
    this.spilled = false;
    this.plates.clear();
  }

  /** A strike (SB-T07-Q26): the plates pushed off the chef's spot tumble off the belt and fade. */
  drop(fallen: readonly Plate[]) {
    const imgs = fallen.flatMap((p) => [this.plates.detach(p.id), this.plates.detach(boardId(p.id)), this.plates.detach(frostId(p.id))]);
    for (const img of imgs) {
      if (!img) continue;
      this.scene.tweens.add({
        targets: img,
        y: img.y + 140 + Math.random() * 60,
        x: img.x + (Math.random() - 0.5) * 120,
        angle: (Math.random() - 0.5) * 400,
        alpha: 0,
        duration: 650,
        ease: 'Quad.easeIn',
        onComplete: () => img.destroy(),
      });
    }
  }

  /** The spot whose plate is nearest the point, within the tap area; -1 if none. */
  nearestSlot(sim: Sim, x: number, y: number): number {
    let best = -1;
    let bestD = HIT_R;
    for (let s = 0; s < sim.belt.spots; s++) {
      if (!sim.belt.slots[s]) continue;
      const p = BeltView.slotPoint(sim, s);
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    return best;
  }

  render(sim: Sim) {
    const off = sim.belt.offset / sim.belt.loopLen;
    for (let k = 0; k < SLATS; k++) {
      const f = k / SLATS + off;
      const a = pointAt(BELT, f);
      const b = pointAt(BELT, f + 0.002);
      // Across the band: the belt's direction turned a quarter.
      this.slats[k].setPosition(a.x, a.y).setRotation(Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2);
    }

    if (this.spilled) return;
    const now = this.scene.time.now;
    this.plates.begin();
    for (let s = 0; s < sim.belt.spots; s++) {
      const plate = sim.belt.slots[s];
      if (!plate) continue;
      const f = sim.belt.fractionOf(s);
      const p = this.drawPoint(plate.id, pointAt(BELT, f), now);
      const until = this.shakes.get(plate.id) ?? 0;
      const dx = until > now ? Math.sin(now / 22) * 7 * ((until - now) / SHAKE_MS) : 0;
      if (plate.pair) {
        // A linked pair (SB-T14-Q1): one board along the belt, a smaller plate at each end.
        const a = pointAt(BELT, f - 0.002);
        const b = pointAt(BELT, f + 0.002);
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const ux = Math.cos(ang);
        const uy = Math.sin(ang);
        this.plates
          .get(boardId(plate.id), BOARD_KEY, BOARD_ORIGIN)
          .setPosition(p.x + dx, p.y)
          .setRotation(ang)
          .setScale(1 / this.tex)
          .setDepth(this.depth + 0.21);
        [plate, plate.pair].forEach((pl, i) => {
          const k = i === 0 ? -1 : 1;
          this.plates
            .get(pl.id, plateKey(pl.dish))
            .setPosition(p.x + dx + ux * k * PAIR.dx, p.y + uy * k * PAIR.dx)
            .setScale(PAIR.scale * ART_SCALE)
            .setDepth(this.depth + 0.25);
        });
        continue;
      }
      // A stack (SB-T07): the covered plates first, bottom up, then the top plate; only the top can be tapped.
      const under = sim.belt.under[s];
      const size = under.length + 1;
      for (let d = size - 1; d >= 0; d--) {
        const pl = d === 0 ? plate : under[under.length - d];
        // Deeper plates sit further back.
        this.plates
          .get(pl.id, plateKey(pl.dish))
          .setPosition(p.x + dx, p.y + stackOffsetY(size, d))
          .setScale(ART_SCALE)
          .setDepth(this.depth + 0.25 - d * 0.01);
      }
      if (plate.frost) {
        // Frost (SB-T14-Q2, Q17) over the top plate, thinner after the first of its two steps.
        this.plates
          .get(frostId(plate.id), frostKey(sim.frostSteps(plate.frost)))
          .setPosition(p.x + dx, p.y)
          .setScale(1 / this.tex)
          .setDepth(this.depth + 0.26);
      }
    }
    this.plates.end();
  }
}
