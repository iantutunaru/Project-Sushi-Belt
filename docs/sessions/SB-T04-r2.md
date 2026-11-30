# SB-T04 round 2: pausing in an iframe, interruptions, and the audio unlock (~15 min)

**Why.** On a game portal or itch.io, the game sits in a frame inside someone else's page. It must go quiet and
pause when it's scrolled away, hidden, or when you leave the browser or lock the phone, and come back after one
tap. This round checks that for both libraries. It also checks which kind of tap lets a web page start sound on
the iPhone, and what happens with the ringer switch off. It can follow round 3 straight away.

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

## Results (2026-11-30)

User's reply: R1 to R4 "all worked as expected", R5 "all the same", R6 "all three beeped", R7 "all beeped", R8 "no
sounds while ringer is off". As in round 3, every file came from **Chrome on the iPhone** (`CriOS/158.0.8127.35`),
not Safari.

| Row | Came back | Settles | Still unknown |
|---|---|---|---|
| R1 to R4 (PixiJS in the cross-origin frame, file 17-41-30) | log: tapping a host button fired `blur` in the frame (paused); scroll-out took the intersection ratio to 0; Hide (display:none) paused by ratio 0 (`offscreen`); Home Screen, lock and tab switch each fired `visibilitychange hidden` (paused, audio `suspended` within about 1 s); every return needed one tap (`touchend`) and audio went back to `running` within 0.2 s | pause, mute and one-tap resume work in a cross-origin frame in iOS Chrome, by the events the design expected | Safari; `pagehide` never fired on these interruptions |
| R5 (Phaser in the frame, Chrome) | "all the same"; **no file arrived** | user saw the same behaviour | Phaser's event log |
| R6 (probe, top page) | all three beeped; files show fresh-load unlocks by `pointerup` (created=true, running) and `click` (created=true, running); `touchend` from the user's report only | in iOS Chrome 158 a first `pointerup`, `touchend` or `click` each unlocks Web Audio | |
| R7 (probe in the frame) | all beeped (user); **no file arrived** | a tap inside the cross-origin frame unlocks its audio (user report) | |
| R8 (ringer off) | file 17-44-26: AudioContext `running`, beep **not heard** | the ringer switch silences Web Audio with the default audio session in iOS Chrome | |

Facts learned (iOS Chrome 158 on iOS 27.2.1, from file 17-41-30 and the probe files): `blur` fires inside a
cross-origin frame when the user taps the host page; `visibilitychange` reaches the frame on Home Screen, lock and tab
switch (so WebKit bug 307112's fix is in this build or not needed here) [V]; `pagehide` did not fire for any of them [V].
