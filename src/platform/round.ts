// The browser side of SB-T07's guided rounds (link parameter `round`): sends each play's tap file to the PC and
// shows one small status line, so a round is never played with nothing arriving. Without the parameter none of
// this runs and nothing shows.
import type { LogEvent } from '../analytics/log';
import type { TapFile } from '../analytics/tapFile';

/** A round's event log since the page loaded (SB-T14 round 2, the pacing check): one file per page load, resent whole. */
export interface EventsFile {
  kind: 'events';
  round: string;
  browser: string;
  /** When the page loaded, ISO 8601; names the file. */
  loadedAt: string;
  events: LogEvent[];
}

const UNSENT_KEY = 'sb.unsent';

export function browserLabel(ua = navigator.userAgent): string {
  const ios = /iPhone|iPad|iPod/.test(ua);
  const m = (re: RegExp) => ua.match(re)?.[1];
  if (ios) {
    if (m(/CriOS\/([\d.]+)/)) return `iOS-Chrome-${m(/CriOS\/([\d.]+)/)}`;
    if (m(/FxiOS\/([\d.]+)/)) return `iOS-Firefox-${m(/FxiOS\/([\d.]+)/)}`;
    if (m(/EdgiOS\/([\d.]+)/)) return `iOS-Edge-${m(/EdgiOS\/([\d.]+)/)}`;
    return `iOS-Safari-${m(/Version\/([\d.]+)/) ?? 'unknown'}`;
  }
  if (m(/Edg\/([\d.]+)/)) return `Edge-${m(/Edg\/([\d.]+)/)}`;
  if (m(/Firefox\/([\d.]+)/)) return `Firefox-${m(/Firefox\/([\d.]+)/)}`;
  if (m(/Chrome\/([\d.]+)/)) return `Chrome-${m(/Chrome\/([\d.]+)/)}`;
  if (m(/Version\/([\d.]+).*Safari/)) return `Safari-${m(/Version\/([\d.]+)/)}`;
  return 'unknown';
}

export class RoundLink {
  private line: HTMLDivElement;
  private sentCount = 0;
  private eventsTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    readonly name: string,
    private label: string,
  ) {
    this.line = document.createElement('div');
    this.line.className = 'sb-round';
    document.body.appendChild(this.line);
    this.show('recording');
  }

  private show(state: string) {
    this.line.textContent = `${this.name} · ${this.label} · ${state}`;
  }

  private unsent(): TapFile[] {
    try {
      return JSON.parse(localStorage.getItem(UNSENT_KEY) ?? '[]') as TapFile[];
    } catch {
      return [];
    }
  }

  private keep(files: TapFile[]) {
    try {
      if (files.length) localStorage.setItem(UNSENT_KEY, JSON.stringify(files));
      else localStorage.removeItem(UNSENT_KEY);
    } catch {
      /* blocked store: the file is lost, the status line says so */
    }
  }

  /**
   * Send the event log since the page loaded, at most once a second; the PC keeps one file per page load,
   * overwritten by each send. A lost send is made good by the next one.
   */
  postEvents(file: () => EventsFile) {
    if (this.eventsTimer !== null) return;
    this.eventsTimer = setTimeout(() => {
      this.eventsTimer = null;
      void fetch('/__report', { method: 'POST', body: JSON.stringify(file()), keepalive: true }).catch(() => undefined);
    }, 1000);
  }

  /** Send a play's file, and any kept from a failed send. `keepalive` lets it finish while the page closes. */
  post(file: TapFile) {
    const queue = [...this.unsent(), file];
    this.keep(queue);
    void (async () => {
      const left: TapFile[] = [];
      for (const f of queue) {
        try {
          const r = await fetch('/__report', { method: 'POST', body: JSON.stringify(f), keepalive: true });
          if (r.ok) this.sentCount++;
          else left.push(f);
        } catch {
          left.push(f);
        }
      }
      this.keep(left);
      this.show(left.length ? `NOT SENT (${left.length} kept on this phone)` : `sent ${this.sentCount}`);
    })();
  }
}
