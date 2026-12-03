# page/

The itch.io page kit (SB-T12): everything the page shows, for the user to upload. Nothing here is published by
the assistant.

| File | What it is | Made by |
|---|---|---|
| `icon.png` | the app icon, 512 x 512, on indigo (SB-T12-Q4); itch.io has no icon field, so it goes at the top of the page's text | `python tools/page_kit.py icons`, then its `icon-B-indigo.png` copied here by hand under this name |
| `cover.png` | the cover, 630 x 500 (SB-T12-Q3) | `python tools/page_kit.py covers`, then its `cover-A-game.png` copied here by hand under this name |
| `banner.png` | the banner that stands in for the title, 960 x 300 (SB-T12-Q5) | `python tools/page_kit.py page-art` |
| `background-tile.png` | the wave pattern behind the page, repeated | the same |
| `cast-strip.png` | the chef among the customers, a picture line inside the text | the same |
| `screenshots/1` to `5` | the five screenshots in the page's order, 1080 x 1920 (SB-T12-Q2) | `node tools/page_shots.mjs` into a scratch folder, then the five picked ones copied here by hand as `1-...png` to `5-...png`; never run it into this folder |
| `sushi-parade-trailer.mp4` | the gameplay video, 24 s, wide (1920 x 1080, the shape of itch.io's player): three parts with a line each, the game's paw at every tap (SB-T12-Q12, Q19, Q20); not in git, the user uploads it to YouTube (Q10) | `SB_NOMUSIC=1 node tools/page_video.mjs http://localhost:4173/ art/work/page/video-nomusic`, then `python tools/page_cut.py art/work/page/video-nomusic page --gif` |
| `gameplay.gif` | six seconds of level 5 for the README, with the paw, 300 px wide | the same |
| `readme/` | the README's small copies of the five screenshots (432 px wide) and of the icon | `python tools/page_kit.py readme page` |
| `page-text.md` | the page's title, tagline and description, and the two questions for testers | written by hand (SB-T12) |
| `settings.md` | every field of the itch.io edit page and its value, the theme, the YouTube fields, the itch.io profile | written by hand (SB-T12) |
| `youtube/channel-banner.png`, `youtube/trailer-thumbnail.jpg` | the YouTube channel's banner (2560 x 1440, Q27) and the trailer's picked thumbnail frame (1280 x 720, Q28) | `python tools/channel_kit.py banners`, `thumbs`, then `pick A 1` |
| `itch-profile-banner.png` | the banner of the user's itch.io profile, 1920 x 620, its top 180 px free for itch.io's Follow button on a phone (SB-T12-Q33) | `python tools/profile_kit.py sheet`, then `pick B` |

The trailer's parts are cut at fixed seconds of one recording (`CUTS` in `tools/page_cut.py`). A new recording moves the countdown and the purchase, so its cut points are picked again on a frame strip (`tools/trailer_probe.py`) before the cut is made.
