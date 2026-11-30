# SB-T02 Research: local art fallback, portal size, iPhone facts, audio, itch.io, CC0 prints

**Model:** Opus, high effort. **Size:** 1 chat.
**Status:** done (2026-11-30). **Depends on:** SB-T01. **Settles:** the facts SB-T03 (art check), SB-T04 (library check) and the later juice,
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
| SB-T02-Q1 | **Local fallback shortlist approved for SB-T03:** (1) Z-Image (train on Base, generate with Turbo or De-Turbo; Apache 2.0), after a short training test on the 8 GB card, since its 8 GB fit is undocumented; (2) SDXL base 1.0 (on disk; 8 GB LoRA training documented by kohya). FLUX.3 Image Klein stays out (SB-Q11). Not taken: SDXL first (documented fit, but OpenRAIL use rules pass to any shared LoRA and no quantize in ai-toolkit). |
| SB-T02-Q2 | **Museum prints: The Met only, 20 prints.** The 12 AIC prints (flag checked) could not be fetched: the AIC image server shows a Cloudflare bot check to scripts, and the user could not open the site past its main page; Wikimedia Commons has no copies (8 searched). 8 Met food still lifes replace them. Recommended was (a), the user downloading the AIC files by hand; the user's answer ruled it out, leaving (b). |
| SB-T02-Q3 | **Download size target for SB-T04 and SB-T11:** under 3 MB on the wire to the first level, under 5 MB in total (sharpens criterion 14). Measured basis: Bird Sort Puzzle 1.96 MB, Pixel Jam Bus Puzzle 7.18 MB (`docs/research/portal-size.md`). |

## Run log

**Chat 1, 2026-11-30** (Opus 5.5, high effort; model and effort matched the header).
- Results, one file per item: `docs/research/local-image-tools.md` (1), `portal-size.md` (2), `iphone-web.md` (3),
  `audio-sources.md` (4), `itchio-html5.md` (5); museum prints in `art/references/SOURCES.md` (6). New tools:
  `tools/capture_requests.mjs` (headless Chrome request capture over DevTools), `tools/measure_download.py` (wire and
  uncompressed size per file).
- Helpers (Opus, medium effort), each wrote its file, then spot-checked here from raw sources: local image tools
  146,145 tokens; iPhone 134,714; itch.io 127,532; audio 95,389. Corrections made here: FLUX.3 removed from the
  shortlist (SB-Q11); OpenGameArt licences re-read in the browser and upgraded from [S] to [V].
- Blocked and not bypassed: AIC image server (Cloudflare bot check); The Met's API and policy page rate-limited
  scripted requests part way (Imperva 403, 429), worked when slowed down.
- Item 2 measured 2 games, not 3: Unity builds are not comparable and two JavaScript games needed a click on the
  portal to start; the gap is in `portal-size.md`.
- Peak context of this chat: not read here (SB-T05's usage tool reads it from the transcript).

## Handoff

Nothing open. For later tickets: SB-T03 starts from SB-T02-Q1 (fallback order) and the 20 Met prints; SB-T04 runs the
phone list in `docs/research/iphone-web.md` and the SB-T02-Q3 size target; SB-T09 (juice and audio) reads
`audio-sources.md` and the iPhone audio rules (ringer switch mutes Web Audio by default; resume after interruption);
SB-T11 and SB-T12 read `itchio-html5.md` (saves may vanish on Safari; click to play; no SharedArrayBuffer).
