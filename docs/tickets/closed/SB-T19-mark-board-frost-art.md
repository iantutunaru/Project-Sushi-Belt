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
| SB-T19-Q4 | **Anger mark B, the red four strokes with the white sticker edge** (`mark_sticker__3`): it stands out beside the dark bear and tanuki, and every other sprite has that edge. As recommended. Not taken: A the ink edge, C the puff of steam. |
| SB-T19-Q5 | **Pair's board B, red-brown wood** (`board_red__1`): its edge stands out from the cream belt and it sits with the wooden counter. As recommended. Not taken: A hinoki (close to the belt's cream), C black lacquer (the heaviest shape on the board). |
| SB-T19-Q6 | **Frost B, the white glaze clear in the middle, at ice opacity 0.7** (`frost_glaze__3` + `frost_glaze_cracked__3`, cut `frostB70_*`; worst view 10.7 whole, 14.4 cracked), asked for denser after chat 1's sheet. As recommended. Not taken: C chunks 0.42, the tinted ice (denser, but the tint greys the highlights that read as ice, and a tint per plate in code), chat 1's thinner cuts. |
| SB-T19-Q7 | **The anger mark at 40 design px** (was 52), from `docs/design/sb-t19-sheet-mark-size.jpg`: still clear on the dark bear and tanuki, and it no longer runs into the next customer's order bubble, which it does at 52 in level 9's countdown (`docs/design/sb-t19-l9-countdown-mark52.jpg`, chat 3). As recommended. Not taken: 52, 30 (small beside the dark animals at the phone's 0.72). |
| SB-T19-Q8 | **The strike stars redrawn in this ticket, before the phone round** (the top bar's three, the flying one, the win and fail panels' stars; today code-drawn in `textures.ts`): Commons references, 2 to 3 options on a sheet at game size in the top bar and on the win panel, kept and lost; frames on art1; `textures.ts` goes. One phone round covers all four parts. As recommended. Not taken: a ticket of its own after SB-T19 (a second phone round), leaving them. |
| SB-T19-Q9 | **Strike star B, the chubby star** (`star_puffy__0`, gold-shifted as the coin; the lost star the same picture in today's grey), from `docs/design/sb-t19-sheet-stars.jpg` (references `docs/design/sb-t19-refs-stars.jpg`): one solid shape at the top bar's 28 design px and a plainly dull lost star. As recommended. Not taken: A faceted gold (its lost star reads as a silver medal), C tamago (its egg layers not seen in the bar). Measured: kept against lost 35.5, 35.7, 37.1, 27.7 (normal, protan, deutan, tritan; a star against itself 0), kept against the bar 62 to 69. |
| SB-T19-Q10 | **The chef's bubble larger, B: 133 x 104 design px with a 20 px tail** (was 92 x 72 and 14), the plates in it at 0.81 of a belt plate (was 0.62), from `docs/design/sb-t19-sheet-chef-bubble.jpg` (chat 4). The user's ask ("the chef's bubble should be larger, we have space") after chat 4's frame showed the pair's board as wide as the bubble, covering its outline (`docs/sessions/SB-T19-shots/l7-chef-bubble-pair.png`). As recommended: the board sits inside with a margin, the pair and the stack read clearly, the bubble stays inside the station. Not taken: A 115 x 90 (little bigger than today), C 152 x 119 (reaches the station's back edge, a single plate small in it), today's. |

## Run log

Chat 1, 2026-12-02, Opus 5.5 high (header matches). Branch `sb-t16` (SB-T16 waits for this ticket, SB-T16-Q22).

**References** (Done when 1): `tools/commons_search.py` (grids in `art/work/t19/refs`); 12 picked, fetched with
`--get` into `art/references/photos/`, all re-checked OK by `tools/commons_licence_check.py`; sheet
`docs/design/sb-t19-refs.jpg`; SB-T19-Q1 to Q3 in one question round.

**Fact corrected:** the chef's bubble draws a linked pair as two plates side by side with no board
(`ChefView.render`); the ticket's facts said it showed the board. SB-T19-Q2 adds it.

**Generation** (`art/pipeline/t19_jobs.py`, LoRA step 1000, `--cutout`): round 1, 48 candidates in 439 s (the mark
x3 options, the board x3, the frost whole x3 on cream and on black, 4 seeds each); then the cracked step (each picked
whole frost as image 1, the "cracked ice" vase as image 2) and the steam again, 16 in 217 s. Seen: the four-stroke mark
and the boards hold the style; both frost backgrounds came out as opaque stickers (BiRefNet cut the black away), so the
see-through is made in code (`art/pipeline/t19_cut.py`); the cracked step filled the ring's empty middle (clipped to
the whole one's shape); the steam drew small angry clouds with faces, and "no face" drew blobs, so option C is round
1's angry cloud (`mark_steam__2`).

**The user's idea mid-chat** (not a decision yet): the glaze see-through from the centre. Built as option B: the
glaze's opacity rises by a smoothstep from 0.35 to 0.85 of its radius.

**The plates are flattened** in perspective (the plain plate frame is 88 x 62 design px): the frost is flattened to
the same ellipse (`PLATE_ASPECT` 0.701), on the sheet and in the measure; today's code-drawn frost is a circle.

**Frost readability** (Done when 4, `t19_cut.py measure`): each of the six plain plate frames under the frost; the
median colour of the plate's band (0.78 to 0.95 of its radius); the closest pair of the six in normal, protan,
deutan, tritan (bar 10, SB-T03-Q2), and how far each plate moves from its bare self. Bare plates: 23.1 normal. The
check fails its fail case: the opaque glaze cut-out gives 0.0 in every view (moves 29.7 to 57.2); the see-through ones
pass:

| Option (opacity of the pale ice) | Whole: normal, protan, deutan, tritan; moves | Cracked: same |
|---|---|---|
| A ring (0.3; the edge shrunk 16 px, the flood ate the pale ring) | 19.4, 11.7, 11.4, 12.8; 5.0 to 12.8 | 21.8, 15.7, 16.1, 15.9; 1.4 to 4.2 |
| B glaze, clear middle (0.5; ramp 0.35 to 0.85) | 20.4, 14.2, 14.6, 14.3; 3.0 to 6.9 | 22.2, 16.1, 16.3, 16.3; 0.6 to 2.7 |
| C chunky ice (0.35) | 20.1, 12.1, 12.5, 14.0; 4.0 to 10.8 | 22.0, 15.9, 16.0, 15.9; 1.7 to 4.5 |

At opacity 0.5, A gave deutan 6.9 and C 8.2 (below the bar), so both were lowered. The cracked step moves the plate's
colour less than the whole one in every option: the two steps differ by the cracks, not by how much colour shows.

**Option sheets** (Done when 2): `docs/design/sb-t19-sheet-mark.jpg`, `sb-t19-sheet-board.jpg`,
`sb-t19-sheet-frost.jpg`, made by `art/pipeline/t19_sheet.py` on the game's own layers and frames, placed by the game's
geometry (`tools/t19_layout.probe.ts` writes `art/work/t19/layout.json`), at design size. Candidates on the sheets:
mark A `mark_ink__3` (white edge stripped), B `mark_sticker__3`, C `mark_steam__2`; board A `board_hinoki__1`, B
`board_red__1`, C `board_lacquer__1`; frost A `frost_ring__3` + `frost_ring_cracked__2`, B `frost_glaze__3` +
`frost_glaze_cracked__3`, C `frost_chunks__0` + `frost_chunks_cracked__1`; the cut ones in `art/work/t19/cut/`.

Peak context of chat 1: about 275k (the hook's count at the hand-over). Helpers: none.

Chat 2, 2026-12-02, Opus 5.5 high (header matches). **The user asked for less transparent frost options** before the
picks. Each option's opacity swept for the densest that keeps the worst view at the bar 10 (a half-size sweep in the
scratchpad, which repeated chat 1's numbers within 0.8; the finals cut and measured at full size by `t19_cut.py`). The
measure's untinted path checked unchanged: chat 1's B cut re-measured gives 20.4, 14.2, 14.6, 14.3 again.

- **Denser white ice** (`docs/design/sb-t19-sheet-frost-white.jpg`): B glaze 0.7 (was 0.5): whole 16.3, 10.7, 10.9,
  11.0, moves 6.8 to 14.8; cracked 20.8, 14.6, 14.4, 15.1, moves 2.6 to 6.3. C chunks 0.42 (was 0.35): whole 19.3,
  11.3, 10.7, 12.6; cracked 21.7, 15.5, 15.6, 15.6. Fail cases: B 0.9 gives 2.6, C 0.45 deutan 9.7. A ring cannot get
  denser: 0.34 gives deutan 9.9, 0.37 gives 9.5 (it stays at 0.3).
- **Tinted ice** (`docs/design/sb-t19-sheet-frost-tint.jpg`; `T19_TINT=0.5`: the ice's RGB multiplied by the plate's
  colour mixed half with white, as Phaser's `setTint` would draw it, one tint per plate in code): A 0.74 (worst 10.5),
  B 0.8 (11.4), C 0.76 (10.3). Control: a white tint (w 1.0) repeats the untinted numbers (B 0.9: 2.6). With a stronger
  tint (w 0.3) even solid ice passes (B at 1.0: 11.0, half-size sweep). Seen on the sheet: the tint greys the white
  highlights, so the plates read as dull rather than iced.
- Code: `t19_cut.py` (`T19_TINT` in the measure) and `t19_sheet.py` (`tint`, `T19_TINT`, `T19_TITLE`, `T19_LABELS`).
  Cuts in `art/work/t19/cut/` (`frostB70_*`, `frostC42_*`, `frostA74_*`, `frostB80_*`, `frostC76_*`, measures beside
  them).

**Into the game** (Done when 3): masters in `art/sprites/t19/` with their graphs and the frost's `t19_cut.py` line
(`README.md` there); `tools/build_sprites.py` frames `anger` (52 design px, the sticker's larger side, no shadow) on
**art1**, `pairBoard` (140 x 78 with the hard shadow) and `frost:2`, `frost:1` (96 x 67.3, one crop box for both) on
art2; no sheet grew (art1 2048 x 2048, art2 2048 x 1024). Code: `textures.ts` keeps the stars only; `CODE_TEXTURES`
drops `frost:1`, `frost:2`, `board`, `anger`; the colours `board`, `boardGrain`, `ice`, `iceEdge` removed; names in
`art.ts` (`ANGER_MARK`, `PAIR_BOARD`, `frostFrame`); `ChefView` makes its frost and board on first use and shows the
board under a pair (Q2).

**Facts corrected.** (1) The anger mark can show on level 1 (every seated customer is annoyed in the chef's countdown;
the checker's bar makes an idle player lose on every level), so it is on art1, not art2 as the hand-over said; the
board and frost are safe on art2 (levels after 1 open through `whenArt2`; pairs from 7, frost from 9,
`levels.test.ts`). (2) The code-drawn mark was about 25 design px across (its arcs, computed), not 52: the picked mark
at 52 is about twice as wide. The sheet the user picked from showed 52. (3) The frost sat on a stack's spot centre, not
its top plate (true before this ticket too); now on the top plate, on the belt and in the bubble.

**Checks.** `src/view/art.test.ts` gains the four frames, the mark in art1 and the old keys refused: passes, and fails
3 of 4 on the files before the change. `npm test` 122 passed (one unexplained failure in one run after the last
rebuild, its name not captured; five runs since all passed); `npm run typecheck` clean; `node tools/play_check.mjs` on
the preview build (port 4175) all true, no placeholder, no errors; `npm run size`: art1 674 KB (+15.6), art2 317 KB
(+52.5, behind play). Frozen frames at iPhone size (`tools/game_freeze.mjs`): level 9's countdown (the mark on three
animals, the whole frost on a red stack), level 9 at the first `frostMelted` (the cracked step), level 7 (the board on
the near run and on a side run, rotated); the red stays readable under both steps. Not seen: the board in the chef's
bubble (no frozen frame caught the chef holding a pair). `tools/credits.py` rewrote `CREDITS.md` (41 CC BY, 26 free).

**Fresh read** (`checker`, about 165k tokens): no correctness bug; 5 findings, all true: the mark's size against the
comments (fixed the comments, the size goes to the user), `CustomersView`'s header (fixed), rules' AI sprite list
(fixed), the ticket not yet describing the work (this entry), tooling (`t19_layout.probe.ts`'s stale `s` fixed;
`t19_cut.py` needs the probe's gitignored `layout.json` first, noted in `art/sprites/t19/README.md`). Its three "cannot
tell" items run: the frost masters are both 1024 x 1024, the sheets match the masters, the bubble's board not seen.

**The user's question mid-chat:** "we probably should redraw the stars too?" (the strike stars: the top bar's three and
the flying one, and the win and fail panels' stars; `textures.ts`, used by `HudView` and `ResultPanels`). Not asked as
a round: the chat was past its quiet zone. Into the hand-over.

Peak context of chat 2: about 265k. Helpers: one `checker`, about 165k tokens.

Chat 3, 2026-12-02, Opus 5.5 high (header matches). Two other chats wrote in the main checkout in the 30 minutes before
it; none touched this ticket's files.

**The mark's size** (Q7): a fresh level 9 countdown frame at 52 (`docs/design/sb-t19-l9-countdown-mark52.jpg`) shows
each mark running into the next customer's order bubble; at 40 (`...-mark40.jpg`) clear. `MARK_W` 40 in
`tools/build_sprites.py` and `t19_sheet.py`; art1 rebuilt. (A Python edit wrote CRLF into both scripts; put back to LF,
the manifest unchanged.)

**The stars** (Q8, Q9). Candidates first (`t19_jobs.py stars`, 12 in about 2 minutes): A faceted gold and B chubby
with the coin as image 1, C tamago; all came out cream-pale (the LoRA), so `t19_stars.py gold` applies SB-T10's coin
shift, and `lost` turns the same picture into the old lost grey (#8a8f9c), its light and shade kept. The references
came after the candidates (the Commons search was stalled) but before the question; they were not model inputs.
**Commons:** the search's 480 px thumbnails drew 429s for minutes per file (2 files in 25 minutes); at 250 px, 12 in
25 s (a scratch variant), and the fixed `tools/commons_search.py` (THUMB 250, its own 0.3 s pacing) 6 in 6.8 s. Six
references (`docs/design/sb-t19-refs-stars.jpg`, SOURCES.md's chat 3 section), all re-checked OK. **The sheet**
(`docs/design/sb-t19-sheet-stars.jpg`): `tools/stars_shot.mjs` shoots level 9 headless with 2 kept, the stars hidden,
their centres and sizes read from the game (28 and 91.8 design px, as `HUD.stars.r` and the panel's 1.35 x 34 x 2);
`t19_stars.py sheet` pastes each option there with the build's hard shadow. **Measured** (palette_check's CIEDE2000,
normal, protan, deutan, tritan): kept against lost A 33.6, 33.8, 34.9, 27.4; B 35.5, 35.7, 37.1, 27.7; C 38.2,
38.3, 39.4, 31.1; today's code-drawn 38.3, 38.5, 39.7, 30.4; a star against itself 0 (the fail case); kept against the
bar (#2b3965) 52 to 75. Seen at bar size: A's lost star reads as a silver medal.

**Into the game:** masters `art/sprites/t19/strike_star.png`, `strike_star_lost.png` (recipe in its README); frames
`star`, `starLost` on art1 at `STAR_D` 92 with the hard shadow; `HudView` (bar and flight) and `ResultPanels` through
`addLook` and `starScale`; `textures.ts`, `makeTextures` and `COLOURS.star`, `starLost` removed; `CODE_TEXTURES` drops
`star`, `starLost`. Note: the Fail panel draws no stars (Q8's wording named it).

**Checks.** `art.test.ts`: 3 of 4 failed before the build, 4 passed after; its placeholder test fails with the old code
list (1 failed) and passes with the new; the new size test (the built star frame less its shadow is `STAR_D` across)
fails at `STAR_D` 80 and passes at 92. `npm test` 123 passed; typecheck clean; `node tools/play_check.mjs` on the preview
build (4175) all true, no placeholder, no errors (twice, before and after the read's fixes); `npm run size`: art1 674 KB
(+26 for the stars, after the mark's -26), art2 317 KB. Frames from the game: the bar (2 kept, 1 lost), the Win panel,
the lost star 0.2 s into its flight with the grey one in its place in the bar.

**Fresh read** (`checker`, about 80k tokens): 5 findings, all true, all fixed: `stars_shot.mjs` matched the old texture
keys and returned no stars once the stars were art (seen: an empty list; after the fix 3 and 6 stars at the old
centres, 27.9 and 91.8 px); `t19_stars.py`'s "code-drawn" label and its crop numbers in a docstring; the unused
`COLOURS.star`, `starLost`; `STAR_D` in two places untied (the size test above). Its "cannot tell" on the pivot after
`setLook`: settled by the flight frame and the shot tool's centres.

Peak context of chat 3: about 275k. Helpers: one `checker`, about 80k tokens.

Chat 4, 2026-12-02, Opus 5.5 high (header matches). One other chat wrote in the main checkout in the 30 minutes before
it; its preview server holds 4174 and serves `dist/`, so this chat builds into `dist-alt/` (gitignored) and serves it
on 4175 (`preview-alt` in `.claude/launch.json`). Note: `npm run size` measures `dist/` only, so the size here is the
sheet's own bytes.

**The board in the chef's bubble, first seen** (`art/pipeline/t19_bubble_sizes.mjs` freezes the level when the bubble
shows a state; bot play on level 7): the board at the held scale was 86.8 design px in a 92 px bubble and covered the
bubble's outline at both sides (`docs/sessions/SB-T19-shots/l7-chef-bubble-pair.png`). The user then asked for a larger
bubble (Q10).

**The bubble sizes sheet** (`docs/design/sb-t19-sheet-chef-bubble.jpg`, `art/pipeline/t19_bubble_sheet.py`): the running
game with the bubble scaled about its tail's tip and its plates by less, so the board keeps about 10 design px each side.
Honest for the build because `bubble_frame` sizes the outline and corners by the bubble's height, so a larger bubble
built for real is today's scaled. Not caught: a frozen plate in the chef's hand (about 9 minutes of bot and idle play on
level 9, three tries).

**Into the game** (Q10, commit `a57df88`): `CHEF` 133 x 104, tail 20, the tail's tip kept 8 px into the hat;
`HELD_SCALE` 0.81; `CHEF_BUBBLE` in the build. A new `art.test.ts` test ties the built frame to `CHEF`: with the new
numbers on the old sheet it fails (with the stale-sheet test), after the build 6 of 6 pass. `npm test` 124 passed,
typecheck clean, `play_check` on 4175 all true, no placeholder, no errors. art1 689,952 to 693,832 bytes (+3.9 KB); art2
unchanged (316,854). Frames from the build: the pair in the bubble and the countdown, the bubble at the sheet's B place
(centre y 549.5 against the sheet's 549.0).

**The phone round's checklist** (`docs/sessions/SB-T19-r1.md`), through the `round-checker` twice: 9 findings, all true,
all fixed (level 9 has one frozen plate, on the belt from the start, its steps 12 s and 24 s after the first tap, so the
chef can never hold a frozen plate there; level 7 is won with no strike, so the grey star comes after a strike on level
9; Continue leaves 1 star; the pair in the bubble once or twice a play, 1 to 4 s). The frozen plate in the bubble seen
headless on level 15 instead (`docs/sessions/SB-T19-shots/l15-chef-bubble-frost.png`).

**The phone round** (Done when 6, `docs/sessions/SB-T19-r1.md`, 2026-12-02, iPhone, iOS Chrome 158): all 8 rows pass,
"all good" on each: the board on the belt and in the larger bubble (a pair seen in it), the frost whole and cracked with
the plate's colour readable, the anger mark on every seated customer clear of the bubbles, the star's flight and the
grey star left, the Win panels' stars. The files agree: level 7 won in 43.8 s; level 9 won in 45.8 s, then in 48.0 s
after a full 6.0 s countdown (the strike).

**Fresh read** (`checker` on chat 4's diff, about 69k tokens): the game code correct; 5 findings, all true, all fixed:
`t19_bubble_sizes.mjs` anchored its scaling at the old bubble's tail (now from the frame's pivot and height: the tip
moves 0.05 px at 1.25x, the old script's 5.5 px, both run on the build); `t19_bubble_sheet.py`'s labels assumed the old
size (now f times a base, default 133 x 104; 92 x 72 gives Q10's sheet's labels); the scripts' headers and their file
prefix; `layout.ts`'s `bubbleY` repeated the size as bare numbers (now from `CHEF_BUBBLE`, the value unchanged,
549.54); `AGENTS.md` lists the two scripts; `preview-alt` moved to 4176 (it shared 4175 with `preview-4175`), the
`dist-alt/` build noted in `docs/sessions.md`. After the fixes `npm test` 124 passed, typecheck clean.

Peak context of chat 4: about 250k (the size hook's count at the close). Helpers: one `round-checker` in two runs (about 134k and 150k tokens), one
`checker` (about 69k tokens).

## Handoff

### Chat 1 hand-over (2026-12-02)

**Done:** references (Q1), the questions (Q2, Q3), round 1's candidates, the frost made see-through and measured, the
three option sheets. Nothing is in the game yet; no code changed. The chat stopped past its quiet zone before the
picks round.

**Left, in order:**
1. **The picks round** (the user, on the three sheets; `grilling` format, one question per sheet). Recommendations:
   - Mark **B**, the white sticker edge: it stands out beside the dark bear and tanuki, and every other sprite has
     that edge. A is the same mark without it; C reads as a little angry cloud, a second character beside the head.
   - Board **B**, red-brown wood: its edge stands out from the cream belt, and it sits with the wooden counter. A (hinoki)
     is close to the belt's cream; C (black lacquer) is the heaviest shape on the board.
   - Frost **B**, the user's idea (the glaze clear in the middle): the best colour-blind separation of the three
     (worst 14.2) and the dish shows whole. Watch: its frost in the chef's bubble is faint on the sheet (at the held
     scale 0.62), and its cracked step moves the plate's colour only 0.6 to 2.7, so the two steps differ by the cracks.
   Log the picks as SB-T19-Q4 to Q6.
2. **Into the game** (Done when 3):
   - Copy each pick's master (the 1024 px cut, the frost from `art/work/t19/cut/`, see-through) with its
     `.workflow.json` to `art/sprites/t19/`; `master()` in `tools/build_sprites.py` looks in `t10`, `sbt03`, `t17`, so
     add `t19`.
   - Frames on `art2` (no level 1 needs them): `anger` (52 design px across the strokes, today's `4 * ANGER.s`; pivot
     its centre), `pairBoard` (140 x 78 with the hard shadow; pivot the board's centre), `frost:2` and `frost:1`
     (96 x 67.3, flattened to `PLATE_ASPECT`, no shadow; pivot the centre). `art2` is 2048 x 1024 today; record if it
     grows.
   - Code: `src/view/textures.ts` keeps only the stars (frost, board and `BOARD_ORIGIN` go); `CODE_TEXTURES` drops
     `frost:1`, `frost:2`, `board`, `anger`; `BeltView` shows the board and the frost as art (`ART_SCALE` instead of
     `1 / tex`; check that `this.plates.get(id, key, origin)` takes an art frame's pivot); `ChefView`'s frost through
     `addLook` and a new board image under the pair (SB-T19-Q2); `CustomersView`'s mark through `addLook`, its pulse
     kept (`pulse * ART_SCALE`), `drawAnger` and the `bakeTexture` call removed.
   - `python tools/build_sprites.py`, `src/view/art.test.ts`; `tools/credits.py` (eleven new CC BY references).
3. Done when 4 on the game itself: the mark beside all five animals at iPhone size (`tools/game_freeze.mjs` on a level
   with the Impatient blocker), the frost in both steps on level 9, the board on level 7, from frozen frames.
4. Done when 5: `npm test`, `npm run typecheck`, `node tools/play_check.mjs` on the preview build, `npm run size`.
5. The fresh reader's read of the ticket's diff (code profile), then the phone round (Done when 6: levels 7, 9 and a
   countdown; `guided-session`, its checklist through the `round-checker`, the preview build on `preview-host`).
6. Close: `AGENTS.md` "Where things are" gets SB-T19's scripts (`art/pipeline/t19_jobs.py`, `t19_cut.py`,
   `t19_sheet.py`, `tools/t19_layout.probe.ts`); the index row; `git mv` to `closed/`.

**Gotchas.**
- BiRefNet cuts a black background away too: there is no see-through from the model; `t19_cut.py` makes it.
- `strip_edge`'s flood clears a pale shape with no closed ink line round it (frost A); use `T19_ERODE=16`.
- The cracked step from image 1 fills a ring's empty middle: `clip_to` the whole one's alpha.
- The plates are ellipses (88 x 62): anything laid over a plate is flattened to `PLATE_ASPECT`.
- `art/work/` is gitignored: the candidates and cuts are on this PC only; `t19_jobs.py` re-makes them (fixed seeds) and
  the `t19_cut.py` lines in the run log re-cut them.
- Another chat's dev server may hold 5173; the phone round uses the preview build.

**Start line for the next chat:** **Model:** Opus, high effort. `Read docs/tickets/closed/SB-T19-mark-board-frost-art.md and do it.`

### Chat 2 hand-over (2026-12-02)

**Done:** denser frost options and the picks (Q4 mark B, Q5 board B, Q6 frost B at 0.7); the three in the game as
sprites, the code-drawn versions removed; Done when 3, 4 (on frozen frames) and 5 met; the fresh read done and its
true findings fixed. Commits `600156e` to the chat's last. The preview server this chat started is stopped.

**Left, in order:**
1. **One question round** (`grilling`), both open now:
   - **The mark's size.** The picked mark is 52 design px, about twice the old code-drawn one (about 25). Sheet:
     `docs/design/sb-t19-sheet-mark-size.jpg` (52 now, 40, 30), made by a scratchpad script on `t19_sheet.mark_panel`;
     look at it before showing it. Recommendation to weigh on the sheet and the level 9 frame: 40, the mark still
     clear on the dark bear and tanuki but no longer reaching the next customer's bubble (it does at 52 in the frozen
     countdown frame). A change is `MARK_W` in `tools/build_sprites.py` (and `t19_sheet.py`), then the build.
   - **The stars (the user's question).** Recommendation: yes, in this ticket, before the phone round, so one phone
     look covers all four: references (Commons, rule 8), 2 to 3 options on a sheet at game size in the top bar and on
     the win panel, kept and lost; frames on **art1** (the top bar shows on level 1); `HudView` and `ResultPanels`
     through `addLook`; `textures.ts` and `makeTextures` then go (check `HomeScene`, `LevelScene`, `motionLab` call
     it). Not taking it: a ticket of its own after SB-T19, one more phone round. The other code-drawn parts (slat,
     chef's glow, hint rings, order tick, meter, countdown placard, lantern cord, door pill) are not part of the
     question unless the user brings them up.
2. Done when 6, the phone round (`guided-session`, checklist through the `round-checker`, the preview build on
   `preview-host`): level 7 (the board on the belt, and in the chef's bubble: not yet seen anywhere), level 9 (the
   frost whole and cracked, on a stack's top plate), a countdown (the mark on every seated animal), and the stars if
   added.
3. Close: `AGENTS.md` "Where things are" gets SB-T19's scripts (`art/pipeline/t19_jobs.py`, `t19_cut.py`,
   `t19_sheet.py`, `tools/t19_layout.probe.ts`, `art/sprites/t19/`); the index row; `git mv` to `closed/`.

**Gotchas.**
- `build_sprites.py`'s own hash is in the manifest: after any edit to it, even a comment, run the build or
  `art.test.ts` fails.
- One `npm test` run failed one test after the last rebuild and five reruns passed; its name was not captured. If it
  comes back, keep the log (`npx vitest run > log`).
- `t19_cut.py` and `t19_sheet.py` need `art/work/t19/layout.json`: `npx tsx tools/t19_layout.probe.ts` first.
- `game_freeze.mjs` on `?test&level=N`: `overflowWarning` + `idle` gives the countdown, `frostMelted` + `play` the
  cracked step; the chef holding a pair needs another moment (not found yet).
- Another chat's dev server may hold 5173; this chat used `preview-4175`.

**Start line for the next chat:** **Model:** Opus, high effort. `Read docs/tickets/closed/SB-T19-mark-board-frost-art.md and do it.`

### Chat 3 hand-over (2026-12-02)

**Done:** Q7 (the mark at 40), Q8 and Q9 (the strike stars as sprites, B chubby), their checks and the fresh read with its
five fixes; `AGENTS.md` lists SB-T19's scripts. Done when 1 to 5 met for all four parts; Done when 6, the phone round,
is left. The preview server this chat started (4175) is stopped.

**Left, in order:**
1. **The phone round** (Done when 6; `guided-session`, its checklist `docs/sessions/SB-T19-r1.md` through the
   `round-checker` before it reaches the user; `npm run build`, then the preview build on `preview-host` 4174; the PC
   at 192.168.10.18, check with `ipconfig`). Rows: level 7 (`?level=7`: the red-brown board under a pair on the belt,
   and in the chef's bubble, not yet seen anywhere); level 9 (`?level=9`: the frost whole and cracked on a stack's top
   plate, the plate colour readable); a countdown (the mark at 40 on every seated animal, clear of the bubbles); the
   stars in the top bar, a lost star flying to the chef, the Win panel's stars; anything odd.
2. Close: the index row in `docs/tickets/README.md`, `git mv` to `closed/`.

**Gotchas.**
- `tools/stars_shot.mjs` needs the page to settle 3 s before reading (earlier the centres came out at half scale).
- `commons_search.py`: 250 px thumbnails; `filetype:bitmap` in the words skips SVGs (fetch an emoji by name with `--get`).
- The ones in chat 2's hand-over still hold (`build_sprites.py`'s own hash; `t19_layout.probe.ts` before `t19_cut.py`).

**Start line for the next chat:** **Model:** Opus, high effort. `Read docs/tickets/closed/SB-T19-mark-board-frost-art.md and do it.`

### Chat 4 hand-over (2026-12-02): closed

**Done:** Q10 (the chef's bubble at 133 x 104), the phone round (all 8 rows pass), the fresh read's five fixes. All six
Done-when items met; the ticket is done and in `closed/`. The preview server this chat started is stopped.

**Left:** nothing in this ticket. Next is SB-T16's chat 4 (tiers 2 and 3: the frost's shards and glint, the full tray's
flash), now on the final looks.

**Gotchas for the next chats.**
- When another chat's server holds `dist/`, build into `dist-alt/` and use `preview-alt` (4176); `npm run size` reads
  `dist/` only.
- On level 9 the one frozen plate is on the belt from the start, so the chef never holds a frozen plate there (level 15
  does, drops 23 and 24).

**Start line for the next chat:** **Model:** Opus, high effort. `Read docs/tickets/SB-T16-motion-feedback.md and do it.` (now in `closed/`)
