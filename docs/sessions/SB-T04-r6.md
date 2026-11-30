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

## Results

(filled in after the round)
