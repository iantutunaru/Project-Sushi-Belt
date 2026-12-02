// Plates in the air: an arc from the belt or the tray to a seat or a tray slot (rules section 9: arc flight). The
// plate's scale runs from its start's (by depth, SB-T17-Q8) to its end's.
//
// SB-T16's lift-off (src/fx/motion.ts `tap`): the core's flight time is kept, the path is eased (a slow start that
// eases into the arc, `u = (1 - e) t + e t^2`), and a plate tapped off the belt pops under the finger over `popMs`, or
// with `stretch` squashes, then stretches as it climbs (no rotation). A plate the tray sends by itself only flies.
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import type { FlightFrom, FlightTo } from '../core/types';
import { FxClock, hump, progress } from '../fx/clock';
import { MOTION, type Motion } from '../fx/motion';
import { CustomersView } from './CustomersView';
import { ART_SCALE, plateKey } from './art';
import { KeyedSprites } from './sprites';
import { beltScreen, TRAY_W, trayScreen } from './world';

/** A plate landing in front of a customer, against its design size (the customers are at natural size, SB-T17-Q15). */
export const SEAT_SCALE = 0.55;

type End = { x: number; y: number; s: number };

function fromPoint(f: FlightFrom, slots: number): End {
  if (f.kind === 'belt') return beltScreen(f.lapFraction);
  const p = trayScreen(f.slot, slots);
  return { x: p.x, y: p.y, s: TRAY_W.plateScale * p.s };
}

export function toPoint(t: FlightTo, slots: number): End {
  if (t.kind === 'seat') return { ...CustomersView.seatPoint(t.seat), s: SEAT_SCALE };
  const p = trayScreen(t.slot, slots);
  return { x: p.x, y: p.y, s: TRAY_W.plateScale * p.s };
}

export class FlightsView {
  private plates: KeyedSprites;
  /** Plate id -> the effects' clock when its flight was first drawn (the pop's start). */
  private born = new Map<number, number>();
  /**
   * SB-T16-Q31: plate id -> how far its flight was and the clock when the level ended under it. The core stops stepping at
   * a win or a fail, so a plate tapped in the last instant stopped in mid-air on the end screen; the view now carries
   * it on to where it was going at the core's speed. Never backwards: after Continue the core resumes a flight to a seat
   * from where it stopped, and the plate waits at the seat until the core lands it.
   */
  private ended = new Map<number, { t: number; at: number }>();

  constructor(
    scene: Phaser.Scene,
    depth: number,
    private motion: Motion = MOTION,
    private clock: FxClock = new FxClock(),
  ) {
    this.plates = new KeyedSprites(scene, depth);
  }

  /** How far along its path a flight is drawn, 0 to 1, for a share `t` of its time gone. */
  eased(t: number) {
    const e = this.motion.tap.ease;
    return (1 - e) * t + e * t * t;
  }

  render(sim: Sim) {
    const slots = sim.tray.slots.length;
    const m = this.motion.tap;
    const now = this.clock.now;
    const over = sim.phase === 'won' || sim.phase === 'failed';
    const msPerTick = 1000 / sim.tuning.ticksPerSecond;
    this.plates.begin();
    for (const f of sim.flights) {
      let t = 1 - f.left / f.total;
      let end = this.ended.get(f.plate.id);
      if (over && !end) this.ended.set(f.plate.id, (end = { t, at: now }));
      if (end) t = Math.max(t, Math.min(1, end.t + (now - end.at) / (f.total * msPerTick)));
      const u = this.eased(t);
      const a = fromPoint(f.from, slots);
      const b = toPoint(f.to, slots);
      const s = a.s + (b.s - a.s) * u;
      let born = this.born.get(f.plate.id);
      if (born === undefined) this.born.set(f.plate.id, (born = now));
      let sx = 1;
      let sy = 1;
      if (f.from.kind === 'belt') {
        const p = progress(now, born, m.popMs);
        if (m.stretch > 0) {
          // A squash at lift-off, then a stretch along the climb (the first half of the path).
          const squash = p < 1 ? m.stretch * hump(p) : 0;
          const stretch = p >= 1 ? m.stretch * hump(Math.min(1, u * 2)) : 0;
          sx = 1 + squash - stretch * 0.5;
          sy = 1 - squash + stretch;
        }
        const pop = 1 + (m.pop - 1) * hump(p);
        sx *= pop;
        sy *= pop;
      }
      this.plates
        .get(f.plate.id, plateKey(f.plate.dish))
        .setPosition(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - hump(u) * m.arc)
        .setScale(s * ART_SCALE * sx, s * ART_SCALE * sy);
    }
    this.plates.end();
    if (this.born.size > sim.flights.length) for (const id of this.born.keys()) if (!this.plates.live.has(id)) this.born.delete(id);
    for (const id of this.ended.keys()) if (!this.plates.live.has(id)) this.ended.delete(id);
  }
}
