# Module map

The game's code, one page. Read this before opening files. A ticket that changes the structure (a folder, an
event, a seam) updates this page in the same commit (SB-T06-Q10).

## Layers

Dependencies point down only. `core` imports nothing from the other folders.

| Folder | What it holds | Imports |
|---|---|---|
| `core/` | The rules (`docs/design/rules.md` section 3): no Phaser, no DOM, fixed 60 ticks a second, typed events | nothing |
| `data/` | Level data (`levels.ts`) and dish looks (`dishes.ts`: plate colour, placeholder symbol) | `core` types |
| `view/` | Phaser drawing, one class per board part (belt, chef, tray, customers, flights, HUD, hint); every coordinate in `layout.ts` | `core`, `data` |
| `screens/` | Panels over the board: Win and Fail (`ResultPanel.ts`) | `view/layout` |
| `platform/` | The browser: automatic pause and resume (`pause.ts`) | nothing |
| `scenes/` | `LevelScene.ts`: makes the Sim and the views, feeds time and taps, turns events into effects | all above |
| `main.ts` | Boots Phaser at device pixels, the pause hooks, the `?test` hook for `tools/play_check.mjs` | all above |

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
- **An effect, a sound, haptics (SB-T09) or an analytics event (the logger comes in SB-T07, SB-Q21):** a listener on `sim.on(...)` in its
  own module, attached in `LevelScene`; the core does not change.
- **Art (SB-T15; SB-T10 makes the sprites):** replace the texture keys made in `view/textures.ts` (`plate:<dish>`, `face`, `chef`) with
  sprites; positions stay in `layout.ts`.
- **The tap hint:** `view/hint.ts` (which plates, when; pure, tested) and `view/HintView.ts` (pulse and hand);
  switched per level by `LevelDef.hint` (`'firstMove'` or `'always'`). `HintView.onShown` is the hook for the
  `hint_shown` analytics event.
- **A tuning number:** `core/tuning.ts` or the level's row, then the rules doc if it is a rule.

## Checks

- `npm test`: Vitest on `core/`, `view/beltPath.ts` and `view/hint.ts`.
- `npm run typecheck`.
- `npm run probe`: measurement sweeps on the core (`tools/*.probe.ts`, `vitest.probe.config.ts`); they print
  numbers and are not part of `npm test`. Results: `docs/research/difficulty-probe.md`,
  `docs/research/reserve-choice-probes.md` (SB-T07).
- `node tools/play_check.mjs <url>`: headless Chrome with real touches on the built or dev page (pause and tap,
  win and Play again, overflow fail and Retry); `SB_SHOTS=<folder>` saves screenshots.
