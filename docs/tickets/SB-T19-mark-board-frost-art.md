# SB-T19 Anger mark, pair board and frost art

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** SB-T16's options page, picks and tier 1 (this ticket runs before its tier 2, SB-T16-Q22). **Settles:** the last three code-drawn looks on the board made as art in the game's style: the anger
mark beside an annoyed customer, the linked pair's wooden board, the frost on a frozen plate; SB-T16's tier 2
(the frost's shards and glint, the full tray's flash) is then built on the final looks.

Split out of SB-T16 on 2026-12-02 (SB-T16-Q21 to Q24): the user asked for the three to be redrawn with the local AI
pipeline.

## Goal

Replace the three code-drawn parts with sprites that sit in one style with SB-T10's 47 masters and SB-T17's
painted board, picked by the user from option sheets at game size.

## Facts this ticket rests on

- **Today's looks, all drawn in code:** the anger mark (`drawAnger` in `src/view/CustomersView.ts`, four red
  strokes with an ink edge, pulsing 1.0 to 1.18 at `time / 150`), the pair's board and the frost (`makeTextures` in
  `src/view/textures.ts`: `BOARD_KEY`, `frostKey(1|2)`; SB-T15-Q5 left them in code). Sizes in
  `src/view/layout.ts` (`PAIR`: board 140 x 78, plates at 0.68 and 31 px from the centre; `ANGER` in
  `CustomersView`: 13 design px, beside the head).
- **The frost keeps the rule** (SB-T16-Q24): an ice crust through which the plate's colour stays readable, in two
  visible steps (whole, then cracked; `Sim.frostSteps`, SB-T14-Q17). An opaque block would hide the dish, a rule
  change.
- **The pair's board** is the board under a linked pair (SB-T14-Q1), on the belt and in the chef's bubble; it is
  rotated along the belt and scaled by depth (`BeltView.render`), so it is drawn top-down like the plates.
- **How to make a sprite:** the SB-T03 hand-over in `closed/SB-T03-art-check.md` and SB-T10's gotchas in
  `closed/SB-T10-make-sprites.md` (FLUX.2 Klein 4B with the `sb_woodblock_v1` LoRA and BiRefNet through local
  ComfyUI, `tools/comfy_gen.py`; a reference photo per object, `art/references/SOURCES.md`; option sheets at game
  size, `tools/option_sheet.py`, `tools/contact_sheet.py`). Into the game: a master in `art/sprites/`, its frame in
  `tools/build_sprites.py`, `python tools/build_sprites.py`, named in `src/view/art.ts`; `src/view/art.test.ts`
  checks it. A frame on `art1` if level 1's board needs it (none of the three is on level 1), else `art2`.
- **Nothing renders into a texture during play** (SB-T18): the three become images of sheet frames, swapped with
  `setLook`; their code-drawn keys leave `CODE_TEXTURES`.
- **Sizes on screen:** the mark's baked box is 60 design px square (`4 * ANGER.s + 8`), the strokes about 52 across;
  the board 140 x 78 design px at scale 1, smaller on the far run; the art sheets are cut at `ART_DENSITY` device px
  per design px (`src/view/art.ts`). Readability is judged at game size on the sheet, not full size.

## Done when

1. Reference photos for each (rule 8 of `docs/tickets/README.md`): the user's or Commons ones with their licence in
   `art/references/SOURCES.md`, on the table before any question about a look.
2. An option sheet per part, 2 to 4 labelled options at game size, each beside a plate and a customer as it plays
   (the frost in both steps over two plate colours, the board under a pair on the belt and in the bubble); a
   recommendation; the user's picks logged here.
3. The picks in the sprite sheets, the code-drawn versions removed, `CODE_TEXTURES` updated, `src/view/art.test.ts`
   passing; `CREDITS.md` regenerated if a reference needs credit (`tools/credits.py`).
4. Still readable: the frost leaves the plate's colour readable in both steps; the anger mark is clear on all five
   animals; the board does not hide either plate's colour.
5. `npm test`, `npm run typecheck`, `node tools/play_check.mjs` on the preview build; `npm run size` recorded.
6. The user looks at levels 7, 9 and a countdown on the phone (one round).

## User steps

- Reference photos, then a pick on each option sheet.
- One look on the phone.

## Decisions

| Id | Decision |
|---|---|
| SB-T19-Q1 | **References: the Commons picks on `docs/design/sb-t19-refs.jpg`**, none of the user's own: the anger-symbol emoji (Twemoji, CC BY 4.0) for the mark's shape only; four sushi boards (B1 to B4); frost and ice photos (F1 to F4); for the cracked step a cracked ice sheet and the traditional "cracked ice" pattern (vase, window lattice). Listed in `art/references/SOURCES.md` (SB-T19 section), all 12 re-checked OK. As recommended. |
| SB-T19-Q2 | **The pair's board shows in the chef's bubble too**, under the two plates as on the belt (today the bubble shows the plates side by side with no board, `ChefView.render`; the ticket's facts assumed it did). As recommended. Not taken: the bubble as it is. |
| SB-T19-Q3 | **The option sheets' directions.** Anger mark: A the red four-stroke mark painted with a brown ink edge, B the same with a white sticker edge, C an angry puff of steam. Board, seen from straight above: A light hinoki, B red-brown wood, C black lacquer. Frost, each in both steps over two plate colours: A a painted frost ring over the rim with the middle clear, B a thin ice glaze over the whole plate, C chunky ice at the rim cracked in the "cracked ice" pattern. The cracked step is made with the whole frost as the model's image 1 (SB-T10's mood method). Each option measured before the sheet: the plate colour under the frost in both steps, the mark beside all five animals. As recommended. |

## Run log

## Handoff
