# Research: image model licences

For SB-T01 (Q29), 2026-11-30. A factual reading of licence texts, not legal advice. Labels: [V] verified in the
text read, [S] search snippet only, [I] inference, NOT STATED.

## FLUX.2 Klein base 4B (the brief's model)

- Licence: Apache License 2.0. [V] `E:\AI\train\klein-base-4b\LICENSE.md` (the training copy on disk), header.
- ai-toolkit 0.13.43 lists `black-forest-labs/FLUX.2-klein-base-4B` as supported. [V] `E:\AI\ai-toolkit\README.md`
  line 12.

## FLUX.3 Image Klein (also on disk, int8, in ComfyUI)

Read: https://huggingface.co/black-forest-labs/flux-3-image-klein-base/blob/main/LICENSE.md, full text (the repo
page itself is gated; the licence file was readable). Fetched by a helper through WebFetch, which returns a model
summary of the page.

- Name: FLUX Kommunity License v1.0. [V]
- Non-commercial use (personal research, testing, hobby projects) is allowed; use "in direct interactions with or
  that has impact on end users" is excluded from non-commercial purpose (Sec. 1.c). [V]
- Commercial use of **outputs** is allowed only for a Qualifying User: gross annualised revenue under
  US$5,000,000 including affiliates (Sec. 1.e, 2.a(ii)); such users must filter or review outputs before
  distribution and add AI disclosures where the law requires (Sec. 2.e). [V]
- **Derivatives** (fine-tunes, so a LoRA) may be made and distributed **solely for non-commercial purposes**
  (Sec. 2.a, 2.b); fine-tuning for commercial use is not a non-commercial purpose (Sec. 1.c(c)). [V]
- Distributing a derivative needs an attribution notice and a copy of the licence (Sec. 3). [V]
- Outputs may not be used to train or improve a competing model (Sec. 4.b). [V]
- BFL claims no ownership of outputs (Sec. 2.d); who owns them: NOT STATED. Whether a free public game is a
  "commercial purpose": NOT STATED.
- **Reading [I]:** a game shown to players and used in a job application is not plainly non-commercial, and the
  pipeline's style LoRA would be a derivative, which the licence allows only for non-commercial purposes. FLUX.3
  is therefore not a clean option for this project; FLUX.2 Klein 4B (Apache 2.0) has none of these conditions.

## The other models the game's assets were made with (SB-T12, read 2026-12-03)

Each licence read by the chat itself in the raw file named (curl, no model summary).

- **BiRefNet** (the cut-out model; `background_removal/birefnet.safetensors` in ComfyUI, 444 MB): MIT. [V]
  https://raw.githubusercontent.com/ZhengPeng7/BiRefNet/main/LICENSE ("MIT License, Copyright (c) 2024 ZhengPeng")
  and the model card's `license: mit`, https://huggingface.co/ZhengPeng7/BiRefNet/raw/main/README.md. Which
  repackaged file ComfyUI downloaded was not traced. [I] It is the same model under the same licence.
- **FLUX.2 Klein 4B** (the model card, beside the licence file on disk above): `license: apache-2.0`. [V]
  https://huggingface.co/black-forest-labs/FLUX.2-klein-4B/raw/main/README.md
- **Qwen3 4B** (FLUX.2 Klein's text encoder, `qwen_3_4b.safetensors`): `license: apache-2.0`. [V]
  https://huggingface.co/Qwen/Qwen3-4B/raw/main/README.md
- **ACE-Step 1.5** (the two music loops, SB-T09): `license: mit`. [V]
  https://huggingface.co/ACE-Step/Ace-Step1.5/raw/main/README.md; what it says about outputs: not stated
  (`docs/research/audio-sources.md`, section on local music models).
- **`sb_woodblock_v1`** (the project's own style LoRA on FLUX.2 Klein base 4B, trained with ai-toolkit): made
  here; its seed set and the two food-icon packs in it: `art/references/CREDITS.md`.
