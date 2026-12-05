# Module map

The game's code, one page. Read this before opening files. A ticket that changes the structure (a folder, an
event, a seam) updates this page in the same commit (SB-T06-Q10).

## Layers

Dependencies point down only. `core` imports nothing from the other folders.

| Folder | What it holds | Imports |
|---|---|---|
| `core/` | The rules (`docs/design/rules.md` section 3): no Phaser, no DOM, fixed 60 ticks a second, typed events | nothing |
| `data/` | The level table (`levels.ts`: SB-T14's 20 rows, each built by the core's generator from row and seed, SB-T07-Q35; SB-T06's hand-made level kept as the core tests' fixture `LEVEL_FULL_LOOP`, no longer played; `levels.test.ts` pins every level, runs the checker on every row and checks what the teaching levels hold) and dish looks (`dishes.ts`: plate colour, placeholder symbol) | `core` |
| `meta/` | The meta layer (rules section 6, SB-T08): `economy.ts` (coins a star, the decor and deluxe items with their prices, the mock packs), `progress.ts` (the progress and every rule that changes it, pure), `save.ts` (the local save with a version, safe on missing storage), `flow.ts` (the next level, new dishes, dishes met), `Meta.ts` (one instance: progress, save after every change, the meta's analytics events); no Phaser, no DOM | `core`, `data`, `analytics` types |
| `analytics/` | The event log (`log.ts`: console and local store, A/B version on every event), a level's events (`levelLog.ts`, on `sim.on`), the tap file of a guided round (`tapFile.ts`); no Phaser, no DOM | `core` |
| `view/` | Phaser drawing, one class per board part (the painted board's layers in `BoardView`, belt, chef, tray, customers with the door's queue badge, flights, the top bar, hint, decor); every coordinate in `layout.ts` and, for the board in perspective (SB-T17-Q8), `world.ts` (the camera: `project`, `scaleAt`, `beltScreen`, `trayScreen`; plates and the chef drawn at `depthAt` of their world depth); the art (`art.ts`: the sprite sheets' frames and loading, SB-T15) (the strike stars a sprite since SB-T19-Q8: `STRIKE_STAR`, `starScale`) and the code-drawn shapes baked once (`sketch.ts`) | `core`, `data`, `meta`, `ui` |
| `fx/` | SB-T16's motion: `motion.ts` (the motion table `MOTION`, every duration, distance and strength of the motion and effects, and `VARIANTS`, the options page's patches) and `clock.ts` (`FxClock`, ms at the game's speed, and the eases) are leaves the views read; `context.ts` (`FxContext`: the scene, the Sim, the views, the motion, the clock, the particle emitters, `setSpeed`) and the effect modules sit above `view/`, each a listener on `sim.on`: `TapFx` (the puff), `SetDownFx` (a plate at a seat, in the tray, from the chef), `ChangeOverFx`, `OrderFx` (the order's burst, gold for deluxe), `FinishFx` (the last plate's slow beat), `WinFx` (confetti); tier 2: `FrostFx` (shards at a crack, a glint when thawed or refused), `RefusedFx` (the full tray's red ring), `WarningFx` (the chef's jump, the camera shakes of a strike and a fail). Bursts are particles on `art1` (`fx:` pieces, white, tinted per burst) under every plate and bubble (the frost's shards over their own plate). `motionFor(on)` is the table with the Motion switch off (SB-T16-Q8). The kit's button bounce, panel pop and drop-out and the scenes' fades (`scenes/camera.ts` `fadeIn`, `leave`) read `MOTION.ui`; the picks are SB-T16-Q25 to Q30, the cue list rules section 9 | `core`, `data`, `view` |
| `audio/` | SB-T09's sound: `sounds.ts` (the table: every effect's file, volume and least gap; the two loops, AAC then MP3; `queueSfx` before the first tap, `queueMusic` behind play), `GameAudio.ts` (the one director in the game registry: effects while Sound is on, the wanted loop while Music is on and loaded and the game is not paused, fades; `recent` and `counts` for the headless check), `SoundFx.ts` (a level's listener on `sim.on`, made by LevelScene so the options page is silent; the countdown's tick per whole second in `frame`), `runPitch.ts` (the served sound's rising run, SB-T09-Q4), `haptics.ts` (a buzz per cause where `navigator.vibrate` is a function and Haptics is on) | Phaser, `core`, `meta` types |
| `ui/` | `kit.ts`, the one kit every screen draws with (SB-T08 Done when 2): buttons, round icon buttons, panels, text, icons, the coin, the overlay; the font, sizes and colours by role; the register of live tappables for the headless check (an overlay that drops out takes its buttons out at once) | `view/layout`, `view/art` (the coin), `fx/motion` |
| `screens/` | Overlays drawn with the kit: Win and Fail (`ResultPanels.ts`), Pause, the mock ad and the message sheet (`Sheets.ts`), Shop, Collection, a decor slot's sheet and Settings (`MetaScreens.ts`), the logo, the HARD banner and the new-dish card (`LevelCards.ts`) | `meta`, `ui`, `view` |
| `platform/` | The browser: automatic pause and resume (`pause.ts`); a guided round's status line and the sending of its tap files and event log (`round.ts`); the frame rate in a round, one `fps` event per 10 s (`frameRate.ts`, fed by `main.ts`: per frame the step from Phaser's `PRE_STEP` to `POST_RENDER`, per touch its handling; per window the per-second rates, frames over 34 ms, `longTouch` and `longSlow` (long frames near a touch, with a step of 10 ms or more), `stepAvg`, `stepMax`, `inputMax`; read by `tools/fps_read.py`); the step split of a round (SB-T18): `frameProbe.ts` (pure: per frame the two halves, the level scene's parts, every WebGL call by name, renders into textures, Text redraws, objects made, core events; one line per frame worth reading, one per 10 s) and `probeHooks.ts` (wraps WebGL, the display list and Text before the game is made; sends the lines to `docs/sessions/frames/`, read by `tools/frame_read.py`) | `analytics` types, Phaser (`probeHooks.ts` only) |
| `scenes/` | `board.ts`: the board composer (SB-T16), the board's views, the Sim fed with time at the game's speed, the effects' clock and the effect modules, used by LevelScene and the options page; `LevelScene.ts`: makes the board, feeds time and taps, turns events into effects, runs the level's screens; `HomeScene.ts`: Home, the board at rest, opens the meta screens; `artGate.ts`: the second art group loaded behind play and the wait for it (SB-T15-Q4); `camera.ts`: the design fitted into the window | all above |
| `main.ts` | Waits for the font, makes the event log and `Meta`, boots Phaser at device pixels, picks the first scene (`BootScene`: a first visit into level 1 with the logo, a reload mid level back into it, else Home), the pause hooks, the link parameters, the `?test` hook for `tools/play_check.mjs` | all above |

## Link parameters and the console

| In the address | Does |
|---|---|
| `ab=A` or `ab=B` | The A/B version every logged event carries; remembered for later visits; default A (SB-Q21). What differs (SB-T11-Q2, Q5): B's Win panel swaps its two rows size for size, x2 the big button and Next a "No thanks" under it (`WinLayout` in `screens/ResultPanels.ts`, `LevelSetup.winLayout`) |
| `level=<n>` | Opens level n of the table instead of level 1 (SB-T07-Q41); an unknown number logs the numbers there are. SB-T07's round levels are frozen in `tools/rounds/` (SB-T07-Q40) and no longer open in the game |
| `round=<name>` | A guided round: every play's taps go to the PC as a file (`docs/sessions/taps/`, written by the dev and preview servers; the file names the level as `L<n>`; a play left from Pause or by hiding the page is sent as `left`), the event log since the page loaded goes too (`docs/sessions/events/`, one file per load, read by `tools/pacing_read.mjs`), and one small status line shows |
| `test` | The headless check's hook (`window.__sb`: `audio()` the loop playing, the effects played lately and what Phaser has playing (SB-T09); `state()` with the scene and the progress, `taps()` every tappable on screen by id, `page(x, y)`, `botTarget()`, `anyPlate()`; SB-T15: `textures()` every texture key an image on screen shows, `placeholders()` those that are neither a sprite sheet nor a code-drawn style part, `game` the Phaser game for `tools/frame_profile.mjs`) |
| `dpr=<n>` | Overrides the device pixel ratio |
| `aa=1` | Asks the browser for a smoothed drawing surface (multisampling; Phaser's `antialiasGL`). The game asks for an unsmoothed one (SB-T11-Q10: smoothing cost the iPhone a quarter of its frames under full-screen overlays and showed no difference); the parameter is for a round that compares. A round's frames file says what the browser gave (`smooth` in its first line) |
| `motion` or `motion=<tab>` | The motion options page (SB-T16-Q17) instead of the game: `src/lab/motionLab.ts`, its own chunk loaded only then; tabs `a` tap, `b1` set-down at a seat and in the tray, `b2` from the chef, `c` change-over, `d` finish; each variant a stage (its own scene, a crop of the real board, a scripted Sim); kept as the record of the motion picks (SB-T16-Q18, SB-T13-Q9) |

In the browser console: `sbLog()` gives every stored event, `sbLog.json()` the same as text, `sbLog.clear()` empties
the store. Events (rules section 10) logged so far: `session_start`, `session_end`, `first_tap`, `level_start`,
`level_complete`, `level_fail`, `retry`, `hint_shown`, and SB-T08's `ad_offer`, `shop_open`, `mock_purchase`,
`item_buy` (through `Meta`); a later ticket logs its own through the same `EventLog`.

The save: `localStorage['sb.save']`, `{ v, progress }` (`meta/save.ts`). Clear it (or Settings, Reset progress) for a
first visit again.

## core/

| File | Role |
|---|---|
| `sim.ts` | `Sim`: composes the parts, `tap(slot)`, `step()` (one tick), `advance(ms)`, `on(listener)`; `preview(slot)`, what a tap would do now as the player can tell (the bots and the hint read it) |
| `belt.ts` | Spots moving one unit per tick; loop position 0 is the chef's drop point; a spot holds one plate or a stack (`slots` is the top plate, `under` the covered ones; SB-T07) |
| `kitchen.ts` | The plate list (starts again at the end), the kitchen timer and its catch-up on a low belt, the plate in hand, the slide to the nearest free spot after `Tuning.chefReachSeconds` of waiting (SB-T14-Q19; `plateAdded.slid`, drawn by `BeltView.slide` from the chef's hands, SB-T14-Q20), the overflow countdown and the strikes (SB-T07-Q23) |
| `customers.ts` | Seats, door, queue; which seat needs a dish (leftmost first); eating; seating from the door |
| `tray.ts` | Tray slots (a plate, `'inbound'` while one flies there, or empty) |
| `level.ts` | `LevelDef` (one level's data, with the optional `stackSizes`) and `validateLevel` |
| `generator.ts` | The seeded generator (SB-T07): `LevelRow` (one row of the level table: the levers of SB-T07-Q31, the blockers, the teaching-only `stacks` count, and a seed), `generateLevel(row)`; `buildLevel(spec, seed)` for the probes, which move the fixed values (`FIXED`: kitchen 2.0 s since SB-T14-Q19, its catch-up, disorder 14) |
| `blockers.test.ts` | The blockers (SB-T14): the linked pair and the frozen plate in the core, and the generator placing them |
| `checker.ts` | The checker (SB-T07-Q32, Q36 to Q38; SB-T14-Q8, Q9, Q12 to Q15): `checkLevel(row)` plays the level with the bots and returns each side of the bar with its numbers, the difficulty score and, from level 11, the slower player's wins of 100 (`slowerBand`); `findLevel(row)` re-rolls with the next seed up to `REROLL_CAP` and says which side the rejected seeds failed |
| `rng.ts` | `rng(seed)`: the seeded random source of the generator and the bots |
| `tuning.ts` | Numbers that are not per level (lap time, flight, eating, overflow seconds, strikes); never inside logic |
| `events.ts` | `SimEvent`, every event the core sends |
| `bot.ts` | The greedy player of the headless check (`chooseTap`, `playLevel`; it parks only on a crowded belt) and the checker's players (`planTap`, `playBot`: the planner, the player who never digs, tapping everything) with the user's measured speeds (`CAREFUL_GAPS`, `SLOWED_GAPS`, `SLOWER_GAPS`, `FAST_TICKS`, `LENGTH_TICKS`, `MASH_TICKS`) |
| `types.ts` | `DishId`, `Plate` (with the blockers' state: `frost` ticks left, `pair` the second plate on its board), `DropMod`, `Customer`, `Flight`, `Phase` |

**Events** (`events.ts`): `started`, `plateAdded`, `plateSent`, `plateLanded`, `tapRefused` (`why`: `full`, or
`frozen` for a plate not thawed), `frostMelted` (a frozen plate's frost melted a step; `stepsLeft` 0 is thawed),
`orderComplete`, `customerLeft`, `customerSeated`, `overflowWarning`, `overflowCleared`, `strike`, `won`, `failed`.
A linked pair leaves as two `plateSent` events from one spot; in a `strike` both its plates are in `fallen`. `strike` (three
strikes, SB-T07-Q23): a countdown ran out with strikes left; it carries the fallen plates and the strikes left, and
the view drops the plates and flies a star to the chef (SB-T07-Q26). Each carries `tick`;
`plateAdded` also carries `covered`, the plates under the one set down (empty unless the level stacks plates).
`continued` (SB-T08-Q6): `Sim.continueAfterFail()` emptied the tray (`cleared`), gave one strike back and set the
phase back to `ready`; the view puts the spilled plates back.

## Where to add things

- **A level (SB-T14's table):** a `LevelRow` in `data/levels.ts` (`LEVEL_ROWS`), then `npm run levels`: it checks
  every row against the bar and, for a row that fails, prints the next seed that passes; put that seed in the row
  and its fingerprint in `data/levels.test.ts`. `tools/table_draft.probe.ts` gives a row's numbers for the curve
  table on fresh bot runs (try a reworked row in `tools/table_rows.ts`'s `VARIANTS` first). Every level is a row
  (SB-T14); a hand-made `LevelDef` would go straight into `LEVELS` but skips the checker. A new lever: a field on `LevelRow` and its use in `generator.ts`; a new player or bar side:
  `bot.ts`, `checker.ts`. A change to the order of the generator's random draws moves every level.
- **A blocker (SB-T14; two built, rules section 4):** its state on `Plate` or `Customer` in `core/types.ts`, its
  rule in the part it changes (a tap rule in `Sim.tap` and `Sim.preview`, a timer in `Sim.step`), a new event in
  `events.ts` if the view must react, its look in the matching `view/` class. A drop blocker is a `DropMod` on the
  level (`LevelDef.dropMods`, one per drop, set by the kitchen in `Kitchen.takeStack`); the generator places it from
  a row count (`LevelRow.pairs`, `frozen`) with its own random stream (`addBlockers`), so rows without it do not
  move. Then the bots in `core/bot.ts` must play it (they read `Sim.preview`) and `tools/blocker_probe.probe.ts`
  measures it before it is built in full (SB-T14 Done when 1). The pair's board and the frost are art frames
  (`view/art.ts`: `PAIR_BOARD`, `frostFrame`; SB-T19) placed by `BeltView` and `ChefView`; sizes in `layout.ts` (`PAIR`).
- **A screen:** a class in `screens/` drawn with `ui/kit.ts` (an `Overlay`, kit buttons with an id); never its own
  button. Home is a scene; Shop, Collection, Settings and the slot sheet are overlays over it, so a purchase shows
  behind them at once. A panel's rows are placed by the menus' one rule (SB-T17-Q52): `column()` and `MENU` in
  `ui/kit.ts` (44 design px inside the panel's edge, 26 between rows, every row centred, list cells 12 apart), a round
  button on its top-right corner by `panelCorner()`; the panel is as wide as its widest row plus the margin a side,
  or 500 for a list. A rule it needs goes in `meta/` with a test, a change of progress through `Meta`.
- **An item or a price:** a row in `meta/economy.ts`, then rerun `tools/price_table.probe.ts` and record the table
  in the ticket that changed it. A third decor option per slot is one row per slot and its master in
  `tools/build_sprites.py` (`DECOR`), then a sheet rebuild (below).
- **The look of buttons, panels and text:** `ui/kit.ts` only. SB-T17: painted frames (`KIT`: `kit:panel` and
  `kit:button:<role>` nine-sliced by `addSlice` in `view/art.ts` with their painted corners, round buttons
  `kit:round:<main|danger|off>`, each on its lip (the face tinted) and soft shadow; `kit:bar` the whole top bar;
  `icon:<name>` the 9 painted icons; `kit:bubble:<seat|door>:<n>` and `kit:bubble:chef` the order bubbles), built
  into `art1` by `tools/build_sprites.py` `kit_frames` (sizes and corners there and in `KIT`). Sizes by role:
  `BUTTON_H` (go 72, main 52). Badges, tags, dots and the cards stay code-drawn (`sticker`); the strike stars are art frames (SB-T19-Q8).
- **An effect (SB-T16):** its numbers in `fx/motion.ts` (`Motion` and `MOTION`), a module in `fx/` whose constructor
  takes the `FxContext` and listens on `ctx.sim.on(...)` (a `frame(realMs)` if it works per frame), made in
  `Board`'s constructor (`scenes/board.ts`); a moving part of a view is a hook on that view timed on the `FxClock`
  (`BeltView.dropIn`, `TrayView.settle` and `flash`, `CustomersView.cheer` and `changeOver`, `ChefView.alarm`; the breathing and the countdown's pop are drawn per frame from the table). With the Motion switch off (`settings.motion`, `motionFor`), a cue that is decoration gets a 0 or half in `motionFor`; one that says what happened stays. Particles through `ctx.emitter`
  (pieces on `art1`, `tools/build_sprites.py` `FX`); a burst drawn at a plate's depth on the belt takes one emitter of a
  `DepthBursts` pool (`fx/context.ts`), since an emitter's depth moves all its live pieces. A flash that a repeated tap
  can start waits `MOTION.refused.gapMs` after the last (under three flashes a second, WCAG 2.3.1). The core does not change.
- **A sound or a haptic (SB-T09):** the master in `art/audio/` and its row in `tools/build_audio.py` (`SFX`, with its
  credit), then `python tools/build_audio.py`; the cue in `audio/sounds.ts` (`SFX`: file, volume, least gap) and where it
  plays: a core event in `audio/SoundFx.ts`, a screen's moment through `gameAudio(scene)?.play(cue)`; every kit button
  plays `button` through `setButtonSound` (`ui/kit.ts`). A haptic is a pattern in `audio/haptics.ts` (`HAPTIC`), one per
  cause. `audio/sounds.test.ts` fails when a master changed after the last build. Credits: `art/audio/CREDITS.md`.
- **An analytics event:** `log.log(name, data)` on the `EventLog` made in `main.ts`; an event of a level goes
  into `analytics/levelLog.ts` (it listens on `sim.on(...)`), an event of a screen is logged by that screen.
- **How a stack is drawn (SB-T07-Q16):** `view/stackLook.ts` (pure, tested) gives each plate of a pile its
  height; `BeltView` and `ChefView` draw from it.
- **Art (SB-T15; SB-T10 made the masters):** a sprite is a frame on one of two sheets in `src/assets/sprites/`
  (`art1`: level 1's board, loads before the first tap; `art2`: the later and deluxe dishes, the decor and the card
  plates, loads behind play, SB-T15-Q4). The sheets are committed and rebuilt from the masters in `art/sprites/` by
  `python tools/build_sprites.py` (frame sizes, which group, the pivots); `view/art.test.ts` fails when a master
  changed after the last build, a frame the code names is missing, or level 1 needs an `art2` frame. In code, a frame
  is named in `view/art.ts` and shown with `addLook` (and swapped with `setLook`) at its design size, `ART_SCALE`;
  positions stay in `layout.ts`. A way into a screen that needs `art2` (a level after 1, Home) goes through
  `whenArt2` in `scenes/artGate.ts`: a spinner until it is in, never a placeholder. The play check fails on any
  texture key that is not a sheet or a code-drawn part (`allowedTexture`, `CODE_TEXTURES` in `view/art.ts`).
  **The plate's look** is baked into the frames by the build script, not drawn in code: `FILL` (`"b"`: the whole plate
  in the dish colour, a lighter ring inside the rim), `DISH_FIT` (0.65 of the plate's width), `DISH_CENTRED` and
  `DISH_INSIDE` (no dish past the plate's edge) in `tools/build_sprites.py` (SB-T15-Q21 to Q23); options are tried on
  a sheet first with `art/pipeline/t15_plate_sheet.py`.
- **A code-drawn shape (SB-T15, the phone's heat):** draw it on a `Sketch` (`view/sketch.ts`) and `commit()` it,
  or bake it once with `bakeTexture` and show it as an image, never a Graphics left on screen: Phaser 4 rebuilds every
  Graphics object's triangles every frame, which was over 90% of the frame's work on the board
  (`tools/frame_profile.mjs`). Redraw only when the shape changes. A new baked key goes into `CODE_TEXTURES`.
- **Nothing renders into a texture during play (SB-T18, the phone's frame stalls):** on the iPhone 13 one render
  into a texture (a `Sketch.commit()` or `clear()`, a `bakeTexture`) costs about 1.2 ms of script, and a dozen of
  them on a core event missed the screen's refresh (`docs/sessions/SB-T18-r1.md`). A part that changes on a core
  event is images of textures baked when the scene starts, switched with `setTexture`, shown or hidden: the order
  bubbles (one per order size, seat and door), their icons and ticks (`CustomersView`), the belt meter's segments
  (`HudView`), the door count's pill (one width per number of characters, the widest count of that length the
  level can show, SB-T18-Q1; only its text is drawn again in play, about 0.8 ms on the phone). A spot is touched
  only when what it shows changed. A `Sketch` is for what is drawn when a scene or a panel opens.
  `python tools/frame_read.py` on a round's frames files counts the renders into textures by trigger.
- **The tap hint:** `view/hint.ts` (which plates, when; pure, tested) and `view/HintView.ts` (pulse and hand);
  switched per level by `LevelDef.hint` (`'firstMove'` or `'always'`). `HintView.onShown` is the hook for the
  `hint_shown` analytics event.
- **A tuning number:** `core/tuning.ts` or the level's row, then the rules doc if it is a rule.

## Checks

- `npm test`: Vitest on `core/` (with the generator, the checker and Continue), `data/` (every level pinned, every
  row through the checker), `meta/` (coins, buying and placing, packs, the save on missing or damaged storage, the
  level flow), `analytics/`, `view/beltPath.ts`, `view/hint.ts`, `view/stackLook.ts`, `view/art.ts` (the sheets
  against the masters) and `platform/frameRate.ts`.
- `npm run typecheck`.
- `npm run probe`: measurement sweeps on the core (`tools/*.probe.ts`, `vitest.probe.config.ts`); they print
  numbers and are not part of `npm test`. Results: `docs/research/difficulty-probe.md`,
  `docs/research/reserve-choice-probes.md`, `docs/research/lever-sweep.md` (SB-T07). `npm run levels`
  (`tools/check_levels.probe.ts`): the level table through the checker, one line per level and the curve;
  `tools/table_draft.probe.ts`: the curve table on 200 fresh runs per level (SB-T14-Q14).
  `tools/tap_read.probe.ts` replays a guided round's tap files on the core (the round levels frozen in
  `tools/rounds/`) and prints the timing numbers, `tools/tap_detail.probe.ts` the tap rates, the reserve's use,
  every move to the reserve and the bots on the same levels; `tools/round_levels.probe.ts` and
  `tools/round2_levels.probe.ts` printed the rounds' picks (their writers are retired).
- `node tools/sound_check.mjs <url>` (SB-T09): headless, what the game plays through `__sb.audio()`: the loop behind
  play, taps and serves with a buzz each, a rising run, nothing while paused, Home's loop, Music and Sound off at once
  and after a reload, Haptics off kept with no buzz on a serve, a loop that loads during a pause silent until the tap. `python tools/build_audio.py`: the sound files from the masters.
- `node tools/play_check.mjs <url>`: headless Chrome with real touches on the built or dev page, from a first
  visit, through every screen (first visit, pause, win, x2 ad, the next level's card, fail, Continue ad, Retry,
  Pause menu, Home, Shop, Settings, the first-purchase detour, Collection, reloads, reset); `SB_SHOTS=<folder>`
  saves a screenshot of each; it fails on a placeholder texture (SB-T15). `python tools/screens_sheet.py` lays
  those screenshots out as the every-screen sheet. `node tools/frame_profile.mjs <url> <level>`: where a frame's
  time goes, in headless Chrome at phone size (SB-T15). `npm run size` (after `npm run build`): the game's bytes
  before the first tap and behind play. `npx vitest run --config vitest.probe.config.ts --reporter=verbose
  tools/price_table.probe.ts`: SB-T08's price table. `node tools/shot.mjs
  <folder> <name>=<url> ...` saves phone-sized screenshots of any link (option sheets). `node tools/board_shot.mjs
  <url> <out.png> [ticks]` and `python tools/board_diff.py`: a level's opening board before and after a change to
  how it is drawn, compared pixel by pixel (SB-T18). `node tools/door_pill_shot.mjs <url> <out.png>`: the door
  count's pill for every count of a level at iPhone size, as wide as its text against the width the game bakes.
