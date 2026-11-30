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

## Run log

## Handoff
