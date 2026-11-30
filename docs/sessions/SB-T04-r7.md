# SB-T04 round 7: sound and taps after the pause, both libraries (~8 min)

**Why.** Round 6 fixed the plates for Phaser but PixiJS lost its sound after the pause. The Paused screen is back to
the version that kept PixiJS's sound in round 2, and Phaser keeps its new fix. The pages now log whether the browser
counted your tap on Paused as a real tap, so **tap Send at the end of each row** this time.

**Where to start.** As before. Type each address into the address bar.

| Row | Where | What to bring back |
|---|---|---|
| R1 | **Chrome**: `192.168.10.18:4174/spikes/host/?page=pixi`. Tap a plate (loop starts). Swipe to the Home Screen, wait 5 s, come back, tap Paused once. Tap 3 plates. Tap **Send results to PC**. | Loop back? Plates fly? |
| R2 | **Chrome**: `192.168.10.18:4174/spikes/host/?page=phaser`, the same steps, then Send. | Loop back? Plates fly? |
| R3 | **Safari**: `192.168.10.18:4174/spikes/host/?page=pixi`, the same steps, then Send. | Loop back? Plates fly? |
| R4 | **Safari**: `192.168.10.18:4174/spikes/host/?page=phaser`, the same steps, then Send. | Loop back? Plates fly? |
| R5 | | Anything odd. |

**Reply in one line**, e.g. `R1 yes yes · R2 yes yes · R3 yes yes · R4 yes yes · R5 nothing`.

## Results (2026-11-30, the user's reply and 4 files)

User's reply: `R1 no sound · R2 sound · R3 no sound · R4 sound · R5 just the pixi`. Plates flew in every row (no report
otherwise; the Phaser touch fix holds).

| Row | Log (ms from load) | Settles |
|---|---|---|
| R1 PixiJS, Chrome | 6636 audio `interrupted`, 6795 `blur` (PAUSE), 6796 hidden; 9151 `focus`, 9162 audio `running` (before any tap), 9163 visible; 9847 tap, `userActivation.isActive=true`, RESUME; 10148 context `running` | PixiJS: the context runs again, the loop stays silent |
| R2 Phaser, Chrome | 4757 `interrupted`, 4912 `blur` (PAUSE); 7027 `focus`, 7374 `running`; 7698 tap, `isActive=true`, RESUME; 8005 `running` | Phaser: sound back |
| R3 PixiJS, Safari | 6114 `blur` (PAUSE), 6130 `interrupted`; 9429 `focus`, 9541 `suspended`; 10046 tap, `isActive=true`, RESUME, 10051 `running` | PixiJS: context runs, loop silent |
| R4 Phaser, Safari | 3078 `blur` (PAUSE), 3223 `interrupted`; 6330 `focus`, 6607 `running`; 7117 tap, `isActive=true`, RESUME | Phaser: sound back |

- The round 6 hypothesis is **wrong**: the tap on Paused counts as a user gesture (`isActive=true` in all 4), and the
  PixiJS AudioContext is `running` after it. What stays silent is `@pixi/sound`'s loop, not the context. [V]
- In round 2 (PixiJS, Chrome, loop came back) the page paused first and the context went `suspended`, never
  `interrupted`; here iOS marked the context `interrupted` around the page's own pause. [V] round 2 and 7 logs
- Likely cause: the iOS interruption ends `@pixi/sound`'s playing instance, so its `resumeAll()` has nothing to
  restart. [I] Not confirmed: needs the instance's state logged, one more round.
- `@pixi/sound`'s own focus handling also un-pauses the library on `focus` (`WebAudioContext.onFocus`), before the
  game's tap, overriding the game's `pauseAll()`; the PixiJS context went `running` at 9162 ms while Paused showed. [V]
  `node_modules/@pixi/sound/lib/webaudio/WebAudioContext.mjs`, R1 log
- Phaser came back in all 6 interruption tests of rounds 4, 6 and 7. [V]
