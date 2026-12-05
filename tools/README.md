# tools/

The project's scripts, by what they are for; each file's header gives its use and arguments. A new script gets a
line here (moved out of `AGENTS.md` by SB-T20-Q4). The scripts that make art are in `art/pipeline/`
(`art/README.md`). Every wait loop and network script carries a time limit (ticket rule 9).

## The checks

- `npm test` (Vitest, `src/**/*.test.ts`), `npm run typecheck`.
- `play_check.mjs` (SB-T06, SB-T08): `node tools/play_check.mjs <url>` plays the game headless with real touches
  through every screen (first visit, win, x2 ad, fail, Continue ad, Pause, Home, Shop, Collection, Settings,
  reloads, reset); screenshots with `SB_SHOTS=<folder>`; `SB_MOTION=off` runs with the device's reduced motion on
  (SB-T16 Done when 10). SB-T11: with `?ab=B` in the link it checks B's Win layout (A's without); it hides and shows
  the page (`session_end`, `session_start`) and audits the event log: every event of rules section 10 with its data,
  the version on each, `sbLog.json()`, no text on the page.
- `load_check.mjs` (SB-T11): `node tools/load_check.mjs <url> [--cpu 4] [--net slow4g|target4g|none] [--runs 3] [--limit 120]`,
  the mid-range phone's stand-in: a cold first visit in headless Chrome, processor and network slowed (`slow4g` is
  DevTools' Slow 4G preset; `target4g` a lighter one, the preset's figures before DevTools' adjustment); seconds to
  playable and to the first tap accepted, bytes on the wire to playable and in all.
- `sound_check.mjs` (SB-T09): `node tools/sound_check.mjs <url>`, what the game plays, headless: the loop behind play,
  the tap and serve sounds with a buzz each, the rising run, the pause, Home's loop, the Music and Sound switches at
  once and after a reload, Haptics off kept with no buzz on a serve, a loop that loads during a pause silent until the
  tap.
- `build_audio.py` (SB-T09): the game's sound files from the masters in `art/audio/` (effects MP3 mono, the loops AAC
  and MP3), the manifest `src/audio/sounds.test.ts` reads, the bytes per file; `--masters` copies the picks in first.
- `check_levels.probe.ts` (`npm run levels`, SB-T07 chat 5): every row of the level table through the checker, the
  next passing seed for a row that fails, the curve in numbers.
- `build_size.mjs` (`npm run size`): the game's bytes (the game's since SB-T15, the spikes' before).
- `commons_search_check.py` (SB-T20-Q3): the time limit of `commons_search.py`, against a local server.
- `motion_fixes_check.mjs` (SB-T16 chat 5): the fresh read's fixes on a build, headless: refused-tap flashes at most
  three a second, two frost cracks keeping their own depths, no input while a screen fades out.

## Levels, bots and probes

One probe: `npm run probe -- tools/<name>.probe.ts`, or the line in the file's header. `npm run probe` alone runs
every `tools/*.probe.ts` (`vitest.probe.config.ts`): a long batch, started in the background. Results in
`docs/research/`.

- `difficulty_probe.probe.ts`: bots play generated levels on the rules core, win rate per lever
  (`docs/research/difficulty-probe.md`).
- `reserve_probe.probe.ts`, `dig_probe.probe.ts`, `lever_sweep.probe.ts` (SB-T07): does the choice of plates to
  park or to dig matter; which levers make a level a puzzle (`reserve-choice-probes.md`, `lever-sweep.md`).
- `blocker_probe.probe.ts`, `blocker_paired.probe.ts`, `blocker_seeds.probe.ts` (SB-T14): `blocker-probe.md`.
- `chef_wait.probe.ts`, `chef_wait_options.probe.ts` (SB-T14): the chef's waits in the user's rounds and the
  options against them (`chef-wait-options.md`).
- `table_draft.probe.ts` (SB-T14): the curve table on fresh bot runs; a reworked row is tried in `table_rows.ts`
  first. `fresh_reroll.probe.ts`: re-rolls a row until a seed passes the checker and its fresh numbers.
- `price_table.probe.ts` (SB-T08): coins earned level by level against every price.
- `idle_fail_times.probe.ts` (SB-T09 round 2): one tap then none on a level (`SB_LEVEL`, `SB_FIRST=frozen`): when the
  countdown, the strikes and the fail come, for a checklist row.
- `probe_gen.ts` (the probes' level specs on the game's generator), `dig_bots.ts` (the probes' bots).

## A round's files

- `tap_read.probe.ts`, `tap_detail.probe.ts` (SB-T07): replay a round's tap files from `docs/sessions/taps/`,
  print the timing, the moves to the reserve and the bots on the same levels. `tap_match.probe.ts`: finds the level
  a tap file was played on when its label is wrong.
- `round_levels.probe.ts` (round 1's levels), `round2_levels.probe.ts` (round 2's picks),
  `round2_pressure.probe.ts` (how close each round 2 level runs to a full belt); the round levels are frozen in
  `tools/rounds/` so the tap files replay. `t14r1_read.probe.ts`, `t14r1_fixes.probe.ts`: round t14r1 read, and
  the two changes it points at.
- `pacing_read.mjs` (SB-T14): the minute of each pacing moment in a round's event log.
- `fps_read.py` (SB-T15): a round's frame-rate file: first 30 s, whole level, the trend, the first tap, per window
  the long frames near a touch or with a slow step.
- `frame_read.py` (SB-T18): a round's frames files from `docs/sessions/frames/`: where a slow step's time goes, by
  part, by WebGL function, by trigger.
- `ad_fps.py` (SB-T11 round 2): the frame rate inside each mock ad's last 5 s and the 3 s after its close, from a
  round's events files (`--round <name>` for all of a round's), with the density the page was drawn at.
  `ad_dry_run.mjs`: that round's steps headless (level 1 won by the bot, x2, the ad closed, 16 s more), so a round
  link's files can be read before the user plays.
- `results_table.py` (SB-T04): the phone results table from `spikes/results/`.

## Headless shots and timing

- `shot.mjs` (SB-T07): phone-sized screenshots of any link.
- `board_shot.mjs`, `board_diff.py` (SB-T18): a level's opening board shot the same on every run; two shots
  compared pixel by pixel, for a drawing change that must not change the look.
- `door_pill_shot.mjs` (SB-T18): the door count's pill for every count of a level at iPhone size.
- `stars_shot.mjs` (SB-T19): the stars' places on screen.
- `win_shot.mjs` (SB-T11): the Win panel after level 1 played by the bot, at iPhone size (the A/B option sheet).
- `lab_freeze.mjs`, `game_freeze.mjs` (SB-T16): the motion options page's stages, or a level played by the bot,
  idle or mashing (taps every 150 ms, for a refused tap), frozen a set time after a start or a core event.
- `frame_profile.mjs` (SB-T15): where a frame's time goes, headless at phone size. `frame_trace.mjs`: a Chrome
  trace headless at iPhone size, CPU slowed 1x, 4x or 6x: long frames, slow steps, garbage collection, texture
  uploads.
- `spike_timing.mjs`, `touch_resume_check.mjs` (SB-T04): headless timing of a page; a real-touch resume check.
- `screens_sheet.py` (SB-T15): the every-screen sheet from the play check's screenshots. `panel_margins.py`
  (SB-T17): the menus' margins measured on those screenshots.
- `capture_requests.mjs`, `measure_download.py` (SB-T02): every request a page makes; a game's download size.

## Art and sprites

- `build_sprites.py` (SB-T15): the game's sprite sheets from the masters (`src/README.md`, "Art").
  `sprite_sizes.py`: bytes per format and density.
- `comfy_gen.py`: FLUX.2 Klein generation through local ComfyUI.
- `contact_sheet.py`: sprite sheets at game size. `option_sheet.py` (SB-T10): rows of sprites at game size, the
  plate rim tinted. `sprite_check.py`: dish against plate colour, cut-out edges, body kept across moods.
- `palette_check.py`, `palette_search.py`: plate colour separation under colour-blind simulation.
- `commons_search.py` (SB-T10): Commons search filtered to allowed licences, numbered grids, `--get` fetches the
  picks; stops at `--limit` seconds (100). `commons_licence_check.py`: re-reads Wikimedia Commons licences.
  `credits.py`: writes `art/references/CREDITS.md`.
- `t19_layout.probe.ts` (SB-T19): the game's geometry for `art/pipeline/t19_sheet.py`.

## Release

- `itch_zip.py` (SB-T04): the itch.io zip; `python tools/itch_zip.py game` (SB-T11), after `npm run build`, the
  game's zip, `dist-itch/sushi-parade.zip`. `make_test_loop.py`: the test sound.
- `npm run zip:game` (SB-T12): the build, the game's zip, the size report and `zip_check.py` in one command.
  `zip_check.py`: itch.io's upload rules on the zip, then the zip unpacked into a nested folder as itch.io serves
  it and played by the play check.
- `page_shots.mjs` (SB-T12): the page kit's screenshots from a build at 1080 x 1920, each from a saved state (a
  decorated restaurant, a later level, a countdown, the Win panel, Home and its panels).
- `page_video.mjs` (SB-T12): gameplay clips recorded by the build itself in Chrome (the canvas and the game's own
  sound), played by a script at 1080 x 1920; the taps' times and places beside each clip. `SB_NOMUSIC=1` records
  without the music loops, for the cut. `take5`: a whole early level at a person's pace, from the first tap to the
  Win panel (SB-T12-Q18). A scene that never reached its moment fails (`SB_SHORT=1` is that check's fail case).
- `page_cut.py` (SB-T12): the page's video cut from those clips: a named cut (`--cut take-wide`, `take-tall`,
  `beats-wide`) or a JSON file of parts, joined by dissolves, in a wide 1920 x 1080 frame (itch.io's trailer box) or
  the game's tall one; the game's paw travels from tap to tap, a part may carry a caption, then the end card, one
  level loop under all of it. `--name` names the file in `page/`, `--gif` also writes the README's
  `page/gameplay.gif`; fails unless the video is 20 to 30 s, of its frame's size, with sound.
- `trailer_probe.py` (SB-T12-Q18): what a video is made of: `python tools/trailer_probe.py <file or stream>
  <out-folder> <name>` gives its length, hard cuts and loudness, and a sheet of two frames a second; fails when its
  read stops short of the video's length (`docs/research/trailer.md`).
- `itch_trailer_boxes.py` (SB-T12-Q18): the shape of the trailer box on the game pages of itch.io browse lists, and
  whether each YouTube trailer is wide or tall (240 s limit).
- `readme_links.py` (SB-T12): every link and picture in the README and the page texts that points into this repo
  exists, and every `#heading` link has its heading.
- `page_kit.py` (SB-T12): the candidate screenshots on one sheet, the cover and app icon options and their sheet,
  the page's banner, wave tile and cast strip; `readme`: the README's small copies of the screenshots and icon.
  `page_theme_mock.html`: the itch.io page in three colour themes, for the option sheet.
- `channel_kit.py` (SB-T12): the YouTube channel's banner options (2560 x 1440, every marked part inside the
  1546 x 423 box a phone shows; `check` is that check's fail case) and the trailer's thumbnail frames, a sheet
  of each; `pick` copies the chosen two to `page/youtube/`.
- `profile_kit.py` (SB-T12): the itch.io profile's look: two banner options (1920 x 440) and the option sheet,
  drawn by headless Chrome on the live profile page with each option's colours, layout, banner and text swapped
  in, at a computer's and a phone's width (`check` is the sheet check's fail case); `pick` copies the chosen
  banner to `page/itch-profile-banner.png`.
- `yt_description.py` (SB-T22): a YouTube video's description as a signed-out viewer gets it: its length, first
  line, hashtags, a line's leading timestamps and every link with "clickable" or "plain text" (and "shown cut"
  for a long address); `--full` prints the text, `--search "<words>"` the first five videos YouTube's search
  gives (240 s limit; exit 1 when a video was not read or a search found nothing, 2 for a wrong call). The read-back for the trailer's description (`docs/research/youtube-description.md`).

## Cost and chat times

- `usage.mjs` (`npm run usage`; `usage-split.mjs` its time split): cost and time per chat, written into
  `metrics.md`; a silence over 60 minutes is a break, left out of the time (`USAGE_BREAK_MIN` changes it,
  SB-T13-Q4).
- SB-T20's, all read-only, from the chats' transcripts in `~/.claude/projects/` (`chat_log.py` finds this
  checkout's folder there and stops with an error when there is none); they sort chats by the transcript file's
  change time, so a chat the app touched later can show up among the "last N":
  - `chat_times.py [--slow N]`: per chat, the first request's context, the context at the first project edit and
    tool time by kind of command; with `--slow N`, the slowest calls of the last N chats.
  - `chat_readin.py [N]`: per chat, the model's seconds per request, the quick tools' own time, minutes and tokens
    to the first project edit; for the last N chats, what was read before it.
  - `chat_long_calls.py <seconds> <chat id> [...]`: every tool call of a chat that took longer, with its command
    and result.
  - `chat_close.py [N]`: the last N chats' helper agents and the time from the first checker to the end.
  - `chat_helpers.py [N]`: each checker and round-checker run of the last N chats: calls by kind, the slowest
    commands, the start of its report.
