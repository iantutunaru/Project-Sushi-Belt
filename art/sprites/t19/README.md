# SB-T19 sprites

Picks SB-T19-Q4 to Q6, made with FLUX.2 Klein 4B, the `sb_woodblock_v1` LoRA (step 1000) and BiRefNet through local
ComfyUI (`art/pipeline/t19_jobs.py`; each `.workflow.json` is the graph that made it).

- `anger_mark.png`: round 1's `mark_sticker__3`, the cut-out as made.
- `pair_board.png`: round 1's `board_red__1`, the cut-out as made.
- `frost_whole.png`, `frost_cracked.png`: round 1's `frost_glaze__3` and `frost_glaze_cracked__3` (the cracked step made
  with the whole one as image 1), made see-through by `art/pipeline/t19_cut.py` (run `npx tsx tools/t19_layout.probe.ts`
  first: it writes the gitignored `art/work/t19/layout.json` the script reads):

      python art/pipeline/t19_cut.py frost art/work/t19/round1/frost_glaze__3_cut.png \
          art/work/t19/round1/frost_glaze_cracked__3_cut.png frost_whole.png frost_cracked.png 0.7 0.35,0.85

  Ice opacity 0.7, clear in the middle (a smoothstep from 0.35 to 0.85 of the radius); worst colour-blind view 10.7
  whole, 14.4 cracked (bar 10).

Into the game: `tools/build_sprites.py` (frames `anger` on art1, `pairBoard`, `frost:2`, `frost:1` on art2).
