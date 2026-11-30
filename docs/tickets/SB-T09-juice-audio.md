# SB-T09 Juice and audio

**Model:** Opus, high effort. **Size:** 1 to 2 chats.
**Depends on:** SB-T15 (the final look), so effects are tuned once (SB-Q20). **Settles:** criterion 3: hit
feedback, particles, sound and music, camera shake, haptics where a phone has them; the sound, music and haptics
switches in Settings working.

## Goal

Give every tap its answer (pillar 3): the effects of `docs/design/rules.md` section 9, about 10 sound effects and
2 music loops picked by the user from an option sheet, and haptics.

## Facts this ticket rests on

- Where effects go: a listener on `sim.on(...)` in its own module, attached in `LevelScene`; the core does not
  change (`src/README.md`). Built already: the refused-tap shake, the spill with a camera shake.
- Audio sources and their licences: `docs/research/audio-sources.md` (read it first; each file's licence is read
  on its own page before use).
- iPhone facts, measured in SB-T04: `navigator.vibrate` is missing in Safari and Chrome on iOS; Phaser assigns
  `navigator.vibrate` itself at boot, so support is tested with `typeof`, not `in`; the ringer switch silences Web
  Audio (kept: silent suits a feed game); any first touch unlocks audio; Phaser resumes its AudioContext on focus
  by itself, so the game keeps its sound paused while it is paused. Details: `docs/research/iphone-web.md`.
- There was no ffmpeg on the PC on 2026-11-30 (SB-T04 used a WAV for that reason). Installing an encoder needs
  the user's OK.
- Download targets: SB-Q13. Feedback lands within 100 to 250 ms of its cause; strong effects only for full state
  changes (SB-T01-Q25).
- The feedback the picked fail rule needs: SB-T07's decisions. Backlog ideas for this ticket: the plate stack,
  a flame burst (`docs/design/backlog.md`).

## Done when

1. **Every row of rules section 9** and the picked fail rule's warning and fail, each as a listener module:
   squash and arc, customer bounce and reaction, the coin burst to the counter, the refused-tap bonk, the tray
   thunk, the warning, the fail with a strong screen shake, the win's paper confetti and jingle.
2. **An audio option sheet the user can hear:** a local page with play buttons, two or three candidates for each
   effect and each loop (Home, level), every candidate with its source and its licence as read on its page. The
   user picks; the picks and their credits are recorded for the README.
3. **Encoded and measured:** a format that plays in iPhone Safari and Chrome, the bytes per file in a table; the
   music is not part of the download to the first level (SB-Q13) and starts when it has loaded.
4. **Haptics:** a short buzz on a served dish, a double on a warning, only where the browser has vibration and
   the Settings switch is on. On iOS there is none; the README says so.
5. **Settings:** sound, music and haptics each switch off and on at once and stay so after a reload.
6. **Pause and mute hold with music:** `tools/play_check.mjs` passes; on the iPhone, in Safari and Chrome, after
   the Home Screen, a lock and a tab switch the sound stays off while paused and comes back with taps after "tap
   to continue".
7. **Frame rate holds with the particles:** a 30 s run on the iPhone against SB-T04's bar, numbers sent by the
   page.
8. **The user plays with sound on** on the phone (ringer on) and on the PC.
9. **Checks, docs, close:** `npm test`, `npm run typecheck`; `src/README.md`; close by the ticket rules.

## The question round covers

- The audio picks.
- Music from a CC0 pack or made with a local AI tool (SB-T01-Q25 allows an AI tool; SB-Q11 keeps art local, and
  whether that holds for music is the user's call).
- Whether an encoder may be installed, and which.
- Which backlog ideas come in (the plate stack, the flame burst).

## User steps

- Pick the audio from the option sheet.
- Play with sound on, on the phone and the PC.

Rounds: at most two in a chat (ticket rule 8).

## Decisions

| Id | Decision |
|---|---|

## Run log

## Handoff
