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
| SB-T15-Q16 | **The decor layout is reworked in SB-T17**, on the new wall and counter (round 2, R7: the light plank at the wall's left edge reads as a white gap; the lantern hangs from nothing; the plant is small and alone; the curtain does not cover the doorway; the sign is small and off centre, its slot at x 470 while the wall's doorway is centred at x 455). As recommended. Not taken: moving the slots on today's wall now (done twice). |
| SB-T15-Q17 | **One decor purchase shows several copies:** a lantern hangs as 3 or 4 in a row from a beam or cord, a plant stands at both ends of the counter; the shop and prices unchanged. As recommended. Not taken: each copy bought separately (the price table, SB-T08-Q15, redone). |

## Run log

- **Chat 1** (2026-12-01, Opus high, peak context about 265k, no helpers): read the ticket and the code; screenshots
  of every screen before the art (`art/work/t15/before/`, gitignored); question round SB-T15-Q1 to Q6 on the framing
  sheet `docs/design/sb-t15-framing.png` and the measured sizes (`tools/sprite_sizes.py`); the build step
  `tools/build_sprites.py` and the two sheets in `src/assets/sprites/` (art1 24 frames, 2048x2048, 363 KB; art2 21
  frames, 2048x512, 151 KB; 514 KB in all); `src/view/art.ts` (frame names, the deluxe swap, `addLook`/`setLook`,
  `queueArt`), `src/view/art.test.ts` (sheets built from the current masters, every named frame present, level 1's
  frames in art1). Stopped at the quiet zone before the views: the game still draws the placeholders.
- **Chat 2** (2026-12-01, Opus high, peak context about 275k, no helpers): the two load groups with the `art2` gate
  (`src/scenes/artGate.ts`); every placeholder replaced by the sprites; the placeholder check in the play check
  (`__sb.placeholders()`, `allowedTexture` in `src/view/art.ts`); chef 150 px; the every-screen sheet
  `docs/design/sb-t15-screens.png` (`tools/screens_sheet.py`, 24 screens); round 1 (SB-T15-Q7 to Q15): one style,
  the anger mark to SB-T16, the larger card plates, and the board and UI art split into SB-T17 (SB-Q26). Card
  plates cut at 1.5x (art2 2048x1024, 249 KB; 615 KB both sheets). **Readability:** every dish against its plate
  colour passes the bar of 15 (CIEDE2000, `tools/sprite_check.py dish`): lowest dragon 21.7, salmon nigiri 23.3,
  deluxe salmon nigiri 25.9, deluxe philadelphia 27.9, the rest 36 to 60; on the iPhone 13 (fit 0.72, ratio 3) a
  belt plate is 63 CSS px across (190 device px), a bubble icon 23 CSS px, a customer 119 CSS px tall, the tap
  area 92 CSS px across. **The phone's heat, the cause found:** Phaser 4 rebuilds every Graphics object's triangles
  every frame; measured with `tools/frame_profile.mjs` (headless Chrome, 390x844 at 3x, level 12, bot taps):
  Phaser's step 2.52 ms a frame as built, 0.19 ms with every Graphics hidden, 2.97 ms with every image hidden; main
  thread busy 48%. Fixed by baking every code-drawn shape that does not change each frame into a texture
  (`src/view/sketch.ts`) and moving images for the slats and hint rings: step 0.29 ms, busy 7.7%, Graphics commands
  1930 to 115 (headless at 170 Hz, so compare the conditions, not the absolute numbers). Frame rate logging in rounds
  (`src/platform/frameRate.ts`, one `fps` event per 10 s) and `tools/fps_read.py` (30 s run, whole level, trend,
  first tap), checked end to end on a short headless round. Checks: `npm test` 113 pass (one checker test failed once
  under load and passed on rerun, `src/core` untouched), typecheck clean, play check ok against the dev server.

## Handoff

Chats 1 and 2 put the sprites into the game, found and fixed the cause of the phone's heat, and built the frame-rate
logging. Branch `sb-t15-art` (not merged). Decisions SB-T15-Q1 to Q15 stand; the board and UI art is SB-T17
(SB-Q26), so Done when 3 ("code-drawn parts in the style") is settled there, not here: say so at the close.

**Left, in order:**

1. **The phone round (round 2 of this ticket, the last one allowed, rule 8):** one round covers the look and the
   numbers. Build (`npm run build`), serve with `npm run preview:host` (4174), and give the user a checklist through
   the `guided-session` skill: open `http://<PC>:4174/?round=t15r2` on the iPhone 13 from a cold start (a first
   visit: reset progress first, or a private tab), play level 1 to level 3, then levels 6 and 12 via
   `&level=6` and `&level=12` (each a fresh load, so each sends its own file) for at least 2 minutes of play
   each, and note the phone's heat by hand (cool, warm, hot) after 5 minutes. On the same visit they look at the
   screens on the phone: the sprites' sharpness (the new-dish card's plate, SB-T15-Q10), the customers, the decor,
   the anger mark. The files land in `docs/sessions/events/`; read each with `python tools/fps_read.py <file>`.
   Bar (SB-T04): average at least 58, no second under 50, over the first 30 s and the whole level; the trend
   shows heat as falling numbers over the minutes. If it misses, profile the screen that misses with
   `node tools/frame_profile.mjs <url> <level>`; the 3 Graphics left are the wall, the HUD meter (plain rects) and
   the fail panel's cross; Home's empty decor outlines (`DecorView`) still redraw while one pulses.
2. **Bytes** (Done when 6): `npm run size` reads `dist/spikes/` too, so run `npm run build:spikes` first (or fix
   the script to skip missing spike pages), then `npm run build` and `npm run size`; against SB-Q13 (under 3 MB to
   the first level, under 5 MB in all). The sheets are 615 KB.
3. **`first_tap`** comes from the round 1 file (`fps_read.py` prints it).
4. **Close (Done when 7):** `src/README.md`: the art section (`src/view/art.ts`, the two groups and
   `src/scenes/artGate.ts`, `ui` imports `view/art`, the test hook's `textures`, `placeholders` and `game`), and
   `src/view/sketch.ts` (every code-drawn shape that does not change each frame goes through it; why). `AGENTS.md`:
   the sheets in `src/assets/sprites/`, rebuilt by `python tools/build_sprites.py`, checked by
   `src/view/art.test.ts`; the new tools `tools/screens_sheet.py`, `tools/frame_profile.mjs`, `tools/fps_read.py`.
   Then `npm test`, `npm run typecheck`, `node tools/play_check.mjs` against `npm run preview`; the run log; close by
   the ticket rules (row in `docs/tickets/README.md`, SB-T17 marked ready, the file to `closed/`, paths fixed).

**Gotchas:**
- Do not edit `src/` while a headless check runs against the dev server: the reload breaks the run.
- A baked shape's texture is freed with its image (`Sketch` listens for the image's `destroy`); `bakeTexture` keys
  are remade on every scene start. A new baked key must be added to `CODE_TEXTURES` in `src/view/art.ts`, or the
  placeholder check fails (Sketches, `sketch:<n>`, pass by pattern).
- The browser pane runs hidden here, so its frames are throttled: profile in headless Chrome, not in the pane.

**Start line for chat 3:** **Model:** Opus, high effort.

```
Read docs/tickets/SB-T15-art-into-game.md and continue ticket SB-T15 from its Handoff (chat 3).
```
