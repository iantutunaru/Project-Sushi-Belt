// The belt in perspective (SB-T17-Q8): the band is part of the painted board (BoardView); here are the moving slats
// (thin ink lines, SB-T17-Q6: images of one baked line, each stretched between its two projected ends) and the plates
// riding on it, each projected from the world and scaled by its depth (src/view/world.ts). Also finds the plate under
// a tap; the tap area scales with the plate (SB-T17-Q8).
import * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { Plate } from '../core/types';
import { easeInQuad, FxClock, hump, progress } from '../fx/clock';
import { MOTION, type Motion } from '../fx/motion';
import { ART_SCALE, frostFrame, PAIR_BOARD, plateKey } from './art';
import { BOARD_DEPTH, CHEF, COLOURS, depthAt, HIT_R, PAIR } from './layout';
import { bakeTexture } from './sketch';
import { KeyedSprites } from './sprites';
import { stackOffsetY } from './stackLook';
import { BAND, BELT_H, beltScreen, beltWorld, project, type ScreenPoint } from './world';

const SLATS = 36;
const SLAT_KEY = 'slat';
/** The baked slat's length; each slat is stretched to its projected length. */
const SLAT_LEN = 40;
/** A slat's half length across the band, in world px. */
const SLAT_HALF = BAND * 0.42;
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
  /** Plate id -> the effects' clock when the chef set it down at the hatch (SB-T16, the chef's drop). */
  private drops = new Map<number, number>();
  private spilled = false;

  constructor(
    private scene: Phaser.Scene,
    private tex: number,
    private motion: Motion = MOTION,
    private clock: FxClock = new FxClock(),
  ) {
    bakeTexture(scene, SLAT_KEY, { x: -SLAT_LEN / 2, y: -1.5, w: SLAT_LEN, h: 3 }, tex, (g) => {
      g.lineStyle(1.3, COLOURS.ink, 0.35);
      g.lineBetween(-SLAT_LEN / 2, 0, SLAT_LEN / 2, 0);
    });
    for (let k = 0; k < SLATS; k++) this.slats.push(scene.add.image(0, 0, SLAT_KEY).setDepth(BOARD_DEPTH.slats));
    this.plates = new KeyedSprites(scene, depthAt(0));
  }

  /** Where a spot's plate is drawn: its centre on the screen, its scale and its world depth. */
  static slotPoint(sim: Sim, slot: number): ScreenPoint {
    return beltScreen(sim.belt.fractionOf(slot));
  }

  shake(plateId: number) {
    this.shakes.set(plateId, this.scene.time.now + SHAKE_MS);
  }

  /** The chef set this plate into a spot away from the hatch: draw it moving from his hands to its spot. */
  slide(plateId: number) {
    this.slides.set(plateId, this.scene.time.now);
  }

  /** The chef set this plate down at the hatch (SB-T16-Q12): it drops onto the belt and settles. */
  dropIn(plateId: number) {
    this.drops.set(plateId, this.clock.now);
  }

  /** The chef's drop: how far above its spot a plate is drawn now (design px at scale 1), and its squash. */
  private dropOf(plateId: number, now: number): { dy: number; q: number } {
    const at = this.drops.get(plateId);
    if (at === undefined) return { dy: 0, q: 0 };
    const m = this.motion.chef;
    // The fall takes the first 60% of the time, the squash the rest.
    const fall = progress(now, at, m.ms * 0.6);
    const settle = progress(now, at + m.ms * 0.6, m.ms * 0.4);
    if (settle >= 1) {
      this.drops.delete(plateId);
      return { dy: 0, q: 0 };
    }
    return { dy: m.drop * (1 - easeInQuad(fall)), q: fall >= 1 ? m.squash * hump(settle) : 0 };
  }

  /** Where to draw a spot's plate: its spot, or on the way there from the chef's hands while he sets it down. */
  private drawPoint(plateId: number, p: ScreenPoint, now: number): ScreenPoint {
    const start = this.slides.get(plateId);
    if (start === undefined) return p;
    const t = (now - start) / SLIDE_MS;
    if (t >= 1) {
      this.slides.delete(plateId);
      return p;
    }
    const k = 1 - (1 - t) * (1 - t);
    return { ...p, x: CHEF.x + (p.x - CHEF.x) * k, y: CHEF.y + (p.y - CHEF.y) * k };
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

  /**
   * A strike (SB-T07-Q26): the plates pushed off the chef's spot tumble off the belt and fade; SB-T16 (Done when 4):
   * they flash white first, for `strike.flashMs`.
   */
  drop(fallen: readonly Plate[]) {
    const imgs = fallen.flatMap((p) => [this.plates.detach(p.id), this.plates.detach(boardId(p.id)), this.plates.detach(frostId(p.id))]);
    const flashMs = this.motion.strike.flashMs;
    for (const img of imgs) {
      if (!img) continue;
      if (flashMs > 0) {
        img.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        this.scene.time.delayedCall(flashMs, () => img.active && img.clearTint().setTintMode(Phaser.TintModes.MULTIPLY));
      }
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

  /** The spot whose plate is nearest the point, within the tap area scaled by the plate's depth; -1 if none. */
  nearestSlot(sim: Sim, x: number, y: number): number {
    let best = -1;
    let bestD = HIT_R;
    for (let s = 0; s < sim.belt.spots; s++) {
      if (!sim.belt.slots[s]) continue;
      const p = BeltView.slotPoint(sim, s);
      const d = Math.hypot(p.x - x, p.y - y) / p.s;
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
      // Across the band in the world: the belt's direction turned a quarter, both ends projected.
      const f = k / SLATS + off;
      const a = beltWorld(f);
      const b = beltWorld(f + 0.002);
      const ang = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
      const cx = Math.cos(ang) * SLAT_HALF;
      const cy = Math.sin(ang) * SLAT_HALF;
      const p0 = project(a.x - cx, a.y - cy, BELT_H);
      const p1 = project(a.x + cx, a.y + cy, BELT_H);
      const len = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      this.slats[k]
        .setPosition((p0.x + p1.x) / 2, (p0.y + p1.y) / 2)
        .setRotation(Math.atan2(p1.y - p0.y, p1.x - p0.x))
        .setScale(len / SLAT_LEN / this.tex, 1 / this.tex);
    }

    if (this.spilled) return;
    const now = this.scene.time.now;
    this.plates.begin();
    for (let s = 0; s < sim.belt.spots; s++) {
      const plate = sim.belt.slots[s];
      if (!plate) continue;
      const f = sim.belt.fractionOf(s);
      const p = this.drawPoint(plate.id, beltScreen(f), now);
      const k = p.s;
      // Nearer plates are drawn later (the chef and the station's front sit among them by depth, SB-T17).
      const depth = depthAt(p.depth);
      const until = this.shakes.get(plate.id) ?? 0;
      const dx = until > now ? Math.sin(now / 22) * 7 * k * ((until - now) / SHAKE_MS) : 0;
      const drop = this.dropOf(plate.id, this.clock.now);
      const dy = -drop.dy * k;
      const sx = 1 + drop.q;
      const sy = 1 - drop.q * 0.5;
      if (plate.pair) {
        // A linked pair (SB-T14-Q1): one board along the belt, a smaller plate at each end.
        const a = beltScreen(f - 0.002);
        const b = beltScreen(f + 0.002);
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const ux = Math.cos(ang);
        const uy = Math.sin(ang);
        this.plates
          .get(boardId(plate.id), PAIR_BOARD)
          .setPosition(p.x + dx, p.y + dy)
          .setRotation(ang)
          .setScale(k * ART_SCALE * sx, k * ART_SCALE * sy)
          .setDepth(depth - 0.0005);
        [plate, plate.pair].forEach((pl, i) => {
          const side = i === 0 ? -1 : 1;
          this.plates
            .get(pl.id, plateKey(pl.dish))
            .setPosition(p.x + dx + ux * side * PAIR.dx * k, p.y + dy + uy * side * PAIR.dx * k)
            .setScale(PAIR.scale * k * ART_SCALE * sx, PAIR.scale * k * ART_SCALE * sy)
            .setDepth(depth);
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
          .setPosition(p.x + dx, p.y + dy + stackOffsetY(size, d) * k)
          .setScale(k * ART_SCALE * sx, k * ART_SCALE * sy)
          .setDepth(depth - d * 0.0001);
      }
      if (plate.frost) {
        // Frost (SB-T14-Q2, Q17) over the top plate (which rises in a stack), cracked after the first of its two steps.
        this.plates
          .get(frostId(plate.id), frostFrame(sim.frostSteps(plate.frost)))
          .setPosition(p.x + dx, p.y + dy + stackOffsetY(size, 0) * k)
          .setScale(k * ART_SCALE * sx, k * ART_SCALE * sy)
          .setDepth(depth + 0.0001);
      }
    }
    this.plates.end();
  }
}
