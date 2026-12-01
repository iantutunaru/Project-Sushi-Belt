// The seated customers with their order bubbles, the door customer, and the queue count on the door (SB-T08-Q14).
// Redrawn when the core reports a change; the eating bounce runs every frame.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { Customer } from '../core/types';
import { kitText, TEXT_SIZE } from '../ui/kit';
import { COLOURS, DOOR, DOOR_BADGE, PLATE_R, SEATS } from './layout';
import { FACE_KEY, plateKey, shapeOrigin } from './textures';

const FACE_R = 38;

interface Spot {
  x: number;
  y: number;
  scale: number;
  face: Phaser.GameObjects.Image;
  bubble: Phaser.GameObjects.Graphics;
  /** Ticks over delivered dishes, above the icons. */
  ticks: Phaser.GameObjects.Graphics;
  icons: Phaser.GameObjects.Image[];
  customer: Customer | null;
}

export class CustomersView {
  private spots: Spot[] = [];
  private door: Spot;
  private badge: Phaser.GameObjects.Graphics;
  private badgeText: Phaser.GameObjects.Text;

  constructor(
    private scene: Phaser.Scene,
    private tex: number,
    private depth: number,
    seats: number,
  ) {
    const g = scene.add.graphics().setDepth(depth - 0.1);
    // The door frame and the stools.
    g.fillStyle(COLOURS.beltFrame, 1);
    g.fillRect(DOOR.x - DOOR.w / 2, DOOR.y - DOOR.h / 2, DOOR.w, DOOR.h);
    g.fillStyle(COLOURS.wall, 0.9);
    g.fillRect(DOOR.x - DOOR.w / 2 + 8, DOOR.y - DOOR.h / 2 + 8, DOOR.w - 16, DOOR.h - 8);
    g.lineStyle(3, COLOURS.ink, 1);
    g.strokeRect(DOOR.x - DOOR.w / 2, DOOR.y - DOOR.h / 2, DOOR.w, DOOR.h);
    for (let s = 0; s < seats; s++) {
      g.fillStyle(COLOURS.counterEdge, 1);
      g.fillEllipse(SEATS.xs[s], SEATS.y + FACE_R + 4, 70, 18);
    }
    for (let s = 0; s < seats; s++) this.spots.push(this.makeSpot(SEATS.xs[s], SEATS.y, 1));
    this.door = this.makeSpot(DOOR.x, DOOR.y + 8, DOOR.faceScale);
    this.badge = scene.add.graphics().setDepth(depth + 0.4);
    this.badgeText = kitText(scene, tex, DOOR_BADGE.x, DOOR_BADGE.y, '', TEXT_SIZE.small).setDepth(depth + 0.5);
  }

  private makeSpot(x: number, y: number, scale: number): Spot {
    return {
      x,
      y,
      scale,
      face: this.scene.add
        .image(x, y, FACE_KEY)
        .setOrigin(shapeOrigin(FACE_R))
        .setScale(scale / this.tex)
        .setDepth(this.depth),
      bubble: this.scene.add.graphics().setDepth(this.depth + 0.1),
      ticks: this.scene.add.graphics().setDepth(this.depth + 0.3),
      icons: [],
      customer: null,
    };
  }

  /** No customers (Home, the board at rest): faces, bubbles and the door badge hidden. */
  empty() {
    for (const s of [...this.spots, this.door]) this.drawSpot(s, null, false);
    this.badge.clear();
    this.badgeText.setText('');
  }

  /** Seat centre, where plates land. */
  static seatPoint(seat: number) {
    return { x: SEATS.xs[seat], y: SEATS.y };
  }

  /** Redraw faces and bubbles from the core's state. */
  refresh(sim: Sim) {
    sim.customers.seats.forEach((c, s) => this.drawSpot(this.spots[s], c, false));
    this.drawSpot(this.door, sim.customers.door, true);
    // "+N" behind the door customer, "0" when the door customer is the last, nothing once the door is empty.
    const show = !!sim.customers.door;
    const behind = sim.customers.waiting - (show ? 1 : 0);
    this.badge.clear();
    this.badgeText.setText(show ? (behind > 0 ? `+${behind}` : '0') : '');
    if (show) {
      const { x, y, r } = DOOR_BADGE;
      const w = Math.max(2 * r, this.badgeText.width + 14);
      this.badge.fillStyle(COLOURS.white, 1);
      this.badge.fillRoundedRect(x - w / 2 - 3, y - r - 3, w + 6, 2 * r + 6, r + 3);
      this.badge.fillStyle(COLOURS.ink, 1);
      this.badge.fillRoundedRect(x - w / 2, y - r, w, 2 * r, r);
    }
  }

  private drawSpot(spot: Spot, c: Customer | null, atDoor: boolean) {
    spot.customer = c;
    spot.face.setVisible(!!c);
    spot.bubble.clear();
    spot.ticks.clear();
    for (const i of spot.icons) i.destroy();
    spot.icons = [];
    if (!c || c.state === 'eating') return;

    const n = c.order.length;
    const k = spot.scale;
    const gap = SEATS.iconGap * k;
    const r = SEATS.iconR * k;
    const w = n * gap + 14 * k;
    const h = 2 * r + 18 * k;
    const by = atDoor ? spot.y - 92 : SEATS.bubbleY;
    const g = spot.bubble;
    g.fillStyle(COLOURS.ink, 0.3);
    g.fillRoundedRect(spot.x - w / 2 + 4, by - h / 2 + 4, w, h, 12 * k);
    g.fillStyle(COLOURS.white, 1);
    g.fillRoundedRect(spot.x - w / 2, by - h / 2, w, h, 12 * k);
    g.lineStyle(3, COLOURS.ink, 1);
    g.strokeRoundedRect(spot.x - w / 2, by - h / 2, w, h, 12 * k);
    // The bubble's tail points at the face.
    g.fillStyle(COLOURS.white, 1);
    g.fillTriangle(spot.x - 8 * k, by + h / 2 - 2, spot.x + 8 * k, by + h / 2 - 2, spot.x, by + h / 2 + 12 * k);
    g.lineBetween(spot.x - 8 * k, by + h / 2, spot.x, by + h / 2 + 12 * k);
    g.lineBetween(spot.x + 8 * k, by + h / 2, spot.x, by + h / 2 + 12 * k);

    c.order.forEach((dish, i) => {
      const x = spot.x - ((n - 1) * gap) / 2 + i * gap;
      const icon = this.scene.add
        .image(x, by, plateKey(dish))
        .setOrigin(shapeOrigin(PLATE_R))
        .setScale(r / PLATE_R / this.tex)
        .setDepth(this.depth + 0.2)
        .setAlpha(c.delivered[i] ? 0.35 : 1);
      spot.icons.push(icon);
      if (c.delivered[i]) {
        const t = spot.ticks;
        t.lineStyle(5 * k, COLOURS.tick, 1);
        t.beginPath();
        t.moveTo(x - r * 0.6, by);
        t.lineTo(x - r * 0.1, by + r * 0.5);
        t.lineTo(x + r * 0.7, by - r * 0.6);
        t.strokePath();
      }
    });
  }

  /** Per-frame motion: eating customers bounce. */
  render(time: number) {
    for (const s of this.spots) {
      const eating = s.customer?.state === 'eating';
      const bounce = eating ? Math.abs(Math.sin(time / 110)) * 0.12 : 0;
      s.face.setScale((s.scale * (1 + bounce)) / this.tex, (s.scale * (1 - bounce * 0.5)) / this.tex);
    }
  }
}
