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

## Handoff

Chat 1 done (two rounds, the most a chat allows). **Chat 2** (Opus, high effort) continues in the same worktree,
`.claude/worktrees/sb-t10`, branch `sb-t10-sprites`; start ComfyUI first (`E:\AI\ComfyUI_windows_portable`,
`python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --disable-auto-launch`).

**Made (33 masters in `art/sprites/t10/`, each with its `.workflow.json`; list and sources in
`art/pipeline/t10_picks.py`):** five customers (cat, tanuki, fox, rabbit, bear) in three moods each
(`cust_<animal>`, `_happy`, `_annoyed`), the mouse chef (`chef_mouse`, `_alarmed`, `_happy`), five deluxe dishes
(`deluxe_<dish>`), the round plate (`plate_round`), nine decor items (`decor_<item>`; Red lantern is
`art/sprites/sbt03/lantern.png`).

**Left for chat 2:**
1. Reference photos first (Commons via `tools/commons_search.py`, then `--get`, then
   `tools/commons_licence_check.py`; rows in `art/references/SOURCES.md` and `photos.json`), then generate:
   - the cloche (Lid blocker), three-quarter view like the dishes, sized to cover a plate;
   - the hint's hand as the chef's paw (`chef_mouse.png` flattened as image 1, as the moods were);
   - the coin (a game coin, not a real currency's design);
   - the restaurant backdrop behind the customers, decor slots left empty (slot positions: SB-T08-Q3 and
     `src/view/layout.ts` on `sb-t08-meta-screens`); the user's interior photos in
     `E:\GameDev Assets\2D\References\Sushi photos\user\t10\` are its guide (SB-T10-Q10);
   - the app icon (the chef's face over a plate) and the sprite beside the logo (the chef holding a plate), Q9.
2. **The final whole-set sheet** (Done when 4): every master at game size together on the board colours (washi
   cream belt, indigo frame, rules section 1), judged one style by the user; the bamboo pot judged again (Q22).
3. Done when 5: the credits list (every CC BY author in `art/references/SOURCES.md`, both food-icon packs) for
   SB-T12. Done when 6: the masters with their size on screen, for SB-T15.
4. Close: add `tools/commons_search.py`, `tools/option_sheet.py`, `tools/sprite_check.py` and
   `art/pipeline/t10_*.py` to the tools list in `AGENTS.md`; the ticket to `closed/`; the worktree merged on the
   user's OK. Tell SB-T08 (or its successor) about any item name changed (only "Ruby dragon" so far, done).

**Gotchas:**
- The model draws the animals full body even when asked for head and shoulders (Q12 keeps full body).
- BiRefNet can cut a white plate centre out as background (2 of 4 round plates); check every cut-out on the sheet.
- BiRefNet leaves the inside alpha at 254, not 255; `tools/sprite_check.py` counts 8 to 247 as partly transparent.
- A mood or variant: give the picked sprite flattened on cream as image 1 (`t10_jobs.py flat()`) and ask for
  "the exact same character ... only the facial expression changed"; measure with `sprite_check.py body` (picked
  moods 4.9 to 14.3; another candidate 30.8).
- Words the model turns into something else: a red disc on a white lantern reads as the Japanese flag; "lucky
  bamboo" gave dry stalks until "bright green ... lush leaves"; any lettering request gives fake kanji, so ask for
  an emblem instead (`NO_TEXT` in `t10_jobs.py`).
- This worktree's session refuses complex Bash lines with heredocs; multi-line Python goes in a scratchpad `.py`.
