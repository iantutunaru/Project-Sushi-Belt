# Research: local image tools (art fallback)

For SB-T02, 2026-11-30.
Labels: [V] verified in the text read, [S] search snippet only, [I] inference, [C] sources conflict, NOT FOUND.

A factual reading, not legal advice. Sources read three ways: (1) local files, read in full or by line; (2) licence
files and Hugging Face API metadata (`https://huggingface.co/api/models/<repo>`) fetched raw with curl and read as
text; (3) model cards and trainer docs through WebFetch, which returns a model summary of the page, so [V] on a
WebFetch source means "verified on the fetched page". Hardware target: RTX 4060, 8 GB VRAM (8188 MiB).

**Done means:** each candidate below (SDXL base 1.0, Z-Image Turbo / Base / De-Turbo, Lumina-Image-2.0,
Chroma1-Base, Flex.1-alpha / Flex.2-preview, Qwen-Image, FLUX.2-klein-base-9B, SD 1.5, Iris-3B, Anima, PRXPixel,
plus FLUX.3 Image Klein because it is already on disk) has the four items: licence, VRAM, LoRA trainer support,
style evidence. Where an item could not be found it says NOT FOUND.

Shared facts used below:
- ComfyUI (local copy) claims it "can run even the biggest open source models on as low as 4GB vram + 8GB ram"
  by weight streaming; this is the tool's own claim, not a per-model test. [V] `E:\AI\ComfyUI_windows_portable\ComfyUI\README.md` line 41
- ai-toolkit 0.13.43 is the version on disk. [V] `E:\AI\ai-toolkit\version.py` line 1
- ai-toolkit "Layer Offloading" (experimental, based on RamTorch) holds most weights in CPU RAM; "You will still need
  GPU RAM to hold the optimizer states and LoRA weights, so a larger card is usually still needed." [V] `E:\AI\ai-toolkit\ui\src\docs.tsx` lines 218-246
- Every shipped ai-toolkit example config is for 20 GB or more (file names `*_24gb`, `*_32gb`, `*_48`; Lumina "requires
  20GB of VRAM or more"); none targets 8 GB. [V] `E:\AI\ai-toolkit\config\examples\` (listing), `train_lora_lumina.yaml` line 2

## SDXL base 1.0 (on disk)

- Licence: CreativeML Open RAIL++-M. [V] https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0 README line 30 (curl)
- Outputs: "Licensor claims no rights in the Output You generate using the Model"; no revenue threshold in the text. [V] https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/LICENSE.md (WebFetch)
- LoRA: fine-tuned weights count as "Derivatives of the Model"; the paragraph-5 use restrictions "MUST be included as
  an enforceable provision" in any derivative you share. Restrictions are use-based (no unlawful use, harm to
  minors, harassment, defamation, medical advice, etc.); none blocks a sushi game. [V] same LICENSE.md (WebFetch)
- Free game and portfolio use: allowed. [I] from the two points above
- Inference VRAM: the card offers `enable_model_cpu_offload` "if you are limited by GPU VRAM"; no GB figure. [V] SDXL README line 125 (curl). File on disk is 6.9 GB. [V] local `dir` of `models\checkpoints`
- Training VRAM: kohya sd-scripts says SDXL LoRA training "can be done with 8GB GPU memory (10GB recommended)", with
  `--network_train_unet_only`, gradient checkpointing, cached text-encoder outputs, 8-bit optimizer, dim 4 to 8. [V] https://github.com/kohya-ss/sd-scripts/blob/main/docs/train_SDXL-en.md (WebFetch)
- ai-toolkit supports SDXL but disables its quantize option for it and offers no low_vram or layer offloading. [V] `E:\AI\ai-toolkit\README.md` line 29; `extensions_built_in\diffusion_models\ui.tsx` lines 851-867 (866: `disableSections: ["model.quantize", ...]`)
- OneTrainer lists SDXL. [V] https://github.com/Nerogar/OneTrainer (WebFetch)
- Style evidence: `artificialguybr/StickersRedmond`, an SDXL 1.0 LoRA "for creating Stickers images", OpenRAIL-M;
  the page text does not describe its sample image, so the sticker look was not seen. [V] https://huggingface.co/artificialguybr/StickersRedmond (WebFetch)
- More SDXL LoRAs: `WAS/sdxl_vector` (Flat_Vector_XL), `modamsko/lora-sdxl-flatillustration`, `Norod78/SDXL-StickerSheet-Lora`,
  and Civitai ukiyo-e LoRAs. [S] web search, 2026-11-30

## Z-Image family (Turbo, Base, De-Turbo)

- Licence: GitHub repo `Tongyi-MAI/Z-Image` LICENSE is Apache-2.0 (GitHub API spdx id). [V] https://github.com/Tongyi-MAI/Z-Image/blob/main/LICENSE
- The Hugging Face repos (Z-Image, Z-Image-Turbo, ostris/Z-Image-De-Turbo) carry the tag `apache-2.0` but contain no
  LICENSE file (only README.md). [V] HF API metadata, siblings list (curl)
- Outputs and LoRA under Apache 2.0: allowed for any use, no use-based restrictions, no revenue threshold. [I] from Apache 2.0 terms, as for FLUX.2 Klein 4B in `docs/research/model-licences.md`
- Size: 6B parameters; Turbo "fits comfortably within 16G VRAM consumer devices". [V] https://huggingface.co/Tongyi-MAI/Z-Image-Turbo (WebFetch)
- Base card: no VRAM figure; "Its non-distilled nature makes it a good base for LoRA training"; claims a range from
  photography "through anime and stylized illustrations". [V] https://huggingface.co/Tongyi-MAI/Z-Image (WebFetch)
- De-Turbo: "can be trained on directly without an adapter"; no VRAM figure. [V] https://huggingface.co/ostris/Z-Image-De-Turbo (WebFetch)
- 8 GB inference: not documented by the model makers; card says 16 GB. NOT FOUND (official). ComfyUI's general 4 GB claim above applies. [I]
- ai-toolkit: all three listed; defaults turn on `quantize`, `quantize_te`, `low_vram` (qfloat8), and offer layer offloading; Turbo uses the
  `ostris/zimage_turbo_training_adapter` LoRA. [V] `E:\AI\ai-toolkit\README.md` lines 25-27; `ui.tsx` lines 940-971 (Turbo), 973-995 (Base, low_vram line 984), 996-1022 (De-Turbo)
- musubi-tuner: "it is recommended to use the base model for training"; fp8 (`--fp8_base --fp8_scaled`, `--fp8_llm`)
  and `--blocks_to_swap` up to 28 blocks; no VRAM figures. [V] https://github.com/kohya-ss/musubi-tuner/blob/main/docs/zimage.md (WebFetch)
- OneTrainer lists Z-Image. [V] https://github.com/Nerogar/OneTrainer (WebFetch)
- 8 GB training: only a vendor page (RunComfy, sells cloud training) says 512 px is "realistic" on 8 GB with layer
  offloading. [S] https://www.runcomfy.com/trainer/ai-toolkit/z-image-8gb-vram-lora-training
- Style evidence: `oshi-pog/zimage-flat-color-v2-1`, Apache 2.0 mirror of motimalu's "Flat Color - Style v2.1"
  for Z-Image Turbo, triggers "flat color, no lineart, blending, negative space"; sample images not described. [V] https://huggingface.co/oshi-pog/zimage-flat-color-v2-1 (WebFetch)
- Civitai Z-Image Turbo ukiyo-e LoRAs ("V67 Ukiyo-e style", triggers incl. "woodblock print, flat colors, ink lines";
  "Ukiyo-e LoRa Style", Apache 2.0) and a "Flat vector shapes" LoRA. [S] web search; Civitai page fetch returned 403

## Lumina-Image-2.0

- Licence: GitHub repo LICENSE Apache-2.0; HF repo has tag only, no LICENSE file. [V] https://github.com/Alpha-VLLM/Lumina-Image-2.0/blob/main/LICENSE (GitHub API); HF API metadata
- Size: [C] card text says "2 billion parameter", card metadata "3B"; HF API safetensors total 2.61B. https://huggingface.co/Alpha-VLLM/Lumina-Image-2.0 (WebFetch; curl)
- VRAM: card gives no figure. NOT FOUND. ai-toolkit example "requires 20GB of VRAM or more"; no low_vram or offloading option in the UI. [V] `config\examples\train_lora_lumina.yaml` line 2; `ui.tsx` lines 426-441
- Trainers: ai-toolkit [V] README line 18; kohya sd-scripts Lumina LoRA [S] https://www.mintlify.com/kohya-ss/sd-scripts/models/lumina
- Style evidence: card states no style claim [V] (WebFetch); a yarn-art LoRA and a Civitai storybook LoRA exist; no flat/sticker one found. [S] web search

## Chroma1-Base

- Licence: Apache 2.0 per card ("fully Apache 2.0 licensed"); HF repo has no LICENSE file. [V] https://huggingface.co/lodestones/Chroma1-Base (WebFetch); HF API metadata
- 8.9B parameters; "intentionally designed to be an excellent starting point for finetuning"; no VRAM figure. [V] same card
- ai-toolkit: supported with quantize on, but no low_vram or layer offloading option; example is 24 GB. [V] README line 17; `ui.tsx` lines 163-178; `config\examples\train_lora_chroma_24gb.yaml`
- 8 GB training: NOT FOUND. OneTrainer lists Chroma. [V] OneTrainer README (WebFetch)
- Style evidence: no flat/vector/sticker Chroma LoRA found; one comic-style Chroma1-HD LoRA. [S] web search

## Flex.1-alpha / Flex.2-preview

- Licence: Apache 2.0, LICENSE.txt in both repos ("Copyright 2025 Ostris, LLC ... Apache License, Version 2.0"). [V] raw LICENSE.txt (curl)
- 8B parameters; "Day 1 LoRA training support is in AI-Toolkit"; no VRAM figure. [V] https://huggingface.co/ostris/Flex.1-alpha (WebFetch)
- ai-toolkit: Flex.1 quantize on, no low_vram or offloading option; examples are 24 GB. [V] `ui.tsx` lines 145-161; `train_lora_flex_24gb.yaml`, `train_lora_flex2_24gb.yaml`
- 8 GB: NOT FOUND. Style evidence: NOT FOUND for Flex itself.

## Qwen-Image

- Licence: Apache 2.0, LICENSE file in repo ("Copyright 2024 Alibaba Cloud"). [V] raw LICENSE (curl), line 190
- 20.4B parameters (HF API safetensors total). [V] HF API metadata
- Training VRAM (musubi-tuner, 1024 px): 42 GB plain, 30 GB fp8, 24 GB with 16 blocks swapped, 12 GB with 45
  blocks swapped; "64GB main RAM system is recommended". [V] https://github.com/kohya-ss/musubi-tuner/blob/main/docs/qwen_image.md (WebFetch)
- ai-toolkit example needs 3-bit quantization for 24 GB. [V] `config\examples\train_lora_qwen_image_24gb.yaml` lines 59-61
- 8 GB training: not documented; lowest documented figure is 12 GB. Dropped from the shortlist. [V]/[I]

## FLUX.2-klein-base-9B

- Licence: FLUX Non-Commercial License v2.1. Outputs "for any purpose (including for commercial purposes)", but the
  model and Derivatives (fine-tunes) only for Non-Commercial Purposes, which exclude use "connected to ...
  employment responsibilities" and use "in direct interactions with or that has impact on end users". [V] raw LICENSE.md (curl), Sec. 1.a, 1.c, 2.b, 2.d
- A LoRA for a public game shown in a job application: not clearly allowed. [I] Dropped.

## SD 1.5

- Licence: CreativeML OpenRAIL-M (same family as SDXL's, use-based restrictions). [V] https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5 README lines 2, 53 (curl)
- 0.86B parameters. [V] HF API. ai-toolkit supported, quantize disabled, sample size 512. [V] README line 30; `ui.tsx` lines 869-885
- 8 GB VRAM figure: NOT FOUND in the official texts read. Style evidence: not searched further, since SDXL covers the same niche at higher resolution. [I]

## Small newer models in the ai-toolkit list

- Anima: CircleStone Labs Non-Commercial License v1.0; Derivatives explicitly include "LoRAs"; non-commercial only,
  excludes impact on "third-party end users". [V] raw LICENSE.md (curl), Sec. 1.a, 1.c. Dropped.
- Iris-3B: tag `apache-2.0`, no LICENSE file; 3.0B; ai-toolkit pixel-space model with low_vram on. [V] HF API; `ui.tsx` lines 2650-2671. Style evidence NOT FOUND.
- PRXPixel: Apache 2.0 LICENSE file; 7.0B; ai-toolkit low_vram on. [V] raw LICENSE (curl); HF API; `ui.tsx` lines 2631-2648. Style evidence NOT FOUND.

## FLUX.3 Image Klein (on disk, int8)

- Licence: FLUX Kommunity License v1.0: commercial use of Outputs only for a "Qualifying User" (under US$5,000,000
  revenue); the non-commercial definition again excludes use with "impact on end users". [V] raw LICENSE.md (curl), Sec. 1.c, 1.e, 2.a; see also `docs/research/model-licences.md`
- Whether a self-made LoRA may be used to make the game's art: Sec. 2.a allows using "the FLUX Model and Derivatives in a
  production environment solely for the purpose of generating such Outputs" for a Qualifying User. [V]; that this covers training the LoRA is [I].
- On disk as int8 convrot, 5.8 GB; ai-toolkit supports it with low_vram and offloading. [V] local `dir`; README line 14; `ui.tsx` lines 2144-2181. Style evidence: NOT FOUND (card gated).

## Comparison

| Model | Licence | LoRA on licence OK? | Inference 8 GB | Training 8 GB | Trainer | Style evidence |
|---|---|---|---|---|---|---|
| SDXL base 1.0 | OpenRAIL++-M | Yes, pass on use rules [V] | Offload documented, no GB [V] | Documented: 8 GB, 10 rec. (kohya) [V] | kohya, ai-toolkit, OneTrainer | Sticker, flat-vector LoRAs [V]/[S] |
| Z-Image (Base/Turbo/De-Turbo) | Apache 2.0 | Yes [I] | Card: 16 GB; ComfyUI streaming [V]/[I] | Vendor only [S] | ai-toolkit (low_vram), musubi, OneTrainer | Flat-colour LoRA [V]; ukiyo-e LoRAs [S] |
| Lumina-Image-2.0 | Apache 2.0 | Yes [I] | NOT FOUND | ai-toolkit says 20 GB+ [V] | ai-toolkit, kohya [S] | None flat [S] |
| Chroma1-Base | Apache 2.0 | Yes [I] | NOT FOUND | NOT FOUND | ai-toolkit, OneTrainer | None flat [S] |
| Flex.1 / Flex.2 | Apache 2.0 | Yes [I] | NOT FOUND | NOT FOUND (24 GB example) | ai-toolkit | NOT FOUND |
| Qwen-Image | Apache 2.0 | Yes [I] | NOT FOUND | No: 12 GB lowest [V] | musubi, ai-toolkit | not searched |
| FLUX.2-klein-9B | FLUX NC v2.1 | No [I] | not checked | not checked | ai-toolkit | dropped |
| SD 1.5 | OpenRAIL-M | Yes, pass on use rules [I] | NOT FOUND | NOT FOUND | ai-toolkit, kohya | not searched |
| Anima | CircleStone NC | No [V] | dropped | dropped | ai-toolkit | dropped |
| Iris-3B / PRXPixel | Apache 2.0 | Yes [I] | NOT FOUND | NOT FOUND | ai-toolkit (low_vram) | NOT FOUND |
| FLUX.3 Image Klein | FLUX Kommunity | Unclear [I] | On disk int8 5.8 GB [V] | NOT FOUND | ai-toolkit (low_vram) | NOT FOUND |

## Ranked shortlist

1. **Z-Image Base (train), Turbo or De-Turbo (generate): recommended first fallback.** Apache 2.0 with no use rules
   [V/I], ai-toolkit has dedicated low_vram, quantize and offload switches for it [V], the card claims stylised
   illustration range [V], and a flat-colour LoRA plus ukiyo-e LoRAs exist [V]/[S]. Its 8 GB training is not
   documented by its makers, so it must pass one short training test on this card before it is relied on.
2. **SDXL base 1.0: the safe second.** Already on disk, 8 GB LoRA training documented by kohya [V], sticker and
   flat-vector LoRAs exist [V]/[S]. Choosing it over Z-Image loses the plain Apache licence (any shared LoRA must carry
   the OpenRAIL use rules) and gives up ai-toolkit's quantize option for it [V].
FLUX.3 Image Klein is not on the shortlist: SB-Q11 (SB-T01-Q29) already excludes it, since its licence limits a LoRA
to non-commercial purposes. (Checked by the coordinating chat; the helper had ranked it third.)

What the step down loses: Z-Image to SDXL loses licence simplicity (no use rules to pass on) and quantization in
ai-toolkit, and gains the only documented 8 GB training figure.

Spot-checked by the coordinating chat, 2026-11-30: `ui.tsx` line 866 and lines 982-984, `docs.tsx` line 240,
`version.py`; the Z-Image GitHub licence (GitHub API: Apache-2.0); kohya `train_SDXL-en.md` line 53 ("8GB GPU memory
(10GB recommended)"). All as stated.

## Known gaps

- No official 8 GB training figure for Z-Image, Chroma, Flex, Lumina, Iris-3B, PRXPixel or FLUX.3; only measurement here can settle it.
- No official 8 GB inference figure for Z-Image (card says 16 GB); ComfyUI's 4 GB streaming claim is general, untested per model.
- Z-Image, Lumina, Chroma and Iris-3B Hugging Face repos ship no LICENSE file; licence rests on the repo tag plus the GitHub LICENSE (Z-Image, Lumina) or card text (Chroma).
- Community LoRA sample images were not seen (WebFetch gives text only; Civitai returned 403); "sticker" and "flat" looks are the authors' words.
- No woodblock-sticker LoRA was found for any model; the exact look is unproven on all candidates.
- SD 1.5 official VRAM figure and style LoRAs not searched in depth.
- FLUX.3 Klein model card is gated; its VRAM and style claims are unread.
