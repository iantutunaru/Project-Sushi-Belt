# SB-T04 round 2: pausing in an iframe, interruptions, and the audio unlock (~15 min)

**Why.** On a game portal or itch.io, the game sits in a frame inside someone else's page. It must go quiet and
pause when it's scrolled away, hidden, or when you leave the browser or lock the phone, and come back after one
tap. This round checks that for both libraries. It also checks which kind of tap lets a web page start sound on
the iPhone, and what happens with the ringer switch off. It can follow round 1 straight away.

**Where to start.** As in round 1 (same Wi-Fi, Low Power Mode off, ringer on, volume about half). Use normal tabs,
not Private ones. The page at `:4174` is a stand-in for a portal: the game runs in a frame in the middle, with
buttons on top.

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: `http://192.168.10.18:4174/spikes/host/?page=pixi`. Tap a plate in the frame (the loop starts). Tap **Scroll it out**, wait 3 s, tap **Scroll back**. | While it was out of view: did the loop go silent, and is **Paused** showing now? |
| R2 | Same page: tap **Paused** to continue (the loop comes back). Tap **Hide (display:none)**, wait 3 s, tap **Show**. | Silent while hidden, and Paused showing after? |
| R3 | Same page, loop playing: swipe up to the Home Screen, wait 5 s, go back to Safari, tap **Paused** once. | Silent while away? Did **one** tap bring the loop back? |
| R4 | Same page, loop playing: lock the phone, wait 5 s, unlock, tap Paused once. Then open Safari's tab overview, switch to another tab and back, tap Paused once. Then tap **Send results to PC** in the frame's panel. | Did one tap bring the loop back each time? |
| R5 | **Chrome**: `http://192.168.10.18:4174/spikes/host/?page=phaser`. Do R1 to R4 again quickly, then Send. | Anything different from the Safari rows. |
| R6 | Safari: `http://192.168.10.18:4173/spikes/probe/`. Tap **Unlock on pointerup**: beep? Tap **Reload page**, tap **Unlock on touchend**: beep? Reload, tap **Unlock on click**: beep? Then Send. | Which of the three beeped. |
| R7 | Safari: `http://192.168.10.18:4174/spikes/host/?page=probe`. The same three tests inside the frame (Reload page between them), then Send. | Which of the three beeped. |
| R8 | Turn the **ringer switch off**. On `http://192.168.10.18:4173/spikes/probe/` tap Reload page, then **Unlock on touchend**. Set **ringer off** to yes and **heard loop** to yes or no (meaning: heard the beep). Send. Turn the ringer back on. | Beep heard with the ringer off? Anything odd in any row. |

**Reply in one line**, e.g. `R1 silent, paused · R2 yes · R3 yes, yes · R4 yes · R5 same · R6 touchend, click · R7 ... · R8 no beep`.

## Results

(filled in after the round)
