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
