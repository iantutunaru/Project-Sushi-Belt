# SB-T15 Art into the game

**Model:** Opus, high effort. **Size:** 1 to 2 chats.
**Depends on:** SB-T10 (the sprites), SB-T08 (the screens and the shared button and panel kit), SB-T14 (the
blockers and levels). **Settles:** no placeholder art left, the Woodblock Stickers style held on every screen
(criteria 4 and 15), with the download size and the time to the first tap still inside their targets.

## Goal

Put SB-T10's sprites into the game, draw the code-drawn parts in the same style, and decide what loads before the
first tap. Split out of the old SB-T10 row by SB-Q19.

## Facts this ticket rests on

- Where art goes in the code: `src/README.md` ("Art": the texture keys made in `src/view/textures.ts`; positions
  stay in `src/view/layout.ts`), and SB-T08's shared kit for buttons, panels and text.
- The masters are 1024 px; a plate is about 65 px wide on a 390 px wide phone screen (SB-T06-Q3), drawn at device
  pixels (ratio 3 on the iPhone 13).
- Today's download: 0.362 MB gzip, one page (SB-T06 results). Targets (SB-Q13): under 3 MB on the wire to the
  first level, under 5 MB in total. Criterion 13: playable within about 3 s of loading.
- Drawn in code in the style (rules section 8): the belt (washi cream, indigo frame: SB-T03-Q3), panels, buttons,
  the fill meter, the tray, the order bubbles; ink outline, white cut edge, hard shadow.
- **To re-evaluate here, in its own question round (SB-T10-Q12):** how customers show at the seats. The prototype's
  76 px face circles (seat faces r 38 on the 540x960 design, `src/view/layout.ts`) are a placeholder, not the
  user's decision. SB-T10 makes the animal cast full body (head to feet), each in three moods (SB-T10-Q1, Q5), so
  the round chooses the framing: full body behind the counter, a bust crop, or another, and the seat spacing it
  needs.
- **The anger mark** (SB-T10-Q21): drawn in code beside an annoyed customer's head, the same on every animal,
  popping or pulsing in; the `cust_<animal>_annoyed` sprites carry no mark.
- SB-T10's "Result: the masters for SB-T15" (`docs/tickets/closed/SB-T10-make-sprites.md`) lists the 47 masters
  with their size on screen and what its rounds left to code drawing; the whole set judged one style on
  `docs/design/sb-t10-sheet-final.png` (SB-T10-Q30). Late sprites (a look SB-T07's fail
  rule or a blocker needs) are made here with SB-T10's pipeline, reference photo first.

## Done when

1. **A build step** from masters to game-size sprites on one or more sprite sheets, run by one command, with the
   bytes measured. The image format is picked from measured size and from what iPhone Safari and Chrome show.
   Two groups: what level 1 needs (loads before the first tap) and the rest (loads behind play).
2. **Every placeholder replaced:** dishes on plates, the deluxe swap, the chef, customers (more than one face in a
   queue), decor in its slots on Home and behind the customers, blocker looks, the hint's hand, the new-dish
   card, the logo. A check that fails the build if a placeholder texture is still drawn.
3. **Code-drawn parts in the style**, changed in the shared kit and the board's views, not screen by screen.
4. **Still readable** (pillar 1) at game size on the phone: the six dishes told apart, an order bubble matched to
   its plate, the warning and the hint seen. Measured where it can be (dish against plate colour, sizes in
   pixels), the rest in the user's round.
5. **One sheet of every screen** (screenshots from `tools/play_check.mjs`, `SB_SHOTS`), judged one style by the
   user, and the same screens looked at on the phone.
6. **Load and frame rate measured again** on the production build: bytes to the first level and in total against
   SB-Q13; time to the first tap accepted on the iPhone (the `first_tap` event); a 30 s frame rate run on the
   iPhone against SB-T04's bar (average at least 58, no second under 50), its numbers sent by the page, nothing
   on screen in a normal run. **Also, by SB-T14-Q18:** a run across a whole level (SB-T14 round 1: the iPhone 13
   heated up and the game ran below 60 FPS, not measured) and the phone's heat noted; the cause found and fixed
   here if it is in the game. SB-T16 (the effects, since SB-Q25; SB-T14-Q18 named SB-T09) and SB-T11 then
   re-check it.
7. **Checks, docs, close:** `npm test`, `npm run typecheck`, the play check; `src/README.md`; where the sprite
   sheets live and how they are rebuilt in `AGENTS.md`; close by the ticket rules.

## The question round covers

- Sprite sheets committed, or built from the masters on every build.
- What the reviewer sees while the rest loads behind play, if a later level is reached before it has.
- Any late sprite: its reference photo and the pick.

## User steps

- Judge the sheet of every screen, then the same screens on the phone.
- Read out nothing: the page sends its load and frame rate numbers.

Rounds: at most two in a chat (ticket rule 8).

## Decisions

| Id | Decision |
|---|---|
| SB-T15-Q1 | **Customers at the seats: waist up behind the counter, 165 design px tall (option B)**, the counter hiding the lower body; the door customer at 0.8. Sheet `docs/design/sb-t15-framing.png` (`art/pipeline/t15_framing_sheet.py`). As recommended. Not taken: A (130 px, smaller faces), C (head and shoulders in a 76 px badge). |
| SB-T15-Q2 | **The annoyed face shows on every seated customer while the chef's countdown runs**, with the anger mark drawn in code, back to waiting when it clears. As recommended. Not taken: leaving the annoyed sprites out. |
| SB-T15-Q3 | **The built sprite sheets are committed**, rebuilt from the masters by one command; a test fails when a master changed after the last sheet build. The repo builds with Node alone. As recommended. Not taken: building the sheets on every `npm run build` (Python on every build). |
| SB-T15-Q4 | **Two load groups:** level 1's board loads before the first tap, the rest (later dishes, deluxe dishes, decor) behind play. If the rest is not in when a later level or Home is opened, the button waits with a spinner; no placeholder is ever drawn. A returning visitor's first screen waits for both. As recommended. Not taken: one group before the first tap. |
| SB-T15-Q5 | **No late sprites**: frost, the pair's board, the anger mark, the strike stars and the new-dish card are code; a dropped plate is the plate sprite; the cloche stays out (the Lid was dropped, SB-T14-Q4). A look the every-screen sheet shows missing is made then with SB-T10's pipeline. As recommended. |
| SB-T15-Q6 | **WebP at quality 90, at 2.2 device pixels per design pixel** (full sharpness on the iPhone 13: 0.72 fit x ratio 3): 682 KB for 45 sprites as single files (546 KB level 1's group), measured by `tools/sprite_sizes.py`; quality 80 485 KB, AVIF q60 337 KB (needs iOS 16), PNG 4.1 MB. As recommended. |
| SB-T15-Q7 | **The sprites read as one style on every screen** (round 1, the every-screen sheet `docs/design/sb-t15-screens.png`, 24 screens). As recommended. The user added: the UI art (the code-drawn kit) looks cheap and is to be improved, and the code-drawn board could be given depth so the chef stands behind a counter (the user's sketch); both go to the next round. |
| SB-T15-Q8 | **The anger mark stays as drawn for now; effects get a chat of their own** (SB-T16), where the mark may be redrawn with the local AI pipeline. Not taken: making it bigger or a pop-in here. |
| SB-T15-Q9 | **The chef stays 150 design px tall** at y 652, the countdown at 770. As recommended. Not taken: 160 px (head into the bubble's tail). |
| SB-T15-Q10 | **The new-dish card gets its own larger plate frames** (option B), cut at the card's size so they are sharp on the phone. Not taken: keeping the belt frame at 1.5x (recommended, judge on the phone first), showing it at 1.2x. |
| SB-T15-Q11 | **The board and UI art go to a new ticket, SB-T17 "Board and UI art", before SB-T16** (photos, option sheets, the pieces made, into the game). SB-T15 finishes the larger card plates, the phone round on the sprites, load and frame rate with the heat fix, and closes. As recommended. Not taken: inside SB-T15 (3 to 4 chats). SB-Q26. |
| SB-T15-Q12 | **The depth is made in Blender**: the belt, island and counter modelled at the game's exact layout and camera, rendered, then passed through the woodblock style model to match the sprites; tested on one piece first. Fallback for a piece that need not line up with the plates: painted from text and photos with SB-T10's pipeline. As recommended. Not taken: painted only (the belt would not match the plates' path), depth drawn in code (keeps the flat look), real-time 3D (a second renderer, more GPU work on a phone that already heats). |
| SB-T15-Q13 | **A tilted view with no perspective**: every plate the same size everywhere, walls shown as front faces; tap areas and the checker's timings unchanged. As recommended. Not taken: true perspective (far plates smaller, levels to check again). |
| SB-T15-Q14 | **The chef waist up behind the island's front wall**, like the customers behind the counter; the countdown on the wall's face as a small sign, the bubble moved down over his head; no new chef sprite. As recommended. Not taken: the chef full length, depth on the belt only. |
| SB-T15-Q15 | **The UI kit as painted pieces**: panels, buttons and the top bar cut as stretchable frames (nine-slice), picked from an option sheet; small marks (stars, ticks, the spinner) stay in code. As recommended. Not taken: code-drawn with a paper texture and shading. |

## Run log

- **Chat 1** (2026-12-01, Opus high, peak context about 265k, no helpers): read the ticket and the code; screenshots
  of every screen before the art (`art/work/t15/before/`, gitignored); question round SB-T15-Q1 to Q6 on the framing
  sheet `docs/design/sb-t15-framing.png` and the measured sizes (`tools/sprite_sizes.py`); the build step
  `tools/build_sprites.py` and the two sheets in `src/assets/sprites/` (art1 24 frames, 2048x2048, 363 KB; art2 21
  frames, 2048x512, 151 KB; 514 KB in all); `src/view/art.ts` (frame names, the deluxe swap, `addLook`/`setLook`,
  `queueArt`), `src/view/art.test.ts` (sheets built from the current masters, every named frame present, level 1's
  frames in art1). Stopped at the quiet zone before the views: the game still draws the placeholders.

## Handoff

Chat 1 built the sheets; chat 2 puts them into the game. Branch `sb-t15-art` (not merged). Decisions SB-T15-Q1 to
Q6 above stand.

**Left, in order** (Done when 2 to 7):

1. **Load the groups** (SB-T15-Q4). `BootScene` in `src/main.ts` gets a `preload()`: `queueArt(this.load, 'art1')`,
   and `'art2'` too unless the first scene is the first visit's level 1. Then a small parallel scene (launched by
   Boot before it starts the first scene) queues `art2` and emits `ART2_READY` on `game.events`. A gate
   `whenArt2(scene, go)`: `artReady(scene)` then `go()`, else a kit overlay with a spinner until the event. Call it in
   `LevelScene.next()` (any level after 1), `LevelScene.goHome()` and `HomeScene.play()`.
2. **Replace the placeholders in the views** with `addLook`/`setLook` and `ART_SCALE` (art frames carry their own
   pivot: drop `setOrigin(shapeOrigin(...))` for them; scale `k * ART_SCALE`, not `k / tex`). In `textures.ts` remove
   the plate, face, chef and hand drawing (keep stars, frost, the pair's board) and the `PlaceholderSymbol` in
   `data/dishes.ts`; `makeTextures(..., deluxe)` callers call `setDeluxe(meta.deluxe)` instead, and `plateKey` moves
   to `art.ts`. `KeyedSprites.get(id, key, origin?)` uses `setLook` and sets an origin only when given. Sites: BeltView,
   TrayView, FlightsView, ChefView (moods: calm; alarmed while `k.warning`; happy on `won`; the glow as an ellipse
   round the taller chef), CustomersView (rewrite: `customerFrame(animalOf(c.index, level.id), mood)` with origin at
   the counter line, placed at `(SEATS.xs[s], COUNTER.top + 2)` under the counter's depth, door at `DOOR.faceScale`;
   mood happy while eating, annoyed for every seated customer while `sim.kitchen.warning` (SB-T15-Q2) with a code
   anger mark beside the head; remove the code door frame and stools: the backdrop has the doorway), DecorView (the
   backdrop at `(0, 80)` behind everything, decor as images per slot fitted into `DECOR_SPOTS`, the curtain on the
   front layer; keep `drawEmptySlot` for Home; delete `drawDecor` from `decorLook.ts`), HintView and HomeScene's
   guide hand (`PAW`, origin = the fingertip pivot), HudView and HomeScene coins (`COIN` image at `HUD.coins.r`),
   LevelScene's coin flights, LevelCards (new-dish card plate; the logo banner gets `LOGO_CHEF` beside the
   lettering, SB-T10-Q9), MetaScreens (Collection plates and `UNKNOWN_PLATE`; `decorCell` as an image),
   ResultPanels, kit (`drawCoin` and the `coin` icon become the sprite, an image child of the button's container).
3. **The placeholder check** (Done when 2): `window.__sb.textures()` in the `?test` hook lists every texture key on
   screen (images in every active scene's display list, containers included); `tools/play_check.mjs` fails on any
   key not in `art1`, `art2` or the code-drawn style list (stars, frost, board, Phaser's `__DEFAULT`/`__WHITE`).
4. **Layout to the art**: `CHEF` (the sprite is 160 design px tall at 650: its head meets the bubble's tail, its feet
   the countdown at `countY` 752; try 150 tall at y 652 with `countY` 770; `CHEF_H` in the build script), the
   customers 165 tall (SB-T15-Q1). Rebuild with `python tools/build_sprites.py` after any size change.
5. **Every-screen sheet** (Done when 5): `SB_SHOTS=<folder> node tools/play_check.mjs` against `npm run preview`,
   then one contact sheet of the 23 shots for the user (round 1), then the same screens on the phone (round 2,
   `npm run preview:host`). Readability numbers (Done when 4): dish against plate colour is SB-T10's
   `tools/sprite_check.py`; sizes in px on the phone from the fit (0.72 x 3).
6. **Load and frame rate** (Done when 6, SB-T14-Q18): bytes with `npm run size` (the sheets are Vite assets now);
   the `first_tap` event on the phone; a 30 s and a whole-level frame-rate run sent by the page (SB-T04's probe in
   `spikes/` has the method), the phone's heat noted; look for the heat's cause (Graphics redrawn every frame: the
   belt slats in `BeltView.render`, the hint rings, the meter) and fix it here.
7. **Close**: tests, typecheck, play check; `src/README.md` (the art section, `art.ts`, the two groups);
   `AGENTS.md` (where the sheets live: `src/assets/sprites/`, rebuilt by `python tools/build_sprites.py`, checked by
   `src/view/art.test.ts`); the ticket rules.

**Gotchas:**
- The heredoc in Bash collapses backslash escapes (`\r\n` broke `build_sprites.py` once); multi-line Python in a
  scratchpad file.
- Python's text mode on Windows writes CRLF: open files with `newline=''` (two docs went CRLF once).
- The sheet test hashes the masters and `tools/build_sprites.py` (line ends as LF), so any edit to the script needs a
  rebuild and a commit of the sheets in the same commit.
- art1 is 2048x2048 although only 1116 px of its height is used (87% of a 2048x1024 by area; the skyline packer
  could not fit it); WebGL mipmaps need power-of-two sheets (`render.mipmapFilter` is not set yet: set
  `'LINEAR_MIPMAP_LINEAR'` in the game config so the PC screen, at about 1 device px per design px, stays smooth).
- Customers were cut at 64% of their height (`CUSTOMER_HIDDEN` 0.36): the pivot is the cut line, which sits at the
  counter's top edge.

**Start line for chat 2:**

**Model:** Opus, high effort.
`Read docs/tickets/SB-T15-art-into-game.md and continue ticket SB-T15 from its Handoff (chat 2).`
