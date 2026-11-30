// Seats, the door and the queue (rules section 3). A seated customer takes plates; the door customer only shows
// the next order; the queue is everyone after the door.
import type { Customer, DishId } from './types';

export class Customers {
  readonly seats: (Customer | null)[];
  /** The customers at the door with their orders showing, in queue order (one, as built; SB-T07 measures more). */
  readonly pool: Customer[] = [];
  /** Index in the level's queue of the next customer to reach the door. */
  private nextIndex = 0;

  constructor(
    private orders: readonly (readonly DishId[])[],
    seatCount: number,
    private eatTicks: number,
    private poolSize = 1,
  ) {
    this.seats = new Array<Customer | null>(seatCount).fill(null);
    for (let s = 0; s < seatCount; s++) this.seats[s] = this.make();
    this.fillPool();
  }

  /** The first customer at the door (the next to sit under the 'queue' seating). */
  get door(): Customer | null {
    return this.pool[0] ?? null;
  }

  private fillPool() {
    while (this.pool.length < this.poolSize) {
      const c = this.make();
      if (!c) break;
      this.pool.push(c);
    }
  }

  private make(): Customer | null {
    if (this.nextIndex >= this.orders.length) return null;
    const order = this.orders[this.nextIndex];
    return {
      index: this.nextIndex++,
      order,
      delivered: order.map(() => false),
      inbound: order.map(() => false),
      state: 'ordering',
      eatLeft: 0,
    };
  }

  /** Customers not yet seated: the door and the queue behind it (the HUD's faces). */
  get waiting(): number {
    return this.pool.length + (this.orders.length - this.nextIndex);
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

  /** A customer at the door (the first, unless `which` says otherwise) sits in an empty seat; the queue moves up. */
  seatFromDoor(seat: number, which = 0): Customer | null {
    if (this.seats[seat] || !this.pool[which]) return null;
    const [c] = this.pool.splice(which, 1);
    this.seats[seat] = c;
    this.fillPool();
    return c;
  }
}
