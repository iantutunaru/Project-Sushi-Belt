// Plates in the air: an arc from the belt or the tray to a seat or a tray slot (rules section 9: arc flight). The
// plate's scale runs from its start's (by depth, SB-T17-Q8) to its end's.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { FlightFrom, FlightTo } from '../core/types';
import { CustomersView } from './CustomersView';
import { ART_SCALE, plateKey } from './art';
import { KeyedSprites } from './sprites';
import { beltScreen, TRAY_W, trayScreen } from './world';

const ARC = 70;
/** A plate landing in front of a customer, against its design size (the customers are at natural size, SB-T17-Q15). */
const SEAT_SCALE = 0.55;

type End = { x: number; y: number; s: number };

function fromPoint(f: FlightFrom, slots: number): End {
  if (f.kind === 'belt') return beltScreen(f.lapFraction);
  const p = trayScreen(f.slot, slots);
  return { x: p.x, y: p.y, s: TRAY_W.plateScale * p.s };
}

function toPoint(t: FlightTo, slots: number): End {
  if (t.kind === 'seat') return { ...CustomersView.seatPoint(t.seat), s: SEAT_SCALE };
  const p = trayScreen(t.slot, slots);
  return { x: p.x, y: p.y, s: TRAY_W.plateScale * p.s };
}

export class FlightsView {
  private plates: KeyedSprites;

  constructor(scene: Phaser.Scene, depth: number) {
    this.plates = new KeyedSprites(scene, depth);
  }

  render(sim: Sim) {
    const slots = sim.tray.slots.length;
    this.plates.begin();
    for (const f of sim.flights) {
      const t = 1 - f.left / f.total;
      const a = fromPoint(f.from, slots);
      const b = toPoint(f.to, slots);
      const s = a.s + (b.s - a.s) * t;
      this.plates
        .get(f.plate.id, plateKey(f.plate.dish))
        .setPosition(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * ARC)
        .setScale(s * ART_SCALE);
    }
    this.plates.end();
  }
}
