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

## Handoff

Not started. **Start line:** **Model:** Fable, high effort.

```
Read docs/tickets/SB-T18-frame-stalls.md and do ticket SB-T18.
```
