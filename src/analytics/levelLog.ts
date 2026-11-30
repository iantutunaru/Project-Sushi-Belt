// A level's analytics events (rules section 10): level_start, level_complete, level_fail, retry. Listens on
// `sim.on(...)`; the core does not know it exists. Attempts are counted per level for as long as the page lives
// (SB-T08's save may carry them between visits).
import type { Sim } from '../core/sim';
import type { EventLog } from './log';

export class LevelLog {
  /** Level id -> attempts started. */
  private attempts = new Map<number, number>();

  constructor(private log: EventLog) {}

  /** Call when a level is shown: logs `level_start` and listens for its end. */
  attach(sim: Sim) {
    const level = sim.level.id;
    const attempt = (this.attempts.get(level) ?? 0) + 1;
    this.attempts.set(level, attempt);
    this.log.log('level_start', { level, attempt });
    sim.on((e) => {
      const seconds = +(e.tick / sim.tuning.ticksPerSecond).toFixed(1);
      if (e.type === 'won') {
        this.log.log('level_complete', { level, seconds, attempts: attempt });
        this.attempts.delete(level);
      } else if (e.type === 'failed') {
        this.log.log('level_fail', { level, cause: e.cause, seconds, customers_served: served(sim) });
      }
    });
  }

  /** The player tapped Retry after a fail. */
  retry(level: number) {
    this.log.log('retry', { level });
  }

  hintShown(level: number) {
    this.log.log('hint_shown', { level });
  }
}

/** Customers whose order is complete (eating or gone). */
export function served(sim: Sim): number {
  const c = sim.customers;
  const ordering = c.seats.filter((s) => s && s.state === 'ordering').length;
  return sim.level.customers.length - c.waiting - ordering;
}
