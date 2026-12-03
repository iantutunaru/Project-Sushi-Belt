# SB-T17 Board and UI art

**Model:** Opus, high effort. **Size:** 2 to 3 chats planned (photos, the shape test and the option sheet; the pieces made
and judged; into the game, the phone round and the measurements); after SB-T17-Q8 (perspective) about 4 to 5; ran 14.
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

## Result

Closed 2026-12-02 after 14 chats. Every item of Done when is met:

1. Met: 18 reference photos with licences (Q1, `docs/design/sb-t17-refs.png`, `art/references/`).
2. Met: the shape test passed (Q2, Q3); the board later became the plain Blender render (Q28).
3. Met: the board with depth approved, `docs/design/sb-t17-board-final.png` (Q8 to Q35): one-point perspective,
   the steel work counter with the chef in it, the lane ducking under the belt, the decor on the new wall and counter.
4. Met: the kit picked and painted, `docs/design/sb-t17-kit-final.png` (Q36 to Q46): washi panels and buttons, the
   indigo cloth bar, white paper bubbles, painted round buttons and icons; later the logo "Sushi Parade" (Q50, Q53),
   Home H2 and panels P3 by one rule (Q56 to Q59), the play icon (Q60), the short curtains (Q65 to Q68).
5. Met: every piece in the game; the every-screen sheet judged one style (Q61, `docs/design/sb-t17-screens-c12.png`),
   then on the phone: `docs/sessions/SB-T17-r1.md`, every row passed (2026-12-02).
6. Met: plates, tap areas and timings unchanged (`npm run levels` 0 of 20 rows need a change; the play check passes on
   the preview build). Bytes 1.335 MB gzip before the first tap, 1.597 MB in all (SB-T15 0.768 and 1.001; SB-Q13 3 and
   5). Load: first tap at 4.70 s on the phone (SB-T15 4.7 to 5.0 s). Frame rate on the phone: every level meets
   SB-T04's bar (levels 2 to 15, average 60.0 over 639 s; the only second under 50 is the one before the page went to
   the background); core events slow in 0 to 0.6% of their frames. Headless (level 12, CPU 6x): Phaser's step p99 3.0
   ms (SB-T15 5.8); the screen painted 1.56 times a frame (SB-T15 about 1.2, chat 14 cut it from 2.38).

Left for later tickets (also in the index's notes): one long frame (35 to 70 ms headless, a shader link) at a level's
start, and the long frames when a level or panel is built (SB-T16 and SB-T11 hold the frame rate); the phone slightly
warm after 14 minutes (SB-T11); the tagline for the itch.io page and the README (SB-T12).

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
| SB-T17-Q16 | **No entrance to the chef's station: it is not closed in by the belt.** The user (chat 3, with a photo of a real one, kept in `art/work/t17/user-photo-u-belt.jpg`, gitignored, licence unknown): in real kaiten restaurants the belt runs doubled (two lanes) along three sides of the station, and the fourth side joins the kitchen, where the chef stands. Replaces the closed loop round the island; the steps and lift-up belt options of `docs/design/sb-t17-lane.png` are dropped. Also the user, before it: the chef's lane longer (as far back as `docs/design/sb-t17-user-lane-sketch.png`) with an anti-slip mat in it. How the game's one-loop belt maps onto this is chat 4's question round (the hand-over). |
| SB-T17-Q17 | **Today's closed loop stays, with room for the chef to duck under it** where his lane meets the belt; replaces Q16's "not closed in by the belt" (the user reopened it in chat 4, after the U layouts were measured: `docs/design/sb-t17-ubelt.png`, draft). Plates 86 to 112 px, lap and on-screen speed as today, the belt path code as chat 3 planned. The lane longer with a mat (Q16) stands. As recommended. Not taken: C, the U open to the player with two lanes a side (4 lanes and the chef's lane need 536 world px where 434 fit: drawn at 0.81, plates 69 to 91 px under Q8's 85, plates 1.6 times faster on screen); A/B, the U open to a side (fits at full size, lap 1.23 times, plates 1.23 times faster); D, one narrower lane with the chef outside it. |
| SB-T17-Q18 | **A 2D sketch before the 3D model:** a top-down plan at game scale (belt, lane, station props, chef, the duck-under gap, plates at real size, numbers on it) beside a flat screen view drawn with the same camera maths; both from one script, and the Blender model is built from the approved sketch. As recommended (the user: sketch in 2D, then 3D). |
| SB-T17-Q19 | **The style pass at 0.55** (16 steps, no reference image, LoRA step 1000; Q10's method at a lower strength): the rails stay indigo and the tray holes even, grain and paper still painted; 0.65 turned the rails brown and the sink into a paddle (`docs/design/sb-t17-lane.png`, A and B). Both within the 2 px bar, measured chat 3. As recommended. |
| SB-T17-Q20 | **The chef's lane runs back from his well, then turns right and ducks under the right run near the back** (option 3 of `docs/design/sb-t17-sketch.png`): 100 wide, 372 long with the turn, out to a kitchen off screen right; nothing on the top half of the screen moves. As recommended. Not taken: 1, under the far run (the far run is 22 px from the customers' counter, so the counter and customers would move about 49 px up); 2, a short lane (163) straight to the right run (drops the long lane of Q16). |
| SB-T17-Q21 | **Steps down into a passage under the belt:** the lane floor drops 67 px under the right run so the chef crouches under the band (28 px off the floor), steps up again on the kitchen side. As recommended. Not taken: the belt on legs with 36 px to crawl through. |
| SB-T17-Q22 | **The seated customers drawn 45 design px higher** (R2 of `docs/design/sb-t17-raise.png`): seen down to the sash, bubble tops at y 94 (today's game 87). In the game every customer frame becomes full body (`tools/build_sprites.py` stops cutting at the counter line) and the counter layer hides the rest; bytes measured at Done when 6. The user's note (chat 5, on the lane sheet): raise them so more of them is visible. As recommended. Not taken: +30 (to the chest), +55 (bubbles 4 px under the top bar). |
| SB-T17-Q23 | **The door customer full body at 0.65** (107 px, feet on the doorway's floor at y 236) **under a short indigo curtain across the door frame's top**, his bubble in front of it (D1); replaces SB-T17-Q12's "half hidden behind the curtain" (the user, chat 5: the full body of the one in the doorframe visible); the curtain stays over the doorway and the shop's curtains replace its look (Q12, SB-T15-Q16). The short curtain is painted short, not the shop's curtain squashed. As recommended. Not taken: D2, no curtain in the doorway; 0.7 (the bubble runs into the top bar). |
| SB-T17-Q24 | **The sink remodelled** (a deeper basin with a visible steel rim, a taller curved tap), re-passed and measured; fallback: the render's sink pasted back over the pass through a mask. As recommended. Not taken: no sink. |
| SB-T17-Q25 | **The kitchen-side steps with ink edges and lighter treads**, re-passed; the same fallback. As recommended. |
| SB-T17-Q26 | **The lane's turn: the rubber mat carried round it and lighter lane walls.** As recommended. Not taken: a lamp in the passage (one more small thing for the pass to blur); leaving it. |
| SB-T17-Q27 | **The customers' counter: D of `docs/design/sb-t17-counter.png`** (its own pass at 0.65, seed 8, `ctr_d65_s8`: fine grain with a knot, rimmed tray holes, a front of upright planks; holes within 1.21 design px, widths -0.5 to 2.5 px). The pass input is the counter alone, the belt painted over in the counter's front colour (with the belt in it the pass drew the belt's corners as straight lines that showed through the mask). As recommended. |
| SB-T17-Q28 | **The board is the plain Blender render, no style pass on it** (the user, chat 5, on `docs/design/sb-t17-render-vs-pass.png`: the render matches the style as well and reads better as a background, not distracting from play). Replaces SB-T17-Q19 for the board (Q4's woodblock look made in Blender stands); the customers' counter keeps its own pass (Q27). A model change is now one Blender run (about 4 s) with no seed to pick. Not taken: the pass at 0.55, seed 1 (recommended: closer to the sprites' painted look). |
| SB-T17-Q29 | **The sign slot becomes a runner (tablecloth) lying on the customers' counter under the tray holes** (the user, chat 6, with a screenshot marking the four holes on `docs/design/sb-t17-decor.png`), instead of a sign: its old place (the island's front wall) is gone (Q14). The holes and their rims stay on top of it. Not taken: A, the sign centred on the station's front edge (recommended); B, the sign on the counter's right end. |
| SB-T17-Q30 | **Four lanterns** on a cord under the top beam, at x 20, 162, 293, 390, about 58 px tall; the one at 162 hangs in front of the wall picture (the user: "it's nice if they overlap"). Not taken: three, none in front of the picture (recommended). |
| SB-T17-Q31 | **The wall picture 100 wide** at x 163, top y 108, behind the fox and the bear; replaces Q11's 140 (decided before the customers were raised, Q22). Not taken: 140 (recommended). |
| SB-T17-Q32 | **A plant at each end of the customers' counter, standing on its top, 90 px tall** (x 32 and 508). As recommended. |
| SB-T17-Q33 | **The runners: R1 indigo with sashiko stitching for option 0, R2 red with white leaves for option 1** (`docs/design/sb-t17-cloth.png`), masters `art/sprites/t17/decor_indigo_runner.png` and `decor_red_runner.png` with their graphs. The user also: cut the holes better (the first cut was the projected ellipse, which sat left of the painted holes: wood showed on their left, the cloth covered their right); now each hole is cut where it is painted. As recommended. Not taken: R3 cream with waves (a third wave item), R4 kasuri (close to R1). |
| SB-T17-Q34 | **The shop names become "Indigo runner" and "Red runner"**; ids `decor:sign:0` and `decor:sign:1`, prices (55, 90) and saved purchases unchanged; the shop's picture is the flat runner. Changed in `src/meta/economy.ts` when the runner goes into the game (Done when 5), so the shop and the board change together. As recommended. |
| SB-T17-Q35 | **The board is approved** as `docs/design/sb-t17-board-final.png` (Done when 3): the plain render, counter D, customers +45, the door customer full body, four lanterns, the picture 100, plants 90, the runners. As recommended. |
| SB-T17-Q36 | **The kit: K3 washi paper for the panels and buttons, with K2's indigo cloth band as the top bar** (`docs/design/sb-t17-kit.png`; the user: the blue top reads better). The other button roles (ad orange, danger red, off grey) painted in K3's manner. Not taken: K3's dark wooden beam (recommended), K1 lacquer, K2 for everything. |
| SB-T17-Q37 | **The order bubbles: B1 white paper** (the dish icons stand out most on white). As recommended. |
| SB-T17-Q38 | **The buttons pop: P3 of `docs/design/sb-t17-buttons-pop.png`**: go recoloured to `BUTTON_FILL.go` like the other roles, a darker lip and a soft cast shadow under every button, go taller (72 against 60) and the main buttons a lighter indigo (0x4F67A8) and smaller (52), so the way on leads also in greyscale. The check behind it: `docs/design/sb-t17-kit-check.md` (the painted go was the palest button on the panel, 2.78:1 against main's 10.27, and as dull as off). As recommended. Not taken: P0 as picked, P1 colour only, P2 colour and depth without rank. |
| SB-T17-Q39 | **Next and Retry lead on the win and fail panels**; the ad buttons (x2, Continue) stay orange, smaller and second. As recommended. Not taken: the ad button first. |
| SB-T17-Q40 | **The missing kit pieces painted (A):** round buttons (navy, and a red close) painted in K3's manner; the tabs, toggles and price tags drawn with the painted button frames by role (active and On go, inactive and Off off); badges, stars and other small marks stay in code (SB-T15-Q15). As recommended. Not taken: B, the round buttons, tabs and toggles kept code-drawn. |
| SB-T17-Q41 | **The top bar: T2 of `docs/design/sb-t17-bar-round.png`**, the painted cloth darkened to the old bar's indigo (each blue pixel scaled by 43,58,103 over 65,99,141), texture kept: white 11:1, star 6.6:1, lost star 3.4:1. The user also: **its elements recentred horizontally** (today pause to coins run from x 13 to about 485 on the 540 bar). As recommended, plus the user's recentring. Not taken: T1 as painted (lost star 1.9:1), T3 a dark plate under the stars and meter. |
| SB-T17-Q42 | **The round buttons: R2**, the painted circle with the long buttons' top band (`art/work/t17/kit_round/K3_round__4.png`), recoloured by role: main lighter indigo (Q38), close red (`BUTTON_FILL.danger`), with Q38's lip and shadow. As recommended. Not taken: R1 gloss, R3 rounded square. |
| SB-T17-Q43 | **The home menu on the washi panel (H1)**: the panel behind the Level button and the round buttons, the restaurant in full colour round it (the user, chat 7: the menu blended into the station). As recommended. Not taken: H0 nothing, H2 the board dimmed. |
| SB-T17-Q44 | **The icons are painted** (the user, chat 7; replaces SB-T15-Q15 for the 9 button icons: pause, home, shop, collection, settings, close, restart, play, ad; stars, ticks and the spinner stay in code): A, white symbols with the ink outline, and B, small full-colour pictures, both on an icon sheet at their real size, the pick made there; A leads. As recommended. |
| SB-T17-Q45 | **The icons: set A1 of `docs/design/sb-t17-icons.png`**, all 9 (white symbols, ink outline), as recommended. The user also: **every icon centred inside its button, and transparent where it is not drawn**, so the button's colour shows through (the restart ring kept the painted cream inside it, which covered the blue with tan). Not taken: A1 with B2's sushi book for Collection, B1, B2. |
| SB-T17-Q46 | **The pressed look: the face sinks onto its lip** while pressed (Q38's lip shrinks to about 1 design px, the shadow tightens), in code, replacing the scale to 0.94; no new art. The release bounce, panels popping and screen transitions stay SB-T16's (SB-T16-Q5). As recommended. Not taken: B the scale kept, C both. |

| SB-T17-Q47 | **The tray holes are their own sprites, centred, as many as the level's slots, on a customers' counter painted without holes** (the level table has 3 slots on levels 4, 10, 15, 20 and 5 on 11 and 16 [V], the painted counter 4). The counter is rendered without holes and passed again (Q27's method), its seeds beside counter D on a sheet for the user's pick; one hole with its rim cut from counter D is the sprite; the runner lies under the holes uncut. As recommended. Not taken: B five painted holes with lids on the unused ones, C four holes (changes the levels). |
| SB-T17-Q48 | **The holeless counter: N8** of `docs/design/sb-t17-noholes.png` (0.65, seed 8, counter D's seed: its grain, knot and front planks kept; front edge 0.0 px from D's). As recommended. Not taken: N1, N5, N7 (broader grain, fewer planks), N2, N3 (stripes); N4, N6 drew a box round the top. |
| SB-T17-Q49 | **The runner wider, world x -215 to 215** (about x 83 to 457 on screen), the same on every level, so 5 holes (to ±194) lie on it. As recommended. Not taken: B the width by the slot count, C leaving it (the end holes overhang on levels 11 and 16). |
| SB-T17-Q50 | **The game's name becomes "Sushi Parade"** (the user's notes after chat 10: a new name and logo). "Sushi Belt" is taken on itch.io (Munro's conveyor sushi game, https://munro.itch.io/sushi-belt [S]); no game found under "Sushi Parade" [S, search results only, no store or trademark check]. The user also: **the logo must pop, a fusion of pop and Japanese**, with three references of popular mobile logos (chunky lettering, thick dark outline, a bevelled glossy fill, a sticker cut edge, a second word on a tag). As recommended. Not taken: Plate Parade, Kaiten Kitchen, Nigiri Rush. |
| SB-T17-Q51 | **The new name only where people see it:** the logo, the Home title, `index.html`'s title, the README and the itch.io page text; the docs keep "Sushi Belt" as the working title, `AGENTS.md` gains a line with the new name; folder, repo name and old decisions unchanged. As recommended. Not taken: the rename everywhere. |
| SB-T17-Q52 | **The panels: an option sheet for the win and fail panels** (2 or 3 layouts each, with web-look's notes), **every other menu recentred by one measured rule** (equal margins inside the painted border, equal row gaps, buttons centred), each web-checked and judged on the new every-screen sheet. As recommended. Not taken: a sheet per menu, no sheets. |
| SB-T17-Q53 | **The logo: L6 of `docs/design/sb-t17-logo.png`** (`r2_base/L6gribbon__2`, FLUX.2 Klein base model without the LoRA, painted from text): glossy gold "SUSHI", "PARADE" on an indigo ribbon with seigaiha waves, a nigiri on the I. Bends logo-023 (practice, flat colour only) on the user's references (Q50). As recommended. Not taken: L1 gold on red, L2 red woodblock, L3 indigo noren, L4 arched over a belt, L5 gold on a noren. |
| SB-T17-Q54 | **Home gets its own option sheet** with three layouts (the logo big over the wall with a bottom bar; the logo over the chef's station, the big Level button under it, a bottom bar, the wall and counter decor in view; today's panel with the logo on top), after the user's menu references (Monopoly Go, Subway Surfers, Candy Crush Soda and its map: a big logo, a big Play button, a bottom bar of labelled icons; screenshots of commercial games, not committed). Extends Q52 to Home. As recommended. Not taken: straight to layout 2; today's Home with the logo small in the bar. |
| SB-T17-Q55 | **The first visit shows the new logo alone** over level 1 (no plaque, no chef beside it); the `logoChef` sprite leaves the sheets. As recommended. Not taken: the logo with the chef beside it. |
| SB-T17-Q56 | **Home: H2 of `docs/design/sb-t17-menus.png`**: the painted logo 400 wide over the chef's station, the Level button under it, a bottom bar (the top bar's cloth turned over) with the round buttons and white captions; the wall, the counter and every decor slot in view (pillar 4). As recommended. Not taken: H1 the logo over the wall (covers the decor), H3 today's panel with the logo above. |
| SB-T17-Q57 | **The win and fail panels: P3**: Home a round button on the panel's top-right corner, half over the border; Next (or Retry) first, the ad button centred under it; rows by the one rule (`column()`, 44 design px inside the panel's edge, 26 between rows, centred). Not taken: P1 the ad button and Home as a centred pair (recommended), P2 x2 on the coin line. |
| SB-T17-Q58 | **Home's top bar: Settings moves to its left** as a round button where the pause button stands in play; the bottom bar keeps Shop and Collection; the coins stay right. As recommended. Not taken: the left left empty, the name kept beside the logo. |
| SB-T17-Q59 | **The panels as wide as their widest row plus the same margin** (Q52 read literally): about 388 design px for the win and fail panels (the 300-wide main button plus 44 a side). As recommended. |
| SB-T17-Q60 | **The play icon: S2 of `docs/design/sb-t17-play.png`**, drawn by `art/pipeline/t17_play.py` (an even rounded triangle, the pause master's ink 11 px and white edge 14 px on its 332 canvas), replacing A1's painted play (the user: the Resume icon reads skewed; measured 15.7 degrees off, corners up to 24 degrees from even). As recommended. Not taken: S3-9302, S3-9306 (painted again and turned: straight, thinner ink than the set); the old master turned and mirrored (a notched shield). |
| SB-T17-Q61 | **The every-screen sheet reads as one style** (`docs/design/sb-t17-screens-c12.png`, Done when 5's sheet), apart from Q62 to Q64. As recommended. |
| SB-T17-Q62 | **The door customer's bubble 16 design px right** of the door, so it clears seat 3's 3-dish bubble (measured from the layout: 11 px of overlap). As recommended. Not taken: seat 3's bubble moved left; leaving it. |
| SB-T17-Q63 | **The one-dish bubble wider, about 62 design px** (was 52 x 50, reading tall), the icon unchanged. As recommended. Not taken: leaving it. |
| SB-T17-Q64 | **The buttons' lip darker and warmer** (about 0x5a4a40 for `KIT.lipTint`, was 0x8c8c8c), shown before and after at game size before it goes in. As recommended. Not taken: leaving it. |
| SB-T17-Q65 | **The plain curtain always in the doorway is white** (the user, on `docs/design/sb-t17-curtains.png`), painted short (106 x 32), its tries on a small sheet for the pick; replaces Q12's and Q23's "plain indigo" for the plain one (the shop's curtains still replace it). Not taken: plain__2, indigo with four panels (recommended), plain__1, __3, __4. **The white try: white__1_r35** of `docs/design/sb-t17-curtains-final.png` (chat 14: thick ink outline, two clear slits; the master `decor_white_curtain_short.png`). As recommended. Not taken: white__2 (chat 13's lean, thin outline soft at game size), white__3, white__4 (a plain strip). |
| SB-T17-Q66 | **The shop's Indigo curtain painted short: indigo__4** of `docs/design/sb-t17-curtains.png` (crisp white crest, even panels). As recommended. Not taken: indigo__1 to __3. |
| SB-T17-Q67 | **The crest stays in the curtain's middle**, half or wholly behind the door bubble during play; on Home (no customers) the bought curtain shows whole. As recommended. Not taken: the crest painted again on the left panel. |
| SB-T17-Q68 | **The shop's Wave curtain painted short: wave__1** (bold white waves on four panels, the only one that reads at 32 px). As recommended. Not taken: wave__2 to __4. |

## Run log

- **Chat 1** (2026-12-01, Opus high; opened on Fable, switched to Opus before any work). Branch `sb-t17` from `main`
  at `1ffda1b`.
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

- **Chat 3** (2026-12-01, Opus high).
  - **What the photos say about chef stations** (`chef_island--*`, `kaiten_belt--*`): the work counter at about belt
    height, the chef waist up behind it; on it a sink and tap, a wooden rice tub, stacked plates, a cutting board; one
    has a low glass fish case on the front edge with a standing sign; none a tall wall round the chef [V, the photos].
    How staff get into a closed loop: NOT FOUND (web search, the photos); the user's answer is Q16.
  - **The refit for one-point perspective** (handoff item 2): `art/pipeline/t17_world.py`, a world in design px at
    scale 1 (x right, y away, z up, floor 0), a level camera with lens shift. `fit` prints it: f 2129.1, cz 1755.4, H0
    -1173.4, near run y 1774.3, far run 2314.3; a point lands at sx = 270 + f x / y, sy = H0 + f (cz - z) / y, a sprite
    at depth y is drawn at f / y. Belt centre line 330 x 540 world px, r 80, band 104, top at z 40; lap 1603 (134
    between 12 spots, as today); plates 85.7 to 111.8 px on screen (Q8's bar 85) [V]; the near run's outer edge at
    sy 947, its corners at sx 21 [V]. Blender matches `project()` to 0.0 design px on 4 points [V]. Counter behind the
    far run (top z 50), customers seated behind it, the backdrop on the wall plane across the screen. `lap_point()`
    is beltPath.ts's `pointAt` on the world rect {-WH, WH, -YF, -YN} with y = -v, so the game can reuse it and project.
    Heights against the chef sprite (155 px tall, waist 47 px above his feet): the counter's front edge cuts him at the
    waist only when he stands within about 10 px of it (the cut drops 0.87 px per px back).
  - **Chef station sheet** `docs/design/sb-t17-stations.png` (4 stations from the photos) and customer size sheet
    `docs/design/sb-t17-customers.png`; question round 3: Q14 (steel counter, not the recommended hinoki top), Q15.
  - **The user's fixes on the steel render:** stray ink lines (Freestyle ignores held-out objects, so a layer rendered
    alone showed hidden edges; now each layer is a flat mask render and the layer is cut out of the full render, grown
    2 px), floor gaps (the counter now meets the belt's inner rail, its walls start at the rail's top), seam lines where
    two objects met on the top (one object; the front mask from a stand-in drawn only in the mask render). A hole in
    the floor under the island, so a sunken lane shows its own floor.
  - **The style pass per Q10 on the steel board** (`passjobs`, `passmeasure`: the band's centre across the four runs,
    the side runs following the perspective): 0.65 at 16 steps, seeds 1 to 3, worst drift 1.5, 1.0, 0.5 design px;
    0.55: 0.75, 1.0, 0.5; all within the 2 px bar [V]. Seen: 0.65 turns the indigo rails brown, the tray holes uneven,
    the sink into a wooden paddle; 0.55 keeps the rails indigo and the holes even, still paints grain and paper
    (`docs/design/sb-t17-lane.png`, A and B). Not yet a decision (the quiet zone came first).
  - **The lane** (the user mid-chat): `--entrance steps|flap` renders the lane run back to the far end with a rubber
    mat (a checker of 8 px squares); both entrances are dropped by Q16. Stopped at the quiet zone (250k).

- **Chat 4** (2026-12-01, Opus high).
  - **The U belt measured** (`art/pipeline/t17_ubelt.py measure`, draft sheet `docs/design/sb-t17-ubelt.png`, schematic
    on chat 3's camera): A/B kitchen right/left, one loop folded into two lanes: plates 86 to 112 px, lap 1969 (1.23
    times), plates 113 to 148 px/s on screen (today 92 to 120), closest plates 10 px apart [V]. C kitchen on the
    player's side: 4 lanes and the chef's lane need 536 world px where 434 fit, drawn at 0.81: plates 69 to 91, lap 2572,
    147 to 194 px/s [V]. D one lane narrowed, chef outside: plates as today, lap 1395. The sheet's drawing has seams on
    the curves (a plan-view warp was started in `draw` and stopped unfinished; the sheet is a record, not used further).
  - **Question round 4** (SB-T17-Q17 to Q19, as recommended): today's loop with room to duck under it (the user's own
    idea), a 2D sketch before 3D, the pass at 0.55.
  - **The 2D sketch** `art/pipeline/t17_sketch.py` (`measure`, `sheet` -> `docs/design/sb-t17-sketch.png`): plan at game
    scale and a flat screen view (`project()`), three lanes (far run, right run, back then right), two side cuts (steps
    down, belt on legs). Measured: far run to the customers' counter 22 px; moving the counter 80 back raises its front
    from sy 347 to 298; a crouched chef (95) under a band 28 off the floor needs the floor 67 lower [V].
  - **Question round 5** (SB-T17-Q20, Q21): lane 3 (back, then right under the right run), steps down.
  - **The lane in 3D** (`t17_world.py --lane ell`, `--entrance` removed; `GAP` holds the passage's numbers): the station
    top one polygon with the L notched in, lane walls, the rubber mat, 6 steps down to the passage floor at -67 under
    the right run, the belt body open below the band (28) there, 5 steps up on the kitchen side through a hole in the
    floor, the props moved off the lane. Projection check 0.0 px [V]. Renders in `art/work/t17/world/steel_ell/`.
    `compose <station> <dir>` composes from any render folder.
  - **The pass at 0.55** (Q19, now `pass_jobs`' default) on `steel_ell`, seeds 1 to 3: worst drift 0.75 px on all
    three, all within 2 px [V]; render beside pass seed 3: `docs/design/sb-t17-lane-ell.png`. Seen: rails stay indigo,
    tray holes even; the sink still comes out as a wooden paddle, the kitchen-side steps as a box; the lane's turn
    shows only as a grey wall right of the chef's bubble. Stopped at the quiet zone (250k).

- **Chat 5** (2026-12-01, Opus high).
  - **The user on the lane sheet:** the seated customers higher so more of them shows, the door customer full body.
    Measured: the customer masters are full-body figures, cut at the old counter line only by `tools/build_sprites.py`
    (`CUSTOMER_HIDDEN` 0.36 of 165 design px); the doorway's floor lands at sy 225 to 240, above the counter's back edge
    (275), so the raccoon was cut by the frame, not by the counter [V]. `compose` now draws customers full body from the
    masters (`SB_CUST_RAISE`, `SB_DOOR`, `SB_NOREN`); sheet `docs/design/sb-t17-raise.png` (`t17_world.py raise`).
  - **Question round 6** (SB-T17-Q22 to Q26, all as recommended): +45 px, door customer full at 0.65 under a short
    curtain, sink, steps, lane walls.
  - **The fixes in Blender:** a raised steel basin (rim, darker inside, blue-grey water; the brown bottom was what the
    pass painted as wood), a goose-neck tap, steps as light treads on dark risers (`step()`), lane walls in `steel`.
    Projection check 0.0 px. Pass 0.55 seeds 1 to 3: belt drift 0.75, 0.75, 0.5 px [V]; seed 1 kept all three props,
    seed 2 turned the kitchen steps into a cutting board, seed 3 a grey box and a wooden sink
    (`docs/design/sb-t17-fixes.png`, `fixsheet`).
  - **The customers' counter on its own pass (Q13):** `ctrjobs`, `ctrmeasure` (each tray hole's centre: the centroid of
    the pixels darker than halfway between hole and wood, inside 1.35 times its projected ellipse; the render's centres
    within 0.23 px of `project()` [V]). First run (the crop with the belt in it): the pass drew the belt's corners as
    straight lines that showed through the counter's mask; the input is now the counter alone (the rest below its back
    edge filled with its front colour, the belt's ink outline too). 0.80 breaks the holes (up to 9 px); 0.65 and 0.70
    seeds 1 to 8: 7 of 16 within 2 px [V]. Sheet `docs/design/sb-t17-counter.png` (`ctrsheet`); the composer pastes the
    pick through the counter's mask (`SB_CTR_PASS`, default `CTR_PICK`).
  - **Question round 7:** Q27 counter D (0.65 seed 8); Q28 the plain render for the board (the user's call, against the
    recommendation; `docs/design/sb-t17-render-vs-pass.png`, `looksheet`). The user also pointed at the backdrop's white
    left plank again: covered in `compose` as `t17_sheet.py` did; the game's frame still has it.
  - **Decor started, not drawn:** the free wall measured (below). Stopped at the quiet zone (253k).

- **Chat 6** (2026-12-01, Opus high).
  - **Decor in `compose`** (`t17_world.py`: `DECOR_LAYOUTS`, `decor_wall`, `decor_counter`, `decor_station`,
    `door_badge`; env `SB_DECOR` layout, `SB_DECOR_SET` shop option, `SB_EMPTY` seats left empty, `SB_ORDERS` dishes
    per bubble): drawn from the masters at full resolution (the atlas frames are cut at the old slot sizes). The free
    wall measured: x 0 to 43, two gaps of about 22 px between the customers, and right of the doorway (the queue
    count); everything else is behind a customer and shows when a seat empties. Sheet `docs/design/sb-t17-decor.png`
    (`decorsheet`). Question round 8: Q29 to Q32.
  - **The runner (Q29):** 12 candidates painted from text (`art/work/t17/cloth/jobs.json`, 4 designs, 3 seeds, LoRA
    step 1000, 1024x320, 4 steps), cropped inside their ink line, warped onto the counter's top plane by a homography
    from `project()` (world x -182 to 182, the tray row's y +-46), the holes cut out. Reserve plates drawn in the holes
    read on every runner (the hole's dark ring separates them). Sheet `docs/design/sb-t17-cloth.png` (`clothsheet`).
    Round 9: Q33, Q34. The holes are now cut from the composed counter's own pixels (darker than halfway between hole
    and wood, inside 1.35 times the projected ellipse, closed); a 1 design px grow left a cream hairline, so none.
    Pillow's `MaxFilter(1)` crashes Python (divide by zero, exit 127 with no message).
  - **The board sheet (Done when 3):** `docs/design/sb-t17-board-final.png` (`boardsheet`): game size, every decor slot
    filled, options 0 with every seat taken, options 1 with a seat empty.
  - **The kit (Done when 4):** `art/pipeline/t17_kit.py` (`jobs`, `sheet`, `masters`, `final`): three looks (K1 lacquer,
    K2 hinoki and cloth, K3 washi) and two bubbles painted from text (`art/work/t17/kit/jobs.json`, 28 images, LoRA step
    1000, 4 steps); BiRefNet's cut-out ate the light interiors, so `cut()` flood-fills the cream background from the
    edges (the white sticker border stops it); `nine()` draws a piece at any size (corners kept), `bubble()` five-slices
    across so the tail is kept. Sheet `docs/design/sb-t17-kit.png`; round 10: Q35 to Q37. The painted orange and grey
    buttons came out too pale for white labels, so ad, danger and off are the go button recoloured to `BUTTON_FILL`'s
    colours (`recolour()`). Masters in `art/sprites/t17/` (`kit_panel`, `kit_button_go|main|ad|danger|off`, `kit_bar`,
    `kit_bubble`, graphs beside the painted ones); final sheet `docs/design/sb-t17-kit-final.png`. Stopped at the quiet
    zone (250k).

- **Chat 7** (2026-12-01 to 02, Opus high).
  - **The kit checked** against the web rulebook (`web-check`, 26 entries) and the readability lenses (`design-lenses`),
    at the user's request ("the buttons need to pop"): `docs/design/sb-t17-kit-check.md`. Measured on the masters: the
    painted go was the palest button on the panel (2.78:1 against main's 10.27, saturation 0.21) and as dull as off
    (2.82, 0.12; CIEDE2000 8.3 under tritan simulation); chat 6 had recoloured ad, danger and off to `BUTTON_FILL` but
    not go. The painted bar is lighter than the old flat one: the lost star 1.91:1 (3.41 before) [V].
  - **Sheets** from `art/pipeline/t17_pop.py` (`sheet`: button pop P0 to P3, `docs/design/sb-t17-buttons-pop.png`;
    `round`: top bar T1 to T3 with the real stars, meter and coins, round buttons R1 to R3, the home menu's backing H0
    to H2, `docs/design/sb-t17-bar-round.png`) and `art/pipeline/t17_icons.py` (`jobs`, `sheet`: icons A and B,
    `docs/design/sb-t17-icons.png`; `masters`; `final`: `docs/design/sb-t17-icons-final.png`). Rounds: Q38 to Q40, Q41 to
    Q44, Q45, all as recommended plus the user's notes (bar recentred, home menu on a panel, icons painted, icons
    centred and transparent).
  - **Painted:** round button, 4 seeds (`art/work/t17/kit_round/`, prompt in the run's `jobs.json`); icons, 9 x 2 looks
    x 2 seeds (`art/work/t17/icons/`); the first A close came out as a six-armed asterisk, repainted with "exactly two
    thick rounded bars crossed diagonally". LoRA `sbt03\sb_woodblock_v1_000001000.safetensors`, 4 steps, 512 px.
  - **Icon masters** `art/sprites/t17/icon_<name>.png` (A1): `tk.cut`'s flood fill stops at the ink, so background
    trapped inside a shape (the restart ring, the gear's hole) stayed; `clean()` clears every pixel near the corners'
    colour, and the warm beige rim outside the white sticker edge; 0 background-coloured pixels left in all 9 [V]. Each
    is stored on a square canvas centred on its weight centre (home and shop sit 22.5 px of about 400 high, play 6.9 px
    left), so the code only centres it. `kit_round.png` is R2 (seed 4), recoloured by role at build time like the long
    buttons (`t17_kit.recolour`).
  - **The top bar's group** (pause at 40 to "335" ending at 475) moves 26 px right for equal margins of 39 (Q41;
    `t17_pop.hud(shift=)`).

- **Chat 8** (2026-12-02, Opus high).
  - **Found:** the level table uses 3 tray slots (levels 4, 10, 15, 20) and 5 (11, 16), the painted counter had 4
    holes [V, `src/data/levels.ts`]. Question round: Q47 (holes as sprites, centred), Q48 (counter N8), Q49 (runner
    ±215).
  - **Camera in TypeScript:** `src/view/world.ts` (`CAM`, `project`, `scaleAt`, `beltWorld`, `beltScreen`, `trayScreen`
    centred by slot count, `SEATS_SCREEN`, `CHEF_SCREEN`, `COUNTDOWN_SCREEN`, `WALL_FOOT_Y`); `world.test.ts` against
    the Blender numbers, 4 pass [V].
  - **Counter without holes:** `t17_world.py --holes 0` (Blender), `counter_jobs` on `steel_ell_noholes` with the
    prompt without recesses, 0.65 seeds 1 to 8; `art/pipeline/t17_noholes.py` (`measure`: front edges 0 to -1.5 px from
    D's; `hole`: `art/sprites/t17/tray_hole.png` + `.json` pivot, cut from D by brightness; `sheet`:
    `docs/design/sb-t17-noholes.png`).
  - **Board layers:** `art/pipeline/t17_layers.py` -> `art/sprites/t17/board/` (base 1080x1760 from design y 80,
    counter at y 273.5, front at 138.5,726, runner0/1 at 78,283; `layers.json`). `tools/build_sprites.py`: a third
    sheet `board.webp` (2 px per design px, not resampled, 211 KB; frames `board:base|counter|front|hole`,
    `decor:sign:0|1` are the runners), customers full body with the pivot at the feet, backdrop's left plank covered,
    decor at the new sizes with pivots at the top middle (plants: bottom middle), short curtains squashed (106x32),
    `curtainPlain`. Sheets: art1 479 KB, art2 253 KB, board 211 KB, 943 KB in all (SB-T15: 516) [V].
    `src/view/art.ts`: the sheet's texture key is `boardSheet` (`board` is the pair's code texture), loaded with art1
    by `queueArt`; `artScale(key)`, `BOARD_LAYERS`, `TRAY_HOLE`, `CURTAIN_PLAIN`.
  - **Not done:** the views. `src/view/layout.ts`'s rewrite on the camera is a draft in
    `docs/tickets/sb-t17-chat8-layout.patch` (`git apply` it); the BeltView rewrite was planned, not applied. Stopped at
    the quiet zone (251k).

- **Chat 9** (2026-12-02, Opus high).
  - **The views on the camera** (chat 8's hand-over item 2, all of it): chat 8's `layout.ts` patch applied; `BoardView`
    (new: `board:base`, `board:counter` over the customers, `board:front` over the chef); `BeltView` (slats as projected
    ink lines, plates at `beltScreen` scaled by depth and drawn at `depthAt`, the tap area `HIT_R` times the plate's
    scale, the slide from the chef's centre); `TrayView` (one `board:hole` per slot, centred; Home shows the holes of
    the level to play); `FlightsView` (scale from start to end); `ChefView` (body at `CHEF.s` among the plates, bubble
    and held plates at an overlay depth 39, the countdown on a baked wooden placard `chefCount` on the station's
    front edge, shown only while it runs); `CustomersView` (pivot at the feet, bubbles per spot); `DecorView` (the
    backdrop on `WALL_FOOT`, the cord `decorCord`, every copy per purchase, the runner, the plain curtain when none is
    bought; `decorCopies(slot)` gives Home's outlines, zones and the guide's hand); `HintView` (rings by depth and
    scale). The scenes fill only the floor colour (`COLOURS.floor`) behind the board.
  - **Checked:** typecheck clean, `npm test` 122 pass; `node tools/play_check.mjs` against the dev server passes every
    screen, no placeholder (shots in `art/work/t17/c9/shots/`, gitignored); board shots of levels 4, 11 and 12 with
    decor 0 and 1 beside `docs/design/sb-t17-board-final.png`: the board, customers, holes (3, 4, 5), runner, plants,
    lanterns, picture, curtain and plates land where the sheet has them [V, by eye on the shots].
    `tools/board_shot.mjs` now reopens a level that opened with the new-dish card and takes `decor=0|1`.
  - **Found:** a 3-dish bubble at seat 3 (x 358, 128 wide) and the door's 3-dish bubble (x 453, 83 wide at 0.65)
    overlap by about 11 design px (the door's 2-dish bubble just touches); seen on the level 12 shot. For the
    every-screen sheet's judgement.
  - **Shop:** names "Indigo runner" and "Red runner" (Q34); the shop cell centres a decor frame at its own sheet's
    scale (the runners are on the board sheet at 2 px per design px). The flat runner picture for the shop (Q34) is
    still to do (below).
  - Stopped at the quiet zone (251k).

- **Chat 10** (2026-12-02, Opus high).
  - **The kit into the sheets** (chat 9's item 1, all of it): `tools/build_sprites.py` `kit_frames` (imports
    `art/pipeline/t17_kit.py` and `t17_pop.py`, tracked as inputs): `kit:panel` (230 wide, corners 46),
    `kit:button:<go|main|ad|danger|off>` (62 high, corners 26; go recoloured 0x2F8F4E, main 0x4F67A8),
    `kit:button:shadow`, `kit:round:<main|danger|off>` (74) and `kit:round:shadow`, `kit:bar` (540 x 80, T2 darkened),
    `kit:bubble:seat|door:<1..3>` and `kit:bubble:chef` (placed by the body's centre), `icon:<9 names>` (drawn part 46),
    all in art1; `shop:sign:<0|1>` (84 wide) in art2. Sheets: art1 655 KB (2048x2048), art2 260 KB, board 211 KB, 1126
    KB in all [V].
  - **The kit in code** (item 2): `src/ui/kit.ts` `KIT` (frames, corners, lip 5, lip tint 0x8C8C8C, shadow 3 under the
    lip, sink 4, shadow rise 2), `BUTTON_H` (go 72, main 52), `BUTTON_TEXT.main` 30; `KitButton` is shadow, lip (the face
    tinted), face (NineSlice via `addSlice` in `src/view/art.ts`, which draws a size under two corners larger and scales it
    down), icon frame (0.6 of a round button, 0.55 of a long one's height), coin, text, tag and dot (code, baked);
    pressed: face, icon, text, tag and dot 4 down, the shadow 2 up (Q46); disabled switches face and lip to the off frame
    (`setSliceLook`). `drawIcon` and `stickerCircle` are gone; `sticker` stays (cards, the ad sheet). `Overlay.panel` is
    the washi NineSlice (the ad sheet's dark fill stays a Sketch). `topBar()` in both scenes; `HUD` 26 px right (Q41);
    Home's washi panel `HOME.panel` 360 x 300 at (270, 675) (Q43). Bubbles: `CustomersView` and `ChefView` show the
    painted frames (the chef's tinted `COLOURS.warn` in the countdown); the baked code bubbles and their keys are gone
    from `CODE_TEXTURES`. Shop: `shopFrame()` shows the flat runner for the sign slot (Q34).
  - **Sizes chosen at the call sites** (from Q38, Q39; no new decision): Pause Resume 290 x 72, Restart and Home 250 x 52;
    win Next 300 x 72, x2 200 x 52; fail Retry 300 x 72, Continue 230 x 52; the panels' round Home 64 (was 72) so it does
    not outrank the ad button; the ad sheet's Close and the message sheets' main buttons 52, a go one 72. The meta screens'
    tabs, toggles, prices and Reset keep their sizes.
  - **Checked:** typecheck clean, `npm test` 122 pass, `build_sprites.py --check` clean, `node tools/play_check.mjs`
    against the dev server on 5173 passes every screen, no placeholder, no errors [V]; `npm run size`: 1.21 MB on the wire
    to level 1 (SB-Q13: under 3), 0.26 MB behind play [V]; `node tools/frame_profile.mjs` level 12 (headless, phone size):
    step 0.41 ms mean, p95 0.9, busy 11.3% [V]. Every-screen sheet `docs/design/sb-t17-screens-c10.png` (24 screens,
    shots in `art/work/t17/c10/shots/`, gitignored). Seen up close: the bar, the pause menu, bubbles, the chef's red bubble
    as on the approved sheets; the one-dish seat bubble reads tall and narrow (52 x 50 body, painted corners large at that
    size), worth the user's eye.
  - `preview_start` failed again (five dev-server slots taken by other chats); the dev server on 5173 served this checkout.
  - Stopped at the quiet zone (250k), before the short curtains.

- **Chat 11** (2026-12-02, Opus high).
  - **The name** (the user's note 0): `design-lenses` (Schell #42 Head and Hands, ch. 13; #11 Unification, ch. 6) and
    `web-text` (content-021, trust-032); taken names searched (`docs/design/sb-t17-layout-check.md`). Round: Q50 to Q52.
  - **The logo:** FLUX.2 Klein spells "SUSHI PARADE" right in 12 of 12 tests and 32 of 32 candidates (one malformed A)
    [V, by eye]; a repeated word on a ribbon came out "PARDDE", stamp kanji are invented. `web-look` entries in the check
    file. `art/pipeline/t17_logo.py sheet` -> `docs/design/sb-t17-logo.png` (6 directions at game size, colour and grey
    small). Round: Q53 to Q55. The pick upscaled 2x (Lanczos, then a 0.25 repaint at 8 steps, 2048x1152: sharper, shapes
    kept) and cut: `art/sprites/t17/logo.png` (1473x909) with `logo.workflow.json` (the upscale; its init image is
    `art/work/t17/logo/L6_up2048.png`, gitignored, remade from the base image) and `logo_base.workflow.json`.
  - **Into the game:** art1 had 119 px too little room, so the logo rides in the board sheet at 2 px per design px
    (`board_frames()` in `tools/build_sprites.py`, 880 px wide for 440 design px); `logoChef` dropped. Sheets: art1 639
    KB, art2 260, board 279, 1178 KB in all (chat 10: 1126) [V]. `BoardBanner` 'logo' shows the logo alone at (270, 465);
    Home's bar and `index.html` read "Sushi Parade"; `AGENTS.md` names it.
  - **Checked:** typecheck clean, `npm test` 122 pass, `build_sprites.py --check` clean, `node tools/play_check.mjs`
    against the dev server (5173, `preview_start` worked this time) passes every screen, no errors; first-visit and Home
    shots looked at (`art/work/t17/c11/shots/`, gitignored) [V].
  - ComfyUI was not running: started headless with
    `./python_embeded/python.exe -s ComfyUI/main.py --windows-standalone-build --disable-auto-launch` from
    `E:\AI\ComfyUI_windows_portable` (run in the background).
  - Stopped at the quiet zone (250k), before the Home and panel sheets.

- **Chat 12** (2026-12-02, Opus high).
  - **Home and the panels on one option sheet** (Q52, Q54): `web-look` entries and each option's lines in
    `docs/design/sb-t17-layout-check.md`; every option drawn by the game through a temporary `?lay=1|2|3` switch, shot by
    `tools/play_check.mjs` (all pass), sheet `docs/design/sb-t17-menus.png` (`art/pipeline/t17_menus.py sheet`). Round:
    Q56 to Q59; the switch is gone.
  - **Into the game:** `HOME` in `src/view/layout.ts` (logo 400 wide at (270, 478), Level 320 x 100 at y 705, bottom bar
    y 880 to 960 as the top bar's frame flipped, Shop and Collection at x 170 and 370, Settings at the pause button's
    place); the menus' rule `MENU`, `column()`, `ROW_H`, `panelCorner()` in `src/ui/kit.ts`, used by the win and fail
    panels (388 wide, Home on the corner), Pause (378), the message sheets (440, height from the text), Shop, Collection
    and the slot sheet (500, cells 412 wide or two of 200), Settings (388; names right-aligned to the centre line, the
    toggles after it) and the new-dish card (400, height from the plates). Collection's tabs centred (were 20 px off).
  - **Bug found and fixed:** Shop's and Settings' titles were part of the rebuilt body, so a toggle or a purchase erased
    them (today's c10/c11 Settings shots show no title); now drawn once (`MetaScreen.title`).
  - **Checked:** typecheck clean, `npm test` 122 pass, `node tools/play_check.mjs` against the dev server (5173) passes
    every screen, no errors [V]; margins measured on the shots by `tools/panel_margins.py`: win, fail, Pause, Settings 39 to
    53 design px inside the panel's edge on every side [V]; web-check results in the check file (no findings). Every-screen
    sheet `docs/design/sb-t17-screens-c12.png` (shots `art/work/t17/c12/shots/`, gitignored).
  - Stopped at the quiet zone (250k), before the user judged the every-screen sheet.

- **Chat 13** (2026-12-02, Opus high).
  - **The play icon** (the user: the Resume icon reads skewed): both painted A seeds lean (today's master 15.7 degrees
    off, corners up to 24 degrees from even, measured by `art/pipeline/t17_play.py`); 12 new paints with a stricter
    prompt lean 28 to 37 degrees too (the LoRA). Option sheet `docs/design/sb-t17-play.png`; round Q60 to Q64 with the
    every-screen sheet (`sb-t17-screens-c12.png`). S2 drawn (`icon_play.png`, `icon_play.md` says how; no graph).
  - **Into the game:** `DOOR.bubbleDx` 16 (`CustomersView` spots carry `bubbleX`), `BUBBLE_MIN_W` 62 in
    `tools/build_sprites.py`, `KIT.lipTint` 0x5a4a40. Before and after: `docs/design/sb-t17-c13-before-after.png`
    (`art/pipeline/t17_c13_ba.py`).
  - **The short curtains** (Q23): `art/pipeline/t17_curtains.py`, SB-T10's prompt and refs at 1056 x 320, 4 seeds each
    (`docs/design/sb-t17-curtains.png`); round Q65 to Q68, then white tries (`sb-t17-curtains-white.png`). Found after
    the picks: the model paints the curtain about 2:1 inside the canvas, so fitted to 106 x 32 it was squashed 1.7 times
    (the crest an oval; the sheets showed it so). Fix: each pick stretched to the box's shape, the indigo crest redrawn
    round in the start image, repainted at 0.35 (`repaint`; 0.5 also made). `sb-t17-curtains-final.png`. Indigo
    `4_r35` and wave `1_r35` are the masters `decor_indigo_curtain_short.png`, `decor_wave_curtain_short.png`;
    `DECOR` in `tools/build_sprites.py` uses them. The plain one (`CURTAIN_PLAIN`) is still the old indigo squashed:
    the white pick is open.
  - **Checked:** typecheck clean, `npm test` 122 pass (once a checker test timed out while ComfyUI and the play check
    ran; alone and twice after in the full run it passed in 2.9 s), `build_sprites.py --check` clean, sheets 1175 KB,
    `node tools/play_check.mjs` against the dev server (5173, this checkout; `preview_start` refused, the port taken)
    passes every screen, no errors [V].
  - `art/pipeline/t17_sheet.py` no longer imports: its `layout()` parses `src/view/layout.ts` as JSON and chat 12's
    layout broke that, so `t17_icons.py sheet`/`final` fail too (not fixed; the new scripts use `t17_kit.font`).
  - Stopped at the quiet zone (250k), with the white curtain's pick open.

- **Chat 14** (2026-12-02, Opus high).
  - **The white curtain** (Q65): white__1_r35 picked; `python art/pipeline/t17_curtains.py masters white=1_r35`,
    `CURTAIN_PLAIN` is `decor_white_curtain_short`; sheets 1175 KB, `build_sprites.py --check` clean; seen in the play
    check's level 1 shot [V].
  - **Measurements (Done when 6), on the preview build:** `npm run levels` 0 of 20 rows need a change (curve L7 0.55,
    L8 0.45, L9 0.25, L10 on 0.00 to 0.05) [V]; `node tools/play_check.mjs` against `npm run preview` (4173) passes
    every screen, no errors, no placeholder [V]; `npm run size` 1.335 MB gzip before the first tap (SB-T15 0.768, chat
    10 1.21; SB-Q13 under 3), 0.262 MB behind play, 1.597 MB in all (SB-T15 1.001; under 5) [V].
  - **Frame trace** (`node tools/frame_trace.mjs`, level 12, 20 s, headless at iPhone size): the screen was painted
    2.38 times a frame (SB-T15 about 1.2): a full-screen floor rectangle under the painted board, covered everywhere
    by the backdrop, the board and the bar. Removed from `LevelScene` and `HomeScene`; `board_shot.mjs` and
    `board_diff.py` on levels 1 and 12 and the play check's Home, Shop and Home-with-decor shots: no pixel differs by
    more than 48 (level 1's hint pulse differs as much between two runs of the same code) [V]. After: painted 1.56
    times; Phaser's step p99 1.2 / 2.5 / 3.0 ms at CPU 1x / 4x / 6x (before 2.1 / 4.9 / 6.9; SB-T15 5.8 at 6x); GC
    under 0.5% of the time; 8 texture uploads (the door count's text, as SB-T15); one long frame per run at the
    level's start (35 to 70 ms, a shader link waiting on the GPU, `GetProgramiv`), where SB-T15 had none over 34 ms.
    Single runs; the headless frame rate varies between runs (86 to 170 fps), so the step times are the measure [V].
  - **Load time** is the phone's (SB-T15 measured it in a phone round): in the phone round's numbers.
  - **The README** does not exist yet; it and the itch.io text are SB-T12's. SB-T12's question round now says the
    name is settled (Q50, Q51) and the tagline (content-047) is its question.
  - **The phone round** (`docs/sessions/SB-T17-r1.md`, preview server 4174): every row passed; the user played
    levels 1 to 15, the look one style on the phone, the corner Home first try, the curtains right, the phone
    slightly warm. Numbers in its Results (every level meets SB-T04's bar; first tap 4.70 s). Done when 5 and 6 met;
    the ticket closed.
  - Found: a round link sends a page's events when a play ends, so what is done after the last play (here R4 and
    R5's Home, Shop and curtain) is lost when a new address replaces the page. Noted in `docs/sessions.md`.
  - Helpers: two `round-checker` runs, 192k and 89k tokens. Peak context under the 250k quiet zone (the size hook
    did not fire).

## Handoff

Closed (chat 14): see Result. SB-T16 is ready. Nothing of SB-T17 is open. The hand-overs below are kept for their
gotchas (Blender and ComfyUI commands, the sprite build, the masters).

Chat 13 done: the play icon straight (Q60), the every-screen sheet judged one style (Q61), the door bubble, the one-dish
bubble and the lip (Q62 to Q64), the indigo and wave curtains painted short in the game (Q66 to Q68), see the run log.
Left, in order:

1. **The white curtain's pick (Q65), the open question:** `docs/design/sb-t17-curtains-final.png`, white__1 to __4
   (r35). My lean: white__2_r35 (two clear panels, ink outline keeps it off the cream wall; white__4 reads as a plain
   strip). Then `python art/pipeline/t17_curtains.py masters white=<n>_r35` (writes `decor_white_curtain_short.png`), set
   `CURTAIN_PLAIN` in `tools/build_sprites.py` to it (and its Q12 comment to Q65), rebuild, check.
2. **The phone round** (a `guided-session` checklist through the round-checker): the corner Home (Q57), the Shop's and
   Collection's margins, the new curtains and lip.
3. **Measurements (Done when 6):** `npm run levels`, `node tools/play_check.mjs` against `npm run preview`,
   `node tools/frame_trace.mjs` against SB-T15's numbers; `npm run size` again.
4. **The README and itch.io text** use "Sushi Parade" (Q51); the tagline (content-047) is still unwritten.
5. Optional: fix `art/pipeline/t17_sheet.py`'s layout parser (see the run log) if a sheet script needs it again.

Gotchas (chat 13): FLUX.2 Klein with the LoRA tilts icon shapes and paints wide things narrower than the canvas: measure
a painted shape before trusting its box. PIL's `ImageDraw.floodfill` fills nothing on an `L` image here; use RGB.
`comfy_gen.py` copies each ref into ComfyUI's input, so a ref already there fails (pass a copy). A `cat >` with no input
in a Bash chain hangs the call.

**Model:** Opus, high effort. Start line: `Read docs/tickets/SB-T17-board-ui-art.md and do ticket SB-T17 (chat 14).`

Chat 12 done: the user's notes after chat 10, all of them (Home H2, panels P3, every menu by one rule: Q56 to Q59, see
the run log). No question is open. Left, in order:

1. **The every-screen sheet for the user** (`docs/design/sb-t17-screens-c12.png`, 24 screens): judged as one style. Raise
   with it: the order bubbles' overlap at seat 3 and the door, the one-dish bubble's tall shape, the buttons' lip reading
   light, Home's empty board centre between the counter and the logo, and the corner Home (Q57) on a phone.
2. **The short curtains** (Q23): plain, indigo and wave painted short (106 x 32), a small option sheet first.
3. **The phone round** (a `guided-session` checklist through the round-checker); the Shop's and Collection's margins
   are checked there (the pixel script cannot read them).
4. **Measurements (Done when 6):** `npm run levels`, `node tools/play_check.mjs` against `npm run preview`,
   `node tools/frame_trace.mjs` against SB-T15's numbers; `npm run size` again.
5. **The README and itch.io text** use "Sushi Parade" (Q51); the tagline (content-047) is still unwritten.

Gotchas (chat 12): the game is a canvas, so web-check's `measure.js` reads nothing: measure on screenshots
(`tools/panel_margins.py`, panels by centre and size as the code computes them) and from the code. A `MetaScreen`'s
`text()` belongs to the rebuilt body; anything that must survive a rebuild goes straight on the overlay. A Bash heredoc
holding TypeScript with quotes broke again: write the script with the Write tool.

**Model:** Opus, high effort. Start line: `Read docs/tickets/SB-T17-board-ui-art.md and do ticket SB-T17 (chat 13).`

Chat 11 done: the name (Sushi Parade, Q50, Q51), the logo (L6, Q53) in the game on the first visit (Q55), see the run
log. No question is open. Left, in order:

0. **The user's notes after chat 10, the rest of them** (the design skills for every layout; findings into
   `docs/design/sb-t17-layout-check.md`, which lists the rulebook entries already found for them):
   - **Home's option sheet (Q54):** three layouts drawn in the game itself at game size (the real painted kit):
     (1) the logo big over the wall (about 420 wide), Level under it, Shop, Collection and Settings as labelled icon
     buttons in a bottom bar; (2) the logo over the chef's station, the big Level button under it, the bottom bar, the
     wall and counter decor in view (the lead: the user's references and pillar 4); (3) today's washi panel (Q43) with
     the logo above it. The user's references (chat 11, not committed): Monopoly Go, Subway Surfers, Candy Crush Soda
     and its map: a big logo top middle, a big Play, a bottom bar of labelled icons, coins and settings at the top.
     Measured: the board ends about design y 960 on a 960-tall design (`DESIGN_H`); on a tall phone the floor colour
     shows below; a bottom bar must sit inside 960 (`fitDesign` letterboxes). The logo frame is `LOGO` (`artScale(LOGO)`
     for 440 wide). Build it with a temporary switch read from the URL, screenshot each with `tools/shot.mjs`, sheet, then
     keep only the pick. `web-look` before, `web-check` after.
   - **The win and fail panels (Q52):** 2 or 3 layouts each on one sheet, inside the washi panel's inner area (corners 46
     design px); today stars and buttons protrude (`ResultPanels.ts`: `ROW` from `PANEL` 440 x 420 at (270, 500); x2 at
     PX-60 and round Home at PX+125 on one row; the fail panel 90 shorter with every row moved 40 up). The menu references
     inform them (one big leading button, a second smaller one).
   - **Every other menu recentred** by one rule (equal margins inside the painted border, equal row gaps, buttons
     centred): Pause, the message sheets, Shop, Collection, Settings, the slot sheet, the new-dish card; each web-checked.
1. **The every-screen sheet for the user** (`SB_SHOTS=<dir> node tools/play_check.mjs <url>`, then
   `python tools/screens_sheet.py <dir> <out>`); raise with it: the order bubbles' overlap at seat 3 and the door, the
   one-dish bubble's tall shape, the buttons' lip reading light.
2. **The short curtains** (Q23): plain, indigo and wave painted short (106 x 32), a small option sheet first.
3. **The phone round** (a `guided-session` checklist through the round-checker).
4. **Measurements (Done when 6):** `npm run levels`, `node tools/play_check.mjs` against `npm run preview`,
   `node tools/frame_trace.mjs` against SB-T15's numbers; `npm run size` again (the logo added 52 KB to the sheets).
5. **The README and itch.io text** use "Sushi Parade" (Q51); the tagline (content-047) is still unwritten.

Gotchas (chat 11): `tools/build_sprites.py --check` only sees the masters that `frames()`, `kit_frames()` and
`board_frames()` read; a master read only in `build()` shows as stale forever, so the logo is read in `board_frames()`.
FLUX.2 Klein spells two short words well but garbles a word repeated in one prompt; no kanji (invented glyphs).

**Model:** Opus, high effort. Start line: `Read docs/tickets/SB-T17-board-ui-art.md and do ticket SB-T17 (chat 12).`

Chat 10 done: chat 9's items 1 and 2 (the kit in the sheets and in code, see the run log). `npm run typecheck` clean,
`npm test` 122 pass, the play check passes. Left, in order:

0. **The user's notes after chat 10** (on `docs/design/sb-t17-screens-c10.png`), to do first:
   - **Redo the logo, with a new name for the game.** Open question for chat 11's first round: the new name (a few
     candidates with a recommendation), then the logo (the `logoChef` sprite and the "Sushi Belt" title card in
     `src/screens/LevelCards.ts`, the Home title in `src/scenes/HomeScene.ts`) on a small option sheet. The name also
     appears in `index.html`'s title, the README and the itch.io page text; "Sushi Belt" is the working title
     (`AGENTS.md`).
   - **The win panel** (`src/screens/ResultPanels.ts` `WinPanel`): things protrude past the card. Lay its stars, coin
     line and buttons out again inside the painted panel's inner area (the washi frame's border is thick: 46 design px
     corners), measured on a screenshot.
   - **The fail panel** (`FailPanel`): things are all over the place. The same, laid out again (the spill cross, Retry,
     Continue, Home).
   - **Probably every other menu** (Pause, the message sheets, Shop, Collection, Settings, the slot sheet, the new-dish
     card): recentre each inside its panel; the buttons changed size in chat 10 but kept their old positions.
   - **Use the design skills for all of them** (the user): `design-lenses` (readability, hierarchy, the pillars) for the
     name, the logo and every panel's layout; `web-look` before each option sheet (the options, which rules each follows
     or bends); `web-check` on the screenshots after each layout (measured: margins inside the panel, alignment,
     spacing, contrast, tap sizes); `web-text` for the name and any wording on the panels. Their findings go in a check
     file beside chat 7's `docs/design/sb-t17-kit-check.md`.
1. **The every-screen sheet for the user** (`docs/design/sb-t17-screens-c10.png`; remake with `SB_SHOTS=<dir> node
   tools/play_check.mjs <url>` then `python tools/screens_sheet.py <dir> <out>`): the user judges it as one style. Raise
   with it: the order bubbles' overlap at seat 3 and the door (chat 9's run log), the one-dish bubble's tall shape, the
   lip under the buttons reading light (the face's white cut edge at 0.55, as on the approved P3 sheet), the pause menu's
   gaps (positions kept, buttons now smaller).
2. **The short curtains** (Q23, chat 9's item 3): plain, indigo and wave painted short (106 x 32) with SB-T10's pipeline,
   a small option sheet first; until then the long ones squashed.
3. **The phone round** (a `guided-session` checklist through the round-checker).
4. **Measurements (Done when 6):** `npm run levels`, `node tools/play_check.mjs` against `npm run preview`,
   `node tools/frame_trace.mjs` against SB-T15's numbers (size and frame_profile taken in chat 10, above).

Chat 9 done: chat 8's items 1 and 2 (the layout and every view on the camera; the game draws the approved board
again, see the run log), the shop names (Q34). `npm run typecheck` clean, `npm test` 122 pass, the play check passes.
No question is open. Left, in order:

1. **The kit into the sheets** (`tools/build_sprites.py`, group `art1`: level 1 shows the bar, the pause button and the
   panels), worked out in chat 9 (not built):
   - `kit:panel`: `kit_panel` scaled so its width is 230 design px (corners 46 = 0.2 of the width), nine-sliced in
     code with 46 design px margins.
   - `kit:button:<role>` for go, main, ad, danger, off: go is `kit_button_go` recoloured to 0x2F8F4E and main is
     `kit_button_main` recoloured to 0x4F67A8 (`t17_kit.recolour`, as `t17_pop.button_img` P3 does); ad, danger, off
     are their masters. Each scaled to 62 design px high (corners 0.42 of the height = 26 design px on all four
     sides). `kit:button:shadow`: the button's silhouette in ink at alpha 0.45, padded 8 design px a side, blurred
     2.5 design px (nine-sliced with 34 px margins, drawn 3 below the lip).
   - `kit:round:<main|danger|off>`: `kit_round` recoloured (main 0x4F67A8, danger 0xD8342C, off 0x8A8F9C) at 74 design
     px; `kit:round:shadow` the same way as the button's.
   - `kit:bar`: the whole top bar pre-rendered at 540 x 80 design px (`t17_pop.bar_img("T2")`: nine-sliced with
     margins 0.4 / 0.42 of its height to 14 / 30 design px, the blue darkened by 43,58,103 over 65,99,141). Not a
     nine-slice in code: its corners are squashed sideways, which Phaser's NineSlice cannot do, and it is always
     full width.
   - `kit:bubble:seat:<1..3>`, `kit:bubble:door:<1..3>`, `kit:bubble:chef`: `t17_kit.bubble()` pre-rendered at the
     sizes `CustomersView.bubbleShape` and `ChefView` use (seat k 1, door k 0.65; chef 92 x 72); the chef's warn
     bubble is the same frame tinted `COLOURS.warn`. Replaces the baked code bubbles (`bubble:*`, `chefBubble*`).
   - `icon:<name>` for the 9 icons (`art/sprites/t17/icon_*.png`): the square canvas scaled so the drawn part (alpha
     bbox) is 46 design px at its largest, pivot the centre; in code drawn at 0.6 of the round button's diameter
     (scale = 0.6 d / 46), and on long buttons at about 0.55 of the height left of the label.
   - `shop:sign:<0|1>`: the flat runner masters (`decor_*_runner.png`, trimmed) at 84 design px wide, group `art2`,
     for the shop cell (Q34); `decorCell` picks it for the sign slot.
   - Then `npm run size`: art1 against SB-Q13 (under 3 MB to the first level).
2. **The kit in code** (`src/ui/kit.ts`): `KitButton` as a container of shadow (NineSlice of `kit:button:shadow`,
   3 + 5 px down), lip (the face's NineSlice tinted 0x8C8C8C, 5 down), face (NineSlice of the role's frame, object
   size w x h times 2.2, `setScale(ART_SCALE)`), icon image, coin, text, tag and dot as now; pressed (Q46): face,
   icon, text and tag 4 px down, the shadow 2 up; disabled shows the off frame. Round buttons the same with plain
   images. Sizes by role at the call sites (Q38: go 72 high and wider, main 52; Next and Retry lead, x2 and
   Continue smaller, Q39): `ResultPanels.ts`, `Sheets.ts`, `MetaScreens.ts` (the shop's item buttons, 54 to 58
   high, stay their size), `HomeScene.ts`. `Overlay.panel` the panel NineSlice (fill colours other than the wall's,
   the ad sheet's 0x2b2f3d, stay a Sketch). Tabs and toggles (Q40) as role buttons already do (active go, inactive
   main; On go, Off off). `HudView`: the bar image, every element 26 px right (`HUD` in `layout.ts`: pause 66, level
   122, stars 174/206/238, meter x 266, coins iconX 436, textX 454); check the queue count and the lost-star flight
   from the new places. `HomeScene`: the washi panel (`kit:panel`, about 360 x 300 from x 90, y 525, H1) behind the
   Level button and the round row. `CODE_TEXTURES` loses the keys no longer baked; `drawIcon`, `sticker` and
   `stickerCircle` go once nothing calls them.
3. **The short curtains** (Q23): plain, indigo and wave painted short (106 x 32) with SB-T10's pipeline, a small
   option sheet first (the visual-picks rule); until then the long ones squashed.
4. **The every-screen sheet** (`python tools/screens_sheet.py art/work/t17/c10/shots <out>` from `SB_SHOTS` of
   `tools/play_check.mjs`) for the user to judge as one style; raise the order bubbles' overlap at seat 3 and the
   door (run log, chat 9) there. Then the phone round (a `guided-session` checklist through the round-checker).
5. **Measurements (Done when 6):** `npm test`, `npm run typecheck`, `npm run levels`, `node tools/play_check.mjs`
   against `npm run preview`; `npm run size`; `node tools/frame_profile.mjs` and `frame_trace.mjs` against SB-T15's
   numbers.

Gotchas (chat 9): the five dev-server slots of this folder were taken by other chats, so `preview_start` failed; a
dev server for this folder answered on 5173 and served this checkout, so headless shots (`board_shot.mjs`,
`play_check.mjs`) ran against it. Python that writes a source file must open it with `newline=""` (else CRLF; git
normalises it, but the working copy changes). A Bash heredoc holding Python with quotes broke again: write the script
with the Write tool and run it by path.

Chat 7 done: the kit checked against the design skills and reworked (Q38 to Q45): buttons that pop (go in the game's
green, lip and shadow, go 72 tall, main lighter and 52 tall), Next leads, the top bar T2 recentred, round buttons R2, the
home menu on the washi panel, the 9 icons painted (A1) with their masters. Item 1 below gains these; everything else in
chat 6's hand-over stands.

**Pressed look** (SB-T17-Q46, answered at the end of chat 7): the face sinks onto its lip while pressed, in code, replacing the scale to 0.94. Disabled stays the off role; tabs and toggles per Q40. No question is open for chat 8.

**Kit changes for item 1** (from chat 7):
- `src/ui/kit.ts`: `KitButton` draws the nine-slice button of its role with Q38's lip (5 design px, the face at 0.55
  brightness) and soft shadow (ink at 0.45, blur 2.5, offset 3 below the lip); go recoloured to `BUTTON_FILL.go`
  (`t17_kit.recolour`, done in `tools/build_sprites.py` so the sheet holds a frame per role), main to 0x4F67A8; button
  sizes by role (go 72 high and wider, main 52; every screen's call sites); Next and Retry lead, x2 and Continue second
  (Q39). Round buttons from `kit_round.png` by role (main 0x4F67A8, close `BUTTON_FILL.danger`), same lip and shadow.
  Tabs, toggles and price tags as the button frames (active and On go, inactive and Off off).
- Icons: `drawIcon` replaced by the icon frames (`art/sprites/t17/icon_*.png`) drawn centred on the button at about
  0.6 of its diameter (the drawn part, not the padded canvas; `t17_icons.final` shows the size); the coin stays the
  sprite.
- `src/view/HudView.ts`: the bar frame darkened per Q41 (blue pixels scaled by 43,58,103 over 65,99,141; do it in the
  build), every element 26 design px right (`HUD` in `src/view/layout.ts`: pause 66, level 122, stars 174/206/238,
  meter x 266, coins iconX 436 and textX 454); check the queue count and the lost-star flight start from the new places.
- `src/scenes/HomeScene.ts`: the washi panel (`kit_panel`, corners 46) behind the play button and the round row, about
  360 x 300 from x 90, y 525 (`t17_pop.home_row`, H1).

Chat 6 done: the decor on the new wall and counter (Q29 to Q34, the sign slot is now a runner under the tray holes), the
board approved (Q35, Done when 3 met: `docs/design/sb-t17-board-final.png`), the kit picked and its masters made (Q36,
Q37, Done when 4 met: `docs/design/sb-t17-kit-final.png`). `compose steel steel_ell` with no env gives the approved
board (layout `C`); `t17_world.py boardsheet` and `t17_kit.py final` remake the two sheets. Open, in order:

1. **Into the game (Done when 5).** Read `src/README.md` first.
   - **View maths:** port `project()`, `scale_at()` and the camera numbers (`t17_world.py fit`: f 2129.1, cz 1755.4,
     H0 -1173.4) to TypeScript; the belt path stays today's loop on the world rect {-165, 165, -YF, -YN}
     (`lap_point()` is `src/view/beltPath.ts` pointAt with y = -v), each plate projected and scaled by depth, tap areas
     scaled with it, flights (plate to tray, plate to customer) along projected paths. Rules and checker unchanged
     (Q8). Plates 85.7 to 111.8 px.
   - **Board layers** cut from `art/work/t17/world/steel_ell/` (gitignored; remade by the Blender run below and
     `ctrjobs`/comfy only if the counter's model changes): `board.png` (plain render, Q28) with the counter from
     `pass/ctr_d65_s8.png` through `counter_mask.png`; the counter layer over the customers, `front_mask.png` over the
     chef. Commit the cut layers as masters (the renders are 1080x1760 at 2 px per design px) and build them into the
     sheets with `tools/build_sprites.py`; bytes against SB-Q13 (under 3 MB to the first level, 5 MB in all).
   - **`tools/build_sprites.py`:** customer frames full body (`CUSTOMER_HIDDEN` 0, Q22); the backdrop's left plank
     covered (as `compose` does at its "backdrop_fixed"); decor frames at their new sizes (lantern 58 tall, picture 100
     wide, plant 90 tall, both curtains short across the door frame (Q23: painted short is still to do; the sheets
     squash the shop's curtain); the runner as its own frame (`art/sprites/t17/decor_*_runner.png`, warped onto the
     counter plane in code or pre-warped in the build: `decor_cloth()` in `t17_world.py` has the homography and the
     hole cut from the painted holes); the kit pieces (`art/sprites/t17/kit_*`).
   - **Placements** (screen design px, from `DECOR_LAYOUTS["C"]` and `compose`): the cord under the beam at y 105, x 0
     to 400, lanterns at x 20, 162, 293, 390; the picture at x 163, top 108; plants at x 32 and 508 standing on the
     counter at y 320; the runner world x -182 to 182, the tray row +-46; the queue count at x 521, y 171, r 18 (Q7); the
     seated customers 45 px higher (Q22), the door customer full body at 0.65 with feet at y 236 (Q23); the
     countdown placard on the station's front edge (world x 74). Replace `DECOR_SPOTS` in `src/view/layout.ts`.
   - **Shop:** `src/meta/economy.ts` names "Indigo runner" and "Red runner" (Q34), ids and prices unchanged.
   - **Kit in code:** `src/ui/kit.ts` (`sticker`, `KitButton`, `Overlay`), `src/view/HudView.ts` (top bar),
     `src/view/CustomersView.ts` (bubbles) draw the nine-slice frames (Phaser 4 NineSlice) instead of Graphics; small
     marks (stars, ticks, spinner) stay in code through `src/view/sketch.ts` (`bakeTexture`). Margins used on the
     sheets: panel corners 46 design px (0.2 of the master's width), buttons 26 (0.42 of its height), bar ends 14 and
     30 top and bottom, bubble per `bubble()`.
   - Then the every-screen sheet again (`tools/screens_sheet.py` from `SB_SHOTS` of `tools/play_check.mjs`) for the user
     to judge as one style, then the phone (a `guided-session` checklist through the round-checker).
2. **Measurements (Done when 6):** `npm test`, `npm run typecheck`, `npm run levels`, `node tools/play_check.mjs`
   against `npm run preview`; `npm run size`; `node tools/frame_profile.mjs` and `frame_trace.mjs` against SB-T15's
   numbers.

Questions for chat 7's first round (not asked here, the quiet zone came first): none open on the look; the view code
may raise how tap areas scale with depth (today a fixed radius, rules section 3) and whether the order bubbles shrink
with the customers (Q8 says they stay full size, flat).

Gotchas: `python` on PATH works (an exit 127 with no message came from Pillow's `MaxFilter(1)` crashing, not PATH).
Heredoc Python with quotes can break the Bash tool: use a scratchpad `.py` file. `compose` env: `SB_DECOR` (default
`C`), `SB_DECOR_SET`, `SB_EMPTY`, `SB_ORDERS`, `SB_CLOTH`, `SB_BUBBLES=none` (boxes in `t17_world.BUBBLES`), `SB_PASS`,
`SB_CTR_PASS`, `SB_COMPOSED`. Kit candidates in `art/work/t17/kit/` and runner candidates in `art/work/t17/cloth/`
(gitignored); `t17_kit.PICKS` names the seeds. Blender:
`"/d/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P art/pipeline/t17_world.py -- --station steel --lane ell`
(4 s). ComfyUI at `E:\AI\ComfyUI_windows_portable` (port 8188).

Gotcha (chat 8): `cat > file` with no input in a Bash command waits forever on stdin; a heredoc with quotes inside
a Python triple-quoted string broke again: edits go through a scratchpad `.py` file or the Edit tool.

