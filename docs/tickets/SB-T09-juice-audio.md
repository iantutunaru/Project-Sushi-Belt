# SB-T09 Audio and haptics

**Model:** Opus, high effort. **Size:** 2 chats (SB-T20-Q14; was 1, and 1 to 2 before SB-T16 took the visual effects: SB-Q25).
**Depends on:** SB-T16 (the motion and its cue list), so each sound is cut to a finished motion. **Settles:** the
heard and felt half of criterion 3: sound and music, haptics where a phone has them; the sound, music and haptics
switches in Settings working.

Narrowed on 2026-12-01 (SB-Q25): hit feedback, particles and camera shake moved to
[SB-T16](closed/SB-T16-motion-feedback.md). The file keeps its old name.

## Goal

Give every cue of SB-T16's list its sound and, where it earns one, its haptic (pillar 3): about 10 sound effects
and 2 music loops picked by the user from an option sheet, and haptics.

## Facts this ticket rests on

- **The cue list:** rules section 9 as SB-T16 leaves it (the moment, its event, what is seen, its strength); this
  ticket fills its sound and haptic columns. Each sound is a listener on `sim.on(...)` in its own module,
  attached in `LevelScene`; the core does not change (`src/README.md`).
- Audio sources and their licences: `docs/research/audio-sources.md` (read it first; each file's licence is read
  on its own page before use).
- Guidance on amount (`docs/research/juice-feedback.md`, sections 7 and 8): very frequent events get very subtle
  haptics, important ones stronger; given a buzzy haptic or none for touch feedback, none; one pattern per
  cause; a rising pitch on repeated success is a wordless reward with a source behind it.
- iPhone facts, measured in SB-T04: `navigator.vibrate` is missing in Safari and Chrome on iOS; Phaser assigns
  `navigator.vibrate` itself at boot, so support is tested with `typeof`, not `in`; the ringer switch silences Web
  Audio (kept: silent suits a feed game); any first touch unlocks audio; Phaser resumes its AudioContext on focus
  by itself, so the game keeps its sound paused while it is paused. Details: `docs/research/iphone-web.md`.
- There was no ffmpeg on the PC on 2026-11-30 (SB-T04 used a WAV for that reason). Installing an encoder needs
  the user's OK.
- Download targets: SB-Q13. A sound lands with its motion, within 100 to 250 ms of the cause (SB-T01-Q25).

## Done when

1. **A sound for every cue that earns one**, each as a listener module: the tap, the set-down at a customer, the
   tray thunk, the order complete, the refused-tap bonk, the warning's tick, the strike, the fail, the win's
   jingle, a button; whether repeated success raises the pitch is the question round's.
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
7. **The user plays with sound on** on the phone (ringer on) and on the PC.
8. **Checks, docs, close:** `npm test`, `npm run typecheck`; `src/README.md`; the cue list's sound and haptic
   columns filled in rules section 9; close by the ticket rules.

## The question round covers

- The audio picks.
- Music from a CC0 pack or made with a local AI tool (SB-T01-Q25 allows an AI tool; SB-Q11 keeps art local, and
  whether that holds for music is the user's call).
- Whether an encoder may be installed, and which.
- Whether repeated success raises the pitch.

## User steps

- Pick the audio from the option sheet.
- Play with sound on, on the phone and the PC.

Rounds: at most two in a chat (ticket rule 8).

Chats (SB-T20-Q14): chat 1, the facts check, the questions, the listening page, the user's picks, the build and
the phone round's checklist; chat 2, after the phone round: its results, the fixes, the fresh read and the close.
The audio is picked on the listening page, never from a description (rule 8).

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
