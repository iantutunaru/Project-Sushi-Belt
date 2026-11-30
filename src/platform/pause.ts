// Pause when the page is hidden, unfocused or scrolled out of view (criterion 12); resume only on a tap ("tap to
// continue"), never by itself. Ported from SB-T04's spikes/shared/pause.ts, measured on the iPhone 13 in Safari
// and Chrome, in a cross-origin frame and on itch.io (SB-T04 rounds 2 to 7).

export interface PauseHooks {
  /** Stop the game loop and silence the sound. */
  pause(): void;
  /** Called inside the user's tap: restart the loop and the sound (resume the AudioContext here). */
  resume(): void;
}

const OFFSCREEN_RATIO = 0.5;

export class PauseController {
  paused = false;
  private overlay: HTMLDivElement;

  constructor(
    watched: HTMLElement,
    private hooks: PauseHooks,
  ) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'sb-pause';
    this.overlay.innerHTML = '<div>Paused<br><small>tap to continue</small></div>';
    document.body.appendChild(this.overlay);
    // touchend is the gesture WebKit documents for lifting the audio restriction; mouseup covers the PC.
    // touchend is prevented so no copied mouse events follow it. Phaser tracks touches on the window and still
    // claims a pointer at this touchstart without seeing the prevented touchend: the resume hook must release
    // held pointers (SB-T04 round 5).
    const onTap = (e: Event) => {
      e.preventDefault();
      this.resume();
    };
    this.overlay.addEventListener('touchend', onTap);
    this.overlay.addEventListener('mouseup', onTap);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.pause();
    });
    window.addEventListener('pagehide', () => this.pause());
    window.addEventListener('blur', () => this.pause());

    if ('IntersectionObserver' in window) {
      // With no root, an observer inside a cross-origin iframe measures against the top page's viewport, so this
      // catches the iframe being scrolled out of a feed.
      const io = new IntersectionObserver(
        (entries) => {
          for (const en of entries) if (en.intersectionRatio < OFFSCREEN_RATIO) this.pause();
        },
        { threshold: [0, 0.25, 0.5, 0.75, 1] },
      );
      io.observe(watched);
    }
  }

  pause() {
    if (this.paused) return;
    this.paused = true;
    this.overlay.classList.add('on');
    this.hooks.pause();
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.overlay.classList.remove('on');
    this.hooks.resume();
  }
}
