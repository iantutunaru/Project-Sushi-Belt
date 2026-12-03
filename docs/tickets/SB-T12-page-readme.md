# SB-T12 itch.io page and README

**Model:** Opus, high effort. **Size:** 2 chats (SB-T20-Q14; was 1).
**Depends on:** SB-T11 (the release check passed), SB-T05 (the usage tool). **Settles:** criteria 8 and 9: a
store-style itch.io page, published by the user, and the README of the public repo.

## Goal

Prepare everything the page and the repo show a hiring reviewer, so the user only uploads, records and
publishes. The assistant publishes nothing (`AGENTS.md`, Safety).

## Facts this ticket rests on

- itch.io: the rules in `docs/research/itchio-html5.md`; the option names and what the draft upload showed in
  `docs/sessions/SB-T04-r5.md` (on the iPhone the game fills the browser window; itch.io's fullscreen button does
  nothing there).
- `tools/itch_zip.py` (`npm run zip:itch`) zips the spikes; `python tools/itch_zip.py game`, after `npm run build`,
  zips the game to `dist-itch/sushi-parade.zip` (SB-T11, used for the draft). Since chat 1: `npm run zip:game` builds,
  zips, prints the sizes and plays the zip from a nested folder (`tools/zip_check.py`).
- **Corrected by chat 1's facts check (2026-12-03):**
  - `iantutunaru/ai-agent-setup`, the address the brief and criterion 9 name, does not exist. The setup repo is
    `iantutunaru/Agent-Setup` (`gh repo view`, and the remote of the local clone); it is private, and so is this
    repo (`iantutunaru/Project-Sushi-Belt`). Both must be public before a reviewer gets a link: the user's step.
  - `metrics.md` was last written after SB-T06 (8 chats, $69.76). `npm run usage` on 2026-12-03: 63 chats, $523.77,
    wall time 68.4 h (model 27.8, tools 10.4, user 22.5); two chats carry no ticket id (`93f5e022`, `03c2e3e6`).
  - The draft's embed options are in SB-T11 chat 1's hand-over, which the closed ticket no longer holds
    (`git show 2d6a402:docs/tickets/SB-T11-portal-release-check.md`): in page 405 x 720, Mobile friendly,
    orientation Portrait, Fullscreen button, no auto-start, no SharedArrayBuffer; AI disclosure Yes (Graphics,
    Sounds, Code); project id 5503853.
  - There is no `README.md` at the repo's root yet. The app icon is `art/sprites/t10/app_icon.png` (a cut-out, no
    ground); itch.io's edit page has no icon field, so the icon goes into the page's text and the README.
  - BiRefNet's licence: MIT (`LICENSE` of `github.com/ZhengPeng7/BiRefNet` and the model card's `license: mit`,
    both read 2026-12-03); now in `docs/research/model-licences.md` with ACE-Step 1.5 and the text encoder.
  - The game's design is 540 x 960 (9:16): a taller window, such as an iPhone's 390 x 844, shows dark bands above
    and below the board, so the kit's screenshots are taken at 360 x 640 at 3x (1080 x 1920).
- **From SB-T11** (`closed/SB-T11-portal-release-check.md`):
  - The draft project exists: `iantutunaru.itch.io/sushi-parade`, Draft, with the embed options SB-T11's
    hand-over lists (SB-T11-Q4); SB-T12 fills it in and the user publishes it. Its secret link is never committed.
  - **The draft holds an old build:** the zip of commit 88d977a, from before the smoothing fix (SB-T11-Q10: the game
    asks for no smoothing, and the mock ad holds 60 frames a second on the iPhone instead of 45, round t11r4). Upload
    a build of the final commit before publishing (`npm run build`, `python tools/itch_zip.py game`). The frame rate was
    measured on the local server only, never on the itch.io page.
  - **The save in Safari:** progress survives in Safari inside itch.io's frame after closing the tab and after
    closing Safari (round t11r1, R6, iPhone 13). Not tested: Safari's 7-day rule, which deletes a site's storage
    after seven days of Safari use without a visit (`docs/research/itchio-html5.md`), so the page text says progress
    is kept in the browser and may be lost after a long break.
  - **No watched first-play test** (SB-T11-Q7): the friends and family who get the final link are asked two
    questions, written in SB-T11's Result; the page goes live without first-time players having been watched.
  - The README's "what I would test next" draft: SB-T11's Result (the A/B on the Win panel's x2, SB-T11-Q2 and Q5,
    run by link: the build does not split visitors itself; the next test, a mock paid continue).
  - No Android phone was at hand (SB-T11-Q1): the user sends the published link to a tester with an Android phone
    before a recruiter gets it; haptics are untested on a device.
- **The user's reference pages and READMEs (given in chat 1, 2026-12-03), and what they share:**
  - READMEs (`iantutunaru/Frogxel3D_HTML`, `Anuken/Mindustry`, `4ian/GDevelop`, `pixijs/pixijs`,
    `mattpocock/skills`; each raw README read): a logo or banner picture first, one line saying what it is, the
    play or install link at once, a row of links, a large picture, tables for "where things are", long parts
    folded away, credits and licence last. Frogxel adds a line of numbers and a "Built with AI" section.
  - itch.io pages at phone width (`the-balthazar.itch.io/sternly-worded-adventures`,
    `jasonholtdigital.itch.io/mythic-gme-digital`, `shroomychrist-studios.itch.io/bloodmoney-requiem-android`;
    each page's HTML and a phone-width capture read): a banner image in place of the text title, then the button,
    the trailer, the screenshots as a strip, then the text; the theme in the game's own colours with a background
    image; the body font left readable; a short description of 4 to 8 words; the two games' texts 217 and 239
    words (a hook, two to four short paragraphs, a picture strip inside the text, a list of what is in it, a note
    on what it needs); Genre, Tags, Average session, Inputs and Accessibility filled in.
- Hours and cost: `metrics.md`, written by `npm run usage -- --write`.
- Credits: the art credits list `art/references/CREDITS.md` (written by `tools/credits.py` from `photos.json`: the
  CC BY authors, the two food-icon packs, the CC0 sources as thanks; SB-T10); BiRefNet's licence (the cut-out
  model) is not yet recorded in `docs/research/model-licences.md`; the audio credits: `art/audio/CREDITS.md`
  (SB-T09-Q7: Kenney's CC0 packs, the sounds made for the game, the two loops made with ACE-Step 1.5, MIT; ACE-Step
  is not yet in `model-licences.md` either, its licence is in `docs/research/audio-sources.md`); the AI models and
  their licences (`docs/research/model-licences.md`, SB-Q11).
- Sound (SB-T09 Done when 4): the README says there are no haptics on the iPhone (iOS browsers have no vibration,
  SB-T04); where a browser can vibrate, a served dish buzzes briefly and the countdown's start buzzes twice, with
  Haptics on in Settings. The music loads after the first level's download (SB-Q13).
- From earlier tickets: the path to about 100 levels (SB-T14: `closed/SB-T14-blockers-levels.md`, Result chat 2,
  item 8; still holds after chat 4), the "what I would test next" text and whether
  saves survive on Safari (SB-T11), the app icon (SB-T10), the logo (SB-T17-Q53).
- The README's parts (criterion 9 and the brief's "Repo"): pitch, play link, how AI was used, hours and cost, a
  link to `iantutunaru/ai-agent-setup`, each AI model with its licence, the art pipeline beside the code
  workflow, a note that bought assets are not in git.
- Safety: the publisher is never named; the reason given is "a portfolio game for a hybrid-casual publisher
  role".

## Done when

1. **The game's zip:** the production build zipped by one command, opened and played from a nested folder as
   itch.io serves it, its size against SB-Q13.
2. **The page kit** in one folder of the repo: the app icon, the cover image at itch.io's size, 3 to 5
   screenshots at phone size taken from the build, the page text (what the game is, how to play, credits, how AI
   was used), and the list of itch.io settings to choose, by their names on the edit page.
3. **The video, 20 to 30 s:** a shot list (the first tap, a full order, a blocker, a near fail, a win, a
   purchase); the user records the phone's screen with sound; cut to length with a tool the user has.
4. **The README:** the parts listed above, "built in N hours, $X of AI" from `metrics.md`, the level-scaling
   path, the A/B note, screenshots, the credits.
5. **Every text checked** with the `writing-check` skill (no em or en dashes, plain words) and read once by the
   user for the publisher's name and anything private.
6. **The user uploads a draft**, checks it on the phone and the PC from a checklist (loads, plays, sound, a save
   after a revisit, leaving the page), then publishes. The live address goes into the README; the user pushes.
7. **The live page measured once:** time to the first tap on the iPhone from itch.io's own address.
8. **Close** by the ticket rules; SB-T13 ready.

## The question round covers

- The page's one-line description (the tagline: rulebook content-047, a tagline states the value; none written yet,
  `docs/design/sb-t17-layout-check.md`). The name is settled: "Sushi Parade" on screen, in the README and on the
  page; the docs keep "Sushi Belt" as the working title (SB-T17-Q50, Q51). The logo is SB-T17's
  (`art/sprites/t17/logo.png`, Q53), not SB-T10's.
- Which screenshots, and their order.
- Page colours and layout options itch.io offers, from the user's own look at the edit page.

## User steps

- Record the video on the phone.
- Upload the draft, check it, publish; push the repo.

Rounds: at most two in a chat (ticket rule 8).

Chats (SB-T20-Q14): chat 1, the facts check, the questions, the zip, the page kit, the README, the texts and the
shot list; chat 2, after the user has recorded, uploaded and published: the live address, the live page measured,
the fresh read (the zip script changes) and the close. The cover, the screenshots and the page's look are picked on a sheet, never from a description (rule 8).

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
