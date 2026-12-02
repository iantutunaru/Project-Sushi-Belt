// The event log (docs/design/rules.md section 10, SB-Q21): every event goes to the console and to a local store,
// and carries the build's A/B version. Nothing on screen. No Phaser and no DOM in this file: the store and the
// clock are handed in, so it runs in tests.

export type AbVersion = 'A' | 'B';
export type EventData = Record<string, string | number | boolean>;

export interface LogEvent {
  name: string;
  /** When it happened, ISO 8601. */
  at: string;
  ab: AbVersion;
  data?: EventData;
}

/** The part of the browser's localStorage the log needs. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const LOG_KEY = 'sb.events';
export const AB_KEY = 'sb.ab';
/** The store keeps the newest events only, so it cannot grow without end. */
export const LOG_CAP = 2000;

/**
 * The A/B version: the link parameter `ab` sets it and it is remembered for later visits; default A.
 * What differs between A and B: B's Win panel makes x2 the big button (SB-T11-Q2, Q5; rules section 10).
 */
export function readAb(param: string | null, store: KeyValueStore | null): AbVersion {
  const p = (param ?? '').toUpperCase();
  if (p === 'A' || p === 'B') {
    try {
      store?.setItem(AB_KEY, p);
    } catch {
      /* a full or blocked store: the version still holds for this visit */
    }
    return p;
  }
  let saved: string | null = null;
  try {
    saved = store?.getItem(AB_KEY) ?? null;
  } catch {
    /* blocked store */
  }
  return saved === 'B' ? 'B' : 'A';
}

export class EventLog {
  private events: LogEvent[] = [];

  constructor(
    private store: KeyValueStore | null,
    readonly ab: AbVersion,
    private now: () => Date = () => new Date(),
    private print: ((name: string, data?: EventData) => void) | null = null,
  ) {
    try {
      const raw = store?.getItem(LOG_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) this.events = parsed as LogEvent[];
    } catch {
      this.events = [];
    }
  }

  log(name: string, data?: EventData) {
    const e: LogEvent = { name, at: this.now().toISOString(), ab: this.ab };
    if (data) e.data = data;
    this.events.push(e);
    if (this.events.length > LOG_CAP) this.events.splice(0, this.events.length - LOG_CAP);
    this.print?.(name, data);
    try {
      this.store?.setItem(LOG_KEY, JSON.stringify(this.events));
    } catch {
      /* a full or blocked store: the event stays in memory and in the console */
    }
  }

  /** Every stored event, oldest first (the console command's export). */
  all(): LogEvent[] {
    return this.events.slice();
  }

  clear() {
    this.events = [];
    try {
      this.store?.removeItem(LOG_KEY);
    } catch {
      /* blocked store */
    }
  }
}
