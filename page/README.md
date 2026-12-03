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

Still to come (the ticket's hand-over): the page text, the list of itch.io settings, the video.
