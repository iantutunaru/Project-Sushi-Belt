# SB-T04 round 3: the rows round 1 missed (~15 min)

**Why.** Round 1 gave the load times in Chrome, but no frame rate (no page ran its full 30 seconds) and nothing from
Safari. The pages now **send their results by themselves** when the 30 s run ends, so each run is: open, tap, wait.

**Where to start.** As before: same Wi-Fi as the PC, Low Power Mode off, ringer on, volume about half.

**How each run goes.** Open the address. Tap 3 or 4 plates on the **lower half** of the belt (the panel covers the
top; a tapped plate flies up). Then leave the phone alone until the top line ends with **`SENT (auto)`**, about
35 seconds after the page opens. No screenshot is needed unless the top line says `NOT SENT` or `SEND FAILED`.

| Row | Where | What to bring back |
|---|---|---|
| R1 | **Safari**, new **Private** tab: `http://192.168.10.18:4173/spikes/pixi/`, one run until SENT. Close the tab, a new Private tab, the same address, a second run. | Did the loop sound play after your first tap? (yes or no) |
| R2 | Safari Private: `http://192.168.10.18:4173/spikes/phaser/`, two runs as in R1. | Loop played? |
| R3 | **Chrome** Incognito: `http://192.168.10.18:4173/spikes/pixi/`, two runs. | Loop played? |
| R4 | Chrome Incognito: `http://192.168.10.18:4173/spikes/phaser/`, two runs. | Loop played? |
| R5 | Safari, normal tab, `http://192.168.10.18:4173/spikes/pixi/`. Tap **Vibrate** once, wait 2 s. Then tap the **switch** once. | Felt anything on Vibrate? Felt anything on the switch? (two answers) |
| R6 | | Anything odd: stutter, a pause screen you didn't cause, sound glitches, a page that never said SENT. |

**Reply in one line**, e.g. `R1 yes · R2 yes · R3 yes · R4 no · R5 vibrate no, switch yes · R6 nothing`.

Round 2 (`SB-T04-r2.md`: the frame, Home Screen, lock, audio unlock and ringer switch) can follow straight after.

## Results (2026-11-30)

User's reply: `R1 yes · R2 yes · R3 yes · R4 yes · R5 yes · R6 all good`. The files in `spikes/results/` show **every
phone page ran in Chrome** (user agent `CriOS/158.0.8127.35` in all 12 phone files); none came from Safari. Links
tapped in the chat likely open in the phone's default browser. [I]

| Row | Came back (files) | Settles | Still unknown |
|---|---|---|---|
| R1, R3 (PixiJS runs) | loop played (user); **no file arrived** from any PixiJS Private or Incognito run | | PixiJS 30 s runs on the phone; why they did not send |
| R2, R4 (Phaser runs, Chrome) | 4 auto-sent runs: avg 60.01, 59.92, 59.93, 59.92 fps; min second 60, 59, 59, 59; gaps over 25 ms 3, 9, 6, 23; max gap 26 to 28 ms; first frame 373, 181, 209, 224 ms | Phaser passes the frame rate bar in iOS Chrome with margin | Safari |
| R5 (PixiJS page, Chrome normal tab, one auto-sent run) | avg 59.83, min second 56, gaps over 25 ms 94, max gap 96 ms; Vibrate tapped (`navigator.vibrate missing`), switch toggled; felt vibrate: yes | no vibrate API on iOS Chrome; a haptic was felt, and the switch is the only source the page has [I] | whether PixiJS's hitches are its own or came from tapping the panel during the run |
| R6 | "all good" | | |
| PC (not asked; desktop Chrome 158, auto-sent) | PixiJS 169.96 and 170.00 fps, Phaser 169.99 and 170.03; 0 gaps over 25 ms in all four | PC row for frame rate (170 Hz screen) | |
