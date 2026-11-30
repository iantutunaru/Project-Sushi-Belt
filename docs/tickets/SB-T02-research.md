# SB-T02 Research: local art fallback, portal size, iPhone facts, audio, itch.io, CC0 prints

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** SB-T01. **Settles:** the facts SB-T03 (art check), SB-T04 (library check) and the later juice,
iframe and page tickets rest on, each with its source and label, in `docs/research/`.

## Goal

Find out what later tickets need and nobody knows yet (SB-T01-Q33, Q36), before anything is built on it. No code.
Follow the shared research rules: every claim carries its source and a label ([V], [S], [I], [C], NOT FOUND);
"done" is the finite list below; a visible known-gaps list in each file.

## Done when

1. **Local image tools** (the art fallback if FLUX.2 Klein 4B fails, SB-T01-Q29; no hosted tools):
   `docs/research/local-image-tools.md`. Candidates that run on an RTX 4060 with 8 GB (8188 MiB, driver 610.88,
   read by SB-T01 with `nvidia-smi`), each with: licence read from its licence file (a public game and a LoRA
   trained on it must both be allowed), VRAM need from its docs, LoRA training support in ai-toolkit 0.13.43
   (`E:\AI\ai-toolkit`) or another local trainer, and evidence it can hold a flat illustrated style. Include
   SDXL base 1.0, already on disk (`E:\AI\ComfyUI_windows_portable\ComfyUI\models\checkpoints\sd_xl_base_1.0.safetensors`).
   A ranked shortlist of 2 or 3 with a recommendation.
2. **Portal download size** (criterion 14): `docs/research/portal-size.md`. Measure the transferred and
   uncompressed size of 2 or 3 comparable portrait puzzle games on a web portal (browser network panel or
   command-line fetch of their files), with how it was measured. States whether "under about 5 MB" holds.
3. **iPhone facts** (for SB-T04 and the juice ticket): `docs/research/iphone-web.md`. On iOS in late 2026:
   whether Safari and Chrome support the Vibration API or any web haptic; which engine Chrome on iOS uses in the EU
   (Cyprus); Page Visibility and audio unlock rules that affect pause, mute and resume in an iframe.
4. **CC0 audio sources** (for the juice ticket): `docs/research/audio-sources.md`. 3 to 5 sources of CC0 sound
   effects and music loops, each licence read on its own page, with what fits a woodblock Japanese restaurant
   (koto, shamisen, taiko, kitchen sounds).
5. **itch.io HTML5 rules** (for the iframe and page tickets): `docs/research/itchio-html5.md`. Embed size options,
   mobile full screen, "click to launch" versus autoplay, iframe sandbox and storage (does localStorage persist),
   upload size and file count limits, the page fields a store-style page uses.
6. **CC0 museum prints** (SB-T01-Q36): 10 to 20 ukiyo-e prints of food, sushi stalls, restaurants and kitchens
   from The Met Open Access and the Art Institute of Chicago, each with its CC0 or public-domain flag read from
   the museum's API or page; downloaded into `E:\GameDev Assets\2D\References\Japanese Art\museum\` (a new,
   empty folder; nothing executed from it), listed in `art/references/SOURCES.md` with id, title, artist, date,
   URL and licence.
7. **Close** by the ticket rules: decisions as `SB-T02-Qn`, status `done`, the next ticket marked `ready`,
   file moved to `closed/`, committed.

## User steps

- Read the findings; approve the local tool shortlist for SB-T03.

## Decisions

| Id | Decision |
|---|---|

## Run log

## Handoff
