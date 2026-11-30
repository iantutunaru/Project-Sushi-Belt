# SB-T04 Phone library check: PixiJS against Phaser on the iPhone 13

**Model:** Opus, high effort. **Size:** 1 chat; ran 1. **Status:** done.
**Depends on:** SB-T01, SB-T02 (the iPhone facts). Runs beside SB-T03 (separate files). **Settles:** the rendering
library, picked by the user from measured numbers; the project's build setup is chosen with it.

## Goal

Build the same small test scene in PixiJS and in Phaser (current stable versions, read from npm at the start), and
measure both on the user's iPhone 13 in Safari and Chrome (SB-T01-Q30). The brief sets the bar: loads in about
15 s or less on a mid-range phone, steady frame rate in portrait (criterion 5), playable within about 3 s
(criterion 13), total download under about 5 MB (criterion 14), pauses and mutes when hidden (criterion 12).

## Done when

1. **Test scene, the same in both** under `spikes/pixi/` and `spikes/phaser/` (TypeScript, one bundler for both):
   a portrait stadium belt with 12 plates looping, 30 particles, tap a plate to fly it in an arc to a target, a
   looping sound, the Page Visibility API pausing the loop and muting the sound. Placeholder shapes only.
2. **Measured on the phone** over the local network from the dev machine (the PC's LAN address), and again as a
   production build: cold load time to first frame and to first tap accepted, frame rate in portrait over 30 s
   (an on-screen counter that only the spike shows), gzipped and raw download size of the production build, pause
   and mute when the tab is switched and when the page sits in an iframe that is scrolled out or hidden, and whether
   vibration works (per SB-T02's iPhone facts). Each number in a table with how it was taken. Also run the list
   "To measure on the phone in SB-T04" in `docs/research/iphone-web.md` (iOS and browser versions first: the phone
   may be on iOS 27; audio unlock gesture, ringer switch, events after lock and app switch). Size target: under 3 MB
   on the wire to the first level, under 5 MB in total (SB-T02-Q3, `docs/research/portal-size.md`).
3. **The PC browser** gets the same table for reference.
4. **Pick to the user** with the numbers and a recommendation; the user picks. Logged as `SB-T04-Qn`, and as an
   `SB-Qnn` line, since the library holds project-wide.
5. **Close** by the ticket rules; the spike folders stay as measured evidence or are removed, as the user decides.

## User steps

- Open the test pages on the iPhone 13 (Safari, then Chrome) and read out or screenshot the numbers.
- Pick the library.

## Decisions

| Id | Decision |
|---|---|
| SB-T04-Q1 | **Audio: each library's own way.** Phaser's built-in sound; PixiJS with the official `@pixi/sound` add-on (6.0.3), counted in PixiJS's download size. The test then shows how each copes with iPhone audio unlock and interruption, the code the game would ship. Not taken: one shared Web Audio module in both (fair on drawing only, silent on iOS audio). |
| SB-T04-Q2 | **Iframe tests: local cross-origin host page, plus one draft itch.io upload.** The host page embeds each spike from another port (another origin), with hide and scroll-out controls. A zip with both spikes behind a chooser page goes to a draft (unpublished) itch.io project that the user uploads and may delete after, to test itch.io's real iframe, its `allow` list and the fullscreen button now. Not taken: local only (itch.io rows would wait for SB-T11). |
| SB-T04-Q3 | **How the pick is judged, in order:** (1) hard bars on the iPhone, pass or fail: playable within about 3 s on Wi-Fi (production build), under 3 MB to the first level, pauses and mutes when hidden; (2) steady portrait frame rate: average at least 58 fps over 30 s on the 60 Hz screen, no single second under 50; (3) build speed for the one-week game (what is built in: scenes, tweens, particles, sound, scaling, input); (4) download size past the bar. |
| SB-T04-Q4 | **Build setup: Vite 8.4 (bundler and dev server), TypeScript 7.0 for type checks, npm, one root `package.json`** with each spike as its own page. Not taken: esbuild by hand, Parcel, webpack (more setup or slower, no gain for a small 2D game). |
| SB-T04-Q5 | **Library: Phaser 4.2.1.** Both passed every hard bar and the frame rate bar on the iPhone 13 (Safari 27.2, Chrome 158); Phaser has the steadier frame timing (0 to 23 callback gaps over 25 ms per 30 s against 94 to 141) and has tweens, scenes, particles, sound and scaling built in, which the one-week build needs. Not taken: PixiJS (0.21 MB gzip smaller, a renderer only: tweens, scenes, scaling and particles would be hand-written). |
| SB-T04-Q6 | **Spike folders: keep `spikes/` (both scenes, results, tools) until the stage close (SB-T13), which decides the cleanup.** The game gets its own page in SB-T06; the spikes stay out of the game's build. Not taken: keep only the Phaser scene now; remove `spikes/` at this ticket's close. |
| SB-T04-Q7 | **Close without chasing the PixiJS sound bug** (round 7): after an iOS interruption, `@pixi/sound`'s loop stays silent though its AudioContext runs again; recorded as a finding with its likely cause labelled [I]. It concerns the library not picked and would not change SB-T04-Q5. Not taken: one more phone round to log the instance's state and try a restart fallback. |

## Results

Versions read from npm on 2026-11-30: pixi.js 8.23.0, @pixi/sound 6.0.3, phaser 4.2.1, vite 8.4.0, typescript 7.0.2.
What is built: `spikes/shared/scene.ts` holds the scene's state (12 plates on a 1685 px stadium belt at 120 px/s,
30 particles, 450 ms arc flight), so both libraries draw exactly the same thing; each library does the drawing,
input, loop and its own sound (SB-T04-Q1). Both render at the device pixel ratio (3 on the iPhone 13), the worst
case for fill rate; `?dpr=2` lowers it. `spikes/shared/hud.ts` is the measurement panel; `spikes/shared/pause.ts`
pauses on `visibilitychange` hidden, `pagehide`, `blur`, and an IntersectionObserver ratio under 0.5, and resumes
only on a tap. `spikes/probe/` tests the audio unlock gesture with plain Web Audio; `spikes/host/` embeds a page in
a cross-origin iframe (other port). Sound: a 2 s placeholder WAV (88 KB, `tools/make_test_loop.py`; no ffmpeg on
the PC for mp3), the same file in both.

### Download size (production build, `node tools/build_size.mjs`, MB = 10^6 bytes)

| Page | What | Raw | Gzip -9 | Brotli 11 |
|---|---|---|---|---|
| PixiJS | static: HTML, entry chunk (PixiJS + @pixi/sound + spike), shared HUD, CSS, WAV | 0.378 | 0.110 | 0.094 |
| PixiJS | dynamic chunks it loaded on the PC (browserAll, init, canvasUtils, CanvasPool, getTexelRangeRects, RenderTargetSystem, WebGLRenderer) | 0.209 | 0.057 | 0.051 |
| PixiJS | **to first frame** (static + loaded dynamic) | **0.587** | **0.168** | **0.146** |
| PixiJS | not loaded (WebGPURenderer, CanvasRenderer, webworkerAll) | 0.078 | 0.023 | 0.021 |
| Phaser | **to first frame**: HTML, one chunk (Phaser + spike), shared HUD, CSS, WAV | **1.473** | **0.382** | **0.306** |

- Which PixiJS chunks load: the resource list the page sent from the built-in browser (Chromium 156) on the
  production build. [V] Phaser is one 1.37 MB chunk (0.355 MB gzip): its npm ESM build is pre-bundled, so unused
  parts are not shaken out. [V] `node_modules/phaser/package.json` exports `dist/phaser.esm.js`
- The WAV is counted gzipped above (20.6 KB); `vite preview` sent it uncompressed (88.5 KB on the wire), so on the
  wire each page is about 0.07 MB more. [V] resource list, `transferSize`
- Both pages are far under SB-Q13's 3 MB to the first level; the scene's own code is about 2 KB of it. [V]

### PC reference: load timings in headless Chrome (`tools/spike_timing.mjs`, 390x844 at dpr 3, cache off, localhost)

| Page | Build | First frame, ms from navigation (runs) | Sound loaded (ms) |
|---|---|---|---|
| PixiJS | production | 400, 403, 457 | 404, 408, 462 |
| Phaser | production | 357, 352, 392 | 300, 308, 332 |
| PixiJS | dev server | 328, 326 | 332, 329 |
| Phaser | dev server | 360, 350 | 364, 354 |
| PixiJS | production, unzipped itch.io zip in a nested folder | 351 | 356 |
| Phaser | production, unzipped itch.io zip in a nested folder | 293 | 296 |

- PixiJS's production page is slower than its dev page: after the entry chunk it fetches its renderer chunks in a
  second step (a waterfall); on a phone network each step adds a round trip. [V] timings above; [I] the cause,
  from the resource list
- The built-in browser pane, while hidden, showed Phaser's first frame at 3300 ms against PixiJS's 164 ms; headless
  Chrome does not repeat it, so it is the hidden pane throttling Phaser's start, not Phaser. [V] both runs above
- The built-in browser shows 170 fps when visible: the PC's screen refreshes at about 170 Hz, so the 58 fps bar
  (SB-T04-Q3) is a phone measure only. [V] panel reading

### Phone and PC browser rounds

Round 1 (`docs/sessions/SB-T04-r1.md`, results there): iOS 27.2.1; Chrome 158 on the iPhone, production build,
first frame PixiJS 1154 and 349 ms, Phaser 218 and 732 ms (screenshots); dev server PixiJS 527 to 717 ms, Phaser
1106 to 1193 ms; desktop Chrome 158 PixiJS 95 to 529 ms, Phaser 118 to 340 ms. No 30 s frame rate run finished and
Safari was not used: those rows are round 3. The panel now sends by itself after a finished run, and its vibrate
check tests for a function (Phaser assigns `navigator.vibrate` itself).

Checklists: `docs/sessions/SB-T04-r1.md` (frame rate, load, sound, vibration; the PC browser row), `SB-T04-r2.md`
(iframe, interruptions, audio unlock, ringer switch). A third round, the draft itch.io upload (SB-T04-Q2), follows:
`python tools/itch_zip.py` writes `dist-itch/sb-t04-spikes.zip` (0.55 MB, checked from a nested folder).

Rounds 2 to 4: results in `docs/sessions/SB-T04-r2.md`, `-r3.md`, `-r4.md`; raw files in `spikes/results/`.

### Side by side, in the judging order of SB-T04-Q3 (iPhone 13, iOS 27.2.1, Safari 27.2 and Chrome 158, Wi-Fi)

| | PixiJS 8.23 + @pixi/sound | Phaser 4.2.1 |
|---|---|---|
| 1. First frame, production build (playable bar about 3 s) | Safari 993, 255 ms; Chrome 1154, 349, 396, 328, 173 ms | Safari 547, 153 ms; Chrome 218, 732, 373, 181, 209, 224 ms |
| 1. Download to first frame, gzip (bar 3 MB) | 0.168 MB (two steps: entry, then renderer chunks) | 0.382 MB (one file) |
| 1. Pause and mute when hidden, one-tap resume | pass: Chrome, cross-origin frame (log); top page | pass: Safari, cross-origin frame (log); Chrome (user) |
| 2. Frame rate, 30 s runs (bar avg 58, no second under 50) | avg 59.83 to 59.95, min second 56 to 59 (5 runs) | avg 59.90 to 60.01, min second 59 to 60 (6 runs) |
| 2. Frame timing: callback gaps over 25 ms per 30 s; max gap | 94 to 141; 37 to 96 ms | 0 to 23; 25 to 28 ms |
| 3. Built in (what the game needs) | renderer, scene graph, input, asset loader, ticker; sound is the add-on; no tweens, game scenes, particles emitter or scale manager [V] `node_modules/pixi.js/lib` | tweens, scenes, particles, sound, scale, loader, input, cameras, time events [V] `node_modules/phaser/src` |
| 4. Size past the bar | 0.21 MB gzip smaller | |
| PC, desktop Chrome 158 | 95 to 529 ms; 170 fps, 0 gaps | 118 to 340 ms; 170 fps, 0 gaps |

- Both pass every hard bar (level 1) and the frame rate bar (level 2). Phaser's frame timing is steadier; both
  deliver the same number of frames. [V]
- Same on both: vibrate is missing on iOS (Safari and Chrome) [V]; the ringer switch silences Web Audio [V]; any
  first `pointerup`, `touchend` or `click` unlocks it [V]/user; `pagehide` never fired on Home Screen, lock or tab switch [V].

### Rounds 5 to 7: itch.io, and resuming after an interruption

Results in `docs/sessions/SB-T04-r5.md`, `-r6.md`, `-r7.md`.
- itch.io draft (round 5): the production zip runs from itch.io's CDN; PC first frame 1453 ms, 170 fps, the fullscreen
  button fills the screen; iPhone: the game fills the browser window from the start, itch.io's fullscreen button does
  nothing, Phaser 59.84 fps (min second 58) inside itch.io's frame, a touch unlocks audio there; leaving took two back
  steps in iOS Chrome. itch.io's option names are recorded in the round 5 file (for SB-T12). [V]
- **Bug found and fixed (Phaser):** after "tap to continue", plates ignored taps on the iPhone. Phaser tracks touches
  on the window with one touch pointer by default; the tap on the Paused screen claimed it at `touchstart`, and the
  prevented `touchend` never released it (`node_modules/phaser/src/input/touch/TouchManager.js:300`). Fix in the
  spike: Phaser's resume calls `Pointer.reset()` on every held touch pointer (`spikes/phaser/main.ts`). Checked with
  real touch events (`tools/touch_resume_check.mjs`) and on the phone in Safari and Chrome (rounds 6, 7). [V]
  **SB-T06 must do the same** for any pause screen over the game.
- **PixiJS sound after an interruption:** after Home Screen or lock, `@pixi/sound` 6.0.3's loop stays silent although
  the tap counts as a user gesture and the AudioContext is `running` again (round 7, Safari and Chrome). [V] Likely
  cause: the iOS interruption ends the playing instance, so `resumeAll()` has nothing to restart. [I] Not chased
  (SB-T04-Q7). Phaser brought sound and taps back in all 6 interruption tests. [V]
- Frame timing gaps moved with the conditions (Phaser 155 inside itch.io's frame against 0 to 23 locally), so
  "steadier timing" is a weak reason for SB-T04-Q5; the build-speed reason stands on its own. [V]

## Run log

- Chat 1 (2026-11-30, Opus, high): question round Q1 to Q4; spikes, probe, host page, size and timing tools built
  and checked on the PC; npm install failed once on a network reset during Phaser's 112 MB unpacked download and
  went through from the npm cache on the retry. Seven guided rounds with the user (r1 to r7: iPhone in Safari and
  Chrome, the PC browser, the cross-origin frame, a draft itch.io upload); two fix rounds (auto-send after a 30 s run;
  the Phaser held-touch fix, with a wrong first attempt in round 6 that cost PixiJS its sound, undone in round 7).
  Pick SB-T04-Q5 (Phaser), SB-Q14, SB-Q15. Peak context: not measured in this chat (SB-T05's usage tool reads it
  from the transcript). Helpers: none (no subagents).

## Handoff

Done. Open items, each with its place:
- SB-T06 builds the core loop on Phaser 4.2.1 with Vite 8.4 and TypeScript 7.0 (`package.json`, `vite.config.ts`,
  `tsconfig.json` are already in the repo; the game gets its own page, the spikes stay out of its build). Carry over:
  the pause rules in `spikes/shared/pause.ts` (pause on `visibilitychange`, `blur`, scroll-out under 0.5; resume only
  on a tap) and the held-touch release in `spikes/phaser/main.ts`; keep Phaser's sound paused while the game is paused
  (Phaser resumes its AudioContext on focus by itself, round 4).
- The draft itch.io project is the user's to delete when they like.
- `spikes/` stays until the stage close (SB-T04-Q6); the test servers are in `.claude/launch.json`.
- Unknowns left for later tickets: Safari storage in itch.io's frame (SB-T12 list in `docs/research/itchio-html5.md`);
  the switch haptic (felt once, not separated from the Vibrate tap; haptics are optional polish).
