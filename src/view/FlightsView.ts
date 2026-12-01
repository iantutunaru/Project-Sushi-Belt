// Plates in the air: an arc from the belt or the tray to a seat or a tray slot (rules section 9: arc flight).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { FlightFrom, FlightTo } from '../core/types';
import { pointAt, type Point } from './beltPath';
import { CustomersView } from './CustomersView';
import { ART_SCALE, plateKey } from './art';
import { BELT, TRAY } from './layout';
import { KeyedSprites } from './sprites';
import { traySlotX } from './TrayView';

const ARC = 70;

function fromPoint(f: FlightFrom): Point {
  return f.kind === 'belt' ? pointAt(BELT, f.lapFraction) : { x: traySlotX(f.slot), y: TRAY.y };
}

function toPoint(t: FlightTo): Point {
  return t.kind === 'seat' ? CustomersView.seatPoint(t.seat) : { x: traySlotX(t.slot), y: TRAY.y };
}

export class FlightsView {
  private plates: KeyedSprites;

  constructor(
    scene: Phaser.Scene,
    depth: number,
  ) {
    this.plates = new KeyedSprites(scene, depth);
  }

  render(sim: Sim) {
    this.plates.begin();
    for (const f of sim.flights) {
      const t = 1 - f.left / f.total;
      const a = fromPoint(f.from);
      const b = toPoint(f.to);
      const startScale = f.from.kind === 'belt' ? 1 : TRAY.plateScale;
      const endScale = f.to.kind === 'seat' ? 0.55 : TRAY.plateScale;
      const s = startScale + (endScale - startScale) * t;
      this.plates
        .get(f.plate.id, plateKey(f.plate.dish))
        .setPosition(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * ARC)
        .setScale(s * ART_SCALE);
    }
    this.plates.end();
  }
}
