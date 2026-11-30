// Pause and mute when the page is hidden, left, unfocused or scrolled out of view; resume only on a tap
// ("tap to continue"), never by itself (docs/research/iphone-web.md, "What this means for the game").

export type LogFn = (kind: string, detail?: string) => void;

export interface PauseHooks {
  /** Stop the game loop and silence the sound. */
  pause(): void;
  /** Called inside the user's tap: restart the loop and the sound (resume the AudioContext here). */
  resume(): void;
}

const OFFSCREEN_RATIO = 0.5;

export class PauseController {
  paused = false;
  readonly reasons = new Set<string>();
  private overlay: HTMLDivElement;
  private visibleRatio = 1;

  constructor(
    watched: HTMLElement,
    private log: LogFn,
    private hooks: PauseHooks,
  ) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'sb-pause';
    this.overlay.innerHTML = '<div>Paused<br><small>tap to continue</small></div>';
    document.body.appendChild(this.overlay);
    // touchend is the gesture WebKit documents for lifting the audio restriction; mouseup covers the PC.
    // The touch is blocked at touchstart, not at touchend: a library that tracks touches on the window (Phaser)
    // then never claims a pointer for this tap, and the browser sends no copied mouse events after it. Blocking
    // touchend instead left Phaser's only touch pointer held for good on the iPhone (SB-T04 round 5, R4).
    this.overlay.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    this.overlay.addEventListener('touchend', (e) => this.resume(e.type));
    this.overlay.addEventListener('mouseup', (e) => this.resume(e.type));

    document.addEventListener('visibilitychange', () => {
      log('visibilitychange', document.visibilityState);
      if (document.visibilityState === 'hidden') this.pause('hidden');
    });
    window.addEventListener('pagehide', (e) => {
      log('pagehide', `persisted=${(e as PageTransitionEvent).persisted}`);
      this.pause('pagehide');
    });
    window.addEventListener('pageshow', (e) => log('pageshow', `persisted=${(e as PageTransitionEvent).persisted}`));
    window.addEventListener('blur', () => {
      log('blur');
      this.pause('blur');
    });
    window.addEventListener('focus', () => log('focus'));
    document.addEventListener('freeze', () => log('freeze'));
    document.addEventListener('resume', () => log('resume'));

    if ('IntersectionObserver' in window) {
      // With no root, an observer inside a cross-origin iframe measures against the top page's viewport,
      // so this catches the iframe being scrolled out of a feed.
      const io = new IntersectionObserver(
        (entries) => {
          for (const en of entries) {
            const r = Math.round(en.intersectionRatio * 100) / 100;
            if (r !== this.visibleRatio) log('intersection', `ratio=${r}`);
            this.visibleRatio = r;
            if (r < OFFSCREEN_RATIO) this.pause('offscreen');
          }
        },
        { threshold: [0, 0.25, 0.5, 0.75, 1] },
      );
      io.observe(watched);
    } else {
      log('intersection', 'IntersectionObserver missing');
    }
  }

  pause(reason: string) {
    this.reasons.add(reason);
    if (this.paused) return;
    this.paused = true;
    this.overlay.classList.add('on');
    this.log('PAUSE', reason);
    this.hooks.pause();
  }

  resume(via: string) {
    if (!this.paused) return;
    this.paused = false;
    this.reasons.clear();
    this.overlay.classList.remove('on');
    this.log('RESUME', `tap (${via})`);
    this.hooks.resume();
  }
}
