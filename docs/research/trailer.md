# Research: what a store video of a sort puzzle is made of

For SB-T12 chat 3 (SB-T12-Q18), 2026-12-03, after the user rejected the first trailer ("kind of insane with hard
cuts and it's hard to understand what's going on"). Read in this chat: the pages' own HTML and text, and every
video measured by `tools/trailer_probe.py` from its stream. Labels: [V] verified here, [S] search snippet only,
[I] inference, [C] sources conflict, NOT FOUND.

**Done means** (the hand-over's finite list, nothing more): (a) the trailers of the user's three reference
itch.io pages; (b) the store videos of three to five conveyor-sort or hybrid-casual puzzle games; (c) Apple's and
Google Play's video guidance; (d) itch.io's docs on the trailer field; (e) the rulebook's entries on video. An item
was looked into only where its result could change the cut's structure, captions, pace or pointer.

**How a video was measured.** `python tools/trailer_probe.py <stream or file> art/work/page/probe <name>`: the
length, the hard cuts (a single frame that differs from the one before), the loudness, and a sheet of two frames
a second, on which the words, the hand and the boards were read. The probe on our own rejected cut finds its five
cuts and its end card (4.2, 8.2, 12.4, 17.2, 22.2, 27.1 s) and three of the game's own instant screen changes
(20.58, 22.53, 25.15 s: the Win panel, the Collection, a tab); on an unbroken clip of play
(`art/work/page/video-nomusic/blocker.mp4`, 17 s) it finds none. A first run read only the first 4 s of each stream
and reported "0 cuts": the probe now fails when its read stops short of the video's length.

## 1. The store videos of five games (b)

App Store previews, iPhone, read from each product page's own stream on 2026-12-03. The games are the genre's
leaders in `docs/research/genre-conveyor-sort.md` (Pixel Flow, Color Block Jam, Knit Out) and two more sort puzzles
with a preview (Marble Sort, Food Hunt). Colony Flow, Magic Sort, Block Out and Hotpot Loop have no preview on
their page [V]; the two Google Play pages read (Colony Flow, Magic Sort) show no video of their own [V].

| Video | Length | Boards shown | Cuts | A shot lasts | Hand | Words | First 3 s | End card | Sound |
|---|---|---|---|---|---|---|---|---|---|
| Pixel Flow | 30.0 s | about 13 levels | 15 hard cuts | about 2 s | a cartoon hand, always | none | play under way, the hand taps at 0.5 s | logo and "PLAY NOW", the last 1.5 s | yes (mean -24.5 dB) |
| Color Block Jam | 28.7 s | 1 level | 0 | the whole video | a cartoon hand, always | none | the board at rest 0.5 s, then the hand drags | none | silent (-91 dB) |
| Knit Out, first | 28.4 s | 1 level | 0 (the game's "Hard Level" banner at 0.6 s) | the whole video | a cartoon hand, always | none of the video's own | the banner, then the hand taps | none | silent |
| Knit Out, second | 29.6 s | 1 level | 0 | the whole video | a cartoon hand, always | none | the hand taps at once | none | silent |
| Marble Sort | 30.0 s | 1 level | 0 | the whole video | none | none | play under way | none | yes, quiet (mean -35.6 dB) |
| Food Hunt | 29.9 s | 3 levels | 2 (at 10 and 20 s) | 10 s | a cartoon hand, always | none of the video's own (the game's booster tip at 18 s) | the hand taps at once | none | yes (mean -19.6 dB) |

All [V]: the numbers by the probe, the rest read on each sheet. Sources: `apps.apple.com/us/app/pixel-flow/id6751056652`,
`.../color-block-jam/id6504332779`, `.../knit-out/id6740406762`, `.../marble-sort-ball-color-puzzle/id6754558455`,
`.../food-hunt-pixel-puzzle/id6769314786`.

What they share [V, counted on the table]:

- **Four of six are one unbroken take of one level.** One shows three levels for 10 s each. Only Pixel Flow is a
  fast montage, and its frame never changes: the same belt, the same tray, the same verb, only the picture differs.
- **Five of six show a hand that is always on screen** and travels from tap to tap, so the eye is at the next
  tap before it happens.
- **None shows a word of its own**, none shows a shop, a result panel or a collection, and only one has an end
  card. Every second is the board being played.
- **All run 28 to 30 s** (Apple's limit is 30 s), and three of six are silent.

## 2. Apple and Google (c)

- Apple, "Show more with app previews" [V] `https://developer.apple.com/app-store/app-previews/`: up to 30 s; they
  autoplay with the sound muted, "so consider using copy to add additional context", legible and on screen long
  enough to read; touch hotspots may be added to show interaction, but no fingers filmed on a device; "straightforward
  transitions, like dissolves and fades"; one musical score through the whole preview for continuity across scenes,
  with the game's own effects; more gameplay than cutscenes.
- Google Play, "Add preview assets", Preview video [V] `https://support.google.com/googleplay/android-developer/answer/9866151`:
  the core of the game "as early as possible within the first 10 seconds"; at least 80% of the video the real
  experience; limit title screens and logos; only the first 30 s autoplay, muted; no people or fingers on a device;
  "pacing, visual effects, sound effects/music, transitions and text overlays should be smooth"; captions for
  viewers without sound; portrait or landscape, whichever matches the game.

## 3. itch.io's trailer field (d)

- itch.io, "Designing your page", Video URL / Trailer [V] `https://itch.io/docs/creators/design`: YouTube, Vimeo
  and SketchFab links; the player stands above the screenshots; a video also gives the game a "Watch trailer" button
  in the browse lists. No length, shape or content advice.
- **The player is a 16:9 box** [V]: `padding-bottom: 56.25%` on the trailer's box in the HTML of the reference pages.
- **Every trailer found on itch.io's mobile game pages is a wide video** [V]: `python tools/itch_trailer_boxes.py`
  on the browse lists for Android, top rated Android, iOS and touch-friendly (121 game pages, 2026-12-03): 63 have
  a trailer, all 63 in a 16:9 box; of the 62 from YouTube, 62 are wide and none is tall. The tall-or-wide test was
  shown to tell them apart: two known tall videos come back 113 x 200 and two wide ones 200 x 113 when asked by
  their `/shorts/` address (asked by the watch address, the tall ones also come back wide, which a first run
  did).
- A tall video in a 16:9 box fills 32% of the box's width [I, arithmetic: (9/16) / (16/9)]: in a 350 px wide box the
  game's picture is about 110 px wide until the viewer opens the full screen.

## 4. The reference pages' trailers (a)

- `the-balthazar.itch.io/sternly-worded-adventures` [V]: the trailer field holds another channel's playtest
  stream of 116 minutes (YouTube `D6mw1onqgrU`, 6,968 s); a second video in the page's comments is a 29 minute
  review. Neither is a trailer: nothing to learn for a cut.
- `jasonholtdigital.itch.io/mythic-gme-digital` [V]: one video of the maker's own, 60 s, wide (854 x 480), for a
  role-playing companion app. Its cuts were not measured (Known gaps).
- `shroomychrist-studios.itch.io/bloodmoney-requiem-android` [V]: no trailer; the video block of the page is empty.

## 5. The rulebook (e)

`RB find video` 29 entries, `RB find trailer` none. Those that bear on a trailer:

- content-204 (practice): keep clips short; its Conflict line: Nielsen Norman Group (2020) asks for an overview
  video under 30 s.
- content-203 (practice): video supplements the text and does not carry the main information.
- content-222 and content-223 (practice): captions for video, sent as text and not burned into the picture. A
  caption drawn into the trailer bends content-223; what that loses: it cannot be switched off or translated.
- images-078 (rule): good sound raises the impression the pictures make.
- speed-031 (rule): each video gets preview frames and its running time; YouTube's player gives both.

## 6. The first cut against this

Our rejected cut by the same probe: 29.1 s, 5 cuts between 6 scenes (a shot lasts 4.5 s on average), an end card,
a tap mark that shows for 0.3 s, no words, six different screens (levels 1, 4, 9, 6 and 3, then Home and the
Collection).

| Hypothesis (chat 2) | What the store videos say |
|---|---|
| Six different boards in 27 s | Supported in part [I]: four of six store videos never change the board. Pixel Flow changes it every 2 s, but keeps one frame and one verb; ours changed the kind of screen (play, a countdown, a result panel, Home, a shop) |
| Every scene starts mid-action | Supported in part [I]: the store videos also start mid-level, but stay 10 to 30 s on a board, so the viewer catches up; ours left after 4 s |
| No words say the goal | Not supported by the store videos (none has words); supported by Apple's and Google's advice, since the page plays muted. Open: decided on the cuts |
| The bot taps every 0.5 to 0.7 s | Not measured: two frames a second do not show a tap's time (Known gaps) |
| The tap mark shows for 0.3 s | Supported [V]: five of six store videos keep a hand on screen all the time |

## Known gaps

- The tap pace of the store videos (taps a second): not measured; the sheets hold two frames a second.
- Mythic GME's video: length and shape only; a script that read its frames in the browser pane did not finish
  while the pane was hidden. Left: an app's wide video cannot change a game's cut [I].
- Whether itch.io reshapes its box for a tall video: unknown; no tall trailer was found among 62 to look at.
- Whether the three silent previews are silent by choice or by upload: unknown.
- Google Play's promo videos of the five games: not found on the two pages read; the other three not looked for,
  since the App Store previews already answer the list.
- No view counts or conversion figures: nothing here says which video sells better, only what the leaders do.
