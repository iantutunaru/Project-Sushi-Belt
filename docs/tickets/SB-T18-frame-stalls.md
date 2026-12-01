# SB-T18 Frame stalls on the phone

**Model:** Opus, high effort, for chat 3 (the question on the door count and the close; chat 2's recommendation,
the cause being found and fixed). Chats 1 and 2: Fable, high effort, because the cause was not known and shows only on the iPhone, so there was no known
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

- **Chat 2** (2026-12-01, Fable high, peak context about 290k; helper: the round-checker, two runs, 139k and 36k tokens): the fix built and
  checked headless, the look measured unchanged, round 2's checklist written. Not played yet.
  - **Built (Done when 3, the fix).** `src/view/CustomersView.ts`: no render into a texture on a core event. The
    bubbles are baked when the scene starts, one per order size the level has, for a seat and for the door
    (`bubble:seat:<n>`, `bubble:door:<n>`), the tick once (`tick`, shown scaled at the door); a spot keeps its bubble,
    icon and tick images and `refresh` only switches texture, place, alpha and visibility, and only for a spot whose
    order or delivered dishes changed (compared without making a string). The door count's pill is a baked texture
    per width in whole design pixels (`doorBadge:<w>`), baked the first time a width shows in a scene.
    `src/view/HudView.ts`: the belt meter is baked images, one per belt spot and a frame, that switch texture; it was
    a live Graphics, cleared and drawn again on every core event and rebuilt by Phaser every frame. The switches
    `x=lean` and `x=batch` are removed with the link parameter `x`. Left as they are: the wall behind the board (a
    live Graphics of three rectangles; a full-screen texture would cost more memory than it saves time) and the
    bakes at each scene start (the scene's start is not play).
  - **Measured headless** (preview build, port 4175, `node tools/play_check.mjs` in a round, the frames files read
    and deleted): 79 renders into textures in 80 s of levels on one play-through (as shipped 302, with `x=lean` 67).
    Of the frames with a core event, one holds a render (the door count's pill at a new width, at
    `customerLeft,customerSeated`); every other render is at a scene's start (18 to 30 in one frame) or when a panel
    opens (1 to 6: the kit's buttons). A tap's and a landing's frames hold none.
  - **The look, measured** (`tools/board_shot.mjs`, `tools/board_diff.py`, new): the opening boards of levels 12 and
    7 with a tick on every seat with more than one dish, shot on the build before the fix and after it at 1170x2532:
    2083 and 2081 pixels (0.07%) differ by more than 8 of 255, 492 and 423 by more than 48, all on the edge lines of
    the ticks, the door's bubble and the meter's frame; the seats' bubbles do not differ at all
    (`docs/sessions/SB-T18-shots/bubbles-before-after-l12.png`). The pill is up to 1 design pixel wider than before
    (its width is rounded up).
  - **Read, as facts.** (1) A touch's handling took at most 3 ms in round 1's R3 (`python tools/fps_read.py` on its
    events file: "input max 3.0 ms" over 70 touches), so the long frames on a tap with a fast step (9 of 35
    `plateSent` frames there) are not the game's touch handler. (2) Phaser 4.2.1 links one shader program per number
    of textures in a batch, the first time that number is drawn: in level 1 on the PC the variants `1TexCount`,
    `2TexCount`, `4TexCount`, `14TexCount` and `15TexCount` were linked during play (a hook on
    `shaderProgramFactory.getShaderProgram` in the Browser pane), one link 17 ms headless when not cached. On a
    device that is not a desktop it draws one texture per batch (`RenderNodeManager.js` line 140:
    `game.config.autoMobileTextures && !game.device.os.desktop`, default on), which fits round 1's phone files (one
    step with 6 `getProgramParameter` calls in 181 s of levels). **[I]** that iOS Chrome counts as not a desktop is
    read from the code and the phone's numbers, not checked on the phone itself. The fix does not change it on the
    PC (39 `getProgramParameter` calls on a play-through before, 36 after). For SB-T11: a hitch of about 17 ms on a
    desktop browser the first time each number of textures is drawn; not measured as a problem.
  - **Checked.** `npm test` 118 pass, `npm run typecheck` clean, `node tools/play_check.mjs` on the preview build
    (4175) through every screen with no error and no placeholder, as a round and without; `npm run size` rerun
    (`docs/research/build-size-game.json`). `src/core/checker.test.ts` ("re-rolls with the next seed") timed out at
    its 5 s limit in 3 of 6 runs while the PC was busy (2.8 to 6.4 s on the same code, with and without this chat's
    change): noted in the index, not this ticket's.
  - **Round 2 played and read in the same chat** (`docs/sessions/SB-T18-r2.md`, its Results): the bar met on a
    first visit of 15 levels (average 59.9, worst second 52; 38 long frames in 671 s against 764 in SB-T15's round
    3); slow steps on a tap 1%, on a landing, the chef's plate and an order complete 0%; level 12 at 0.07 long
    frames a second (0.92 as shipped); the looks right, the phone warm after 13 minutes. Missed: under 10% slow on a
    customer leaving and sitting down (16% and 18%, the door count's text and pill), with 2 long frames in the visit.

## Handoff

**Done:** Done when 1, 2 and 3. Round 2 is played and read (`docs/sessions/SB-T18-r2.md`, Results): SB-T04's bar is
met on a whole first visit (average 59.9, worst second 52, every level), a tap, a landing and the chef's plate no
longer slow.

**Left:** one small question for the user, then the close (Done when 4).
- **The question (not asked: chat 2 was past its quiet zone), as a grilling round with a recommendation:** the count
  on the door. When a customer sits down the count changes, and the game draws the new number and, the first time a
  pill of that width is needed in a level, the pill behind it: about 6 times a level, a step of 10 to 20 ms on 16 to
  18% of those frames, 2 dropped frames in an 11-minute visit. Options: (a) leave it, the bar is met and nothing is
  felt; (b) one pill width for every count of the same number of characters, baked when the level opens: no bake in
  play, the pill up to a few pixels wider on a narrow digit such as 1; (c) as (b) and the digits as images too
  (no text drawn in play), the most work. Recommendation: (b), it is small and removes the last render into a
  texture during play; measure headless with `tools/board_shot.mjs` and `tools/board_diff.py`, no phone round needed
  for it (the kind of cost is known from rounds 1 and 2).
- **The close:** the ticket's Result (the cause, the fix, the numbers before and after), the decision above under
  `SB-T18-Q1`, the items for SB-T16 and SB-T11 (a long frame where a level opens, 82 ms, and where the Win panel
  opens, 43 ms, both builds of a scene; the phone's plain script speed; the desktop's shader links; the phone warm
  after 13 minutes), `src/README.md` if (b) is built, the checks (`npm test`, `npm run typecheck`,
  `node tools/play_check.mjs` against the preview), the index, `git mv` to `closed/`, the cleanup dry run.

**Gotchas:**
- This chat's preview server runs on port **4175** (launch entry `preview-4175`); it serves `dist/` as it is on
  disk. The step split still runs in every `round=` link; without `round` the probe is off.
- `frame_read.py`'s "redraw without texture renders" reads below zero on frames where a scene is built, and its row
  "no touch in the last 2 s" counts only frames with a render: for a still part read the `plateAdded` row.
- A Browser pane tab left on a `round=` link keeps sending files.

**Start line:** **Model:** Opus, high effort (the header's reason for Fable, a cause not known, no longer holds: what
is left is one small decision and the close).

```
Read docs/tickets/SB-T18-frame-stalls.md and do ticket SB-T18.
```
