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
  ticket fills its sound and haptic columns. Each sound is a listener on `sim.on(...)` in its own module;
  the core does not change (`src/README.md`). Checked 2026-12-02: SB-T16's effect modules are made in `Board`'s
  constructor (`src/scenes/board.ts`), which the motion options page uses too, not in `LevelScene`; the countdown's
  seconds have no core event (`ChefView` reads `sim.kitchen.warning` each frame), so its tick is a per-frame
  listener; a kit button fires on `pointerup` (`src/ui/kit.ts`).
- **Already built (checked 2026-12-02):** Settings has the Sound, Music and Haptics switches, saved (SB-T08,
  `meta/progress.ts`, `meta/save.ts`); only Sound does anything, as Phaser's master mute (`main.ts` `BootScene`,
  `HomeScene`), which would also mute music. The automatic pause already calls `game.sound.pauseAll()` and, in the
  tap, resumes the AudioContext and `resumeAll()` (`main.ts`). Local ComfyUI has ACE-Step's nodes
  (`comfy_extras/nodes_ace.py`) but no music model; the GPU is an RTX 4060 with 8 GB.
- Audio sources and their licences: `docs/research/audio-sources.md` (read it first; each file's licence is read
  on its own page before use).
- Guidance on amount (`docs/research/juice-feedback.md`, sections 7 and 8): very frequent events get very subtle
  haptics, important ones stronger; given a buzzy haptic or none for touch feedback, none; one pattern per
  cause; a rising pitch on repeated success is a wordless reward with a source behind it.
- iPhone facts, measured in SB-T04: `navigator.vibrate` is missing in Safari and Chrome on iOS; Phaser assigns
  `navigator.vibrate` itself at boot, so support is tested with `typeof`, not `in`; the ringer switch silences Web
  Audio (kept: silent suits a feed game); any first touch unlocks audio; Phaser resumes its AudioContext on focus
  by itself, so the game keeps its sound paused while it is paused. Details: `docs/research/iphone-web.md`.
- There was no ffmpeg on the PC on 2026-11-30 (none on 2026-12-02 either: no ffmpeg, lame, sox, oggenc or opusenc) (SB-T04 used a WAV for that reason). Installing an encoder needs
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
| SB-T09-Q1 | **The encoder is ffmpeg** (`winget install Gyan.FFmpeg.Essentials`, GPL-3.0, a tool on the PC, not shipped): real LAME with the gapless header, AAC and Opus too. Not taken: `@breezystack/lamejs` (MP3 only, an older LAME port, gapless header unconfirmed). Basis: `docs/research/audio-sources.md`, SB-T09 additions. 2026-12-02. |
| SB-T09-Q2 | **Music candidates from both CC0 tracks on OpenGameArt and takes made locally with ACE-Step 1.5** (MIT) in the local ComfyUI; music is made locally only, like the art (SB-Q11 extended to music; no hosted tool). The user picks by ear on the listening page. 2026-12-02. |
| SB-T09-Q3 | **Downloads allowed** into the gitignored `art/work/`: Kenney's Interface, Impact, UI, Casino, RPG Audio and Music Jingles (CC0, in the built-in browser); the OpenGameArt music list (Hot Springs Town, asianoriental1, Tyhosiasian, Lapsy Koto, Oriental Somber, Treacherous Path Loop, Cozy Puzzle Title and In-Game 1); ACE-Step 1.5's model files. Freesound and the Fiverr "Japanese lofi" track are skipped. Only picks are committed, each licence read on its own page first; original synthesised candidates where a pack lacks one. 2026-12-02. |
| SB-T09-Q4 | **Repeated success raises the pitch:** each serve within 1.5 s of the last plays the served sound one step higher on a pentatonic scale, up to 5 steps; a longer gap, a strike or the level's end drops it to the base note. Not taken: per order; none. 2026-12-02. |
| SB-T09-Q5 | **Sounds beyond the ten:** a coin clink as each win coin lands on the counter; an ice crack when frost cracks and a brighter tinkle when it thaws; the order-complete sound when a bought item drops into its decor slot. Silent: the chef's set-down (every 2 s), the change-over, panels (the button click covers them), life at rest. 2026-12-02. |
| SB-T09-Q6 | **Music at a win or fail fades out** over about 0.4 s as the jingle or sting plays; the panel is quiet; the loop starts again with the next level or a retry. Home has its own loop; on a first visit the level music starts once loaded behind play (SB-Q13). 2026-12-02. |
| SB-T09-Q7 | **The user's picks on the listening page** (round 1, 2026-12-02; every candidate heard at game loudness and as shipped): level loop 1 (ACE-Step 1.5, seed 11, 60.0 s loop from 6.37 s), Home loop 3 (ACE-Step 1.5, seed 29, 57.1 s loop from 4.13 s); tap A (Kenney Interface Sounds `click_003`), served A (the koto-like pluck made in Python, rising per SB-T09-Q4), tray A (Kenney Impact Sounds `impactWood_light_002`), order complete A (the bell arpeggio made in Python; also the decor drop), refused A (Kenney Impact `impactWood_heavy_000`), countdown tick A (the wood block made in Python), strike A (Kenney Impact `impactPlate_heavy_001`), fail C (the falling koto run made in Python), win C (the rising koto run made in Python), button A (Kenney UI Audio `click1`), coin A (Kenney Casino Audio `chip-lay-1`), frost crack A (Kenney Impact `impactGlass_light_000`), thaw A (Kenney Interface `glass_005`). Kenney packs CC0 (each pack page read 2026-12-02); the made sounds are original; the music is ACE-Step's output (MIT model). Format: effects MP3 mono 96 kbps; music AAC (.m4a) first and MP3 as the fallback, 96 kbps stereo; both decode in Chrome to the exact loop length (gapless); the iPhone seam is checked in the phone round. Credits for the README: `art/audio/CREDITS.md`. |

## Handoff

Chat 1 (2026-12-02) ended past its quiet zone (about 345k) before the phone round's checklist. Built and checked: every
pick of SB-T09-Q7 in the game, the three switches, the music behind play; open items below.

**Left for chat 2, in order:**

1. **The phone round's checklist** (`guided-session` skill, then the `round-checker` agent before it reaches the user;
   round 2 of the ticket, the user's first in the game). It covers Done when 6 and 7 and the one unknown left: on the
   iPhone, in Safari and Chrome, ringer on: every cue of rules section 9 heard on its moment (the sound column), the
   served run rising, the countdown's tick each second, the win and fail runs with the music fading, the coin clinks,
   the decor drop on Home; **the AAC loop's seam on the iPhone** (Chrome on the PC decodes both formats to the exact loop
   length, so gapless there; the iPhone is unheard: if the level or Home loop clicks or pauses at its restart, try MP3 by
   swapping the order in `MUSIC`, `src/audio/sounds.ts`); after the Home Screen, a lock and a tab switch nothing plays
   while paused and the sound comes back with "tap to continue"; Settings: Sound, Music, Haptics each off at once and
   after a reload; ringer off: silent (kept, SB-T04). On the PC: the same cues and the switches. The phone has no
   vibration (iOS): Haptics is checked only as a kept switch; `tools/sound_check.mjs` counts the buzz calls headless.
2. The round's results, fixes, then the fresh read of the ticket's whole diff (`git diff 48333d4..HEAD` to the scratch
   folder, the `checker` agent, the code profile's "A fresh reader") and the close (ticket rule 6). Write the read's
   findings and how many were true into the run log (the index note of SB-T20 for the stage close).
3. Done when 4's README line ("no haptics on iOS"): there is no game README yet; add it to SB-T12's facts
   (`docs/tickets/SB-T12-page-readme.md`), with the credits file `art/audio/CREDITS.md` for its licences list.

**Where things are:** the module map's `audio/` row and "A sound or a haptic" (`src/README.md`); masters and credits
in `art/audio/`, built by `python tools/build_audio.py` (plain run; `--masters` re-copies the picks from
`E:\GameDev Assets\Audio` and the gitignored `art/work/audio/`); the listening page `art/pipeline/t09_page.py`
(served at `/art/work/audio/page/` by the dev server; `art/work/` is scratch and may be gone); the cue list's sound and
haptic columns, rules section 9. Checks: `npm test` (137), `npm run typecheck`, `node tools/play_check.mjs`, `node
tools/sound_check.mjs` (9 rows), both against `npm run preview`.

**Gotchas:** ffmpeg is winget's `Gyan.FFmpeg.Essentials`, not on the Git Bash PATH; the scripts find it by glob
(`art/pipeline/t09_audio_info.py`). Kenney's zip links are signed per browser and refuse a script: they were fetched in
the browser pane, which saves to the user's Downloads. ComfyUI is started with
`E:\AI\ComfyUI_windows_portable\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build` from
`E:\AI\ComfyUI_windows_portable`; ACE-Step 1.5's split files are in its `models` folders. Vite inlines the effects
under 4 KB as data URLs; Phaser loads them (checked on the build). The size tool lists the MP3 loops as a fallback,
outside the totals (a browser fetches only the AAC).

**Model:** Opus, high effort.

`Read docs/tickets/SB-T09-juice-audio.md and do it.`

## Run log

- **Chat 1** (2026-12-02, Opus high): facts checked and corrected (effects made in `Board`, Settings' switches already
  saved, no ffmpeg); two `reader` helpers (formats and encoders 73k tokens; packs and AI music licences 100k), their
  findings added to `docs/research/audio-sources.md` (a spot-check by script was refused; each file's licence was then
  read on its page in the browser before download); question round Q1 to Q6; ffmpeg 9.0.2 installed; ACE-Step 1.5 split
  files (6.3 GB) downloaded; Kenney's six packs and eight OpenGameArt tracks downloaded and moved to
  `E:\GameDev Assets\Audio` at the user's request; six ACE-Step takes (10 to 24 s each on the RTX 4060); eight sounds
  made in Python; the listening page (39 effects, 10 loops; all 59 files decode in Chrome, both loop formats at the
  exact loop length); round 1, the user's picks (Q7); the build: `tools/build_audio.py` (effects 89 KB in all, loops
  0.73 MB each), `src/audio/` (director, listener, run, haptics), Settings, buttons, coins, decor drop, music behind
  play. Checks: `npm test` 137 of 137 (new tests failed on a changed master, a run with no rise, a tick counted with
  floor, a vibrate check by `in`); typecheck; play_check passes on the build (102 s); `tools/sound_check.mjs` 9 of 9 on
  the build and failed its Sound-off row with the switch ignored. Size: 1.47 MB gzip to level 1, 1.77 MB behind play.
  Peak context about 345k (the hook's readings: 331k, 339k); the context at the first project edit was not measured.
  No fresh read in this chat (chat 2's).
