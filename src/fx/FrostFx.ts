// The frozen plate (SB-T16 Done when 4, on SB-T19's frost art): ice shards fly off the plate's rim at each crack
// (`frostMelted`), and when the frost is gone a glint on the plate's rim says it can be tapped now. A tap refused for
// frost glints too, on top of the plate's shake, so the cause shows (the full tray's flash is RefusedFx's).
import type * as Phaser from 'phaser';
import { BeltView } from '../view/BeltView';
import { addLook, ART_SCALE } from '../view/art';
import { depthAt } from '../view/layout';
import type { ScreenPoint } from '../view/world';
import type { FxContext } from './context';
import { DepthBursts, PIECE } from './context';

/** Ice: a light blue, so the shards read on the cream belt (a pale blue-white was lost on it, seen frozen in chat 4). */
const ICE_TINT = 0x9ed3ef;
/** A plate's radius at scale 1 (tools/build_sprites.py: FROST_W 96 = (PLATE_R + 4) * 2). */
const PLATE_R = 44;
/** The glint sits on the plate's upper right rim, off the dish in the middle (rule 4). */
const GLINT_AT = { dx: 0.32, dy: -0.3, plate: 2 * PLATE_R };
/** Shard bursts alive at once: a level has at most two frozen plates, which may crack in one tick. */
const SHARD_BURSTS = 3;

export class FrostFx {
  /** The rim the shards start from: the plate's radius at the burst's depth (set before each burst). */
  private rim = PLATE_R;
  /** Plate id -> the effects' clock at its last glint: a refused tap glints no sooner than `refused.gapMs` after it. */
  private glints = new Map<number, number>();

  constructor(private ctx: FxContext) {
    const m = ctx.motion.frost;
    const make = () =>
      ctx.emitter(
        PIECE.confetti,
        depthAt(0),
        {
          // From the plate's rim, not its middle: from under the plate they faded before they cleared it.
          emitZone: {
            type: 'random',
            source: {
              getRandomPoint: (pt: Phaser.Types.Math.Vector2Like) => {
                const a = Math.random() * Math.PI * 2;
                pt.x = Math.cos(a) * this.rim;
                pt.y = Math.sin(a) * this.rim * 0.7;
              },
            },
          },
          speed: { min: m.shardSpeed * 0.6, max: m.shardSpeed },
          angle: { min: 0, max: 360 },
          lifespan: m.shardMs,
          gravityY: m.shardGravity,
          rotate: { min: 0, max: 360 },
          scale: { start: ART_SCALE * 1.1, end: ART_SCALE * 0.5 },
          alpha: { start: 1, end: 0 },
          tint: ICE_TINT,
        },
        m.shards * 2,
      );
    // One emitter per burst alive at once, each at its own plate's depth (two frozen plates can crack in one tick).
    const shards = m.shards > 0 ? new DepthBursts(Array.from({ length: SHARD_BURSTS }, make), ctx.clock) : null;
    ctx.sim.on((e) => {
      switch (e.type) {
        case 'frostMelted': {
          const p = BeltView.slotPoint(ctx.sim, e.slot);
          if (shards) {
            // Over this plate (its frost cracks off the top; the plate cannot be tapped yet), under the plates nearer the
            // player. Under it, as the tap's puff, they were hidden by the plate and lost (seen frozen in chat 4).
            this.rim = PLATE_R * p.s * 0.9;
            shards.next(depthAt(p.depth) + 0.0002).explode(m.shards, p.x, p.y);
          }
          if (e.stepsLeft === 0) this.glint(e.plate.id, p, false);
          return;
        }
        case 'tapRefused':
          if (e.why === 'frozen') this.glint(e.plate.id, BeltView.slotPoint(ctx.sim, e.slot), true);
          return;
      }
    });
  }

  /** A white star grows, turns and fades on the plate's rim. */
  private glint(plateId: number, p: ScreenPoint, refused: boolean) {
    const { scene, motion, clock } = this.ctx;
    // Taps repeated faster than that would flash it faster than three times a second (WCAG 2.3.1, Done when 7).
    // The thaw's glint always shows (it says the plate is free now), and a refused tap's waits after it as after another.
    if (refused && clock.now - (this.glints.get(plateId) ?? -Infinity) < motion.refused.gapMs) return;
    this.glints.set(plateId, clock.now);
    const m = motion.frost;
    const k = p.s * ART_SCALE;
    const img = addLook(scene, p.x + GLINT_AT.dx * GLINT_AT.plate * p.s, p.y + GLINT_AT.dy * GLINT_AT.plate * p.s, PIECE.spark)
      .setScale(0.01)
      .setDepth(depthAt(p.depth) + 0.0003);
    scene.tweens.add({
      targets: img,
      scale: { from: 0.01, to: k * m.glintSize },
      angle: { from: 0, to: 90 },
      duration: m.glintMs / 2,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => img.destroy(),
    });
  }
}
