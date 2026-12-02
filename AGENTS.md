# Sushi Belt

Profile: code

Sushi Belt (the working title, kept in the docs; the game's name on screen, the README and the itch.io page is
"Sushi Parade", SB-T17-Q50, Q51) is a portfolio game for a hybrid-casual publisher role: a 2D portrait
conveyor-sort puzzle for the browser. Plates of sushi loop on a belt, and the player taps a plate to send it
to the customer who wants that colour before the belt overflows. A light meta layer sits on top: coins
unlock dishes and decorate the restaurant. It is built in HTML and TypeScript with AI-made art, and it must
fit a swipe-feed web portal. Hiring reviewers use the result by playing it on an itch.io page and reading
the public repo. "Done" means all 15 acceptance criteria in the game brief are met within one working
week, the itch.io page is live, and the README shows the hours and AI cost.

**Chat size:** quiet zone 330k, planned 400k (SB-T20-Q4: for this project only; judged at the stage close).

## Safety

This repo and its files are public. Never, without the user's OK:

- Name the publisher the game is made for, anywhere in the project (code, docs, commits, page text). When a
  reason is needed, say "a portfolio game for a hybrid-casual publisher role".
- Commit bought or itch.io asset-pack files, unless the pack's licence allows it; otherwise they stay out of
  git, with a note saying so. Original AI art may be committed.
- Put secrets (hosted image tool keys, itch.io or butler keys) anywhere but the gitignored `.env`.
- Publish or upload anything: the user pushes to GitHub and publishes on itch.io.
- Add real in-app purchases or a real ad SDK: the shop and the rewarded ad are mock screens only.

## Where things are

- `docs/brief.md`: the game brief this project started from (pitch, platform, art pipeline, the 15 acceptance
  criteria); a copy of the hand-over, the decisions log wins where they differ.
- `docs/tickets/`: the work, one ticket per chat (index and rules in its `README.md`); done and dropped
  tickets in `docs/tickets/closed/`.
- `docs/decisions/`: decision logs, ids `SB-Qnn` (project-wide) and `SB-Txx-Qn` (a ticket's).
- `docs/research/`: research files, every claim with its source and label.
- `docs/design/`: Vision, Rules, Backlog and the option sheets.
- `art/`: art references and their licences (`art/references/SOURCES.md`, reference photos in
  `art/references/photos.json`), the art pipeline (`art/pipeline/`: LoRA training config and wrapper, job scripts),
  sprites with their ComfyUI graphs (`art/sprites/`); `art/work/` is gitignored scratch. How to make a sprite: the
  SB-T03 handoff in `docs/tickets/closed/SB-T03-art-check.md`, and SB-T10's gotchas in
  `docs/tickets/closed/SB-T10-make-sprites.md`. The game's 47 masters and their size on screen: that ticket's
  Result. SB-T10's scripts in `art/pipeline/`: `t10_jobs.py` (every job it ran: `round1`, `moods`, `decor`, `chat2`,
  `paw2` to `paw4`), `t10_picks.py` (`copy`: the picks with their graphs into `art/sprites/t10/`, the coin
  gold-shifted by `t10_coin_gold.py`), `t10_sheet_r1.py` and `t10_sheet_c2.py` (option sheets and the final sheet at
  game size), `t10_hand_guide.py` (the hint paw's pose guide); SB-T15's `t15_framing_sheet.py` (the customers' framing)
  and `t15_plate_sheet.py` (plate fill and dish size options at game size, measured; `--fits`). SB-T19's in `art/pipeline/` (the anger mark, pair board, frost and strike stars, masters in `art/sprites/t19/` with their recipe in its `README.md`): `t19_jobs.py` (`round1`, `cracked`, `stars`), `t19_cut.py` (the frost made see-through and measured; needs `npx tsx tools/t19_layout.probe.ts` first), `t19_sheet.py` (option sheets on the game's layers), `t19_stars.py` (the stars' gold shift, lost grey, option and reference sheets); `tools/stars_shot.mjs` (the stars' places on screen, headless); chat 4's `t19_bubble_sizes.mjs` (the chef's bubble at other sizes in the running game, headless) and `t19_bubble_sheet.py` (their sheet, SB-T19-Q10). Credits for the README: `art/references/CREDITS.md`.
  **The game's sprite sheets** (SB-T15-Q3, Q4, Q6): `src/assets/sprites/art1.webp` (level 1's board, before the first
  tap) and `art2.webp` (behind play), with their atlases, committed; rebuilt from the masters by
  `python tools/build_sprites.py` (WebP q90 at 2.2 device px per design px), checked by `src/view/art.test.ts` (fails
  when a master changed after the last build); how the code uses them: `src/README.md`, "Art".
- `tools/`: project scripts (`palette_check.py` and `palette_search.py`: plate colour separation under colour-blind
  simulation; `comfy_gen.py`: FLUX.2 Klein generation through local ComfyUI; `contact_sheet.py`: sprite sheets at game
  size; `commons_licence_check.py`: re-reads Wikimedia Commons licences; SB-T10's `commons_search.py` (Commons search
  filtered to allowed licences, numbered grids, `--get` fetches the picks), `option_sheet.py` (rows of sprites at game
  size, the plate rim tinted), `sprite_check.py` (dish against plate colour, cut-out edges, body kept across moods),
  `credits.py` (writes `art/references/CREDITS.md`); SB-T15's `build_sprites.py` (the sprite sheets), `sprite_sizes.py`
  (bytes per format and density), `screens_sheet.py` (the every-screen sheet from the play check's screenshots),
  `frame_profile.mjs` (where a frame's time goes, headless at phone size), `frame_trace.mjs` (a Chrome trace headless at
  iPhone size, CPU slowed 1x/4x/6x: long frames, slow steps, garbage collection, texture uploads), `fps_read.py` (a
  round's frame-rate file: first 30 s, whole level, the trend, the first tap, per window the long frames near a touch
  or with a slow step), SB-T18's `frame_read.py` (a round's frames files from `docs/sessions/frames/`: where a slow step's
  time goes, by part, by WebGL function, by trigger), `board_shot.mjs` and `board_diff.py` (a level's opening board shot the same on every run, two shots compared pixel by pixel: a drawing change that must not change the look), `door_pill_shot.mjs` (the door count's pill for every count of a level at iPhone size, before and after SB-T18-Q1); SB-T17's `panel_margins.py` (the menus' margins measured on play-check screenshots; `art/pipeline/t17_menus.py` makes the Home and panel option sheet); SB-T16's `lab_freeze.mjs` and `game_freeze.mjs` (the motion options page's stages, or a level played by the bot, idle or mashing (taps every 150 ms, for a refused tap), frozen a set time after a start or a core event, screenshots); `play_check.mjs` with `SB_MOTION=off` runs with the device's reduced motion on (SB-T16 Done when 10); `usage.mjs` (`npm run usage`: cost and time per chat, written into `metrics.md`);
  SB-T04's `build_size.mjs` (`npm run size`: the game's bytes since SB-T15), `spike_timing.mjs`,
  `touch_resume_check.mjs`, `results_table.py`, `itch_zip.py`, `make_test_loop.py`: build size, headless timing, a
  real-touch resume check, the phone results table, the itch.io zip, the test sound); SB-T07's `shot.mjs`
  (phone-sized screenshots of any link), `tap_read.probe.ts` and `tap_detail.probe.ts` (replay a round's tap files from
  `docs/sessions/taps/`, print the timing, the moves to the reserve and the bots on the same levels), `round_levels.probe.ts` (round 1's levels), SB-T07 chat 4's `round2_levels.probe.ts` (round 2's picks; the round levels are frozen in `tools/rounds/` so the tap files replay), SB-T07 chat 5's `check_levels.probe.ts` (`npm run levels`: the level table through the checker),
  `dig_bots.ts` (the probes' bots); SB-T06's `play_check.mjs`:
  plays the game headless with real touches through every screen (SB-T08: first visit, win, x2 ad, fail, Continue ad,
  Pause, Home, Shop, Collection, Settings, reloads, reset), screenshots with `SB_SHOTS=<folder>`; SB-T08's
  `price_table.probe.ts` (coins earned level by level against every price); `difficulty_probe.probe.ts` (`npm run probe`): bots play generated levels on the rules
  core, win rate per lever; results in `docs/research/difficulty-probe.md`).
- **The game's code:** `index.html` and `src/`. **Read `src/README.md` first**: the module map (layers, the core's
  events, where to add a level, blocker, screen, effect or sprite). Rules core in `src/core/` (no Phaser).
- `spikes/`: SB-T04's PixiJS and Phaser test scenes, probe and iframe host page, with the phone results in
  `spikes/results/`; kept until the stage close (SB-T04-Q6); built with `npm run build:spikes`, out of the game's
  build. Build setup (SB-Q14): `package.json`, `vite.config.ts`, `vitest.config.ts`, `tsconfig.json`; test servers
  in `.claude/launch.json`.
- **Game design:**
  - Vision: `docs/design/vision.md` (pillars; a feature that serves none is cut, the idea goes to the backlog)
  - Rules: `docs/design/rules.md`; a rule change is a decision with a new id, edited in the same commit; a measured result is recorded in the ticket that measured it
  - Data: `src/data/levels.ts` (the level table, 20 rows of levers and a seed, built by `src/core/generator.ts` when a level opens; SB-T14 chat 2, the curve in numbers in its ticket), `src/data/dishes.ts` (plate colours, placeholder symbols); tuning not per level in `src/core/tuning.ts`; coins, prices and the mock packs in `src/meta/economy.ts` (SB-T08-Q5, Q10, Q15)
  - Backlog: `docs/design/backlog.md`
  - Playtests: none yet
  - Builds: `npm run build` to `dist/` (the game only); played through the dev server (5173) or `npm run preview` (4173)
  - Levers: `LevelRow` in `src/core/generator.ts`; the list and ranges in `docs/design/rules.md` section 5 (SB-T07-Q31): plates nobody orders, reserve slots, share of stacks, dishes, the rule "a dish nobody orders"; the blockers, linked pairs and frozen plates (SB-T14-Q1, Q2, Q6); length by customers and order size
  - Batch: `npm run levels` (`tools/check_levels.probe.ts`): every table row through the checker, the next passing seed for a row that fails, the curve in numbers; SB-T14's `tools/table_draft.probe.ts`: the curve table on fresh bot runs, a reworked row tried in `tools/table_rows.ts` first
  - Probe: `npm run probe` (`tools/*.probe.ts`, specs from `tools/probe_gen.ts` on the game's generator; results `docs/research/difficulty-probe.md`, `docs/research/reserve-choice-probes.md`, `docs/research/lever-sweep.md` and SB-T14's `docs/research/blocker-probe.md` from `tools/blocker_probe.probe.ts`, `blocker_paired.probe.ts` and `blocker_seeds.probe.ts`, `docs/research/chef-wait-options.md` from `tools/chef_wait_options.probe.ts`)
  - Tests: `npm test` (Vitest, `src/**/*.test.ts`), `npm run typecheck`, `node tools/play_check.mjs <url>` (headless play-through)
  - Fairness: the checker's bar, `src/core/checker.ts` (SB-T07-Q32, Q36 to Q38; SB-T14-Q8, Q9, Q12 to Q15; rules section 5): winnable by the careful bot at the user's speed and slowed by half, no dead end, an idle player and (from level 6) one who never digs lose, the slope band for tapping everything, from level 11 the slower player's sawtooth band; bots and speeds in `src/core/bot.ts`
  - Match length: the checker's length side, the planner at 1.0 s a look (the user's SB-T14 round 1 times, SB-T14-Q16): none on the teaching levels 1 to 5 (SB-T07-Q42), 30 to 50 s for levels 6 to 10, 45 to 90 s after (rules section 5)
  - Also: none yet
- **Guided sessions:** `docs/sessions.md` (notes for a round the user does; where the user tests: the user's phone browser and PC desktop browser (local dev server first, later the itch.io page)).
- **Stage close:**
  - Tickets: `docs/tickets/README.md`; a stage is one table; parked status: held
  - Decisions: the stage-close ticket's `SB-Txx-Qn`, in its file
  - Retro: the stage-close ticket file
  - Roadmap: `docs/tickets/README.md`
  - Cleanup: generic `--tickets docs/tickets`
  - Tests: `npm test`, `npm run typecheck`, `node tools/play_check.mjs` against `npm run preview`
  - Branch: own branch, merged into main on the user's OK
  - Push: no, the user pushes
  - Also: none
