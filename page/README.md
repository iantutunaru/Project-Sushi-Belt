# page/

The itch.io page kit (SB-T12): everything the page shows, for the user to upload. Nothing here is published by
the assistant.

| File | What it is | Made by |
|---|---|---|
| `icon.png` | the app icon, 512 x 512, on indigo (SB-T12-Q4); itch.io has no icon field, so it goes at the top of the page's text | `python tools/page_kit.py icons` |
| `cover.png` | the cover, 630 x 500 (SB-T12-Q3) | `python tools/page_kit.py covers` |
| `banner.png` | the banner that stands in for the title, 960 x 300 (SB-T12-Q5) | `python tools/page_kit.py page-art` |
| `background-tile.png` | the wave pattern behind the page, repeated | the same |
| `cast-strip.png` | the chef among the customers, a picture line inside the text | the same |
| `screenshots/1` to `5` | the five screenshots in the page's order, 1080 x 1920 (SB-T12-Q2) | `node tools/page_shots.mjs` |
| `sushi-parade-trailer.mp4` | the gameplay video, 24 s, wide (1920 x 1080, the shape of itch.io's player): three parts with a line each, the game's paw at every tap (SB-T12-Q12, Q19, Q20); not in git, the user uploads it to YouTube (Q10) | `SB_NOMUSIC=1 node tools/page_video.mjs http://localhost:4173/ art/work/page/video-nomusic`, then `python tools/page_cut.py art/work/page/video-nomusic page --gif` |
| `gameplay.gif` | six seconds of level 5 for the README, with the paw, 300 px wide | the same |
| `readme/` | the README's small copies of the five screenshots (432 px wide) and of the icon | `python tools/page_kit.py readme page` |
| `page-text.md` | the page's title, tagline and description, and the two questions for testers | written by hand (SB-T12) |
| `settings.md` | every field of the itch.io edit page and its value, the theme, the YouTube fields | written by hand (SB-T12) |
