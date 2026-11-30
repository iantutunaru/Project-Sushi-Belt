# SB-T04 round 6: after the pause, do plates take taps again (~5 min)

**Why.** In round 5, after the Home Screen pause, Phaser's plates stopped responding to taps. The cause is found and
fixed (the Paused screen held on to Phaser's touch). This checks the fix on the iPhone, and that the loop still comes
back with one tap. It runs on the PC's test pages: the bug was in the game code, not in itch.io.

**Where to start.** As before. Type each address into the browser's address bar.

| Row | Where | What to bring back |
|---|---|---|
| R1 | **Chrome**: `192.168.10.18:4174/spikes/host/?page=phaser`. Tap a plate (loop starts). Swipe to the Home Screen, wait 5 s, come back, tap Paused once. Then tap 3 plates. | Did the loop come back, and did the 3 plates fly? |
| R2 | **Safari**: the same address and steps. | Loop back, plates fly? |
| R3 | **Chrome**: `192.168.10.18:4174/spikes/host/?page=pixi`, the same steps. | Loop back, plates fly? |
| R4 | | Anything odd. |

**Reply in one line**, e.g. `R1 yes yes · R2 yes yes · R3 yes yes · R4 nothing`.

## Results (2026-11-30)

User's reply: `R1 pass · R2 pass · R3 pass but sound didn't come back · R4 just R3`. No files were sent (none asked).

| Row | Came back | Settles | Still unknown |
|---|---|---|---|
| R1 Phaser, Chrome, frame | loop back, plates fly | the touch fix works for Phaser in iOS Chrome | |
| R2 Phaser, Safari, frame | loop back, plates fly | same in Safari | |
| R3 PixiJS, Chrome, frame | plates fly, **sound did not come back** | the round 6 Paused screen broke PixiJS's sound on resume; in round 2 (touchend prevented) it came back | why: likely the prevented `touchstart` stops iOS treating the `touchend` as a user gesture, so `AudioContext.resume()` is refused [I]; Phaser restarts its own context on return without a gesture (round 4 log), which would hide this for Phaser |

Change after this round: the Paused screen is back to round 2's handling (prevent `touchend`, logged with
`navigator.userActivation.isActive`); Phaser's resume keeps releasing held touch pointers, which alone fixes the stuck
touch (`tools/touch_resume_check.mjs`: Phaser 1,1,1,1 twice, PixiJS 1,1,1,1). Both spikes log the AudioContext state
before and after resume. Phone check: round 7.
