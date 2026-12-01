// Seats, the door and the queue (rules section 3). A seated customer takes plates; the door customer only shows
// the next order; the queue is everyone after the door.
import type { Customer, DishId } from './types';

export class Customers {
  readonly seats: (Customer | null)[];
  /** The customer at the door, the next to sit; their order shows. */
  door: Customer | null = null;
  /** Index in the level's queue of the next customer to reach the door. */
  private nextIndex = 0;

  constructor(
    private orders: readonly (readonly DishId[])[],
    seatCount: number,
    private eatTicks: number,
    /** VIP customers (LevelDef.vip), by queue index. */
    private vip: ReadonlySet<number> = new Set(),
  ) {
    this.seats = new Array<Customer | null>(seatCount).fill(null);
    for (let s = 0; s < seatCount; s++) this.seats[s] = this.make();
    this.door = this.make();
  }

  private make(): Customer | null {
    if (this.nextIndex >= this.orders.length) return null;
    const order = this.orders[this.nextIndex];
    const c: Customer = {
      index: this.nextIndex,
      order,
      delivered: order.map(() => false),
      inbound: order.map(() => false),
      state: 'ordering',
      eatLeft: 0,
    };
    if (this.vip.has(this.nextIndex)) c.vip = true;
    this.nextIndex++;
    return c;
  }

  /** Customers not yet seated: the door and the queue behind it (the HUD's faces). */
  get waiting(): number {
    return (this.door ? 1 : 0) + (this.orders.length - this.nextIndex);
  }

  /** True once every customer in the level has been served (all orders complete). */
  allServed(): boolean {
    if (this.door) return false;
    return this.seats.every((c) => !c || c.state === 'eating');
  }

  /** The order line in a customer's order still open for this dish (not delivered, nothing inbound), or -1. */
  static openLine(c: Customer, dish: DishId): number {
    if (c.state !== 'ordering') return -1;
    for (let i = 0; i < c.order.length; i++) if (c.order[i] === dish && !c.delivered[i] && !c.inbound[i]) return i;
    return -1;
  }

  /** The leftmost seat whose customer still needs this dish (rules section 3, SB-T01-Q7), or -1. */
  seatNeeding(dish: DishId): number {
    for (let s = 0; s < this.seats.length; s++) {
      const c = this.seats[s];
      if (c && Customers.openLine(c, dish) >= 0) return s;
    }
    return -1;
  }

  /** Mark a plate as flying to this seat. */
  reserve(seat: number, dish: DishId) {
    const c = this.seats[seat]!;
    c.inbound[Customers.openLine(c, dish)] = true;
  }

  /** Undo `reserve` (a linked pair whose second plate found no place). */
  unreserve(seat: number, dish: DishId) {
    const c = this.seats[seat]!;
    for (let i = c.order.length - 1; i >= 0; i--) {
      if (c.order[i] === dish && c.inbound[i] && !c.delivered[i]) {
        c.inbound[i] = false;
        return;
      }
    }
  }

  /** A plate landed; returns true when that completed the order. */
  deliver(seat: number, dish: DishId): boolean {
    const c = this.seats[seat]!;
    for (let i = 0; i < c.order.length; i++) {
      if (c.order[i] === dish && c.inbound[i] && !c.delivered[i]) {
        c.inbound[i] = false;
        c.delivered[i] = true;
        break;
      }
    }
    if (c.delivered.every(Boolean)) {
      c.state = 'eating';
      c.eatLeft = this.eatTicks;
      return true;
    }
    return false;
  }

  /** One tick of eating; returns the seats whose customer finished and left. */
  stepEating(): { seat: number; customer: Customer }[] {
    const left: { seat: number; customer: Customer }[] = [];
    for (let s = 0; s < this.seats.length; s++) {
      const c = this.seats[s];
      if (c && c.state === 'eating') {
        c.eatLeft--;
        if (c.eatLeft <= 0) {
          this.seats[s] = null;
          left.push({ seat: s, customer: c });
        }
      }
    }
    return left;
  }

  /** The customer at the door sits in an empty seat; the queue moves up. */
  seatFromDoor(seat: number): Customer | null {
    const c = this.door;
    if (this.seats[seat] || !c) return null;
    this.seats[seat] = c;
    this.door = this.make();
    return c;
  }
}
