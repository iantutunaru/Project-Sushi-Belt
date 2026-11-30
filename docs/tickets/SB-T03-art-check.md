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

## Run log

## Handoff
