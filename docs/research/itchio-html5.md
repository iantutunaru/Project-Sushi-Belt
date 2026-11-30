# Research: itch.io HTML5 rules

For SB-T02, 2026-11-30.

Labels: [V] verified in the text read, [S] search snippet only, [I] inference, [C] sources conflict, NOT FOUND.
Method: pages were downloaded raw with curl and stripped to text, so [V] means read in the page's own text (not a
model summary). Pages read on 2026-11-30. Forum posts by leafo (itch.io admin) count as primary.

**Done means:** answers, or a labelled gap, for (1) embed options, (2) mobile behaviour, (3) iframe origin and
storage, (4) upload limits, (5) page fields.

## 1. Embed options

- Two display modes are documented: "Embed in page" (you give the viewport dimensions, the game runs on the page) and "Click to launch in fullscreen" (the game expands to the whole viewport; no dimensions needed; the code must adapt to various sizes). [V] https://itch.io/docs/creators/html5
- A third mode, "maximized", was announced in 2018: click to play, then the game fills the browser viewport without covering the browser UI. The current docs page does not list it. [C] https://itch.io/updates/more-embed-options-for-html5-games vs https://itch.io/docs/creators/html5
- A live game page's embed config carries `"start_maximized":true` with `"width":640,"height":360`, so the maximized setting still exists in the page data. [V] https://cloakedninjas.itch.io/ruff-interview (page source)
- A separate "open in a new window" mode for creators: NOT FOUND. itch.io itself opens SharedArrayBuffer games in a popup window on Safari (see below). [V] https://itch.io/t/2025776/experimental-sharedarraybuffer-support
- Viewport width and height: set by the creator for "Embed in page". [V] https://itch.io/docs/creators/html5. Minimum or maximum values: NOT FOUND in docs. Staff say the embed cannot change size on the page; use the fullscreen mode instead. [S] https://itch.io/t/210223/game-not-resizing-in-itch. The default page column is 960 px wide (forum user). [S] https://itch.io/post/12145919
- Size auto-detection exists, but only for Unity HTML5 games (2018). [V] https://itch.io/updates/more-embed-options-for-html5-games
- Click to play is the default; turning it off makes the game start on page load; "audio may be muted on some browsers when using auto-start". [V] https://itch.io/docs/creators/html5
- Fullscreen button: itch.io can add one, shown bottom right in "Embed in page" mode. [V] https://itch.io/docs/creators/html5. Embeds on other sites keep an itch.io link bar; staff say it cannot be removed for free. [V] https://itch.io/updates/more-embed-options-for-html5-games (leafo comment)
- Scrollbars: enabling them lets viewers scroll inside the iframe; hidden by default. [V] https://itch.io/docs/creators/html5
- Mobile friendly checkbox: tick it if the game works in a phone browser. [V] https://itch.io/docs/creators/html5. Only for games tested on phones, able to resize to the viewport and handle touch. [V] https://itch.io/updates/better-support-for-mobile-html-games-more
- Orientation option (Default / Portrait / Landscape) beside Mobile friendly: named in a 2023 user post, not in any itch.io doc read. [S] https://itch.io/t/3177029/html-game-orientation-inconsistent-and-locked-on-mobile
- SharedArrayBuffer support: a checkbox under "Frame Options" in Embed Options, opt-in, added 2022. It moves the game to `html.itch.zone` and adds COOP/COEP/CORP headers; cross-domain requests fail by default; iframe embeds on the page (such as YouTube in comments) break; players' saves in local storage are lost because the domain changes. [V] https://itch.io/t/2025776/experimental-sharedarraybuffer-support. On Safari the game opens in a separate window; Firefox no longer needs it (leafo, about 159 days before 2026-11-30). [V] same URL
- Theme options for the frame before launch (click to play): background image and gradient, in the theme editor. [V] https://itch.io/docs/creators/html5

## 2. Mobile behaviour

- On a phone, itch.io uses "Click to launch in fullscreen" whatever the desktop setting is. [V] https://itch.io/docs/creators/html5
- On mobile, games are always click to play and always launch to fullscreen; iOS has no fullscreen API, so itch.io falls back to maximized mode. [V] https://itch.io/updates/more-embed-options-for-html5-games
- On a phone the viewport has a dynamic aspect ratio and resolution matching the device. [V] https://itch.io/docs/creators/html5
- Without Mobile friendly, phones show a warning that the game may not work, but it can still be started. [V] https://itch.io/docs/creators/html5
- Orientation is locked "based on the dimension of the game" (2017). [V] https://itch.io/updates/better-support-for-mobile-html-games-more. leafo: "the aspect ratio of your embed is used to set the orientation of the device." [V] https://itch.io/updates/more-embed-options-for-html5-games
- User report (2023): orientation "Portrait" shows portrait on all browsers but the bottom of the screen was missing until tapped; orientation stays locked; "Default" gave portrait on Firefox and landscape on Chrome. [S] https://itch.io/t/3177029/html-game-orientation-inconsistent-and-locked-on-mobile
- Play button overlay: the click-to-play frame has a Play button over the optional background image. [V] https://itch.io/docs/creators/html5. Its exact look on a phone: NOT FOUND.
- Audio: the only documented note is muted audio with auto-start. [V] https://itch.io/docs/creators/html5. The iframe's `allow` list includes `autoplay`. [V] page source of https://leafo.itch.io/ludum-dare-39. Browsers' own autoplay rules still apply: NOT FOUND in itch.io docs.

## 3. Iframe and storage

- The game runs in an iframe pointing to the uploaded files, hosted on a subdirectory of itch.io's HTML CDN. [V] https://itch.io/docs/creators/html5
- Default origin: `https://html-classic.itch.zone/html/<upload id>/index.html` (seen on three live pages). [V] page source of https://leafo.itch.io/ludum-dare-39, https://dkop.itch.io/snake-game-classic, https://cloakedninjas.itch.io/ruff-interview
- With SharedArrayBuffer support the origin is `html.itch.zone`. [V] https://itch.io/t/2025776/experimental-sharedarraybuffer-support
- Iframe attributes in the page markup: `allow="autoplay; fullscreen *; geolocation; microphone; camera; midi; monetization; xr-spatial-tracking; gamepad; gyroscope; accelerometer; xr; cross-origin-isolated; web-share"`, `allowfullscreen`, `scrolling="no"`; no `sandbox` attribute. [V] page source of the three pages above. The iframe is inserted by script on click, so the final DOM may differ: [I]
- itch.io docs on localStorage / IndexedDB persistence: NOT FOUND. The only itch.io statement is that saves in local storage are tied to the CDN domain (lost on the switch to html.itch.zone). [V] https://itch.io/t/2025776/experimental-sharedarraybuffer-support
- Safari: a cross-origin frame uses a different storage partition than the page it is embedded in (Safari 17 and later). [V] https://webkit.org/blog/14403/updates-to-storage-policy/
- Safari ITP (since Safari 13.1 / iOS 13.4): all script-writable storage (IndexedDB, LocalStorage, SessionStorage, service workers and cache) is deleted after seven days of Safari use without user interaction on the site; Home Screen web apps have their own counter. [V] https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
- Storage is "best-effort" by default and can be evicted; `navigator.storage.persist()` is granted by heuristics such as Home Screen use. [V] https://webkit.org/blog/14403/updates-to-storage-policy/
- Whether a player tapping inside the itch.io iframe counts as "interaction" with `itch.zone` for the 7-day rule: NOT FOUND. [I] Assume a Safari player who skips the game for 7 days of browsing may lose the save.

## 4. Upload limits

- Multi-file games must be a ZIP (no .rar, .tar.gz, .7z); a single self-contained .html can be uploaded alone. [V] https://itch.io/docs/creators/html5
- ZIP must contain a file called `index.html`, the entry point. [V] https://itch.io/docs/creators/html5. Whether it may sit in a subfolder: not stated; one live game loads `.../public/index.html`. [V] page source of https://cloakedninjas.itch.io/ruff-interview, [I] a subfolder seems to be accepted.
- At most 1,000 files after extraction; path plus file name at most 240 characters; all extracted content at most 500 MB; any single file at most 200 MB; names UTF-8. Limits can be raised on request. [V] https://itch.io/docs/creators/html5
- Max ZIP (compressed) size as such: NOT FOUND (only the extracted limits above; new accounts have an upload size limit, value not given). [V] https://itch.io/docs/creators/getting-started
- File names are case sensitive; a wrong case gives 403 (not 404); paths ending in `/` also give 403. [V] https://itch.io/docs/creators/html5
- Use relative paths; absolute paths (starting with `/`) fail because the game is in a subdirectory. [V] https://itch.io/docs/creators/html5
- External requests must use HTTPS. [V] https://itch.io/docs/creators/html5
- The CDN gzips html, js, css, svg, wasm, wav, glb, pck if uploaded uncompressed; `.br` files are served as Brotli. [V] https://itch.io/docs/creators/html5
- butler (the itch.io command-line uploader) exists; not used here. [V] sidebar of https://itch.io/updates/more-embed-options-for-html5-games lists the post "Pushing builds with butler is now in the itch app", May 18, 2026

## 5. Page fields

- Title, short description and cover image are used in listings across the site; the URL comes from the title. [V] https://itch.io/docs/creators/getting-started
- Cover: 315:250 aspect ratio, 315x250 minimum, larger such as 630x500 recommended; GIFs allowed (no seizure-inducing effects). [V] https://itch.io/docs/creators/getting-started, https://itch.io/docs/creators/quality-guidelines
- Screenshots: any size, 3 to 5 recommended; recommended even for browser games; GIFs allowed. [V] same two URLs
- Trailer: YouTube, Vimeo and SketchFab links; shown above screenshots and enables "Watch trailer" in grid listings. [V] https://itch.io/docs/creators/design
- Classification (game, tabletop, comic, ...), kind of project (HTML5 etc.), Genre, and up to 10 tags; more in the Metadata tab. [V] https://itch.io/docs/creators/getting-started. Prefer suggested tags; no name or synonym tags. [V] https://itch.io/docs/creators/quality-guidelines
- Release status: an "In development" value exists. [V] https://itch.io/docs/creators/pricing. The full list of values: NOT FOUND.
- Visibility: new pages are private by default; then Public, or Public restricted (published, nothing can be bought or downloaded). [V] https://itch.io/docs/creators/getting-started
- Pricing: every price is a minimum (pay what you want); options "$0 or Donate", "Paid", "No payments". [V] https://itch.io/docs/creators/pricing. HTML5 games can only take payments as donations. [V] https://itch.io/docs/creators/html5
- Generative AI disclosure (Nov 20, 2024): asks if the project contains results of generative AI; on yes, asks which kinds: Graphics, Sound, Text & Dialog, Code. Adds tags "AI Generated" plus sub-tags, or "No AI" on no. [V] https://itch.io/t/4309690/generative-ai-disclosure-tagging. Strictly enforced for assets, soundtracks, comics, books; such pages appear on the "AI Assisted" browse page; AI use should also be stated in the description. [V] https://itch.io/docs/creators/quality-guidelines
- Community: comments or a discussion board, shown as a section on the page. [V] https://itch.io/docs/creators/design
- Theme editor: BG, BG2 (column, with alpha), text, link, button and header colours; banner image (replaces the title); background image; any Google Font; layout with screenshot sidebar (Auto hides it for embedded games). Custom CSS only on request. [V] https://itch.io/docs/creators/design

## What this means for the game [I]

- Embed: "Click to launch in fullscreen" (or maximized) with Mobile friendly ticked and orientation Portrait. Phones get fullscreen anyway; desktop then gets the whole window, which avoids the fixed-size, non-resizable embed.
- If "Embed in page" is wanted on desktop, give it a portrait size (aspect sets the phone orientation per leafo) and keep the layout responsive, because phones still get a device-sized viewport.
- Keep click to play on: it is the default, and it gives the tap that unlocks audio.
- Do not tick SharedArrayBuffer: not needed by a plain TS/canvas game, breaks page embeds, and adds a popup on Safari.
- Build with Vite `base: './'` (relative paths) and lowercase file names; a Vite build is far under 1,000 files and 500 MB.
- Saves: localStorage on `html-classic.itch.zone`, wrapped in try/catch, with the game playable when it is empty. Treat progress as "may vanish" on Safari (partition plus 7-day ITP). Optional: an export/import save code in settings.
- Fill the AI disclosure: yes, Graphics (plus Code/Text if used). Cover 630x500, 3 to 5 portrait screenshots, 10 tags at most.

## To check on the real page in SB-T12

- Exact embed option labels on the edit page, the orientation dropdown values and whether "maximized" is still offered.
- Viewport width/height field limits.
- On the phone: Play overlay, auto fullscreen, portrait lock, the "bottom cut off until tap" bug, audio after first tap.
- On iPhone Safari: does a save survive closing the tab and coming back the next day.
- The iframe's real attributes in the DOM after clicking Play.
- Release status values and the AI disclosure form as shown.

Spot-checked by the coordinating chat, 2026-11-30, from the raw text of https://itch.io/docs/creators/html5: the two
display modes, and the 1,000 files / 240 characters / 500MB / 200MB / case-sensitive limits. All as stated.

## Known gaps

- Viewport size limits: NOT FOUND.
- Orientation option only from a user post [S]; not in itch.io docs.
- Compressed ZIP size limit and new-account upload limit value: NOT FOUND.
- Whether ITP's 7-day "interaction" counts taps inside the itch.io iframe: NOT FOUND.
- Chrome/Firefox storage partitioning for the iframe: not researched (outside the 5 questions' sources; impact rule: would only matter if saves had to move between itch.io and another site).
- Full release status list: NOT FOUND.
