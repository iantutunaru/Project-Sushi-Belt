// The belt's centre line as a function of lap fraction. Fraction 0 is the drop point (bottom centre, in front of
// the chef); the belt runs clockwise on screen: left along the bottom, up, right along the top past the customers,
// down, and back. Pure maths, no Phaser.

export interface RoundedRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
  r: number;
}

export interface Point {
  x: number;
  y: number;
}

export function pathLength(b: RoundedRect): number {
  const w = b.right - b.left - 2 * b.r;
  const h = b.bottom - b.top - 2 * b.r;
  return 2 * w + 2 * h + 2 * Math.PI * b.r;
}

/** The point at a fraction (any real number; wraps) of the lap. */
export function pointAt(b: RoundedRect, fraction: number): Point {
  const w = b.right - b.left - 2 * b.r;
  const h = b.bottom - b.top - 2 * b.r;
  const arc = (Math.PI * b.r) / 2;
  const cx = (b.left + b.right) / 2;
  let d = (((fraction % 1) + 1) % 1) * pathLength(b);

  // Segments in travel order, starting at the bottom centre going left.
  const seg = (len: number) => {
    if (d <= len) return true;
    d -= len;
    return false;
  };
  if (seg(w / 2)) return { x: cx - d, y: b.bottom };
  if (seg(arc)) return corner(b.left + b.r, b.bottom - b.r, b.r, Math.PI / 2 + d / b.r); // bottom-left
  if (seg(h)) return { x: b.left, y: b.bottom - b.r - d };
  if (seg(arc)) return corner(b.left + b.r, b.top + b.r, b.r, Math.PI + d / b.r); // top-left
  if (seg(w)) return { x: b.left + b.r + d, y: b.top };
  if (seg(arc)) return corner(b.right - b.r, b.top + b.r, b.r, -Math.PI / 2 + d / b.r); // top-right
  if (seg(h)) return { x: b.right, y: b.top + b.r + d };
  if (seg(arc)) return corner(b.right - b.r, b.bottom - b.r, b.r, d / b.r); // bottom-right
  return { x: b.right - b.r - d, y: b.bottom };
}

function corner(cx: number, cy: number, r: number, angle: number): Point {
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}
