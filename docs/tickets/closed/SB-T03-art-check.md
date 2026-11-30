# SB-T03 Art timed check: style LoRA and 10 woodblock-sticker sprites

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** SB-T01, SB-T02 (the local fallback shortlist and the museum prints). **Settles:** whether local AI
art can make the game's sprites in the chosen style and how long a sprite takes; the retuned plate palette; the art
source for SB-T10 (the art pass).

## Goal

Train a small style LoRA for FLUX.2 Klein 4B on the RTX 4060 (8 GB) and make 10 matching sprites in the
Woodblock Stickers style (SB-T01-Q34), with BiRefNet cut-outs. If it fails or overruns, switch to the local tool
SB-T02 shortlisted, the same day; never a hosted tool (SB-T01-Q29).

## Facts this ticket rests on

Read by SB-T01 from the PC on 2026-11-30 (re-check any that the work depends on before relying on it):

- GPU: NVIDIA GeForce RTX 4060, 8188 MiB, driver 610.88 (`nvidia-smi`). Free on E: 640 GB (`df -h /e`).
- ComfyUI 0.46.0 at `E:\AI\ComfyUI_windows_portable\ComfyUI` (`comfyui_version.py`, git `a277b5b`), embedded
  Python 3.13.14, torch 2.14.1+cu130.
- Models in ComfyUI: `diffusion_models/flux-2-klein-4b-fp8.safetensors` (4.07 GB), `text_encoders/qwen_3_4b.safetensors`
  (8.04 GB), `vae/flux2-vae.safetensors` (336 MB), `background_removal/birefnet.safetensors` (444 MB). `loras/` is
  empty. Background removal is built into ComfyUI core (`LoadBackgroundRemovalModel`, `RemoveBackground`); no custom
  nodes are installed.
- Training copies: `E:\AI\train\klein-base-4b\flux-2-klein-base-4b.safetensors` (7.75 GB; licence file: Apache 2.0)
  and `E:\AI\train\qwen3-4b\` (3 shards).
- ai-toolkit 0.13.43 at `E:\AI\ai-toolkit` (git `73c84b0`), venv Python 3.12.16, torch 2.13.0+cu130; README line 12
  lists `FLUX.2-klein-base-4B`; code in `extensions_built_in/diffusion_models/flux2/flux2_klein_model.py`. No example
  config mentions flux2 or klein, and the README says nothing about 8 GB: **the config and the VRAM fit are unknown
  and are found out in this ticket's first run.** Start it with `E:\AI\start_ai_toolkit.bat` (its comment says not
  to use `run_windows.bat`, which auto-updates first).
- FLUX.3 Image Klein is on disk but **not used**: its licence allows a LoRA only for non-commercial purposes
  (`docs/research/model-licences.md`).
- **Fallback, in order (SB-T02-Q1, `docs/research/local-image-tools.md`):** (1) Z-Image: train on Z-Image Base, generate
  with Turbo or De-Turbo; Apache 2.0; ai-toolkit has low_vram, quantize and layer offloading for it; not on disk;
  its 8 GB training fit is undocumented, so a short training test comes first. (2) SDXL base 1.0, on disk; kohya
  documents SDXL LoRA training on 8 GB (10 GB recommended); ai-toolkit disables quantize for SDXL.
- References: 20 CC0 Met prints (restaurants, kitchens, food still lifes) in `art/references/SOURCES.md`, originals in
  `E:\GameDev Assets\2D\References\Japanese Art\museum` (SB-T02-Q2).

## Done when

1. **Seed set:** about 15 to 20 images in the Woodblock Stickers style: from the two food-icon packs and the CC0
   references (`art/references/SOURCES.md`; pack files stay out of git), plus images base FLUX.2 Klein generates
   from a written style description (ink outline weight, two-tone shading, chunky proportions, print gradient, washi
   texture, white cut edge). Captions written. Downscaled CC0 and generated seeds committed under
   `art/references/seed/`; the training config and the ComfyUI workflow JSON committed under `art/pipeline/`.
2. **Time:** a 6-hour hard stop from the chat's start. **Gate at 3 hours:** the LoRA is trained, or its samples
   already show the style; otherwise switch to SB-T02's top local tool (Z-Image) the same day (SB-T01-Q28, Q29). Training
   speed and peak VRAM are measured and logged.
3. **The 10 sprites** (SB-T01-Q27, Q26): California roll, Salmon nigiri, Salmon avocado maki, Philadelphia roll,
   Shrimp tempura roll, Dragon roll, 1 plain plate, 1 customer, 1 lantern, 1 deluxe dish (Crispy California). Each
   keeps the silhouette in `docs/design/rules.md` section 8. Cut out with BiRefNet; clean at game size (about 64 to
   96 px on a phone).
4. **Contact sheet** (contact-sheet size, never full-size images) of the 10 at game size on the belt colour; the
   user judges them one style (pass bar 1).
5. **Palette retuned:** six plate colours in the woodblock palette with every pair at least CIEDE2000 10 in normal,
   protan, deutan and tritan views (`tools/palette_check.py`); written to `docs/design/rules.md` section 2.
6. **Time per sprite** measured, and an art budget for SB-T10: how many deluxe dishes and decor items fit the week.
7. **Result to the user:** go (local AI art for the art pass) or switch (the fallback tool, or what failed and why).
   Logged as `SB-T03-Qn`; close by the ticket rules.

## User steps

- Judge the contact sheet: one style or not.
- Call go or switch.

## Decisions

| Id | Decision |
|---|---|
| SB-T03-Q1 | **Pass bar 1 met:** the user judges the 10 sprites on `docs/design/sb-t03-contact-sheet.png` one style. Recommended was yes. The user adds that some generated dishes are incoherent, so dishes need reference photos of the real food (Q4). |
| SB-T03-Q2 | **Plate palette P1, Muted woodblock:** `#3244a4` indigo, `#cf2422` vermilion, `#e6c957` ochre, `#4e8364` pine, `#5d324b` plum, `#e77ea3` sakura; worst pair CIEDE2000 23.5 normal, 17.3 protan, 17.4 deutan, 17.4 tritan (`tools/palette_search.py muted`, checked by `tools/palette_check.py`). As recommended. Not taken: P2 max separation (20.3; pale pink near white), P3 ink and gofun (23.6; off-white plate reads as the plain plate, black plate merges with the ink). |
| SB-T03-Q3 | **Belt surface washi cream, indigo only for its frame:** every palette's indigo plate nearly matches the old sheet's indigo belt (CIEDE2000 2.8 to 4.8); P1 on cream `#efe3cc` keeps at least 12.2 in all four views. As recommended. Written to `docs/design/rules.md` section 1. |
| SB-T03-Q4 | **Go: local AI art for the art pass** (FLUX.2 Klein 4B + `sb_woodblock_v1` LoRA + BiRefNet), as recommended, **with a condition from the user: reference photos of the real objects come first, so the model does not invent the dishes.** |
| SB-T03-Q5 | **Sprites to re-make (the user's reading, wider than the recommended four):** California (reads as a sushi triangle, not a roll), Salmon nigiri (does not look right), Salmon avocado maki (blends too much), Philadelphia (does not look like a roll), Shrimp tempura (two shrimp tails), Dragon (does not look like a dragon roll), Crispy California (could look better), plain plate (not Japanese). The customer and the lantern stay, but get references too (Q4). The user attached 10 example photos (salmon nigiri, California, salmon avocado maki, Philadelphia, shrimp tempura, dragon, crispy California, red lantern, man in a green kimono, white rectangular plate). |
| SB-T03-Q6 | **Reference photos from Wikimedia Commons**, CC0, public domain or CC BY only; each file's licence read and recorded in `art/references/SOURCES.md`, CC BY authors credited, downscaled copies committed; the user's own photos fill gaps, Unsplash or Pexels only as a last resort and never committed. As recommended. |
| SB-T03-Q7 | **Now, in this chat**, with several helpers searching in parallel (the user's addition); the re-made dishes and a new contact sheet before SB-T03 closes. As recommended. |
| SB-T03-Q8 | **Plate colours keep the option-sheet order:** California indigo, Salmon nigiri vermilion, Salmon avocado maki ochre, Philadelphia pine, Shrimp tempura plum, Dragon sakura (closest dish-to-plate CIEDE2000 22, from the median dish colour of the round-1 sprites); re-measured after the re-make, back to the user only if a pair falls below 15. As recommended. |
| SB-T03-Q9 | **Dishes in three-quarter view showing the cut face** (the fillings tell the rolls apart), replacing "silhouette from above"; `docs/design/rules.md` section 8 rewritten. As recommended. |
| SB-T03-Q10 | **Plate: a white rectangular Japanese plate with raised ends** (the user's photo), tinted with the dish's plate colour, lying along the belt. As recommended. |
| SB-T03-Q11 | **The user's 10 photos:** a guide for the search, and the model's reference image only for a subject with no usable Commons photo; never committed, noted per sprite in `art/references/SOURCES.md`. As recommended. |
| SB-T03-Q12 | **Crispy California keeps the plain California's two-piece arrangement**, with a golden fried coating, a mayo zigzag and tobiko on top (rule Q20: same silhouette, richer detail). As recommended. |
| SB-T03-Q13 | **Round 2 passes:** the user judges the photo-referenced sprites on `docs/design/sb-t03-contact-sheet-r2.png` one style, the dishes now the real dishes. As recommended. |
| SB-T03-Q14 | **The LoRA stays on this PC** (`E:\AI\train\sbt03\output\sb_woodblock_v1\`, step 1000 copied to ComfyUI's `loras\sbt03\`), not in git (46 MB); the user keeps a backup copy. Re-trainable in about 70 min from the committed config and seeds, except the 5 pack-derived seeds. As recommended. |
| SB-T03-Q15 | **The user's own picks** replace three of mine: shrimp tempura drawn from the user's photo (not committed, noted in `art/references/SOURCES.md`), the plate re-roll h2, the dragon from the CC0 eel-and-avocado photo (seed g1). The user asks whether varying kimono, hair and hair colour gives more customer choice: yes; 8 variants made for the pick (`ref_jobs.py --customers`). |
| SB-T03-Q16 | **Customer: the old man in a brown kimono with grey hair and round glasses** (variant `brown_grey_glasses`, seed 0), the user's pick from the 8 variants (recommended was `green_headband` seed 0). The other 15 candidates were in the gitignored `art/work/customers/`, deleted with the worktree at the merge; they are re-made exactly by `ref_jobs.py --customers "E:\GameDev Assets\2D\References\Sushi photos\user\customer-kimono.webp" 2` (fixed seeds, prompts in `CUSTOMER_VARIANTS`) as starting points for SB-T10's extra customers. |

## Run log

Chat 1, 2026-11-30, Opus 5.5 high (header matches). Clock from 15:38; gate 18:38; hard stop 21:38. Work in the
worktree branch `worktree-sb-t03`.

Facts re-checked at the start: RTX 4060 8188 MiB, driver 610.88; 64 GB RAM; ComfyUI 0.46.0 started from the portable
folder; models and training copies present as listed above.

**Base Klein test (15:40 to 15:48).** ComfyUI API graph built in code (`tools/comfy_gen.py`, after ComfyUI's own
FLUX.2 Klein 4B distilled templates: euler, 4 steps, CFG 1). Distilled fp8 model: **5.5 s per 1024 px image** text to
image, **10.2 to 10.6 s** with one reference image; first image 8.6 s with model load. Base Klein already draws the
Woodblock Stickers look from the written style description (`art/pipeline/seed_jobs.py`, `STYLE`); reference edits from
a Met print give the strongest print feel. Peak VRAM during generation: 6586 MiB.

**Seed set (15:48 to 15:52).** 42 candidates (21 subjects x 2 seeds): 9 text-only subjects, 7 from CC0 Met prints as
reference images, 5 from Filwarka pack icons as reference images. 20 kept (`art/pipeline/build_seed_set.py`, `PICKS`):
7 Met-derived, 8 text-only, 5 pack-derived. None is one of the 10 game sprites, so the sprites test whether the
LoRA carries the style to new subjects. Captions: trigger `sbwb sticker` + subject only. Committed: the 15 Met-derived
and text-only seeds at 384 px with captions in `art/references/seed/`; the 5 pack-derived seeds stay out of git (an
AI redraw of a pack icon is kept out with the pack files, SB-T01-Q35).

**Training (ai-toolkit 0.13.43, `art/pipeline/train_sb_woodblock.yaml`, run by `art/pipeline/train_lora.py`).** LoRA
rank 16, 512 px, batch 1, AdamW 8-bit, lr 1e-4, 1500 steps; transformer and text encoder quantised to qfloat8,
`low_vram`, cached text embeddings. Local files only: the wrapper points the trainer at `E:\AI\train\qwen3-4b` (the
trainer hard-codes the hub id) and the config at ComfyUI's `flux2-vae.safetensors`. Three failed starts, each fixed in
the wrapper, the trainer untouched:
1. 15:53, out of memory while caching text embeddings: the Qwen3 causal-LM forward computed logits over the 151k
   vocabulary for 8 captions x 512 tokens (a 2.32 GiB allocation); Klein reads only the hidden states. Fix: keep
   logits for one token.
2. 15:57 and 16:01, `Couldn't swap QLinear.weight`: the trainer moves the text encoder on every caption batch
   (`cuda:0` vs `cuda` compare), and a second move of quanto-quantised weights fails. Fix: skip a move that changes
   nothing.
3. 16:12, run 4 trains: **2.40 s per step** at 512 px, about 60 min for 1500 steps plus about 1.5 min of samples
   every 250 steps. VRAM: about 5.4 GB while training, **peak 7880 MiB** (whole GPU, during set-up and sampling).

**Gate: passed at 16:24** (46 min in). The step-250 samples (salmon nigiri, lantern, dragon roll, none in the seed
set) already show the style: cream ground, brown ink outline, muted colours, white cut edge, washi texture; the
step-0 samples of the same prompts are generic glossy stickers.

**Training end (17:20).** 1500 steps in 68 min; checkpoints every 250 in `E:\AI\train\sbt03\output\sb_woodblock_v1`
(not in git: 46 MB each). Checkpoints 750, 1000, 1500 tried on the distilled fp8 model (4 steps): with the full style
prompt the LoRA adds a steadier outline; with a short prompt (trigger + subject only) base Klein falls back to glossy
stickers on white, while the LoRA keeps the cream washi, brown ink and muted colours, so the LoRA carries the style.
**Step 1000 used** (`sbt03\sb_woodblock_v1_000001000.safetensors` in ComfyUI's `loras`).

**Sprites, round 1 (17:30 to 17:45), text prompts + LoRA** (`art/pipeline/sprite_jobs.py`): 64 candidates
(4 to 10 per sprite), 5.0 to 6.0 s each with the cut-out. BiRefNet cut-outs first came out inverted (ComfyUI's
`JoinImageWithAlpha` takes 1 as transparent); fixed with `InvertMask` in `tools/comfy_gen.py`, the existing files
inverted in place. Contact sheet `docs/design/sb-t03-contact-sheet.png` with palettes P1 to P3. The user judged it
one style (Q1) but the dishes incoherent (Q5).

**Palette (16:00 to 16:10).** The option sheet's placeholders fail (worst pair 4.7, protan). `tools/palette_search.py`
keeps each colour in its woodblock family and maximises the worst pair over the four views: six hues reach 20.3,
muted pigments 17.3, ink and gofun 23.6. P1 picked (Q2). Plate against belt: every palette's indigo nearly matches the
sheet's indigo belt (2.8 to 4.8); on washi cream P1 keeps 12.2 or more (Q3).

**Reference photos (17:55 to 18:30).** Method test with the user's 10 photos as reference images + LoRA (local only):
every dish became the real dish, style held. Three helpers searched Wikimedia Commons (Opus, medium effort; tokens
148,875, 143,707 and 163,436): 33 photos saved, all CC0 or CC BY by the helpers' reading. The 9 used are re-checked
against Commons by `tools/commons_licence_check.py art/references/photos.json` (all OK, licence and author match)
and listed in `art/references/SOURCES.md`. Gaps: true "Philadelphia roll" and US-style tempura or crunchy rolls on
Commons are CC BY-SA only (a salmon and cream cheese roll and a Brazilian "hot roll" stand in); no free photo of a man
in a green kimono with his face visible, so the customer uses the user's photo (Q11).

**Sprites, round 2 (18:08 to 18:30), photo + LoRA** (`art/pipeline/ref_jobs.py`): 77 candidates, 810 s of generation,
9.5 to 9.8 s each with one reference image and 15.9 s with two (Crispy California: California shape + fried coating,
Q12). Two prompts needed a second try, now in the script: the dragon roll (eel turned it brown, scales lost) and the
plate (diagonal, near square). Picks in `art/sprites/sbt03/` (1024 px RGBA cut-outs, each with its exact ComfyUI API
graph as `<name>.workflow.json`; `art/pipeline/comfyui_sprite_workflow_api.json` is the nigiri's as the example).
Cut-outs clean at 64 px on the dark belt (about 1 % of each sprite's edge pixels semi-transparent, no cream halo).
Dish against plate colour (median dish colour, CIEDE2000): 23.8 (maki on ochre) to 52.7; no pair below 15, so Q8
stands. Contact sheet round 2: `docs/design/sb-t03-contact-sheet-r2.png`.

**Final picks (18:38 to 18:41).** The user swapped in three candidates (Q15) and chose the customer from 8 variants
(Q16, 16 images at 9.7 s). Dish against plate after the swaps: shrimp tempura 47.1, dragon 34.9; the set's minimum
stays 23.8. Final sheet: `docs/design/sb-t03-contact-sheet-final.png` (round 1: `sb-t03-contact-sheet.png`,
round 2: `sb-t03-contact-sheet-r2.png`).

**Done when, checked:**
1. Seed set: 20 images, captions, 15 committed in `art/references/seed/`; config and workflows in `art/pipeline/`. Met.
2. Time: gate passed at 16:24 (46 min); the ticket's work ended at 18:41, 3 h 3 min of the 6-hour stop; training
   speed (2.40 s per step) and peak VRAM (7880 MiB) logged. Met.
3. The 10 sprites, BiRefNet cut-outs clean at 64 px; silhouettes now as rules section 8 (rewritten by Q9 to Q12). Met.
4. Contact sheet at game size on the belt colour; judged one style (Q1, Q13). Met.
5. Palette P1, worst pair 17.3 over all four views, in `docs/design/rules.md` section 2 (Q2, Q8). Met.
6. Time per sprite and the SB-T10 art budget: below. Met.
7. Result: go, with reference photos first (Q4); logged; closed by the ticket rules. Met.

**Context and helpers.** Peak context of this chat: not measured here (SB-T05's usage tool reads it from the
transcript). Helpers: 3 Commons searches, Opus at medium effort, 148,875, 143,707 and 163,436 tokens.

**Time per sprite (Done when 6).** About 8 candidates and 80 s of generation per sprite, about 2 min of wall time
with picking, plus the reference search (about 25 min for 10 subjects with 3 parallel helpers, about 2.5 min per
subject). About 5 min per sprite all in.

**Art budget for SB-T10.** Still to make (rules section 8): 5 deluxe dishes, decor about 5 slots x 3 options = 15,
3 or 4 more customers, the "new dish" card art, the app icon: about 25 to 30 sprites, so about 2 to 2.5 hours at
5 min each, before the user's option-sheet rounds. All 5 deluxe dishes and 3 options per decor slot fit SB-T10's
1 to 2 chats. Known limits: Commons is thin on free photos of US-style rolls and of people in kimono, so plan the
user's own photos (Q11) for those.

## Handoff

Done. For SB-T10 (the art pass), all on this PC:

- **Pipeline:** start ComfyUI (`E:\AI\ComfyUI_windows_portable`), then per subject: find a CC0 or CC BY Commons photo,
  record it in `art/references/photos.json`, check it with `tools/commons_licence_check.py`, write jobs with
  `art/pipeline/ref_jobs.py` (add the subject's wording to `SUBJECTS`), run `tools/comfy_gen.py jobs.json --out ...
  --lora "sbt03\sb_woodblock_v1_000001000.safetensors" --cutout`, pick by eye, copy the cut-out and its
  `.workflow.json` to `art/sprites/`, and show the user an option sheet (`tools/contact_sheet.py` for dishes on plates).
- **The LoRA** is not in git (Q14): `E:\AI\train\sbt03\output\sb_woodblock_v1\`; retrain with
  `art/pipeline/train_lora.py art/pipeline/train_sb_woodblock.yaml` (the wrapper holds the two ai-toolkit fixes).
- **Credits:** every CC BY author in `art/references/SOURCES.md` goes into the README's credits (SB-T12).
- **Open, not this ticket's:** the belt is drawn in code in washi cream with an indigo frame (Q3, for SB-T06 and
  SB-T10); the sprites are 1024 px masters, to be scaled for the game in SB-T06 or SB-T11.
