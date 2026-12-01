# SB-T18 Frame stalls on the phone

**Model:** Fable, high effort, because the cause is not known and shows only on the iPhone, so there is no known
method yet: the measurement has to be planned before anything is fixed (the user's call, SB-T15-Q24: "we need its
critical thinking/planning skills"). **Size:** 1 to 2 chats.
**Depends on:** SB-T15 (the sprites in the game, the frame-rate logging in rounds). **Settles:** what makes the game's
own step stall on the iPhone 13, fixed if it is in the game, and SB-T04's bar met on a whole first visit, or the cause
shown to be outside the game, with the numbers. Runs before SB-T17, while the board is still simple (SB-T15-Q24).

## Goal

Find what stalls the game's step on the phone and fix it. SB-T15 measured a narrow miss of SB-T04's bar (average at
least 58, no second under 50) and showed that nearly every dropped frame comes with a slow step of the game's own, but
not which part of the step is slow.

## Facts this ticket rests on

- **Round 3 of SB-T15** (`docs/sessions/SB-T15-r3.md`, its Results; file
  `docs/sessions/events/2026-12-01T16-28-26_t15r3_iOS-Chrome-158.0.8127.35.json`, read with `python tools/fps_read.py`):
  a first visit from level 1 to 15 on the iPhone 13, iOS Chrome 158, 10.2 min. Average 58.2, worst second 48 (once, on
  level 4, a window where one touch took 153 ms to handle; every other second 51 or more); the first 30 s of 9 of 14
  levels at 57.5 to 57.9; every whole level from level 8 on meets the bar; no downward trend over the 10 minutes. 764
  frames over 34 ms, 739 of them with a step of 10 ms or more, 430 within reach of a touch. The step averages 3.1 to 4.2
  ms per 10 s window; its longest per window 29 to 93 ms. The phone a bit warm after it.
- **Round 2 of SB-T15** (`docs/sessions/SB-T15-r2.md`): average 58.4, worst second 51, the phone cool after 10.6 min;
  the long frames tracked the taps (r 0.76 over 64 windows), the two windows with no tap ran at 60.0 with none.
- **Headless** (SB-T15 chat 4, `tools/frame_trace.mjs`, Chrome at iPhone size, CPU slowed 1x, 4x and 6x, a Chrome
  trace): no frame over 34 ms at any slowdown, Phaser's step p99 5.8 ms at 6x, garbage collection 0.4% of the time; in
  20 s 8 texture uploads (the door badge's text) and 2 shader links; a touch's handling 1.2 ms median at 6x. So the
  stall does not reproduce on the PC.
- **What the page measures today** (`src/main.ts`, the `if (round)` block; `src/platform/frameRate.ts`): per frame the
  time from Phaser's `PRE_STEP` to `POST_RENDER` (logic and drawing together, `SLOW_STEP_MS` 10), per touch its handling
  from the window's capture to its bubble phase; one `fps` event per 10 s with the per-second rates, frames over 34 ms,
  the longest gap, touches, how many long frames came near a touch or with a slow step, the step's average and longest.
- **Not measured, lost in round 3:** R2's still part (20 s untouched on level 12, then playing): no events file came
  back for R2, R3 or R5; why is not known (asked, no answer before the close).
- Chat 2 of SB-T15 already removed one cause of heat and slow frames: Phaser 4 rebuilt every Graphics object's
  triangles each frame; every shape that does not change each frame is baked into a texture (`src/view/sketch.ts`).

**Leads, not facts** (each to be measured before it is believed): JavaScriptCore's garbage collection on iOS; a Text
object redrawn and uploaded to the graphics chip (texture uploads were seen headless); the WebGL calls in the drawing
half waiting on the graphics chip; work started by a tap (tweens, objects made and destroyed).

## Done when

1. **The step split, planned first:** the page logs, for each slow step in a round, its parts (at least the logic half
   `PRE_STEP` to `PRE_RENDER` against the drawing half `PRE_RENDER` to `POST_RENDER`, texture uploads and objects made
   in that frame, the time since the last touch, the scene) without slowing a normal run; checked headless.
2. **A phone round** (at most two in a chat, ticket rule 8): a first visit through several levels, the still part on
   level 12 with the round address checked on the phone before it starts, the phone's heat.
3. **The cause named from the numbers** and fixed if it is in the game, then measured again on the phone against
   SB-T04's bar; or, if it is the browser's or the phone's, shown with the numbers and recorded for SB-T16 and SB-T11.
4. **Checks, docs, close:** `npm test`, `npm run typecheck`, `node tools/play_check.mjs` against `npm run preview`;
   `src/README.md` (frame rate); close by the ticket rules.

## User steps

- One or two phone rounds of about 10 minutes, the page sending its numbers.

## Decisions

| Id | Decision |
|---|---|

## Run log

- **Chat 1** (2026-12-01, Fable high, peak context about 310k, no helpers): read round 3's file, the board's views and
  Phaser 4.2.1's renderer; planned and built the step split (Done when 1); wrote round 1's checklist. Not played yet.
  - **Read, as facts.** Round 3: about 1.7 frames over 34 ms per tap (level 7: 28 taps, 54 long frames; level 13: 53
    taps, 88), and a window's longest step sits at 60 to 75 ms on 13 of 14 levels. The phone's clock ticks in whole
    ms (round 3's file holds no fraction). The phone's step averages 3.1 to 4.2 ms; the PC's, headless, 0.39 ms.
    The code: every core event (`plateSent`, `plateLanded`, `plateAdded` every 2 s, ...) sets `dirty`, and the next
    frame redraws **every** order bubble (`CustomersView.refresh`): per spot two renders to clear its two off-screen
    textures, then up to two more to draw them, and its icons destroyed and made again. Measured headless on a
    play-through: a frame with a core event does 5 to 9 renders into textures (38 of 47 such frames), about 19
    framebuffer binds and 16 buffer uploads; 302 renders into textures in 70 s of levels. Phaser makes no
    synchronous WebGL call in a normal frame (`checkFramebufferStatus` only when a framebuffer is made,
    `getProgramParameter` when a shader is linked: 39 calls, 212 ms on the PC over one play-through); it uploads each
    batch with `bufferSubData` at offset 0 of one buffer sized for 16384 quads; mipmaps are regenerated only for
    power-of-two textures, which the bubbles' are not (WebGL 1).
  - **Leads, still not facts on the phone:** the renders into off-screen textures on every core event (the frequency
    fits: about 2 core events per tap); the repeated uploads into one large vertex buffer; shader links; Text
    redraws (too rare for 1.5 long frames a second: about 100 in a whole play-through); the browser stopping the
    script (garbage collection, scheduling).
  - **Built.** `src/platform/frameProbe.ts` (pure, tested) and `src/platform/probeHooks.ts`: in a round, every WebGL
    function is wrapped before Phaser builds its renderer (count and ms by name), and per frame the page records the
    logic and drawing halves, the level scene's parts (`probe.lap` in `LevelScene.update`: core, redraw, views), the
    renders into textures and Text redraws (count and ms), objects made and gone, the core's events, the time since
    the last touch, the scene. A frame with a gap of 25 ms or more, a step of 8 ms or more, a render into a texture,
    a Text redraw or a core event is one line; every 10 s one line sums all frames. Lines go to
    `docs/sessions/frames/<load>_<round>_<browser>.jsonl` (new `frames` kind in `vite.config.ts`), read by
    `tools/frame_read.py`. The file's head holds a plain JavaScript speed test and the clock's step. The status line
    shows `frames N`, the lines the PC has taken. Two experiment switches, link parameter `x`: `lean` (a bubble is
    redrawn only when what it shows changed, one render instead of two) and `batch` (Phaser's batch at 512 quads).
    Without `x` the game is as shipped; without `round` the probe is off.
  - **Checked headless** (preview build, port 4177): `node tools/play_check.mjs` in a round passes as shipped and with
    `x=lean`; the frames files arrive and read; `x=lean` cuts the renders into textures in a level from 302 to 67 on
    the same play-through; the probe's cost under 0.1 ms a frame (step 0.39 ms with it; SB-T15 measured 0.29 ms
    without, another tool). `npm test` 118 pass, typecheck clean. **Not checked by eye:** the bubbles under `x=lean`
    (round 1's R3 asks the user).
  - `tools/frame_trace.mjs` did not run against a round link (its frame list came back empty); not looked into,
    `play_check.mjs` was used instead.

  - **Round 1 played and read in the same chat** (`docs/sessions/SB-T18-r1.md`, its Results): every row's files came
    back. **The cause named:** the order bubbles' redraw on every core event, about 12 renders into off-screen
    textures a frame at about 1.2 ms of script each on the phone (a slow step 22.0 ms, 17.0 ms of it there, 1.3 ms
    inside WebGL calls); slow with no touch too (the still part); `x=lean` cuts the long frames on level 12 from 0.92
    to 0.34 a second; `x=batch` changes nothing; the phone cool. The probe did not change the picture (R1 against
    round 3). Not fixed yet.

## Handoff

**Done:** Done when 1 and 2, and the first half of 3: the cause is named from round 1's numbers
(`docs/sessions/SB-T18-r1.md`, Results). It is in the game.

**Left:** the fix, round 2, docs, close.
- **The fix (recommended, not built):** order bubbles that need no render into a texture during play: the bubble baked
  once per order size and spot scale at the scene's start (as the chef's bubble is, `bakeTexture`), the icons kept and
  shown, hidden or dimmed, the tick one baked image per icon; `CustomersView.refresh` then only sets textures and
  visibility, and only for a spot whose content changed. `x=lean` is the proof, not the fix: it leaves 21 ms steps
  on every frame where a bubble really changes (R3: 15 of them in 53 s). The look does not change, so no question
  for the user. Then look at what else renders into a texture or redraws a Graphics on a core event: the door badge
  (`Sketch` and a Text), the top bar's fill meter (a live Graphics redrawn on every core event).
- **After the fix:** remove or keep the switches (`lean` goes with the fix; `batch` proved nothing and can go), the
  play check, then **round 2**: a whole first visit, levels 1 to 15, against SB-T04's bar, with the frames files
  (target: no slow step on a tap or a plate landing). Check the bubbles by eye on a screenshot first.
- **Open, for the close or for SB-T16 and SB-T11:** about 0.17 long frames a second on a tap with a fast step (time
  outside the game's step, R3); the phone's plain script speed (number loop 75 to 80 ms against 3.3 to 3.6 ms on the
  PC), cause not known.

**Gotchas:**
- The round needs a preview server started **after** this chat's `vite.config.ts` change: the older ones on 4173 and
  4174 would write the frames into `spikes/results/`. This chat's runs on **4177** (launch entry `preview-4175`; the
  app moved it to 4177). If nothing listens on 4177, start `preview-4175` again and put its port into the checklist's
  links before the user plays.
- The checklist was written in round 3's format without loading the `guided-session` skill (the chat was past its
  quiet zone); load it before reading the results.
- `frame_read.py`'s "redraw without texture renders" can read below zero on frames where a scene is built (its
  renders happen outside the redraw); read it on the slow steps of play.
- A Browser pane tab left on a `round=` link keeps sending files; this chat's headless files are deleted.

**Start line:** **Model:** Fable, high effort.

```
Read docs/tickets/SB-T18-frame-stalls.md and do ticket SB-T18.
```
