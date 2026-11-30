# SB-T04 round 4: Safari, and clean PixiJS runs (~12 min)

**Why.** Every page in rounds 2 and 3 ran in **Chrome**: the files all carry Chrome's name. Tapping a link in the
chat probably opens your default browser. Safari is still unmeasured. PixiJS also has only one frame rate run on the
phone, and that one had panel taps in the middle of it. Chrome on the iPhone uses Safari's engine, so the numbers
should match, but that's what this round checks.

**Where to start.** As before. **Type or paste each address into Safari's address bar; don't tap the link.** Check
the panel's second line: it must say `iOS-Safari` (or `iOS-Chrome` in R3). Normal tabs are fine: the PC sends every
file fresh, so each load is a cold load.

**Each run:** open the address, tap 3 or 4 plates on the lower half of the belt, then don't touch anything (not even
the panel) until the top line ends with `SENT (auto)`, about 35 s.

| Row | Where | What to bring back |
|---|---|---|
| R1 | **Safari**: `192.168.10.18:4173/spikes/pixi/`, one run until SENT; pull down to reload, a second run. | Panel says iOS-Safari, and SENT twice? |
| R2 | **Safari**: `192.168.10.18:4173/spikes/phaser/`, two runs. | SENT twice? |
| R3 | **Chrome**: `192.168.10.18:4173/spikes/pixi/`, two runs, no panel taps. | SENT twice? |
| R4 | **Safari**: `192.168.10.18:4174/spikes/host/?page=phaser`. Tap a plate (loop starts). Scroll it out, Scroll back, tap Paused. Swipe to the Home Screen, come back, tap Paused. Then tap **Send results to PC**. | Silent while away, one tap brought it back? |
| R5 | | Anything odd. |

**Reply in one line**, e.g. `R1 yes · R2 yes · R3 yes · R4 yes · R5 nothing`.

## Results (2026-11-30)

User's reply: `R1 yes · R2 yes · R3 yes · R4 yes, it was silent. all good · R5 all good`. 7 files arrived; Safari's
user agent reads `Version/27.2` with the OS frozen at `iPhone OS 18_7` (the phone is on iOS 27.2.1, round 1), so the
iOS version must be read in Settings, never from the user agent. [V]

| Row | Came back (files) | Settles |
|---|---|---|
| R1 PixiJS, Safari | first frame 993, 255 ms; avg 59.83, 59.95 fps; min second 57, 59; frames 1794 in 29984 ms; callback gaps over 25 ms 111, 141; max gap 64, 38 ms | PixiJS passes in Safari |
| R2 Phaser, Safari | first frame 547, 153 ms; avg 59.91, 59.90; min second 59, 59; frames 1797 in 29996 ms; gaps over 25 ms 0, 0; max gap 25, 25 ms | Phaser passes in Safari |
| R3 PixiJS, Chrome, no panel taps | first frame 328, 173 ms; avg 59.91, 59.93; min second 59, 59; frames 1797 in 29994 ms; gaps over 25 ms 120, 119; max gap 37, 39 ms | PixiJS passes in Chrome; its 94 gaps in round 3 were not caused by the panel taps |
| R4 Phaser in the frame, Safari | scroll-out paused at ratio 0.41 (`offscreen`); Home Screen fired `visibilitychange hidden`, audio `suspended` 0.2 s later; on return Phaser resumed its AudioContext by itself (`running` at 13016 ms, before the tap at 14674 ms; `WebAudioSoundManager.js:415` `onFocus` calls `context.resume()`), the loop stayed silent (user) because the pause also paused every sound; one `touchend` resumed | pause, mute and one-tap resume work for Phaser in a cross-origin frame in Safari |
| R5 | "all good" | |

- First load after opening the browser reports the AudioContext as `interrupted`; a reload reports `suspended`. [V] R1 to R3 files
- "Gaps over 25 ms" counts the time between the panel's frame callbacks, measured after each library's render. PixiJS
  shows about 4 a second, Phaser almost none, yet both deliver the same frames (1794 to 1797 of about 1800 in 30 s), so
  PixiJS's are mostly a late callback followed by an early one (uneven work per frame), not lost frames. [V] counts;
  [I] the reading. The user saw no stutter in either.
