# Module map

The game's code, one page. Read this before opening files. A ticket that changes the structure (a folder, an
event, a seam) updates this page in the same commit (SB-T06-Q10).

## Layers

Dependencies point down only. `core` imports nothing from the other folders.

| Folder | What it holds | Imports |
|---|---|---|
| `core/` | The rules (`docs/design/rules.md` section 3): no Phaser, no DOM, fixed 60 ticks a second, typed events | nothing |
| `data/` | Level data (`levels.ts`), the levels of SB-T07's guided rounds (`roundLevels.ts` and the generated `roundLevelsR2.ts`, removed when SB-T07 closes) and dish looks (`dishes.ts`: plate colour, placeholder symbol) | `core` types |
| `analytics/` | The event log (`log.ts`: console and local store, A/B version on every event), a level's events (`levelLog.ts`, on `sim.on`), the tap file of a guided round (`tapFile.ts`); no Phaser, no DOM | `core` |
| `view/` | Phaser drawing, one class per board part (belt, chef, tray, customers, flights, HUD with the strike stars, hint); every coordinate in `layout.ts` | `core`, `data` |
| `screens/` | Panels over the board: Win (with the stars kept, SB-T07-Q27) and Fail (`ResultPanel.ts`) | `view/layout` |
| `platform/` | The browser: automatic pause and resume (`pause.ts`); a guided round's status line and the sending of its tap files (`round.ts`) | `analytics` types |
| `scenes/` | `LevelScene.ts`: makes the Sim and the views, feeds time and taps, turns events into effects | all above |
| `main.ts` | Boots Phaser at device pixels, the pause hooks, the event log and its console command, the link parameters, the `?test` hook for `tools/play_check.mjs` | all above |

## Link parameters and the console

| In the address | Does |
|---|---|
| `ab=A` or `ab=B` | The A/B version every logged event carries; remembered for later visits; default A (SB-Q21; what differs is SB-T11's) |
| `level=<key>` | Opens a level of `data/roundLevels.ts` instead of level 1 (SB-T07's rounds): round 1's `built`, `six`, `dig4`, `dig6` (one strike, as played), round 2's `r2a` to `r2d` |
| `round=<name>` | A guided round: every play's taps go to the PC as a file (`docs/sessions/taps/`, written by the dev and preview servers) and one small status line shows |
| `test` | The headless check's hook (`window.__sb`) |
| `dpr=<n>` | Overrides the device pixel ratio |

In the browser console: `sbLog()` gives every stored event, `sbLog.json()` the same as text, `sbLog.clear()` empties
the store. Events (rules section 10) logged so far: `session_start`, `session_end`, `first_tap`, `level_start`,
`level_complete`, `level_fail`, `retry`, `hint_shown`; a later ticket logs its own through the same `EventLog`.

## core/

| File | Role |
|---|---|
| `sim.ts` | `Sim`: composes the parts, `tap(slot)`, `step()` (one tick), `advance(ms)`, `on(listener)` |
| `belt.ts` | Spots moving one unit per tick; loop position 0 is the chef's drop point; a spot holds one plate or a stack (`slots` is the top plate, `under` the covered ones; SB-T07) |
| `kitchen.ts` | The plate list (starts again at the end), the kitchen timer and its catch-up on a low belt, the plate in hand, the overflow countdown and the strikes (SB-T07-Q23) |
| `customers.ts` | Seats, door, queue; which seat needs a dish (leftmost first); eating; seating from the door |
| `tray.ts` | Tray slots (a plate, `'inbound'` while one flies there, or empty) |
| `level.ts` | `LevelDef` (one level's data, with the optional `stackSizes`) and `validateLevel` |
| `tuning.ts` | Numbers that are not per level (lap time, flight, eating, overflow seconds, strikes); never inside logic |
| `events.ts` | `SimEvent`, every event the core sends |
| `bot.ts` | A greedy player (`chooseTap`, `playLevel`) for tests and the headless check; SB-T07's checker bot grows here |
| `types.ts` | `DishId`, `Plate`, `Customer`, `Flight`, `Phase` |

**Events** (`events.ts`): `started`, `plateAdded`, `plateSent`, `plateLanded`, `tapRefused`, `orderComplete`,
`customerLeft`, `customerSeated`, `overflowWarning`, `overflowCleared`, `strike`, `won`, `failed`. `strike` (three
strikes, SB-T07-Q23): a countdown ran out with strikes left; it carries the fallen plates and the strikes left, and
the view drops the plates and flies a star to the chef (SB-T07-Q26). Each carries `tick`;
`plateAdded` also carries `covered`, the plates under the one set down (empty unless the level stacks plates).

## Where to add things

- **A level, the generator and checker (SB-T07), the level table (SB-T14):** produce `LevelDef`s in `data/`; the generator and the checker bot
  live in `core/` (no Phaser), so they run in tests in milliseconds.
- **A blocker (SB-T14):** its state on `Plate` or `Customer` in `core/types.ts`, its rule in the part it changes
  (a tap rule in `Sim.tap`, a timer in `Sim.step`), a new event in `events.ts` if the view must react, its look in
  the matching `view/` class.
- **A screen (SB-T08):** a class in `screens/`; a new Phaser scene in `scenes/` for Home, Shop, Collection.
- **An effect, a sound, haptics (SB-T09):** a listener on `sim.on(...)` in its own module, attached in
  `LevelScene`; the core does not change.
- **An analytics event:** `log.log(name, data)` on the `EventLog` made in `main.ts`; an event of a level goes
  into `analytics/levelLog.ts` (it listens on `sim.on(...)`), an event of a screen is logged by that screen.
- **How a stack is drawn (SB-T07-Q16):** `view/stackLook.ts` (pure, tested) gives each plate of a pile its
  height; `BeltView` and `ChefView` draw from it.
- **Art (SB-T15; SB-T10 makes the sprites):** replace the texture keys made in `view/textures.ts` (`plate:<dish>`, `face`, `chef`) with
  sprites; positions stay in `layout.ts`.
- **The tap hint:** `view/hint.ts` (which plates, when; pure, tested) and `view/HintView.ts` (pulse and hand);
  switched per level by `LevelDef.hint` (`'firstMove'` or `'always'`). `HintView.onShown` is the hook for the
  `hint_shown` analytics event.
- **A tuning number:** `core/tuning.ts` or the level's row, then the rules doc if it is a rule.

## Checks

- `npm test`: Vitest on `core/`, `analytics/`, `view/beltPath.ts`, `view/hint.ts` and `view/stackLook.ts`.
- `npm run typecheck`.
- `npm run probe`: measurement sweeps on the core (`tools/*.probe.ts`, `vitest.probe.config.ts`); they print
  numbers and are not part of `npm test`. Results: `docs/research/difficulty-probe.md`,
  `docs/research/reserve-choice-probes.md` (SB-T07). `tools/tap_read.probe.ts` replays a guided round's tap files
  on the core and prints the timing numbers, `tools/tap_detail.probe.ts` the tap rates, the reserve's use, every
  move to the reserve and the bots on the same levels; `tools/round_levels.probe.ts` printed round 1's levels (its writer is retired), `tools/round2_levels.probe.ts` picks and
  writes round 2's (`SB_WRITE=1`).
- `node tools/play_check.mjs <url>`: headless Chrome with real touches on the built or dev page (pause and tap,
  win and Play again, two strikes then the overflow fail, and Retry); `SB_SHOTS=<folder>` saves screenshots. `node tools/shot.mjs
  <folder> <name>=<url> ...` saves phone-sized screenshots of any link (option sheets).
