// How a stack of plates is drawn (SB-T07-Q16, look A): a pile seen from three-quarter view; each covered plate
// shows a crescent of its rim below the plate on it. Pure, so it is tested without Phaser.

/** Pixels of a covered plate that show below the plate on it, in design pixels at plate scale 1. */
export const PEEK_STEP = 18;

/**
 * The vertical offset from the spot's centre of the plate `depth` places below the top (0 = the top plate) in a
 * stack of `size` plates. The pile is centred on the spot: the top plate rises, the bottom plate drops. A single
 * plate sits on the centre.
 */
export function stackOffsetY(size: number, depth: number): number {
  if (size <= 1) return 0;
  return (-(size - 1) * PEEK_STEP) / 2 + depth * PEEK_STEP;
}
