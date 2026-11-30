# Module map

The game's code, one page. Read this before opening files. A ticket that changes the structure (a folder, an
event, a seam) updates this page in the same commit (SB-T06-Q10).

## Layers

Dependencies point down only. `core` imports nothing from the other folders.

| Folder | What it holds | Imports |
|---|---|---|
| `core/` | The rules (`docs/design/rules.md` section 3): no Phaser, no DOM, fixed 60 ticks a second, typed events | nothing |
| `data/` | Level data (`levels.ts`), the levels of SB-T07's guided rounds (`roundLevels.ts`, generated, removed when SB-T07 closes) and dish looks (`dishes.ts`: plate colour, placeholder symbol) | `core` types |
| `analytics/` | The event log (`log.ts`: console and local store, A/B version on every event), a level's events (`levelLog.ts`, on `sim.on`), the tap file of a guided round (`tapFile.ts`); no Phaser, no DOM | `core` |
| `view/` | Phaser drawing, one class per board part (belt, chef, tray, customers, flights, HUD, hint); every coordinate in `layout.ts` | `core`, `data` |
| `screens/` | Panels over the board: Win and Fail (`ResultPanel.ts`) | `view/layout` |
| `platform/` | The browser: automatic pause and resume (`pause.ts`); a guided round's status line and the sending of its tap files (`round.ts`) | `analytics` types |
| `scenes/` | `LevelScene.ts`: makes the Sim and the views, feeds time and taps, turns events into effects | all above |
| `main.ts` | Boots Phaser at device pixels, the pause hooks, the event log and its console command, the link parameters, the `?test` hook for `tools/play_check.mjs` | all above |

## Link parameters and the console

| In the address | Does |
|---|---|
| `ab=A` or `ab=B` | The A/B version every logged event carries; remembered for later visits; default A (SB-Q21; what differs is SB-T11's) |
| `level=<key>` | Opens a level of `data/roundLevels.ts` (`built`, `six`, `dig4`, `dig6`) instead of level 1 (SB-T07's rounds) |
| `stack=a`, `b` or `c` | How a stack of plates is drawn (`view/stackLook.ts`: peek, ring, chip); remembered, so a later link without it keeps the look |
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
| `kitchen.ts` | The plate list (starts again at the end), the kitchen timer and its catch-up on a low belt, the plate in hand, the overflow countdown |
| `customers.ts` | Seats, door, queue; which seat needs a dish (leftmost first); eating; seating from the door |
| `tray.ts` | Tray slots (a plate, `'inbound'` while one flies there, or empty) |
| `level.ts` | `LevelDef` (one level's data, with the optional `stackSizes`) and `validateLevel` |
| `rules.ts` | `RuleSet`: rule switches measured in SB-T07 (reserve as a stack, the player seats customers); the default is the game as built; what is not picked is removed at SB-T07's pick |
| `tuning.ts` | Numbers that are not per level (lap time, flight, eating, overflow seconds); never inside logic |
| `events.ts` | `SimEvent`, every event the core sends |
| `bot.ts` | A greedy player (`chooseTap`, `playLevel`) for tests and the headless check; SB-T07's checker bot grows here |
| `types.ts` | `DishId`, `Plate`, `Customer`, `Flight`, `Phase` |

**Events** (`events.ts`): `started`, `plateAdded`, `plateSent`, `plateLanded`, `tapRefused`, `orderComplete`,
`customerLeft`, `customerSeated`, `overflowWarning`, `overflowCleared`, `won`, `failed`. Each carries `tick`;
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
- **How a stack is drawn (SB-T07):** `view/stackLook.ts` (pure, tested) gives each plate of a stack its place;
  `BeltView` and `ChefView` draw from it.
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
  on the core and prints the timing numbers; `tools/round_levels.probe.ts` picks and writes the round levels.
- `node tools/play_check.mjs <url>`: headless Chrome with real touches on the built or dev page (pause and tap,
  win and Play again, overflow fail and Retry); `SB_SHOTS=<folder>` saves screenshots. `node tools/shot.mjs
  <folder> <name>=<url> ...` saves phone-sized screenshots of any link (option sheets).
