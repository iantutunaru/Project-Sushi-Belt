# Check: the UI kit (SB-T17-Q36, Q37), 2026-12-01

Checked: the kit masters (`art/sprites/t17/kit_*`) and `docs/design/sb-t17-kit-final.png`, a mock-up (not yet in the
game), at game size (540 design px wide). Stage: refinement. Depth: quick. Skills: `web-check` (the web rulebook) and
`design-lenses` (readability branch). Measured by a scratch script on the masters (face colour in the button's middle,
top and bottom bands; WCAG contrast; colour-blind distance by `tools/palette_check.py`'s Machado matrices, CIEDE2000).
Loaded: find button, "call to action", contrast, affordance, "primary action", shadow, depth, tap, hierarchy, disabled,
panel, icon, outline, gradient; 26 entries read in full.
Stops the player: nothing. Slows: 1 to 3 below.

## Measured

| Role | Face (middle) | Saturation | Contrast with the panel | White label alone | Bevel (top minus bottom lightness) |
|---|---|---|---|---|---|
| go (painted sage) | 126,157,124 | 0.21 | 2.78 | 3.0 | 15.3 |
| main (navy) | 43,58,101 | 0.57 | 10.27 | 11.1 | 17.9 |
| ad (recoloured) | 224,142,32 | 0.86 | 2.42 | 2.6 | 15.2 |
| danger (recoloured) | 223,53,45 | 0.80 | 4.16 | 4.5 | 7.6 |
| off (recoloured) | 142,148,161 | 0.12 | 2.82 | 3.0 | 13.9 |
| go in `BUTTON_FILL` (flat, the old kit) | 47,143,78 | 0.67 | 3.77 | 4.1 | none |

Panel inside 249,246,240. go against off: CIEDE2000 22.5 normal, 19.4 protan, 17.5 deutan, 8.3 tritan; the game's own
green against off: 30.7, 27.6, 25.1, 20.5. The ad, danger and off masters are the go button recoloured to
`BUTTON_FILL` (chat 6, `t17_kit.py recolour`); go itself kept the painted sage.

Top bar (painted indigo cloth, 65,99,141) against the old flat bar (43,58,103): white 6.19 (11.03), star 3.72 (6.62),
lost star grey 1.91 (3.41), meter empty 2.59 (1.46). The kit sheet's bar shows no stars or meter.

## Findings

| # | Effect | The entry asks, the kit does | Entry | Evidence | Fix |
|---|---|---|---|---|---|
| 1 | slows | The main action dominates, secondary ones look lesser; few focal points in an obvious order; bright colour for what to act on. The go button (Resume, Next, Retry) is the palest, least saturated button on the panel; the secondary navy ones are 3.7 times its contrast | forms-019, layout-031, colour-049, layout-136 (practices) | measured: go 2.78, main 10.27 against the panel; saturation 0.21 against 0.57 | Go in the game's green (P1); with rank, go bigger and main lighter (P3), `docs/design/sb-t17-buttons-pop.png` |
| 2 | slows | Clickable things look clickable at once; a grey button reads as switched off. go and off have the same lightness and nearly the same dullness, so Next can read as disabled; under tritan simulation they are 8.3 apart | navigation-103, forms-018 (practices) | measured: contrast with the panel 2.78 and 2.82, saturation 0.21 and 0.12 | As 1 |
| 3 | slows | Small elements need brighter, more contrasting colours. The lost star on the painted bar | colour-061, accessibility-040 (practices) | measured: 1.91 (3.41 on the old bar) | Darker cloth, or a dark plate under the marks; an option sheet with the real marks |
| 4 | polish | Light and shadow give depth; relief that falls on the page plane fits. The buttons have a painted top band but no lip or cast shadow on the panel, so they sit flat on it | images-054, images-056 (practices) | judged: kit-final sheet; measured bevel 7.6 to 17.9 | A darker lip and a soft shadow (P2) |
| 6 | slows | Keep the background behind text plain; a background picture is less prominent than the text. The home menu (Level button, round buttons, ink captions) stands straight on the chef's station: sink, chef, plates and the steel top run through the captions (the user, chat 7) | accessibility-043, colour-057 (practices) | judged: `docs/design/sb-t17-bar-round.png`, H0 | The washi panel behind the menu (H1) or the board dimmed (H2) |
| 7 | polish | Icons: one set, plain meaning, simple at small sizes. The icons are code-drawn shapes; the user (chat 7): they are to be generated like the rest | images-061, navigation-080, images-057 (practices); Rogers lvl 8 (icons) | judged: the sheets | Paint the 9 icons (pause, home, shop, collection, settings, close, restart, play, ad) as one set, flat enough for 30 to 44 px |
| 5 | polish | One icon set by one hand. The kit has no round button, close X, tab, toggle, price tag or badge; the game draws all of them (Home, Pause, Shop, Collection, Settings, close, Dishes/Decor tabs, On/Off, prices, HARD, the door count). Left in code they stay flat stickers beside painted ones | images-061 (practice) | judged: `docs/design/sb-t15-screens.png` against the kit masters | Round buttons painted in K3's manner; tabs, toggles and price tags drawn with the button frames by role |

## Design lenses (readability)

- Pillar 1, read at a glance. Schell #66 Channels and Dimensions (ch. 15): a button's role is carried by colour, size
  and label; today colour says "go" weakly and size says nothing (every button 60 tall). Lightness alone (the
  greyscale row of the pop sheet) ranks main over go in P0 to P2; only P3 ranks go first.
- Rogers lvl 8, icons: colour by family, shape backs colour up. The old kit put an icon on go buttons (play, retry);
  the painted mock shows labels only. The code still draws icons on top: keep them (it backs colour for the
  colour-blind case above).
- Caution (the reference file): juiciness on a busy board is noise. The lip and shadow stay on panels over the dimmed
  board and on the home screen, not on the play board.

## Met

forms-018 (practice): every button reads as raised (painted top band, ink outline, white cut edge). navigation-076
(practice): the hit zone is the button plus 8 px (`src/ui/kit.ts`). layout-192 (practice): panels sit over a dimmed
board with a close button. accessibility-055, type-040 (practices): labels are white with a dark stroke of size / 8;
the stroke carries the edge contrast (ink 27,29,42 against white), so the low white-on-fill numbers do not apply
alone. Bubbles B1: white paper 250,249,250, dish icons on white (SB-T17-Q37).

## Cannot tell

phone-022 (practice): the pause button is 54 design px, about 37 CSS px on a 375 px phone; judged on the phone round.
images-057 (practice): the washi texture and lip at the smallest buttons (price tags about 40 tall) need a mock.

## Does not apply

layout-027 (one site's example), navigation-078 (navigation bars), colour-053 (game role colours, SB-T08), colour-048,
colour-022, colour-057 (no verdict beyond 1), navigation-080, navigation-122 (labels, not icons), layout-157 (art
already painted), accessibility-040 for labels (stroked).

## Not covered

The phone itself, hover (none on a phone), the home and shop screens in the new kit (not mocked yet), the toast card
("New dish"), the countdown placard, motion (SB-T16).
