# SB-T17 Board and UI art

**Model:** Opus, high effort. **Size:** 2 to 3 chats planned (photos, the shape test and the option sheet; the pieces made
and judged; into the game, the phone round and the measurements); after SB-T17-Q8 (perspective) about 4 to 5.
**Depends on:** SB-T15 (the sprites in the game), SB-T18 (the frame stalls on the phone, SB-T15-Q24).
**Settles:** the board and the UI kit in the same painted woodblock style as the sprites: the belt and the chef's
island with depth, the counter and its tray, the top bar, the buttons, the panels and the bubbles. SB-T16 then
builds the motion on this final look.

Split out of SB-T15 on 2026-12-01 (SB-T15-Q11 to Q15, SB-Q26), after the user judged the every-screen sheet: the
sprites read as one style, but the code-drawn parts look cheap beside them, and the board should have depth so the
chef stands behind his island like the customers behind the counter (the user's sketch).

## Goal

Replace the flat code-drawn board and kit with painted pieces that match the sprites, and give the board depth: the
belt and the island get thickness, the island a front wall, the chef shown waist up behind it. Play does not change:
every plate stays the same size and in the same place, so the tap areas and the checker's timings hold.

## Facts this ticket rests on

- **Decided in SB-T15** (its file, `docs/tickets/closed/SB-T15-art-into-game.md` once closed):
  - Q11: this work is its own ticket, before SB-T16.
  - Q12: the board is modelled in Blender at the game's exact layout and camera, rendered, then passed through the
    woodblock style model (LoRA `sb_woodblock_v1`) to match the sprites. A test on one piece comes first. Fallback for
    a piece that need not line up with the plates: painted straight from text and photos with SB-T10's pipeline.
  - Q13: a tilted view with no perspective: every plate the same size everywhere; walls show as front faces.
  - Q14: the chef waist up behind the island's front wall; the countdown on the wall's face as a small sign; the
    bubble moved down to stay over his head. No new chef sprite.
  - Q15: the panels, buttons and the top bar are painted pieces cut as stretchable frames (nine-slice); small marks
    (stars, ticks, the spinner) stay in code.
  - Q16: the decor layout is reworked here, on the new wall and counter. The user's notes on SB-T15 round 2 (R7,
    screenshot of a level with every slot filled): the light plank at the wall picture's left edge reads as a white
    gap; the lantern hangs from nothing, and there should be 3 or 4; the bonsai and the bamboo are small and should
    stand on the counter, one at each end; the curtain is too small and covers nothing (it should hang over the
    doorway); the sign is too small and off centre. Measured: the slots (`DECOR_SPOTS` in `src/view/layout.ts`) are
    centred on the old door box at x 470, while the doorway in the wall picture is centred at x 455; the curtain
    slot is 88x40 design px, the plant slot 46x84.
  - Q17: one decor purchase shows several copies (3 or 4 lanterns in a row from a beam or cord, a plant at each end
    of the counter); the shop and the prices (`src/meta/economy.ts`) do not change.
- **Unknown, found out first:** whether the style pass keeps Blender's shapes exact enough (the plates ride the
  belt's centre line, `BELT` in `src/view/layout.ts`), and how the pass is run with FLUX.2 Klein in local ComfyUI
  (`tools/comfy_gen.py`, `art/pipeline/`): an edit with the render as reference image, or another way. Test it on
  the belt's straight run before anything else is made.
- **No reference photo of a sushi belt or a counter island yet** (`art/references/photos.json`: 37 photos, plates
  and one counter interior). Rule 8 of `docs/tickets/README.md`: the photos are on the table before any question
  about a look. SB-T10's `tools/commons_search.py` finds them under allowed licences.
- **What is drawn in code today** (read at SB-T15's close): the belt band, its frame, its slats and the island in
  `src/view/BeltView.ts`; the counter and the tray holes in `src/view/TrayView.ts` and `src/scenes/LevelScene.ts`
  and `HomeScene.ts`; the kit (`sticker`, `stickerCircle`, `drawIcon`, `KitButton`, `Overlay`) in `src/ui/kit.ts`;
  the order bubbles in `src/view/CustomersView.ts`; the top bar in `src/view/HudView.ts`. The backdrop is already a
  painted sprite (`BACKDROP` in `src/view/art.ts`).
- **Code-drawn shapes are baked** (SB-T15, the phone's heat): Phaser 4 rebuilds every Graphics object's triangles
  every frame, which was over 90% of the frame's work; `src/view/sketch.ts` (`Sketch`, `bakeTexture`) draws a shape
  once into a texture. Any code-drawn part this ticket keeps goes through it; check with `node tools/frame_profile.mjs`.
- **The sprite route** (SB-T15): masters in `art/sprites/`, sheets built by `python tools/build_sprites.py` into
  `src/assets/sprites/`, checked by `src/view/art.test.ts`; frames at 2.2 device px per design px, shown at
  `ART_SCALE`; two load groups (`art1` before the first tap, `art2` behind play, `src/scenes/artGate.ts`).
- **Bytes:** the two sheets are 516 KB (SB-T15); the target is under 3 MB on the wire to the first level, under
  5 MB in all (SB-Q13).
- **Blender:** the user knows it at user level; this session lists a Blender connector (not yet tried here).

## Done when

1. Reference photos of kaiten belts, counter islands and wooden counters are in `art/references/` with licences.
2. The shape test: the belt's straight run, modelled, rendered and style-passed, laid under the game's plates at
   game size; the plates sit on the band's centre line within 2 design px. If it fails, the fallback per Q12.
3. An option sheet of the board with depth (belt, island, chef behind the wall, counter) at game size; the user picks.
4. The kit pieces (panel, button, top bar, bubble, tray hole) on an option sheet; the user picks. The decor laid out
   on the new wall and counter (SB-T15-Q16, Q17) on the board's option sheet, with every slot filled.
5. Every piece in the game; the every-screen sheet again, judged as one style, then on the phone.
6. Plates, tap areas and the checker's timings unchanged (the play check and `npm run levels` pass); bytes, load
   time and frame rate measured again against SB-T15's numbers.

## User steps

- Judge the reference photos and the shape test.
- Pick from the board and the kit option sheets.
- Judge the every-screen sheet, then the game on the phone.

## Decisions

| Id | Decision |
|---|---|
| SB-T17-Q1 | **The 18 reference photos are kept** (`docs/design/sb-t17-refs.png`). As recommended. |
| SB-T17-Q2 | **The shape test passes; the Blender route stands** for the belt, the island and the counter (SB-T15-Q12); painting from text only for pieces that need not line up with the plates (kit, decor). As recommended. |
| SB-T17-Q3 | **The style pass: the edit with the render as reference plus a 0.70 partial repaint** (8 steps, LoRA step 1000), every piece measured and a seed over 2 design px of drift thrown out. As recommended. Not taken: the 0.55 repaint alone (shapes to 0.5 px, the render's look shows through more). |
| SB-T17-Q4 | **The woodblock look starts in Blender:** thick brown ink outlines (Freestyle), two-tone flat shading, carved-looking grain and washi paper, then the pass; the board sheet shows it beside the textured render. As recommended. Not taken: a realistic render with a stronger pass (breaks the shapes, measured), painting from text (does not line up). |
| SB-T17-Q5 | **The island: all three shapes on the board sheet** (A tall front wall, B low work counter, C a well), the pick made there. The user's sketch (`docs/design/sb-t17-user-sketch.png`) shows A: a raised island with a tall front wall and a rim at its top, the chef inside it waist up; A leads. As recommended. |
| SB-T17-Q6 | **The moving slats stay** as images over the painted band, redrawn as thin ink lines in the style; their motion is SB-T16's. As recommended. Not taken: no slats, painted seams (they would stand still). |
| SB-T17-Q7 | **The queue count moves to the right of the doorway, centred on it vertically** (the user's instruction, chat 2, on the first board sheet; today `DOOR_BADGE` sits at the door's lower left). The lantern planned on that panel moves. |
| SB-T17-Q8 | **The board in one-point perspective, seen from about 40 degrees** (option 3 of `docs/design/sb-t17-perspective.png`), replacing SB-T15-Q13 (tilted, no perspective). First job: refit the layout so the whole belt is on screen and no plate is under about 85 px; plate size changes with depth only (near bigger). Rules and checker unchanged (the core counts spots and seconds a lap, `src/core/belt.ts`, `tuning.ts` [V]); the view code changes (belt path on screen, plate scale by depth, tap areas scaled, flights). The order bubbles stay full size as flat overlays. As recommended, plus the user: **remake the chef station from the reference photos**, it does not look right yet. Not taken: 1 (no depth), 2 (depth drawn on a flat play area: still reads as seen from high up), 4 and 5 (plates 66 to 88 px, customers small). |
| SB-T17-Q9 | **Island A** (a raised island with a front wall, the chef waist up inside), remade from the reference photos per Q8. As recommended. |
| SB-T17-Q10 | **The style pass becomes a repaint without the reference image** (16 steps, denoise 0.65, LoRA step 1000), measured on every board and seed, a seed over 2 design px thrown out. Replaces SB-T17-Q3's method: the edit with the render as reference copies the render almost exactly even at 0.90 and 20 steps (measured chat 2). As recommended. |
| SB-T17-Q11 | **The wall picture about 3 times wider than now** (about 140 design px on today's wall), between seats 1 and 2, behind the customers' heads. As recommended. |
| SB-T17-Q12 | **A plain indigo curtain always hangs in the doorway** (the shop's curtains replace its look; shop and prices unchanged); the next customer stands behind it, half hidden in the doorway's shade, his order bubble still shown. As recommended. |
| SB-T17-Q13 | **The customers' counter repainted on its own with a stronger pass** in the new view, from the wooden-counter photos; only the tray holes must line up (within 2 px); judged on a crop sheet. As recommended. |
| SB-T17-Q14 | **The chef station: the steel work counter** (option 1 of `docs/design/sb-t17-stations.png`, from the photos): the inner counter at about belt height with a stainless steel top, a sink with a tap, a rice tub, plate stacks and a cutting board, the chef waist up in a gap in its middle. The countdown moves from the wall (SB-T15-Q14) to a small wooden sign standing on the counter's front edge. The user: also fix the stray black lines and the floor gaps between the station and the belt. Not taken: 2 (the same with a hinoki top, recommended), 3 (glass fish case), 4 (raised wooden island). |
| SB-T17-Q15 | **The customers at their natural size** (1.0, faces 108 px), not true perspective (0.84) (`docs/design/sb-t17-customers.png`, B). As recommended. |

## Run log

- **Chat 1** (2026-12-01, Opus high; opened on Fable, switched to Opus before any work). Branch `sb-t17` from `main`
  at `13c5b01`.
  - **Reference photos (Done when 1):** `tools/commons_search.py` over six subjects (two query rounds; grids in
    `art/work/t17/refs`, gitignored), 18 picked by `art/pipeline/t17_refs.py`: 3 kaiten belts, 3 chef islands, 4
    wooden counters, 3 lacquer trays (for the kit), 2 lantern rows, 3 noren doorways. Fetched at 1024 px into
    `art/references/photos/`, rows in `photos.json` (55 now) and `SOURCES.md`, all 18 re-checked OK by
    `tools/commons_licence_check.py` [V]. Sheet `docs/design/sb-t17-refs.png`.
  - **Blender:** 5.2.2 LTS at `D:\Program Files\Blender Foundation\Blender 5.2` (the user; it also has the MCP
    add-on), run headless from a script so the model is rebuilt by one command: `art/pipeline/t17_board.py` reads
    `BELT`, `CHEF`, `COUNTER` from `src/view/layout.ts`; an orthographic camera at 50 degrees, the ground stretched in
    depth by 1 / sin 50 so every top face lands on the layout (plates the same size everywhere, SB-T15-Q13); walls
    show `height * cos 50` design px. Render 2.4 s.
  - **The style pass with FLUX.2 Klein:** `tools/comfy_gen.py` takes a job's `init` image and `denoise` (a partial
    repaint: the image's latent, the last share of the schedule, `SplitSigmasDenoise`). Tried on the belt's bottom
    straight run (design region 0,752 to 560,960 at 2 px per design px, 1120x416): partial repaint at 0.40, 0.55,
    0.70; an edit with the render as reference image only; the edit plus a 0.70 repaint; 8 steps; LoRA step 1000.
    2 to 11 s an image.
  - **The shape test (Done when 2), measured** by `art/pipeline/t17_shape.py measure` (per image column on the
    straight run, design x 160 to 380, the centre of the cream band's bright span): the render's centre 873.5 against
    `BELT.bottom` 875 (-1.5; the rails' 4 px height shifts the visible cream edge). Drift of a pass from its render:
    repaint 0.40 and 0.55 at most 0.5 px (4 of 4); edit plus 0.70 repaint at most 2.0 px (5 of 5 seeds on the plain
    render, 1.0 on the textured); repaint 0.70 alone up to 44 px; the edit alone 43 to 50 px (a new belt drawn);
    edit plus 0.85 up to 26 px. At 8 steps 0.70, 0.75 and 0.80 give the same images (the same split). **Bar met** for
    the repaint at 0.55 and the edit plus 0.70 repaint. Seen: on flat render colours the pass adds ink edges and paper
    but little else; with procedural wood grain and paper on the materials (`render2.png`) it paints them, the grain
    soft rather than carved; LoRA strength 1.3 looks much the same. Sheet `docs/design/sb-t17-shape.png` (the game's
    plates laid on the centre line).

  - **Question round 1** (SB-T17-Q1 to Q6, all as recommended); the user's island sketch kept as
    `docs/design/sb-t17-user-sketch.png` (a raised island, a tall front wall, a rim, the chef inside waist up: A).
  - **The whole board in Blender** (`art/pipeline/t17_board.py`, rewritten): every top face placed by `land()` so it
    lands on the layout at its own height, walls dropped straight down; `--island A|B|C`, `--look toon|textured`,
    `--masks` (alpha masks for the `counter` and `front` layers). Rendered for A, B and C at region -10,240 to 550,960,
    2 px per design px (1120x1440) into `art/work/t17/board/<A|B|C>/` (gitignored), about 3 s each. Seen: the toon
    shading and the carved grain work; the Freestyle ink lines barely show; no style pass run on the boards yet.
    Stopped at the quiet zone (260k).

- **Chat 2** (2026-12-01, Opus high).
  - **Ink lines:** Freestyle runs under EEVEE headless; the line colour is linear, so `INK` rendered light grey. Fixed
    (`srgb(INK)`, `INK_W` 1.6 design px, contour lines on) in `art/pipeline/t17_board.py`.
  - **Island A's height:** checked on the composed board: the chef shows waist up over the rim, as the user's sketch.
    The well read as a big dark box: the rim is now 40 px at the sides and 50 at the back, the well lighter.
  - **The composer** `art/pipeline/t17_sheet.py` (`board A`, `sheet`): the board image with its layer masks (grown 2
    image px) and the game's atlas frames: backdrop (its plain left plank covered by the next plank), decor,
    customers, counter layer, slats as ink lines, plates on the belt, chef, front layer, sign and countdown on the
    wall, bubbles and top bar as flat placeholders. Decor tried: 3 lanterns on a cord (x 22, 290, 524), the wall
    picture at x 160, the curtain in the doorway, the sign on the island's front wall, a plant at each counter end.
  - **Style pass on every board** (`art/pipeline/t17_pass.py jobs|measure`, the band's centre on the four straight
    runs): A, B, C at seeds 1 to 3 with SB-T17-Q3's method: worst drift 0.5 to 1.25 design px, all pass [V]. But the
    pass hardly changes the image; with more steps and denoise (16 steps 0.75 to 0.85, 20 steps 0.90) still a copy
    (0.90 drifts 2.75 px). Without the reference image, 16 steps: 0.55 and 0.65 drift 0.5 px and paint the grain and
    paper more; 0.75 drifts 1.75 px and starts changing materials. Hence SB-T17-Q10.
  - **The user's notes on the board sheet:** the wall picture too small (3 to 3.5 times), the curtain not centred on
    the doorway, the view still from high up (one- or two-point perspective wanted), the counter with the customers
    low quality, the queue count to the right of the doorway (SB-T17-Q7), the next customer beyond the curtain.
  - **Perspective mock-up** `art/pipeline/t17_persp.py` (`frames`, Blender `--camera ortho|one|two`, `sheet`): the
    board with the sprites as cards standing in the scene, facing the camera; the ortho camera reproduces the game's
    layout exactly (every plate 93.2 px at its spot) [V]. Plate widths measured per view: one-point 40 degrees 80 to
    109 px, 32 degrees 66 to 85, two-point turned 15 degrees 66 to 88. Also `t17_board.py --persp ELEV DIST`: a
    perspective camera with every top face landed on the layout by ray casting (option 2, "depth drawn"). Sheet
    `docs/design/sb-t17-perspective.png`.
  - **Question round 2** (SB-T17-Q8 to Q13, all as recommended; Q8 and Q9 with the user's note: remake the chef
    station from the reference photos). Stopped at the quiet zone (251k).

## Handoff

Chat 2 done: ink lines fixed, the composer, the style pass measured on all boards, the perspective mock-up, round 2
answered (SB-T17-Q7 to Q13). Done when 3 (the board sheet) is not met yet: the view changed (Q8). Open, in order:

1. **The chef station from the references** (Q8, Q9: island A remade). Look at the three `chef_island` photos and
   the three `kaiten_belt` photos in `art/references/photos/` (prefix `chef_island--`, `kaiten_belt--`; rows in
   `photos.json`) and say what the real ones have (height against the belt, the work surface, the rim, materials,
   what stands on it). Then an option sheet of 2 to 4 chef stations in the new view (Q8), a recommendation, the user
   picks. This is chat 3's question round: ask it early, with the photos on the sheet (tickets README rule 8).
2. **Refit the layout for one-point perspective from about 40 degrees** (Q8): a world in real proportions (not
   `land()`'s flat-view world: its island wall is 188 px high in 3D, a tower in perspective; `ISLAND_H` in
   `t17_board.py` is the stopgap the mock-up used), so the whole belt is on screen in 540x960 and no plate is under
   about 85 px. Out of it, the numbers the code needs: the belt's centre line on screen (a polyline or per-lap-fraction
   table to replace `pointAt` on `BELT` in `src/view/beltPath.ts`), the plate scale per lap fraction, the seats, the
   door, the counter and tray holes, the chef, all written from the Blender scene so nothing is placed by eye.
   `t17_persp.py`'s cards and its plate-width measurement are the start.
3. **The style pass per Q10** (repaint without reference, 16 steps, 0.65) on the new renders, measured (generalise
   `t17_pass.py` to the new belt path), and the counter on its own per Q13.
4. **Decor** on the new board: the wall picture about 140 px wide (Q11); the default indigo curtain in the doorway
   with the next customer behind it in the shade, his bubble on top (Q12); the queue count right of the doorway,
   centred on it vertically (Q7); the lanterns off that panel. **Curtain centring, measured:** the curtain frames'
   pivot is already the centre of their opaque box (0.457 of the width, the baked shadow included); the backdrop's
   doorway at its row 200 runs from frame 886 to 1106 px (design x 403 to 503, centre 453) and its light opening
   910 to 1075 (design 414 to 489, centre 451). So the cloth itself, without its baked shadow, sits right of the
   pivot: centre the cloth (its non-shadow pixels) on the opening, not the frame's opaque box.
5. **The board option sheet** (Done when 3, 4's decor part) in the new view with every slot filled, then the kit
   sheet (Done when 4), into the game (5: the view code per item 2), measurements (6).

Gotchas: `art/work/` is gitignored (renders, passes, the mock-up's renders and frames); `t17_persp.py frames` must
run before its Blender step; Blender writes a relative `--out` somewhere else, so the scripts join it to the repo root;
the ComfyUI server was started in chat 1 (`E:\AI\ComfyUI_windows_portable`) and still ran in chat 2. The composed
sheets (`art/work/t17/board/sheet.png`, `A/composed.png`) are the flat view, superseded by Q8.

**Model:** Opus, high effort. Start line: `Read docs/tickets/SB-T17-board-ui-art.md and do ticket SB-T17 (chat 3).`
