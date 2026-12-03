# SB-T12 itch.io page and README

**Model:** Opus, high effort. **Size:** 2 chats (SB-T20-Q14; was 1); 3 planned since chat 1 (SB-T12-Q13), 4 since chat 2 (Q18).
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
  - There was no `README.md` at the repo's root (written in chat 2). The app icon is `art/sprites/t10/app_icon.png` (a cut-out, no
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

Chats (SB-T20-Q14; since chat 1 three, SB-T12-Q13, the hand-over says what each holds): chat 1, the facts check, the questions, the zip, the page kit, the README, the texts and the
shot list; chat 2, after the user has recorded, uploaded and published: the live address, the live page measured,
the fresh read (the zip script changes) and the close. The cover, the screenshots and the page's look are picked on a sheet, never from a description (rule 8).

## Decisions

| Id | Decision |
|---|---|
| SB-T12-Q1 | **The tagline: "Serve every order before the sushi belt overflows."** (itch.io's short description, and under the README's title; rulebook content-047, a tagline says what it is in six to eight words). Not taken: "Tap the right plate before the belt overflows." (no sushi in it), "A one-tap sushi belt puzzle with hungry animals." (no goal). |
| SB-T12-Q2 | **The page's five screenshots, in this order:** level 1 with the logo, the frozen plates (level 9), the countdown with annoyed customers (level 6), the Win panel with x2 (level 3), the decor collection; picked on `docs/design/sb-t12-shots.png` (1, 5, 7, 8, 12), the user's own set. The recommendation had a busy level 8 first; the Shop was left out, since its made-up prices could read as real purchases. |
| SB-T12-Q3 | **The cover: A**, the logo and the chef beside a play screenshot as a tilted phone card (`docs/design/sb-t12-covers.png`). Not taken: B the cast, C the icon's chef: neither shows the game. |
| SB-T12-Q4 | **The app icon on indigo (B).** itch.io has no icon field: the icon stands at the top of the page's text and in the README. |
| SB-T12-Q5 | **The page's look: T1**, paper column on indigo with the wave tile behind, the banner picture in place of the title, a green button, the body font left as itch.io's (`docs/design/sb-t12-page-themes.png`, the phone-width sheet made after the user's three reference pages). Not taken: T2 night, T3 itch.io's default. |
| SB-T12-Q6 | **The README's cost line: days, chats and dollars first** ("Built in N days: N AI chats, $N at API prices"), the hours as a table under it, since the tool's hours are chat time with the user's waits in them and side-by-side chats counted twice. The user kept no count of their own. |
| SB-T12-Q7 | **No link to the setup repo: it stays private** ("a private library for me and my friends"). The README describes the setup instead (rules, profiles, skills, helpers), from what this repo's own files show. Criterion 9's link is therefore not met as written; the brief's address `iantutunaru/ai-agent-setup` never existed. |
| SB-T12-Q8 | **The licence line as on the user's Frogxel repo:** all rights reserved, here to read and play, not to reuse; third-party parts keep their own licences. Not taken: MIT for the code. |
| SB-T12-Q9 | **A short "Not tested yet" section in the README:** no first-time player watched, no Android phone, haptics never felt on a device, Safari's seven-day rule. |
| SB-T12-Q10 | **The video goes to YouTube (the user uploads it); the link fills itch.io's trailer field and the README**, and the README gets a short GIF cut from it. The user asked whether the assistant can record it: a test clip recorded from the build decides that (Q12). |
| SB-T12-Q11 | **No development log post on the page for now.** |
| SB-T12-Q12 | **The script records the video, with a tap mark at every tap** (chat 2; asked in chat 1 as an open question). `tools/page_video.mjs` lets the build record its own picture and sound in Chrome, played by a script; the user judges the finished cut before it is uploaded. Not taken: the user records the phone's screen (a real hand and phone in the picture, 30 to 60 minutes of the user's time); it stays open if the cut reads as fake. |
| SB-T12-Q13 | **Three chats, not two** (ticket rule 3): chat 1 went to the facts check, the user's eight reference pages, the question round, the zip check, the kit's pictures and the video test, and reached its planned size before the texts. Chat 2: the texts, the video, the upload checklist. Chat 3, after the user has published: the live address, the live page measured, the fresh read and the close. |
| SB-T12-Q14 | **Reopened by the user (Q18): the cut below was made and rejected on viewing.** The video's cut: the six scenes in shot-list order, hard cuts, the game's own sound and music, no captions, a 2 s end card with the logo and "Play free in your browser"** (the user answered "Q13" in the round; read as this question, the only one not otherwise named). Not taken: no end card; a caption per scene. |
| SB-T12-Q18 | **The trailer is redone after research; four chats** (the user, 2026-12-03, after watching chat 2's cut on the phone: "kind of insane with hard cuts and it's hard to understand what's going on"; "do some research first and then redo the trailer"). Q14 is open again; Q12 stands. Chat 3: the research, two or three cuts to watch, the pick, the round handed over. Chat 4, after the round: the live address, the first tap on the live page, the fresh read, the close (ticket rule 3). |
| SB-T12-Q15 | **The page's tags, in this order:** Casual, Cute, Food, Animals, Touch-Friendly, Sorting, Singleplayer, 2D; Short and Colorful as spares if the page takes ten (each tag's page on itch.io read on 2026-12-03, 461 to 457,173 games). Genre: Puzzle. Whether the AI disclosure's own tags count toward the ten: not known. |
| SB-T12-Q16 | **Release status Released; comments on; accessibility: Color-blind friendly and One button; average session A few minutes.** ("Interactive tutorial" left out: only levels 1 and 2 have the ring and the hand, chat 2's round check.) Color-blind friendly rests on rules section 2 (one colour and one silhouette per dish; worst pair 17.3 under simulation against a bar of 10). "Interactive tutorial" only if the code shows that levels 1 to 5 guide the first taps. The option names other than "In development" are from memory: the settings list marks them for the user to match on the edit page. |
| SB-T12-Q17 | **The README's author line:** "Built in N days by Ianis Tutunaru, with an AI coding agent writing the code and local AI models making the art and sound"; Credits name the user alone (design, direction, visual picks, playtesting); no contact links, as on the Frogxel README. |

## Handoff

Chat 2 done (2026-12-03). **The user watched the trailer and rejected it:** "kind of insane with hard cuts and it's
hard to understand what's going on"; research first, then a new trailer (Q14 reopened, Q18). Chat 3: the trailer.
The upload round (`docs/sessions/SB-T12-r1.md`) is written and **not handed over**; nothing is published.

**Settled:** SB-T12-Q1 to Q13, Q15 to Q18; Q12 stands (the script records). **Open:** Q14, the video's cut.
**Made and checked in chat 2:** `page/page-text.md`, `page/settings.md`, `README.md`, `page/readme/`,
`page/gameplay.gif`, `metrics.md` (64 chats), the final zip (`dist-itch/sushi-parade.zip`, from commit 1193f38; the
game's code is unchanged since be020e2), the video tools (`tools/page_video.mjs`, `tools/page_cut.py`).

**Left for chat 3, in this order:**

1. **Trailer research** (`docs/research/trailer.md`, every claim with its source and label). Done means this list
   is read, nothing more: (a) the trailers of the user's three reference itch.io pages (Facts); (b) the store
   videos of three to five conveyor-sort or hybrid-casual puzzle games, from the store page or the publisher's own
   channel; (c) Apple's app preview and Google Play's promo video guidance; (d) itch.io's creator docs on the
   trailer field; (e) the rulebook (`RB find video`, `RB find trailer`). For each video: length, number of cuts,
   seconds a shot, words on screen, a hand or pointer, what the first 3 s show, sound. An item is looked into only
   if its result could change the cut's structure, captions, pace or pointer. Keep a known-gaps list.
2. **Why the first cut failed**, as hypotheses to test against the research [I, chat 2's]: six different boards in
   27 s (levels 1, 4, 9, 6, 3 and Home), so the viewer reads a new board every 4 s; every scene starts mid-action;
   no words say the goal; the bot taps every 0.5 to 0.7 s; the tap mark shows for 0.3 s.
3. **Two or three cuts to watch**, then a question round on them (a look is decided on something seen): for
   example one unbroken take of an early level from the first tap to the win at a slower pace, then one beat of a
   blocker and one of the purchase. The tools: a scene's pace is `gap` in `SCENES` (`tools/page_video.mjs`), the cut
   list is `CUT` in `tools/page_cut.py` (`--cut <file.json>` for a trial); dissolves and captions are not built yet.
   The length check (20 to 30 s) stays. Send each draft with `SendUserFile`; the user watches on the phone.
4. **After the pick:** the README's GIF from the new cut; `page/README.md`, R2's row and the checklist's video
   line; then one more round check runs on the rows the trailer changes (run 1's six findings are fixed, the checklist's
   "Automatic" section), and the round is handed to the user. That ends chat 3.

**Chat 4, after the round:** as chat 2 planned for chat 3: the round's results, the names the user saw into
`page/settings.md`, the live address and the YouTube link into the README, Done when 7 off R9's screen recording,
`npm run usage -- --write` and the README's numbers, the fresh read (`git diff be020e2..HEAD` to the `checker`),
the close (criteria 7, 8, 9, 11 in a Result section; criterion 9's link is not met as written, Q7).

**Gotchas:**
- R1 asks the user to confirm three README lines on purpose: "the art and the music" (Q17 said "art and sound";
  the effects are Kenney's and scripted), "nothing was bought" (no purchase is recorded in the repo, which proves
  nothing), the paragraph on the private setup.
- The first cut's music was one level loop under all scenes; the clips are recorded with the music files blocked
  (`SB_NOMUSIC=1`). Clips with each scene's own music: `art/work/page/video`.
- `art/work/page/` is gitignored scratch (`video-nomusic/`, `cut-tmp/`). `page/sushi-parade-trailer.mp4` (not in
  git) is still the rejected cut.
- An https page cannot send to the PC: the live page's first tap comes from a screen recording (R9).
- A wait on a helper needs a real signal: chat 2's loop watched an empty file and ended after 10 s.
- The preview server (4173) is stopped at the end of chat 2; start `preview` from `.claude/launch.json` after
  `npm run build`.

**Start line:** **Model:** Opus, high effort (the user chose Fable for chats 1 and 2).
`Read docs/tickets/SB-T12-page-readme.md and do it.`

## Run log

### Chat 1 (2026-12-03, Fable 5.2, high effort)

- **Model:** the header asks for Opus; the user asked for Fable in the first message. One other chat had written in
  the checkout in the last 30 minutes (the start hook); the tree was clean, the last commit SB-T11's close.
- **Facts check** before the round: the corrections are in Facts (the setup repo's address, `metrics.md`, the draft's
  options, no README yet, the icon, BiRefNet, the game's shape). Licences read in the raw files:
  `docs/research/model-licences.md`.
- **The user's references:** five READMEs and three itch.io pages, each read in full (the raw README; the page's HTML
  and a full-length capture at 390 px wide); what they share is in Facts.
- **The zip (Done when 1):** `npm run zip:game`. `tools/zip_check.py` passed on today's build (every check of the play
  check true from `html/1234567/`), failed on a zip with its files under `game/` (no `index.html` at the root, exit
  1) and on one whose `index.html` asks by absolute path (the game never started, exit 1). Sizes: 2.594 MB raw (1.466
  gzip) before the first level, 4.386 MB raw in all, against SB-Q13's 3 and 5; the zip 4.621 MB, 20 files.
- **Screenshots:** `tools/page_shots.mjs`, twelve candidates, each `ok` by its own state check (the belt's count, a
  countdown, the Win panel); not shown to fail (no scene missed its moment). Sheets:
  `docs/design/sb-t12-shots.png`, `sb-t12-covers.png`, `sb-t12-page-themes.png` (redrawn at phone width after the
  user's three pages).
- **Question round:** Q1 to Q11, one round with the grilling skill; Q5 asked again on the new sheet. Q7's answer:
  the setup repo stays private.
- **The video test:** `tools/page_video.mjs order`: 11.8 s, H.264 in WebM from Chrome, 1080 x 1920, 614 frames (52.2 a
  second), sound mean -24.0 dB, peak -7.1 dB; one frame looked at. The fail case: `SB_SILENT=1` (Sound and Music
  off) gave peak -91.0 dB and exit 1.
- **`metrics.md`** rewritten by `npm run usage -- --write`: 63 chats, $532.69, wall 68.8 h (model 28.0, tools 10.5,
  user 22.6); the two replanning chats labelled `plan` in `tools/usage.mjs`.
- **Helper:** reader (the rulebook's entries for the page text): 104.0k tokens, 7 calls, 1.5 min; 44 entries with
  their statements, 14 looked at and left out. Not yet checked here: leads. Its command, for chat 2:
  `python -I "C:/Users/Admin/.claude/skills/web-rulebook/rb.py" show content-003 content-010 content-011 content-013
  content-014 content-015 content-017 content-019 content-020 content-021 content-022 content-033 content-034
  content-035 content-046 content-047 content-062 content-064 content-066 content-069 content-070 content-071
  content-073 content-078 content-082 content-091 content-092 content-113 content-114 content-116 content-119
  content-171 content-180 content-216 content-251 navigation-020 navigation-088 navigation-090 navigation-091
  navigation-096 type-056 type-220 persuasion-165 trust-009`. Only content-047 was printed in this chat.
- **Not done in this chat** (its plan had them): the page text, the settings list, the README, the shot list or the
  video, the writing check, the upload checklist. Peak context: about 350k tokens (the size hook said 339k at the
  video test).

### Chat 2 (2026-12-03, Fable 5.2, high effort)

- **Model:** the header asks for Opus; the user asked for Fable in the first message. Two other chats had written
  in the checkout in the last 30 minutes (the start hook); the tree was clean, the last commit chat 1's.
- **Question round** (one, with the grilling skill): Q12 and Q14 to Q17. The user's "Q13 - I agree" was read as Q14.
  Looked up for it: each tag's page on itch.io, the two itch.io names in `docs/sessions/SB-T04-r5.md`, rules
  section 2 for the colour-blind mark, the user's Frogxel README for the author line.
- **The video (Done when 3):** the six scenes recorded twice by `tools/page_video.mjs`, each `ok`: with music (7.4
  to 18.9 s, 50 to 57 frames a second, peak about -6 dB) and with the music files blocked (`SB_NOMUSIC=1`, `loop
  none` in all six; `SB_NOMUSIC=noblock` on `purchase`: `loop home`, exit 1). The blocker scene now runs 16 s, to
  the frost's crack at about 12.8 s. Cut points picked on strips of one and two frames a second. `tools/page_cut.py`:
  29.1 s (4.2, 4.0, 4.2, 4.8, 5.0, 4.9 s and the 2 s card), 16 tap marks, 17.2 MB; a 35 s cut fails with exit 1. The
  mark was redrawn once (too pale on the belt's cream). The GIF: 6 s of level 4, 300 px, 15 frames a second, 2.59 MB.
  Why one loop under the cut: with hard cuts each scene's own music would jump every 4 to 5 s.
- **The page text** (`web-text`): the reader's 44 entries printed here by `RB show`. Behind it: content-003, 010,
  011, 013, 014, 015, 017, 019, 020, 021, 033, 034, 035, 046, 047, 062, 064, 066, 070, 071, 073, 078, 082, 091, 113,
  114, 116, 171, 180, 216, 251, navigation-020, 088, 090, 091, 096, type-056, persuasion-165, trust-009. Bent:
  type-220 (practice), no dash at all, the shared writing rule, ranges written with "to"; content-119 (practice),
  the text does not say who the game is for, which the tags and the pictures carry. Does not apply: content-022
  (the headings are plain labels, content-019), content-092. For the user: content-069, the proofread (R1).
  About 230 words; every claim checked against `docs/design/rules.md` (the mock-up's "you lose a star" and "three
  Hard ones" hold: three strikes, levels 10, 15, 20).
- **The settings list:** the names read on the edit page, on itch.io's own pages and from memory are marked as
  such; itch.io's browse page holds the accessibility, session and input names (read 2026-12-03); the release
  status names were not found there.
- **The README:** after the Frogxel README's order. Numbers from `metrics.md` (`npm run usage -- --write`: 64
  chats, $542.34, wall 69.1 h: model 28.3, tools 10.5, user 22.6; 19 tickets, $27.43 a ticket), `git rev-list
  --count` (220 before this chat), 30 round files, 137 tests. Corrected against SB-T11's table while writing: the
  frame-rate row (Home 59.8, not 60) and the frame row (itch.io's frame beside the frame from another site).
  Phaser's link goes to its GitHub repo (phaser.io answers curl with 403).
- **Checks:** `check_text.py` 0 issues on the four texts (1 issue on a line with a dash); `audit_text.py` passive 6
  to 7%, reading ease 71 to 84, the average sentence 10 to 12 words (lists and tables); `tools/readme_links.py` 29
  links, none missing (3 missing on a made-up file, heading and anchor); no e-mail address or secret link in the
  tracked files (the search finds both in a test file); `npm test` 137 passed, `npm run typecheck` clean;
  `npm run zip:game` on 1193f38 passed (sha256 `a6274bac...71b0f6`); `node tools/play_check.mjs` on the preview of that build: every check true, no page error.
- **Helper:** round-checker: run 1 on the round's checklist: 153k tokens, 59 tool calls, 6.6 min; 6 findings, all 6 true and fixed in this chat (the x2 detour in R6 and R7, the old save on itch.io, the history search before the push, "Interactive tutorial" dropped, 45 photos and 2 icons, the YouTube description's address); its summary is in the checklist's Automatic section.
- **The user's verdict on the video** (sent to the phone): rejected, Q18; the round was therefore not handed over.
- **A wait that proved nothing:** the loop meant to wait for the round check watched its record file, which was
  empty and never written, and ended after 10 s; its result was not used.
- **Not done in this chat:** the new trailer, the round (the user's), the live address, Done when 7, the fresh
  read, the close. Peak context: about 355k tokens (the size hook said 351k at the user's verdict and 360k at the round check's report; the chat was then summarized, so its true peak is not known).
