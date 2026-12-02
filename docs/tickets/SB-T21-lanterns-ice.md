# SB-T21 Lanterns in front of the picture, the ice easier to see

**Model:** Opus, high effort. **Size:** a part of a chat (pulled in by the user at the end of SB-T09's chat 2,
2026-12-02, from the backlog rows of SB-T09 round 2).
**Depends on:** none. **Settles:** the user's two notes of SB-T09 round 2: "the lanterns should be in front of the
painting" and "ice was hard to notice visually".

## Goal

The four lanterns hang in front of the wall picture, and a frozen plate reads as frozen at a glance, its colour still
readable (pillar 1).

## Facts this ticket rests on

- The lanterns, their cord and the wall picture all sat at `BOARD_DEPTH.wallDecor` (`src/view/layout.ts`), drawn in the
  order added: the picture covered the second lantern (`docs/sessions/SB-T21-shots/lantern-before-after.png`, level 9
  with every slot filled, top before, bottom after).
- The frost (SB-T19-Q6): SB-T19's glaze cut made see-through by `art/pipeline/t19_cut.py` at ice opacity 0.7, clear
  in the middle and fading in from 0.35 to 0.85 of its radius, so the rim carries it; masters
  `art/sprites/t19/frost_whole.png` and `frost_cracked.png`, frames `frost:2` and `frost:1` built by
  `tools/build_sprites.py`. Seen headless on level 9 at phone size (2026-12-02): a faint white sheen; the crack's
  shards small and pale; the thaw a sheen that vanishes with a small glint.
- The user's idea (2026-12-02): invert the fade, so the coloured rim shows and the dish itself looks frozen.

## Done when

1. The lanterns and their cord are drawn in front of the wall picture, on the level board and on Home; a board shot
   before and after shows only the hidden lantern changed.
2. The frost picked by the user from an option sheet at game size is in the game, its colour-blind measure at or over
   SB-T03's bar (10).
3. `npm test`, `npm run typecheck`; the art check passes after the sprite build.

## Decisions

| Id | Decision |
|---|---|
| SB-T21-Q1 | **The lanterns and their cord in front of the wall picture** (the user, SB-T09 round 2): lanterns at `wallDecor + 0.02`, the cord at `+ 0.01`, the picture at `wallDecor`. 2026-12-02. |

## Run log

- 2026-12-02, in SB-T09's chat 2 (Opus, high): the lantern fix (board shot before and after on level 9 with decor
  options 0 and 1: the only pixels that changed are the second lantern's box, 318 to 395 by 460 to 599); the frost seen
  headless at the crack and the thaw; the option sheet (`docs/sessions/SB-T21-shots/ice-options.png`): A today, B the
  inverted fade (ice 0.7, clear from 0.75 of the frost's radius), C denser (ice 0.85, clear from 0.62); colour-blind
  worst pair A 10.7, B 14.4, C 14.1 (whole). A first B and C were the frost at full strength everywhere (the fade was
  computed on a copy of the alpha channel and never written back): caught because the numbers did not move.
