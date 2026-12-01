# SB-T10 Make the sprites

**Model:** Opus, high effort. **Size:** 1 to 2 chats (a second one if more than two option-sheet rounds are needed).
**Depends on:** SB-T03 (done): ready now. Runs beside the code tickets in its own worktree: it changes `art/`,
`tools/` and docs only, never `src/` (SB-Q19). **Settles:** every sprite the game needs, as cut-out masters in one
style, each with its reference, licence and ComfyUI graph, picked by the user from option sheets.

## Goal

Make all the game's AI sprites with the pipeline SB-T03 proved (FLUX.2 Klein 4B, the `sb_woodblock_v1` LoRA,
BiRefNet cut-outs, a reference photo per object). No game code: SB-T15 puts the sprites into the game.

## Facts this ticket rests on

- The pipeline, step by step: the Handoff of `docs/tickets/closed/SB-T03-art-check.md`. About 5 minutes per sprite
  all in (about 8 candidates, 80 s of generation, picking, the reference search). The LoRA is on this PC only
  (SB-T03-Q14).
- Condition from the user (SB-T03-Q4): a reference photo of the real object comes first, so the model does not
  invent it. Wikimedia Commons, CC0, public domain or CC BY only, licence re-read by
  `tools/commons_licence_check.py` (SB-T03-Q6). Commons is thin on US-style rolls and on people in kimono: the
  user's own photos fill those (SB-T03-Q11), never committed.
- Made already (`art/sprites/sbt03/`): the six dishes, Crispy California, one customer, one lantern, and a
  rectangular plate that SB-T06-Q11 replaced with a round rimmed plate.
- The sprite list: `docs/design/rules.md` section 8, plus the chef (SB-T06-Q9). 15 more customer candidates are
  re-made exactly by `art/pipeline/ref_jobs.py --customers` (SB-T03-Q16).
- Art is made locally only (SB-Q11).
- Not known yet: the look SB-T07's fail rule needs (for example a fallen plate), and anything SB-T08 or SB-T14
  add. SB-T15 makes those few late sprites with the same pipeline.

## Done when

1. **Reference photos first** (ticket rule 8): before any look question, the user's own photos for the chef, the
   customers, the decor and the restaurant are asked for and are on the table; the rest come from Commons, each
   recorded in `art/references/photos.json` and `art/references/SOURCES.md`.
2. **The sprites**, each a 1024 px cut-out master with its `.workflow.json` in `art/sprites/`:
   - the plain plate: round, with a rim that takes the dish's plate colour (SB-T06-Q11), and the check that
     two-piece rolls still read on it at game size;
   - the chef;
   - the five deluxe dishes still missing, each keeping its plain dish's arrangement (SB-T03-Q12);
   - three or four more customers;
   - decor: about five slots (wall art, lantern, plant, door curtain, sign), two or three options each;
   - the "new dish" card art, the app icon, the logo;
   - what this ticket's round sends to AI art instead of code drawing (see below).
3. **Checked by measurement, not by eye alone:** contact sheets at game size on the real board colours
   (`tools/contact_sheet.py`); cut-outs clean at 64 px with no halo; dish against plate colour at least
   CIEDE2000 15 (SB-T03-Q8), a pair below it goes to the user; the six dishes told apart at game size.
4. **The user picks** from option sheets (contact-sheet size, never full-size images), and judges the whole set
   one style on a final sheet.
5. **Licences and credits:** every reference's licence checked and listed; CC BY authors and both food-icon packs
   in the credits list for the README; no pack file and no user photo in git.
6. **A count for SB-T15:** the list of masters with their size on screen, so the sprite sheet can be planned.
7. **Close** by the ticket rules; the worktree merged on the user's OK.

## The question round covers

- Which of these are AI sprites and which are drawn in code in the style: the blocker looks (cloche, frost, the
  linked pair's board, the patience ring), the hint's hand, the coin, the restaurant backdrop behind the
  customers.
- How a customer reacts (pillar 3): a second face per customer (happy, and impatient for the blocker), or one
  face with a bounce and a code-drawn mark. A second face doubles or triples the customer sprites.
- One round plate tinted in code, or six plates.
- Final counts: decor options per slot, customers.
- The logo: lettering from the art pipeline, or the game's font with a sprite beside it (the font is SB-T08's
  pick).

## User steps

- Give reference photos for the chef, customers, decor and restaurant.
- Pick from the option sheets; judge the final sheet.

Rounds: at most two in a chat (ticket rule 8).

## Decisions

| Id | Decision |
|---|---|
| SB-T10-Q1 | **The cast becomes anthropomorphic animals, the chef and the customers both** (the user's idea: a mouse chef), replacing SB-T03-Q16's old man in a brown kimono; confirmed only if the round 1 test sheet shows it works in the style (Q3). As recommended. Not taken: animal customers with a human chef; people as before. |
| SB-T10-Q2 | **The animals keep the woodblock-sticker style** (SB-T01-Q34); from the user's example picture only the idea is taken (an animal standing upright in clothes, cute proportions). That picture is a watermarked stock illustration, so it is never given to the model and never committed. As recommended. Not taken: a watercolour look (a new LoRA, every dish redone). |
| SB-T10-Q3 | **Test first: one round 1 sheet** with the mouse chef, the animal customers drawn from CC0 / CC BY Commons photos, one customer and the chef in three moods, plus what does not hang on the animal answer (the five deluxe dishes, the round plate). As recommended. |
| SB-T10-Q4 | **Mouse chef** (clearly a mouse: round ears, grey; not a rat). **Customers tested:** cat, tanuki, fox, rabbit and a spare (bear and red panda both made); 4 or 5 kept as the cast. As recommended. |
| SB-T10-Q5 | **Moods:** customers *waiting*, *happy* (a dish arrives, eating), *annoyed* (the Impatient blocker's ring runs low); the chef *calm*, *alarmed* (the hatch countdown), *happy* (the win). Made by giving the picked base sprite back to the model and changing only the face. About 15 character sprites instead of 5. As recommended; the extra (seated customers annoyed during the hatch countdown too) left open. |
| SB-T10-Q6 | **AI sprite or code:** AI for the cloche, the hint's hand (drawn as the chef's paw), the coin, the restaurant backdrop (decor slots left empty); code for the frost, the linked pair's board, the patience ring. As recommended. |
| SB-T10-Q7 | **One round plate, its rim tinted in code** with the six plate colours; not six drawn plates. As recommended. |
| SB-T10-Q8 | **Decor: 5 slots x 3 options** (15 sprites). As recommended. **Withdrawn by Q19** (SB-T08-Q3's 5 x 2 stands). |
| SB-T10-Q9 | **Logo:** the game's font (SB-T08's pick) with an AI sprite beside it (the mouse chef with a plate). **"New dish" card:** the dish sprite on a card drawn in code, no new art. **App icon:** the chef's face over a plate. As recommended. |
| SB-T10-Q10 | **The user's six photos** (an indigo noren with waves and birds, a conveyor-belt sushi storefront, a beckoning-cat statue, three restaurant interiors), CC0 by the user's word; no source links given, so they are handled as the user's photos (SB-T03-Q11): kept on the PC in `E:\GameDev Assets\2D\References\Sushi photos\user\t10\`, never committed, a guide for decor and the backdrop and the model's reference only where Commons has nothing usable. |
| SB-T10-Q12 | **Characters are made full body** (standing, head to feet), as the first candidates came out. The seats' 76 px face circles in the prototype layout are not a decision (the user): how customers show at the seats is re-evaluated in its own chat, noted on SB-T15. Full-body masters can be cropped to any framing later; a bust cannot be extended. The user's call. |
| SB-T10-Q13 | **The animal cast stays** (Q1's condition met): the user judges round 1's sheet `docs/design/sb-t10-sheet-r1.png` one set with the dishes. As recommended. |
| SB-T10-Q14 | **Five customers:** cat C1, tanuki T1, fox F1, rabbit R1, bear B1 (each a different colour block: calico, brown mask, orange, white, black). Red panda dropped (too close to the fox in colour). As recommended. Not taken: four without the bear. |
| SB-T10-Q15 | **Chef M3:** the mouse in the Japanese crossed sushi coat and white cap (`chef_mouse__p1o1_0`). As recommended. Not taken: the Western button jackets (M1, M2), M4. |
| SB-T10-Q16 | **The annoyed face carries the anger mark** for every customer: at 64 px the plain annoyed face is hard to tell from waiting (pillar 1). The *waiting* face is the base sprite. As recommended. |
| SB-T10-Q17 | **Deluxe toppings:** salmon nigiri torched (A), salmon avocado maki roe (A), Philadelphia torched salmon draped on top (A), shrimp tempura eel sauce (B), dragon roe (B), **renamed "Ruby dragon"** from SB-T08-Q16's "Golden dragon" (one line in `src/meta/economy.ts`, told to SB-T08). As recommended. |
| SB-T10-Q18 | **Plate P2:** the thick rim, so more plate colour shows (`plate_round__p0_2`). As recommended. Not taken: P1's thin rim. |
| SB-T10-Q19 | **Decor: 5 slots x 2 options (10 sprites), as SB-T08-Q3 decided; SB-T10-Q8's 3 options is withdrawn.** SB-T08's slots, names and prices stand. As recommended. |
| SB-T10-Q20 | **This chat's round 2:** the picked cast with all three moods (5 customers and the chef, 18 sprites) and the 10 decor items. **Chat 2:** the cloche, the chef's paw, the coin, the backdrop, the app icon, the logo sprite, then the final whole-set sheet. As recommended. Not taken: everything in round 2 here (about 35 sprites, past this chat's planned size). |
| SB-T10-Q21 | **The anger mark is drawn in code** beside the head (same on every animal, can pop or pulse as an effect); the five annoyed faces are re-made without it. Round 2's model-drawn red mark landed on the face on some animals and read like a scratch. Refines Q16. As recommended. Not taken: the model-drawn marks. |
| SB-T10-Q22 | **Decor: every A pick** on `docs/design/sb-t10-sheet-r2.png`; Red lantern is SB-T03's lantern. The bamboo, the weakest, is judged again on chat 2's final sheet. As recommended. |
| SB-T10-Q23 | **The cast stands as picked**; nothing to redo (the chef's happy face a little pinker than calm is small at game size). As recommended. |
| SB-T10-Q24 | **Lid blocker: the silver cloche S1** (`cloche_silver__1`), a plain polished dome. As recommended. Not taken: the black lacquer lid (at 96 px it reads as a dark bowl, close to the ink and the bear). Sheet `docs/design/sb-t10-sheet-c2-items.png`. |
| SB-T10-Q25 | **Coin: the square-hole coin H2** (`coin_hole__2`); at 26 px the nigiri emblem became a white blob. A gold-shifted copy (toward the stars' #f6c13b) goes beside it on the final sheet. As recommended. |
| SB-T10-Q26 | **The hint's paw is redone** (the user): the classic pointing-hand cursor pose (index up, three fingers folded, thumb out) with a real mouse's paw (thin pink fingers with claws, grey fur on the back), from the user's two cursor icons and a paw photo. Those three pictures have no known source, so they are not given to the model and not committed: the pose comes from a guide drawn in code (`art/pipeline/t10_hand_guide.py`), the anatomy from the prompt. Not taken: P0 to P5 of the first try. |
| SB-T10-Q27 | **Logo sprite G3** (`logo_chef__3`): the chef holding the plate out to the side, the roll showing best. As recommended. |
| SB-T10-Q28 | **App icon I2** (`icon_chef__2`): the biggest face and the clearest plate at 128 px. As recommended. |
| SB-T10-Q29 | **Backdrop W5** (`backdrop_wood__5`): warm wooden slats, a beam along the top, the doorway on the right where the door customer, the sign and the curtain slot sit. As recommended. Not taken: W2 and W4 (a white sticker edge around the picture), the light plaster walls. Sheet `docs/design/sb-t10-sheet-c2-backdrops.png`. |
| SB-T10-Q30 | **The whole set reads as one style** (Done when 4): the user judges `docs/design/sb-t10-sheet-final.png`. As recommended. |
| SB-T10-Q31 | **The coin master is the gold-shifted copy** (median gold 235, 189, 76 against the stars' 246, 193, 59; as made 233, 206, 156 read dull beside the stars). Made by `art/pipeline/t10_coin_gold.py` from `coin_hole__2`, applied by `t10_picks.py copy`. As recommended. |
| SB-T10-Q32 | **Hint paw: `paw4_cuff__2`** (third try: the colour guide, no "hand" or "cursor" in the words), with the chef's white cuff. The user's pick; recommended was `paw4_fur__0`. |
| SB-T10-Q33 | **The bamboo pot stays** (Q22's second look). As recommended. |
| SB-T10-Q11 | **Size: 2 to 3 chats** instead of 1 to 2: moods triple the character sprites and the test sheet takes round 1 (ticket rule 8: two rounds a chat). |

## Run log

Chat 1, 2026-12-01, Opus 5.5 high (header matches). Worktree `.claude/worktrees/sb-t10`, branch `sb-t10-sprites`
from `main` at `975f38d`; SB-T08 runs beside it in the main checkout (the user).

**Question round 1** (SB-T10-Q1 to Q10, all as recommended); Q11 (size) and Q12 (full body) after it. SB-T08 sent
its decor and naming decisions (SB-T08-Q3, Q14, Q16) mid-chat; its decor count (5 x 2) conflicts with SB-T10-Q8
(5 x 3) and goes to the user in round 2.

**References.** `tools/commons_search.py` (new): Commons search filtered to CC0, public domain or CC BY, numbered
grids, picks fetched at 1024 px; 18 photos for 12 subjects, all re-checked OK by `tools/commons_licence_check.py`,
listed in `art/references/SOURCES.md` and `photos.json`. One CC0 plate photo dropped (a chain's branded plates).

**Round 1 generation** (`art/pipeline/t10_jobs.py round1`, ComfyUI 0.46.0, LoRA step 1000, `--cutout`): 72
candidates (6 customer species x 3 to 6, 8 mouse chefs with an animal photo and a chef's-outfit photo as two
references, 5 deluxe dishes x 2 toppings x 3 with the plain dish's own sprite as image 1, 4 plates), then 18 mood
candidates (`t10_jobs.py moods`: the picked cat and chef as image 1, only the face changed). 90 images, 1244 s of
generation, 9.5 to 19.6 s each. Seen: the animals hold the style (brown ink outline, white cut edge, washi); the model
drew full body although asked for head and shoulders (Q12); moods keep body, clothes and pose; the deluxe dishes keep
the plain dish's arrangement; two of four plates lost their white centre in the BiRefNet cut-out (not shortlisted).

**Question round 2** (SB-T10-Q13 to Q20, all as recommended). SB-T08 changed "Golden dragon" to "Ruby dragon" in
`src/meta/economy.ts` and confirmed 5 x 2 decor (its message).

**Round 2 generation:** customer moods (`t10_jobs.py moods ... happy,annoyed`, 4 seeds; the cat's annoyed re-made with
the anger mark): 36 images; decor (`t10_jobs.py decor`, slot-shaped sizes, 4 seeds): 36, then the paper lantern and
the bamboo again with new wording (the red disc read as the Japanese flag; the bamboo came out dry and pale): 8.
Decor references: 7 Commons files (all OK) plus two of the user's photos where Commons had none (lit sign, wave
noren), `art/references/SOURCES.md`.

**Checks (`tools/sprite_check.py`, new):** body kept in every mood: lower-body colour difference at 48 px tall 4.9 to
14.3 for the picked moods, against 30.8 for another cat candidate and 79.7 for another species. Deluxe dish against
plate colour (CIEDE2000, median dish colour): nigiri 33.1, maki 24.1, Philadelphia 35.2, shrimp tempura 55.0, dragon
26.1, all above 15. Cut-outs: 1.2 to 2.4 % of visible pixels partly transparent (bamboo the most), the outer ring at
64 px white (the sticker edge) on all 33, no cream halo. All 33 Commons references re-checked OK.

**Picks** copied with their graphs to `art/sprites/t10/` by `art/pipeline/t10_picks.py copy` (33 sprites); round 2
sheet `docs/design/sb-t10-sheet-r2.png` (`t10_picks.py sheet`).

**Round 2 answers** (SB-T10-Q21 to Q23, as recommended): the five annoyed faces re-made without the mark
(`t10_jobs.py moods ... annoyed`, the new wording; 20 images, `art/work/t10/moods3`), body kept 4.9 to 8.7 for the
picks; `art/sprites/t10/` updated. Chat 1 total: 166 images generated, about 34 min of generation.

Peak context of chat 1: not measured here (`npm run usage` reads it from the transcript). Helpers: none (the Commons
search ran as a script, `tools/commons_search.py`).

**Round 1 sheet:** `docs/design/sb-t10-sheet-r1.png` (`art/pipeline/t10_sheet_r1.py`, `tools/option_sheet.py` new:
rows at game size on washi cream, the round plate's light-grey rim tinted with each plate colour).

Chat 2, 2026-12-01, Opus 5.5 high (header matches). Same worktree and branch.

**References.** Commons' text search gives hats for "cloche"; `Category:Cloches for food` gave a public-domain silver
dish cover (only its dome shape used). A CC0 lacquered lidded bowl (Met), two CC0 sushi-restaurant interiors (warm
slats, light wood and plaster). All four re-checked OK with the 33 earlier ones (37); rows in
`art/references/SOURCES.md` and `photos.json`. No reference for the coin (a game object; a real coin is what it must
not copy). Commons had no usable rodent-paw photo (searches and categories tried).

**Round 1 generation** (`t10_jobs.py chat2`, LoRA step 1000, `--cutout`): 46 candidates in 476 s: cloche silver and
lacquer x4, coin nigiri and square hole x4, paw x6, logo sprite x6 and icon x6 (the chef as image 1, the round plate
tinted indigo with the California roll as image 2, `dish_on_plate()`), backdrop wood and light x6 at 1536x512 with
no sticker border asked (`BACKDROP_TAIL`). Seen: the backdrops hold the woodblock look full bleed, two of six wood
ones still drew a white sticker edge; the paw prompt drew the whole chef in 4 of 6. Sheets
`docs/design/sb-t10-sheet-c2-items.png` and `sb-t10-sheet-c2-backdrops.png` (`art/pipeline/t10_sheet_c2.py`: the
backdrops as the strip behind seated customers with the decor in its slots, positions from `src/view/layout.ts` on
`sb-t08-meta-screens`).

**Round 1 answers** (SB-T10-Q24 to Q29): five as recommended; the paw redone (Q26). **Paw redo:** three tries of 8
(about 125 s each): a pose guide drawn in code (`art/pipeline/t10_hand_guide.py`), then a colour-coded guide (pink
fingers, grey furry back); tries 1 and 2 drew human hands with fingernails; try 3, without "hand" and "cursor" in the
words, gave thinner fingers, small claws and a fur wrist. Chat 2 total: 70 images, about 14 min of generation.

**Checks:** cut-outs of the new masters 1.1 to 1.8 % partly transparent, the outer ring at 64 px white on all, no
cream halo. The cloche against all six plate colours: CIEDE2000 33.2 to 54.9 (bar 15). The gold coin's median
235, 189, 76. The final sheet `docs/design/sb-t10-sheet-final.png` (`t10_sheet_c2.py final`): both decor sets in the
slots on the backdrop, every dish plain and deluxe on its tinted plate on a washi belt with the indigo frame, the
cloche, the cast in its moods, the top bar with the coin beside the stars, the paw candidates, the logo sprite, the
icon at 128 and 48 px, the two plants and two lanterns.

**Round 2 answers** (SB-T10-Q30 to Q33). Picks copied by `t10_picks.py copy` (39 masters in `art/sprites/t10/`, the
coin gold-shifted on copy). Credits list `art/references/CREDITS.md` (`tools/credits.py`: 21 CC BY references, the two
food-icon packs, 16 CC0 or public-domain ones as thanks). No item name changed this chat (nothing to tell SB-T08).

Peak context of chat 2: not measured here (`npm run usage` reads it from the transcript). Helpers: none.

## Result: the masters for SB-T15 (Done when 6)

Every master is 1024 px on its longer side (the backdrop 1536x512) with its `.workflow.json` beside it. Sizes on
screen are design pixels of the 540x960 board (`src/view/layout.ts` on `sb-t08-meta-screens`); the design is scaled
to fit the window (`fitDesign`), so a texture's pixels are these times that scale times the device pixel ratio, which
SB-T15 measures.

| Masters | Count | Where | On screen (design px) |
|---|---|---|---|
| Plain dishes `sbt03/<dish>`, Crispy California `sbt03/crispy_california`, deluxe `t10/deluxe_<dish>` | 6 + 6 | belt plate, tray, order bubble, Collection | on the plate about 63 wide (0.72 of the 88 px plate); tray x0.72; bubble icon 32 (`SEATS.iconR` 16) |
| `t10/plate_round` (rim tinted in code, SB-T10-Q7) | 1 | belt, tray | 88 (`PLATE_R` 44); tray 63 |
| `t10/cloche` | 1 | Lid blocker over a plate | about 76 wide over the 88 px plate |
| `t10/cust_<cat, tanuki, fox, rabbit, bear>` and `_happy`, `_annoyed` | 15 | seats, door | not set: full-body masters (SB-T10-Q12); the seat framing is SB-T15's question (today a 76 px face circle, the door x0.8); the anger mark drawn in code (SB-T10-Q21) |
| `t10/chef_mouse`, `_alarmed`, `_happy` | 3 | inside the belt | about 112 tall (`CHEF.r` 56) |
| Decor: `t10/decor_<paper_lantern, wave_print, fuji_print, bamboo_pot, bonsai, wooden_sign, lit_sign, indigo_curtain, wave_curtain>`, `sbt03/lantern` | 10 | the five slots (SB-T08-Q3) | lantern 36x76, wall art 56x66, plant 46x84, sign 104x34, curtain 88x40 (`DECOR_SPOTS`) |
| `t10/backdrop` (uncut, full bleed) | 1 | behind the customers | 540x172 (y 80 to 252), cropped from 540x180 |
| `t10/coin` (gold) | 1 | top bar, Win panel, coin burst | 26 in the top bar (`HUD.coins.r` 13); others not set |
| `t10/paw` | 1 | the hint (rules section 5) | not set; judged at 72 |
| `t10/logo_chef` | 1 | beside the logo (Home, first visit) | not set; judged at 120 |
| `t10/app_icon` | 1 | portal and page icon | export sizes not set (SB-T12); judged on an indigo rounded square at 128 and 48 |

47 masters in all (39 in `art/sprites/t10/`, 8 of SB-T03's in `art/sprites/sbt03/`; SB-T03's `customer.png` and
rectangular `plate.png` are replaced). Not made here, for SB-T15: the "new dish" card is code around the dish sprite
(SB-T10-Q9), the anger mark, frost, the linked pair's board and the patience ring are code (SB-T10-Q6, Q21), and any
late sprite for SB-T08's or SB-T14's additions uses this pipeline.

## Handoff

Done: SB-T10 closed after chat 2. Open for later tickets, each noted on its own ticket file or here:

- **SB-T15:** the table above; how customers show at the seats (SB-T10-Q12); the logo sprite beside the Lilita One
  lettering (SB-T08-Q1, SB-T10-Q9).
- **SB-T12:** `art/references/CREDITS.md` for the README and the page; BiRefNet's licence still to be read.

**Gotchas** (for any late sprite):
- The model draws the animals full body even when asked for head and shoulders (Q12 keeps full body).
- BiRefNet can cut a white plate centre out as background (2 of 4 round plates); check every cut-out on the sheet.
- BiRefNet leaves the inside alpha at 254, not 255; `tools/sprite_check.py` counts 8 to 247 as partly transparent.
- A mood or variant: give the picked sprite flattened on cream as image 1 (`t10_jobs.py flat()`) and ask for
  "the exact same character ... only the facial expression changed"; measure with `sprite_check.py body` (picked
  moods 4.9 to 14.3; another candidate 30.8).
- Words the model turns into something else: a red disc on a white lantern reads as the Japanese flag; "lucky
  bamboo" gave dry stalks until "bright green ... lush leaves"; any lettering request gives fake kanji, so ask for
  an emblem instead (`NO_TEXT` in `t10_jobs.py`); "hand" or "cursor" gives a human hand with fingernails.
- A full-bleed picture: ask for no sticker border (`BACKDROP_TAIL`); some seeds still draw one, so check the edges.
- Commons' text search is weak on objects with a common other meaning ("cloche" gives hats): try its categories.
- This worktree's session refuses complex Bash lines with heredocs; multi-line Python goes in a scratchpad `.py`.
