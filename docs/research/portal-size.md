# Research: portal download size (criterion 14)

For SB-T02, 2026-11-30. Measured by the coordinating chat. Labels: [V] measured or read here, [S] search snippet
only, [I] inference, [C] sources conflict, NOT FOUND.

**Done means:** the transferred (on the wire) and uncompressed size of 2 or 3 comparable portrait puzzle games on a
web portal, with how it was measured, and whether criterion 14's "total download under about 5 MB" holds.

## Method

1. Games: sort or jam puzzle games on CrazyGames (a large web portal), found by its search for "sort puzzle"
   (https://www.crazygames.com/search?q=sort%20puzzle, 2026-11-30). Only games built with a web engine (JavaScript,
   no Unity) are counted, since this game is HTML and TypeScript; most sort games in that search load from a
   `unity/unity2020/` path [V] and are left out.
2. The list of files a game fetches up to its first level was read in a browser, in the game's own frame:
   - Pixel Jam Bus Puzzle: the game frame opened on its own in the built-in browser
     (`https://pixel-jam-bus-puzzle.game-files.crazygames.com/pixel-jam-bus-puzzle/26/index.html`), "Continue offline"
     clicked, list read from `performance.getEntriesByType("resource")` after the first level showed.
   - Bird Sort Puzzle: captured with headless Chrome over the DevTools protocol (`tools/capture_requests.mjs`, cache
     off, 45 s from the portal's game page), since its frame does not start outside the portal.
   The lists are in `docs/research/portal-size/` (one URL per line).
3. Each file was then fetched twice with curl by `tools/measure_download.py`: once offering `br, gzip` (bytes on the
   wire, as a browser gets them) and once with no encoding (uncompressed bytes). Portal files (the portal's SDK) are
   counted apart. Ads and the portal's own page are not counted: they are the portal's, not the game's.
4. MB here means 10^6 bytes.

## Results

| Game | Engine (from file names) | Files to first level | On the wire | Uncompressed | Source |
|---|---|---|---|---|---|
| Bird Sort Puzzle | JavaScript bundles (`engine.bundle.js`, Spine animation, ogg sounds) | 43 | **1.96 MB** | 4.24 MB | [V] `portal-size/bird-sort-puzzle.txt` |
| Pixel Jam Bus Puzzle | LayaAir-style (`.bin` atlases, FairyGUI `fgui`, zipped asset packs) | 36 | **7.18 MB** | 7.43 MB | [V] `portal-size/pixel-jam-bus-puzzle.txt` |

- Bird Sort Puzzle: the three largest items are the bird Spine sheet `chim.png` (443 KB), the engine bundle (219 KB
  on the wire) and `bg-desktop.jpg` (187 KB); 20 ogg sound files (0.45 MB) and one mp3 music loop (0.11 MB) make up
  about 0.55 MB. [V]
- Pixel Jam Bus Puzzle: `startup.zip` (2.22 MB), `vendor/modules.bin` (1.29 MB) and `physics.zip` (1.06 MB) are 63%
  of it; two mp3 music tracks add 0.66 MB; it also preloads atlases for Shop, Daily Sign, Achievement, Skin and
  Collection screens before the first level. [V]
- Its zipped packs and pngs barely shrink on the wire (7.18 vs 7.43 MB), while Bird Sort's JavaScript and JSON do
  (1.96 vs 4.24 MB): already-compressed images and audio set the floor. [V] from the two tables above
- The portal SDK adds 0.01 to 0.03 MB on the wire. [V] For Bird Sort the whole page, ads and portal included, moved
  4.02 MB, of which the game was 1.97 MB. [V] DevTools capture, `encodedDataLength` summed
- Orientation: both games ship landscape or desktop backgrounds (`bg-desktop.jpg`, `art/landscape.webp`) and adapt
  to the frame; neither is portrait-only. [V] file names; whether they lock portrait on a phone was not tested.
- The curl request for Pixel Jam's `index.html` got 403 (the browser's copy was 3.1 KB uncompressed); the total is
  short by that much. [V]

## Does "under about 5 MB" hold?

- A 2D web-engine sort game with animated sprites, 20 sounds and music arrives in about 2 MB; a heavier one with
  physics and many screens preloaded takes about 7 MB. [V] above
- So 5 MB is a reachable budget for this game and not a tight one, provided images are atlased and compressed (webp
  or optimised png), audio is short ogg/mp3, and screens other than the first level load after first play. [I]
- Suggested working target for SB-T11's check: **under 3 MB on the wire to the first level, under 5 MB in total**.
  [I] (Bird Sort's 2 MB shows the first figure is realistic for this kind of game.)
- PixiJS or Phaser fit inside that: their own gzipped size is measured in SB-T04 (SB-T01-Q30). [I]

## Known gaps

- Only two games: the Unity sort games did not load in headless Chrome and are not comparable; Coffee Color Blocks
  and Car Out Jam did not create their game frame without a click on the portal (likely a pre-roll ad) and were not
  measured. A third JavaScript game would firm up the range but would not change the 5 MB answer (impact rule).
- The swipe-feed portal the game targets was not measured here (not named in this repo); its own size guidance is
  NOT FOUND in this ticket.
- Files loaded later (other levels, other screens) are not in the totals; "total download" here means up to the
  first level.
