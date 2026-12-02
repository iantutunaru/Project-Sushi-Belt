# SB-T19 sprites

Picks SB-T19-Q4 to Q6 and Q9, made with FLUX.2 Klein 4B, the `sb_woodblock_v1` LoRA (step 1000) and BiRefNet through local
ComfyUI (`art/pipeline/t19_jobs.py`; each `.workflow.json` is the graph that made it).

- `anger_mark.png`: round 1's `mark_sticker__3`, the cut-out as made.
- `pair_board.png`: round 1's `board_red__1`, the cut-out as made.
- `frost_whole.png`, `frost_cracked.png`: round 1's `frost_glaze__3` and `frost_glaze_cracked__3` (the cracked step made
  with the whole one as image 1), made see-through by `art/pipeline/t19_cut.py` (run `npx tsx tools/t19_layout.probe.ts`
  first: it writes the gitignored `art/work/t19/layout.json` the script reads):

      python art/pipeline/t19_cut.py frost art/work/t19/round1/frost_glaze__3_cut.png \
          art/work/t19/round1/frost_glaze_cracked__3_cut.png frost_whole.png frost_cracked.png 0.85 0.35,0.62 invert

  SB-T21-Q2: ice opacity 0.85 over the dish, clear at the rim (the frost whole to 0.35 of the radius, gone by 0.62, a
  smoothstep); worst colour-blind view 14.1 whole, 14.2 cracked (bar 10). Before (SB-T19-Q6): `0.7 0.35,0.85`, without
  `invert`, clear in the middle (10.7 whole, 14.4 cracked); the same command still makes that pair byte for byte.

- `strike_star.png`, `strike_star_lost.png` (Q9): the `stars` jobs' `star_puffy__0` (the coin as image 1), its gold
  pushed to the coin's by SB-T10's shift, and the same picture in the lost grey (`art/pipeline/t19_stars.py`):

      python art/pipeline/t19_stars.py gold art/work/t19/stars/round1/star_puffy__0_cut.png strike_star.png
      python art/pipeline/t19_stars.py lost strike_star.png strike_star_lost.png

  The graph is `strike_star.workflow.json` (the lost one has none: it is a colour change of the kept one).

Into the game: `tools/build_sprites.py` (frames `anger`, `star`, `starLost` on art1, `pairBoard`, `frost:2`, `frost:1`
on art2).
