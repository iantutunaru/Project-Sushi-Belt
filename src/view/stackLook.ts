// How a stack of plates is drawn (SB-T07): where each plate of a stack sits around the spot's centre. Pure, so
// it is tested without Phaser. Three looks are on the option sheet (link parameter `stack`); the ones not picked
// are removed at SB-T07's pick.
//  - 'peek': a pile seen from three-quarter view; each covered plate shows a crescent of its rim below the top.
//  - 'ring': the covered plate is drawn larger under the top plate; its rim shows as a ring all round.
//  - 'chip': the top plate as always, with a small copy of the covered plate as a tag at its lower right.

export type StackLook = 'peek' | 'ring' | 'chip';
export const STACK_LOOKS: readonly StackLook[] = ['peek', 'ring', 'chip'];

export interface PlatePose {
  /** Offset from the spot's centre, in design pixels at plate scale 1. */
  dx: number;
  dy: number;
  /** Scale relative to a single plate. */
  scale: number;
  /** Drawn over the top plate (the chip) instead of under it. */
  over: boolean;
}

/** Pixels of a covered plate that show below the plate on it ('peek'). */
const PEEK_STEP = 18;
/** How much larger each covered plate is drawn ('ring'). */
const RING_STEP = 0.3;
const CHIP = { scale: 0.46, dx: 31, dy: 31, step: 22 };

/**
 * The pose of the plate `depth` places below the top (0 = the top plate) in a stack of `size` plates.
 * A single plate always sits on the centre at scale 1, whatever the look.
 */
export function platePose(look: StackLook, size: number, depth: number): PlatePose {
  if (size <= 1) return { dx: 0, dy: 0, scale: 1, over: false };
  switch (look) {
    case 'peek': {
      // The pile is centred on the spot: the top plate rises, the bottom plate drops.
      const top = (-(size - 1) * PEEK_STEP) / 2;
      return { dx: 0, dy: top + depth * PEEK_STEP, scale: 1, over: false };
    }
    case 'ring':
      return { dx: 0, dy: 0, scale: 1 + depth * RING_STEP, over: false };
    case 'chip':
      if (depth === 0) return { dx: 0, dy: 0, scale: 1, over: false };
      return { dx: CHIP.dx - (depth - 1) * CHIP.step, dy: CHIP.dy, scale: CHIP.scale, over: true };
  }
}

export function parseStackLook(s: string | null | undefined): StackLook | null {
  const k = (s ?? '').toLowerCase();
  if (k === 'a' || k === 'peek') return 'peek';
  if (k === 'b' || k === 'ring') return 'ring';
  if (k === 'c' || k === 'chip') return 'chip';
  return null;
}
