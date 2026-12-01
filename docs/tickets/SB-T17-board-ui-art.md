# SB-T17 Board and UI art

**Model:** Opus, high effort. **Size:** 2 to 3 chats (photos, the shape test and the option sheet; the pieces made
and judged; into the game, the phone round and the measurements).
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

## Handoff

Chat 1 done: Done when 1 and 2 met (photos, shape test), round 1 answered (SB-T17-Q1 to Q6). Open, in order:

1. **Ink lines:** the Freestyle lines in `art/pipeline/t17_board.py` (`ink()`) barely show on the board renders.
   Check that Freestyle runs under EEVEE in Blender 5.2 headless (look at a crop at full size); if not, use Cycles for
   the line pass or an inverted-hull outline. The sprites' outlines are about 1.5 design px, dark brown.
2. **Island A's height:** its rim lands from y 479 to 690 and its front wall 690 to 811 (`WAIST_Y` 672); the chef
   (y 577 to 727) shows about 95 px above the rim. Check it against the chef sprite on the sheet.
3. **Style pass on each board** (SB-T17-Q3: edit with the render as reference plus 0.70 repaint, 8 steps, 1120x1440;
   job keys `init`, `denoise`, `steps` in `tools/comfy_gen.py`); measure the band's centre on the four straight runs
   (generalise `art/pipeline/t17_shape.py measure`), throw out a seed over 2 px.
4. **Layers:** cut the passed image by the masks (`counter_mask.png` over the customers, `front_mask.png` over the
   chef, the rest the base under the plates), each mask grown about 2 px for the outline.
5. **The board option sheet** (Done when 3, 4's decor part): A, B, C side by side at 1 px per design px, composed in
   Python from the atlas frames (`src/assets/sprites/art1.json`, `art2.json`, frames at 2.2 px per design px): the
   backdrop (y 80 to 252), customers waist up (SB-T15-Q1), the counter layer over them, the base, plates on the belt,
   the moving slats as thin ink lines (SB-T17-Q6), the chef, the island's front over him, the countdown as a small
   sign on the wall's face (CHEF.countY 770), the order bubble over his head. Decor with every slot filled per
   SB-T15-Q16 and Q17: 3 or 4 lanterns in a row from a beam or cord, a plant at each end of the counter, the curtain
   over the doorway (centred at x 455 in the backdrop), the sign larger and centred; the backdrop's light plank at its
   left edge fixed. Mind the order bubbles (y about 77 to 147 over the seats) and the customers (y about 107 to 272):
   the free wall is the gaps between them and the door area.
6. Then the kit sheet (Done when 4), into the game (5), measurements (6), per the ticket.

Gotchas: `art/work/` is gitignored (renders, grids, passes); the ComfyUI server was started from this chat
(`E:\AI\ComfyUI_windows_portable`, log `E:\AI\comfyui-sbt17.log`); the dev server on 5173 belonged to another chat
(the app allows 5 per folder). At 8 steps, denoise 0.70, 0.75 and 0.80 give the same images.

**Model:** Opus, high effort. Start line: `Read docs/tickets/SB-T17-board-ui-art.md and do ticket SB-T17 (chat 2).`
