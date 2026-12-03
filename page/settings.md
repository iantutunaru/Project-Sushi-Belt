# The page's settings

Every field of the itch.io edit page for Sushi Parade and what to put in it (SB-T12). The draft exists
(project id 5503853); its address is `iantutunaru.itch.io/sushi-parade`.

Where a name comes from:

- **[seen]** read on the edit page in SB-T04's round 5 (`docs/sessions/SB-T04-r5.md`) or on the draft (SB-T11).
- **[itch]** read on itch.io's own pages on 2026-12-03 (its browse filters and its creator docs,
  `docs/research/itchio-html5.md`); the edit page should use the same words.
- **[memory]** not read anywhere in this project: pick the option closest in meaning and tell the next chat its
  real name.
- **[filled]** read on the edit page and filled in by the assistant in Chrome on 2026-12-03 (SB-T12 chat 4,
  the user's OK); saved with the page still a Draft.

## The edit page, from the top

| Field | Value | Name from |
|---|---|---|
| Title | Sushi Parade | [seen] |
| Project URL | `sushi-parade` (leave as it is) | [seen] |
| Short description or tagline | Serve every order before the sushi belt overflows. | [itch] |
| Classification | Games | [itch] |
| Kind of project | HTML | [seen] |
| Release status | Released, "Project is complete, but might receive some updates" (the draft already had it) | [filled] |
| Pricing | No payments (the draft had "$0 or donate") | [filled] |
| Uploads | Delete the old file. Upload `dist-itch/sushi-parade.zip`, made by `npm run zip:game` on the final commit. Tick "This file will be played in the browser". | [itch] |
| Embed options | "Embed in page", "Manually set size" | [seen] |
| Viewport dimensions | Width 405, Height 720 | [seen] |
| Mobile friendly | on; Orientation: Portrait (the draft had Default, not Portrait as SB-T11's hand-over says) | [filled] |
| Automatically start on page load | off | [seen] |
| Fullscreen button | on | [seen] |
| Enable scrollbars | off | [seen] |
| SharedArrayBuffer support (Experimental) | off | [seen] |
| Description | the text in `page-text.md`, with `icon.png` and `cast-strip.png` placed where it says | |
| Genre | Puzzle | [itch] |
| Tags | Casual, Cute, Food, Animals, Touch-Friendly, Sorting, Singleplayer, 2D. If the box takes ten: also Short, Colorful. | [itch] |
| AI generation disclosure | Yes: Graphics, Sounds, Code (the boxes are Graphics, Sounds, Text & Dialog, Code). Below it a box "Statement of AI usage (optional)", shown on the page: left empty, the description says how AI was used | [filled] |
| App store links | none (Steam, Apple App Store, Google Play, Amazon App Store, Windows Store) | [filled] |
| Custom noun | empty | [filled] |
| Community | Comments (the choices: Disabled, Comments, Discussion board) | [filled] |
| Visibility & access | Public since 2026-12-03 (SB-T12 chat 5) | [filled] |

## Pictures and video

| Field | File | Name from |
|---|---|---|
| Cover image | `cover.png` (630 x 500) | [itch] |
| Gameplay video or trailer | `https://www.youtube.com/watch?v=qg6dI57UkxM` | [filled] |
| Screenshots, in this order | `screenshots/1-first-level.png`, `2-ice-level-9.png`, `3-countdown-level-6.png`, `4-win-level-3.png`, `5-collection-decor.png` | [itch] |

## Metadata (the tab "Metadata": its pages "Classification" and "External links")

| Field | Value | Name from |
|---|---|---|
| Classification: Average session duration | A few minutes | [filled] |
| Classification: Languages | English | [filled] |
| Classification: Input methods | Mouse, Touchscreen, Smartphone | [filled] |
| Classification: Accessibility | Color-blind friendly, One button | [filled] |
| Classification: Multiplayer support | none; Player count 1 to 1 ("This is a single-player game") | [filled] |
| External links: Source code | `https://github.com/iantutunaru/Project-Sushi-Belt` | [filled] |

Why these two accessibility marks hold: every dish has its own plate colour and its own shape, and the six
colours stay apart under the three colour-blind simulations (`docs/design/rules.md`, section 2); the whole game
is played with single taps. "Interactive tutorial" is left out (SB-T12-Q16): only levels 1 and 2 show the ring
under the plates to tap and the hand (`src/data/levels.ts`); levels 3 to 5 teach without them.

## The theme ("Edit theme" on the page itself)

Picked as T1 on `docs/design/sb-t12-page-themes.png` (SB-T12-Q5). Filled and saved on 2026-12-03 [filled]; the
editor's own names are BG, BG 2, Text, Link, and under "More options..." Headers, Buttons, BG2 Alpha; the images
Banner, Background, Embed BG.

**Screenshots (LAYOUT): Sidebar** (SB-T12-Q21). "Auto" resolves to hidden on this page, since the game is
embedded in it, so the five screenshots would not show on the PC; picked on
`docs/design/sb-t12-shots-placement.png`.

| Field | Value |
|---|---|
| BG | `#202d60`, with `background-tile.png` as Background, Repeat Both |
| BG 2, the column behind the text | `#f3e8d0` |
| Text | `#1b1d2a` |
| Link | `#b3261e` |
| Buttons | `#2e8b3d` |
| Banner | `banner.png` (it stands in for the title) |
| Font | left as it is (Lato, Large) |

## YouTube

| Field | Value |
|---|---|
| Title | Sushi Parade: gameplay trailer |
| Description | set on 2026-12-03 (SB-T22-Q1), 581 characters, the text under this table; no hashtags, no chapters |
| Visibility | Public (SB-T12-Q26) |
| Made for kids | No |
| Category | Gaming |
| Thumbnail | `youtube/trailer-thumbnail.jpg`, uploaded on 2026-12-03 after YouTube had verified the account (Studio, the video, Thumbnail, Options, "Upload file"; SB-T12-Q28) |

**The description** (line two follows line one with no empty line; measured signed out on 2026-12-03: in a window
1,366 px wide both show whole before "more"; in one 1,024 px wide line one wraps and the play link loses its last two
characters, "https://iantutunaru.itch.io/sushi-para"):

```
Sushi Parade is a one-tap puzzle game on a sushi belt. Tap a plate and it flies to the customer who ordered it.
Play it free in your browser, on a phone or a computer: https://iantutunaru.itch.io/sushi-parade

There are 20 levels, 6 dishes, a mouse chef and 5 animal customers. When the belt is full the chef counts down from 6, and you have to free a spot before he gets to zero.

I made it in under a week with AI. A coding agent wrote the code, and AI models on my own PC made the art and the music.
The code and my build notes: https://github.com/iantutunaru/Project-Sushi-Belt
```

Its links are plain text until YouTube enables the channel's advanced features (Studio, Settings, Channel, Feature
eligibility: "Pending", a video verification in review on 2026-12-03). Until then the repo's address is shown cut
("https://github.com/iantutunaru/Project-Sus..."); the play link is whole. The read-back:
`python tools/yt_description.py --full qg6dI57UkxM` (`docs/research/youtube-description.md`).

## The YouTube channel

Set in YouTube Studio, Customization, on 2026-12-03 (SB-T12-Q25 to Q29).

| Field | Value |
|---|---|
| Name, handle | Ianis Tutunaru, `@IanisTutunaru` (as they were) |
| Banner image | `youtube/channel-banner.png` |
| Description | I am Ianis Tutunaru. I design small games and build them with AI: a coding agent writes the code, and AI models on my own PC make the art and the music. (new paragraph) Sushi Parade is the first: a one-tap sushi belt puzzle with 20 levels. Serve every order before the belt overflows. It is free to play in your browser, on a phone or a computer. |
| Links | Play Sushi Parade: `https://iantutunaru.itch.io/sushi-parade`; Source code: `https://github.com/iantutunaru/Project-Sushi-Belt` |
| Contact email | none |
| Home tab | shown; a "Channel trailer" section with the trailer |

## The itch.io profile

`https://iantutunaru.itch.io/`, set on 2026-12-03 (SB-T12-Q31 to Q35), picked on
`docs/design/sb-t12-profile-looks.png`. The text and the links are in Account settings, Profile; the look is
in "Edit theme" on the profile page itself.

| Field | Value |
|---|---|
| Display name | Ianis Tutunaru (SB-T12-Q30) |
| Website | `https://github.com/iantutunaru` (as it was) |
| Twitter/X, Mastodon, Bluesky, Threads | empty; there is no field for YouTube, so that link is in the text |
| Profile | Hi, I'm Ianis, a game developer in Cyprus. I design small games and build them fast: in Unity and C#, and now in the browser with AI, where a coding agent writes the code and AI models on my own PC make the art and the music. (new paragraph) **Newest:** Sushi Parade (a link to the game's page), a one-tap sushi belt puzzle built in under a week. Its code and build notes are public on GitHub. (new paragraph) **Tech:** Unity, C#, Java, AI coding agents. (new line) **Code:** github.com/iantutunaru. **Trailers:** youtube.com/@IanisTutunaru. (both links) |
| Theme: BG | `#f3e8d0` |
| Theme: Text | `#1b1d2a` |
| Theme: Link | `#b3261e` |
| Theme: Font, Size | Lato, as they were |
| Theme: Banner | `itch-profile-banner.png`; Size: Fixed width (it stands in for the name's heading) |
| Theme: Background | none |
| Theme: Layout (My projects) | Grid (was Sidebar) |
| Theme: B. Radius, the projects' order, Hide | as they were: Sushi Parade first, none hidden |

## The GitHub profile

`https://github.com/iantutunaru`, set on 2026-12-03 (SB-T22-Q2, Q3).

| Field | Value |
|---|---|
| Bio | Game developer. I build games and tools with AI coding agents and write my own C# in Unity. Software engineer by degree (BSc, First Class). (as it was) |
| URL (the website field) | `https://iantutunaru.itch.io` (was empty) |
| Social accounts | the LinkedIn profile (as it was) |
| Pinned, in this order | `Project-Sushi-Belt`, `Frogxel3D_HTML`, `property-listing-pipeline`, `2D-Space-Shooter`, `Mini-Jam-193-Hunters`, `frogxel` (`power-cut` gave way) |
| Profile README (`iantutunaru/iantutunaru`, commit `51299d0`) | a new first item in the list "Built with an AI coding agent": Project-Sushi-Belt (a link to the repo): Sushi Parade, a one-tap sushi belt puzzle for phone browsers with 20 levels, built in under a week. The repo holds every ticket, decision and cost. Play it in the browser (the itch.io page) or watch the trailer (the YouTube link). |

## The LinkedIn profile

`https://www.linkedin.com/in/ianis-tutunaru/`, set on 2026-12-03 (SB-T22-Q4 to Q6). The full texts as set:
`docs/design/sb-t22-text-drafts.md`, section 3. No text says the game was made for an application ("Open to work"
is set to recruiters only), and "Notify network" was off for every save.

| Field | Value |
|---|---|
| Headline | as it was, the same line as the GitHub bio |
| About | a new part in the second paragraph, after "That is how I made an endless runner [...] and listings.": "The newest is Sushi Parade, a one-tap sushi belt puzzle for phone browsers. It has 20 levels, and I designed and shipped it in under a week. AI models on my own PC made the art and the music."; the last line: "My code is at github.com/iantutunaru, and four of the games play in the browser from the Featured links above." |
| Featured, first item | a link to `https://iantutunaru.itch.io/sushi-parade`; title "Sushi Parade: one-tap sushi belt puzzle, free in the browser"; description "Serve every order before the sushi belt overflows. 20 levels, built in under a week with AI." |
| Projects, new entry | "Sushi Parade: one-tap sushi belt puzzle (browser game)", Nov 2026 to Dec 2026, associated with the position Independent Game Developer (shown as "Independent projects"); skills Game Design, Level Design, Rapid Prototyping, Claude Code, AI Pair Programming / AI-Assisted Programming (Level Design is new on the profile: 31 skills, was 30); media: the trailer ("Sushi Parade: gameplay trailer") and the play link ("Sushi Parade: play it in the browser") |
| Experience, Independent Game Developer | the first paragraph: "I design and build games. In the first three here I wrote the C# myself. In the last two an AI coding agent wrote the code."; a fifth item, "Sushi Parade (2026)" |
| Contact info | as it was |
