# The page's settings

Every field of the itch.io edit page for Sushi Parade and what to put in it (SB-T12). The draft exists
(project id 5503853); its address is `iantutunaru.itch.io/sushi-parade`.

Where a name comes from:

- **[seen]** read on the edit page in SB-T04's round 5 (`docs/sessions/SB-T04-r5.md`) or on the draft (SB-T11).
- **[itch]** read on itch.io's own pages on 2026-12-03 (its browse filters and its creator docs,
  `docs/research/itchio-html5.md`); the edit page should use the same words.
- **[memory]** not read anywhere in this project: pick the option closest in meaning and tell the next chat its
  real name.

## The edit page, from the top

| Field | Value | Name from |
|---|---|---|
| Title | Sushi Parade | [seen] |
| Project URL | `sushi-parade` (leave as it is) | [seen] |
| Short description or tagline | Serve every order before the sushi belt overflows. | [itch] |
| Classification | Games | [itch] |
| Kind of project | HTML | [seen] |
| Release status | Released (the draft says "In development") | [memory] |
| Pricing | No payments | [seen] |
| Uploads | Delete the old file. Upload `dist-itch/sushi-parade.zip`, made by `npm run zip:game` on the final commit. Tick "This file will be played in the browser". | [itch] |
| Embed options | "Embed in page", "Manually set size" | [seen] |
| Viewport dimensions | Width 405, Height 720 | [seen] |
| Mobile friendly | on; Orientation: Portrait | [seen] |
| Automatically start on page load | off | [seen] |
| Fullscreen button | on | [seen] |
| Enable scrollbars | off | [seen] |
| SharedArrayBuffer support (Experimental) | off | [seen] |
| Description | the text in `page-text.md`, with `icon.png` and `cast-strip.png` placed where it says | |
| Genre | Puzzle | [itch] |
| Tags | Casual, Cute, Food, Animals, Touch-Friendly, Sorting, Singleplayer, 2D. If the box takes ten: also Short, Colorful. | [itch] |
| AI generation disclosure | Yes: Graphics, Sound, Code (as the draft has it) | [seen] |
| App store links | none | [memory] |
| Custom noun | empty | [memory] |
| Community | Comments | [itch] |
| Visibility & access | Draft until the checks in the checklist pass, then Public | [seen] |

## Pictures and video

| Field | File | Name from |
|---|---|---|
| Cover image | `cover.png` (630 x 500) | [itch] |
| Gameplay video or trailer | the YouTube link of `sushi-parade-trailer.mp4` | [itch] |
| Screenshots, in this order | `screenshots/1-first-level.png`, `2-ice-level-9.png`, `3-countdown-level-6.png`, `4-win-level-3.png`, `5-collection-decor.png` | [itch] |

## Metadata (the edit page's second tab)

| Field | Value | Name from |
|---|---|---|
| Average session | A few minutes | [itch] |
| Languages | English | [memory] |
| Inputs | Mouse, Touchscreen, Smartphone | [itch] |
| Accessibility | Color-blind friendly, One button | [itch] |
| Multiplayer | none | [memory] |
| Links: Source code | `https://github.com/iantutunaru/Project-Sushi-Belt` | [memory] |

Why these two accessibility marks hold: every dish has its own plate colour and its own shape, and the six
colours stay apart under the three colour-blind simulations (`docs/design/rules.md`, section 2); the whole game
is played with single taps. "Interactive tutorial" is left out (SB-T12-Q16): only levels 1 and 2 show the ring
under the plates to tap and the hand (`src/data/levels.ts`); levels 3 to 5 teach without them.

## The theme ("Edit theme" on the page itself)

Picked as T1 on `docs/design/sb-t12-page-themes.png` (SB-T12-Q5). The names of the colour fields are [memory].

| Field | Value |
|---|---|
| Background (BG) | `#202d60`, with `background-tile.png` as the background image, repeated |
| Background 2 (BG2), the column behind the text | `#f3e8d0` |
| Text | `#1b1d2a` |
| Link | `#b3261e` |
| Button | `#2e8b3d` |
| Banner | `banner.png` (it stands in for the title) |
| Font | leave as it is |

## YouTube

| Field | Value |
|---|---|
| Title | Sushi Parade: gameplay trailer |
| Description | Serve every order before the sushi belt overflows. Play free in your browser: https://iantutunaru.itch.io/sushi-parade |
| Visibility | Unlisted or Public, your choice; itch.io plays both |
| Made for kids | No |
