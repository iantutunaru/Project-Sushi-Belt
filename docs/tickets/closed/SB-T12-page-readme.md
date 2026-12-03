# SB-T12 itch.io page and README

**Model:** Opus, high effort. **Size:** 2 chats (SB-T20-Q14; was 1); 3 planned since chat 1 (SB-T12-Q13), 4 since chat 2 (Q18), 5 since chat 4 (the history rewrite, Q22), 6 since chat 5 (GitHub kept the old history, the YouTube channel pulled in by the user, the fresh read's findings; R9 is still the user's). **Ran 6.**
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
    (`git show a7d730e:docs/tickets/SB-T11-portal-release-check.md`): in page 405 x 720, Mobile friendly,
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
  - **The draft holds an old build:** the zip of commit 658193f, from before the smoothing fix (SB-T11-Q10: the game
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
  model) is recorded in `docs/research/model-licences.md` since chat 1; the audio credits: `art/audio/CREDITS.md`
  (SB-T09-Q7: Kenney's CC0 packs, the sounds made for the game, the two loops made with ACE-Step 1.5, MIT; ACE-Step
  is in `model-licences.md` too since chat 1, its licence also in `docs/research/audio-sources.md`); the AI models and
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
| SB-T12-Q14 | **Replaced by Q19.** Reopened by the user (Q18): the cut below was made and rejected on viewing. The video's cut: the six scenes in shot-list order, hard cuts, the game's own sound and music, no captions, a 2 s end card with the logo and "Play free in your browser"** (the user answered "Q13" in the round; read as this question, the only one not otherwise named). Not taken: no end card; a caption per scene. |
| SB-T12-Q18 | **The trailer is redone after research; four chats** (the user, 2026-12-03, after watching chat 2's cut on the phone: "kind of insane with hard cuts and it's hard to understand what's going on"; "do some research first and then redo the trailer"). Q14 is open again; Q12 stands. Chat 3: the research, two or three cuts to watch, the pick, the round handed over. Chat 4, after the round: the live address, the first tap on the live page, the fresh read, the close (ticket rule 3). |
| SB-T12-Q15 | **The page's tags, in this order:** Casual, Cute, Food, Animals, Touch-Friendly, Sorting, Singleplayer, 2D; Short and Colorful as spares if the page takes ten (each tag's page on itch.io read on 2026-12-03, 461 to 457,173 games). Genre: Puzzle. Whether the AI disclosure's own tags count toward the ten: not known. |
| SB-T12-Q16 | **Release status Released; comments on; accessibility: Color-blind friendly and One button; average session A few minutes.** ("Interactive tutorial" left out: only levels 1 and 2 have the ring and the hand, chat 2's round check.) Color-blind friendly rests on rules section 2 (one colour and one silhouette per dish; worst pair 17.3 under simulation against a bar of 10). "Interactive tutorial" only if the code shows that levels 1 to 5 guide the first taps. The option names other than "In development" are from memory: the settings list marks them for the user to match on the edit page. |
| SB-T12-Q17 | **The README's author line:** "Built in N days by Ianis Tutunaru, with an AI coding agent writing the code and local AI models making the art and sound"; Credits name the user alone (design, direction, visual picks, playtesting); no contact links, as on the Frogxel README. The README says "the art and the music", not "sound": the sound effects are Kenney's and a script's (R1; the fresh read's finding 8). |
| SB-T12-Q19 | **The trailer's cut: three parts with a line each** (draft B of three watched on 2026-12-03; the user: "Agree with both"): level 5 played, "Tap a plate to serve the customer who ordered it"; the countdown on level 6, "Clear the belt before it overflows"; a curtain bought in the Collection, "Win coins and decorate your restaurant"; the parts joined by dissolves, the game's paw travelling from tap to tap at a tap every 1.2 s in the first part, the end card, one level loop under all of it; 24.4 s. Why: it is the only draft that shows the pressure and the coins and decor, which a reviewer for a hybrid-casual role looks for; each part stays 6.5 to 9 s and says what it shows. Not taken: A, level 5 in one unbroken take (how four of six store videos of the genre are made, `docs/research/trailer.md`; it shows neither the countdown nor the decor). The lines are drawn into the picture, which bends content-223 (practice): they cannot be switched off or translated. |
| SB-T12-Q20 | **The trailer's frame: wide, 1920 x 1080**, the game's tall picture in the middle, the logo and the cast on the left, the part's line on the right. Why: itch.io's player is a 16:9 box and all 62 YouTube trailers found on 121 mobile game pages there are wide (`tools/itch_trailer_boxes.py`); the words stand beside the board, not over it. Not taken: C, tall 1080 x 1920 (it fills an upright phone in full screen; in the box it would stand between two bars). The game's picture is the same size in the box either way. The README's GIF stays tall. |
| SB-T12-Q21 | **The page's screenshots in the Sidebar** (the theme's LAYOUT, Screenshots; chat 4, picked on `docs/design/sb-t12-shots-placement.png`, A). Why: with the game embedded, itch.io's "Auto" hides them on the PC, and a reviewer on a PC would see none; Sidebar shows all five, in order, beside the text. Not taken: B, Auto (hidden). Saved on the draft and read back after a reload. |
| SB-T12-Q22 | **The publisher's name is taken out of the whole history, which is rewritten** (chat 4). R3's search found it in two commits (30 Nov and 1 Dec; no commit message), in three lines of two research files that are still there: a link to the publisher's own blog post, a claim citing them, and their name in a list of five publishers. Every commit since 30 Nov is rewritten with `git-filter-repo` (MIT), the old history kept as a bundle outside the repo, the commit ids the docs quote updated in one commit, and the user force-pushes the private repo before making it public. Not taken: one fresh public commit (the commit trail is lost); today's files only (the old commits keep the name, against `AGENTS.md`, Safety). |
| SB-T12-Q23 | **The three lines keep their findings, with the source withheld** (chat 4): the link becomes "a hybrid-casual publisher's blog post on difficulty in hybrid puzzles", noted as withheld under the naming rule; the list becomes "five hybrid-casual publishers". Not taken: dropping the claims that rest on that post (one of them is about 100 levels for a first release). |
| SB-T12-Q24 | **The rewritten history goes to a new GitHub repo; the old one is renamed and stays private** (chat 5). After the user's force push GitHub still served the old commits: its Activity page listed the force push with the old tip, and both old research files came back from GitHub by that id. Made public like that, anyone could have opened them. The old repo is now `Project-Sushi-Belt-old` (private, nothing deleted; the user deletes it when they like), the new `Project-Sushi-Belt` holds only the rewritten history and is public under the same address. Not taken: deleting and recreating (cannot be undone), public as it was (the name reachable). The user's "publish Git" covered the assistant's push and the switch to Public in chat 5. |
| SB-T12-Q25 | **The YouTube channel keeps the user's name, "Ianis Tutunaru"** (the user asked whether to pick another). The channel's job is the portfolio: the CV, the itch.io page and the README carry that name. A studio name is for an audience of players across several games; YouTube allows the change later. |
| SB-T12-Q26 | **The trailer is Public and is the channel's trailer for new visitors** (the Home tab switched on, a "Channel trailer" section added). Not taken: Unlisted (the channel would stay empty). |
| SB-T12-Q27 | **The channel banner: A, the game** (the logo between the fox and the tanuki, the rest of the cast on a computer's width; `docs/design/sb-t12-channel-banners.png`, `page/youtube/channel-banner.png`). YouTube prints the name under the banner, so B (name, line, logo) would say it twice; B's layout is for when a second game ships. Not taken: C, the cast alone. |
| SB-T12-Q28 | **The trailer's thumbnail: 1, serving** (`docs/design/sb-t12-video-thumbs.png`). YouTube takes an uploaded thumbnail only from an account with a verified phone number ("To add custom thumbnails, verify your phone number"), which is the user's step; set instead: YouTube's own first frame, the same scene (the paw on a plate, the same line). The exact picked frame is `page/youtube/trailer-thumbnail.jpg`, for after the user verifies. Not taken: 2 the countdown, 3 the end card. |
| SB-T12-Q29 | **The channel's About text and links as drafted**: two short paragraphs (who, how the games are built, Sushi Parade free in the browser); links "Play Sushi Parade" (the itch.io page) and "Source code" (the repo); no contact email. The text is in `page/settings.md`, "YouTube". |
| SB-T12-Q30 | **The itch.io display name is "Ianis Tutunaru"** (was "Ianon"), so the page, the README and the CV carry one name; the address `iantutunaru.itch.io` stays. It signs all the user's itch.io projects. |
| SB-T12-Q31 | **The itch.io profile's text as drafted in chat 6** (`page/settings.md`, "The itch.io profile"): who, how the games are built (Unity and C#, now the browser with AI), Sushi Parade as the newest, the tech line, the GitHub and YouTube links. It keeps the old text's facts (Cyprus, Unity, C#, Java) and drops its call for feedback and collabs. |
| SB-T12-Q32 | **The profile's look: B, Paper** (`docs/design/sb-t12-profile-looks.png`): background `#f3e8d0`, text `#1b1d2a`, links `#b3261e`, the game page's reading colours. A profile has one background colour and no text column, so the game page's T1 cannot be copied. Not taken: A, Indigo (the two older games' dark covers sink into it); C, as it was (white, no banner). The editor also offers a background picture, which none of the seven profiles read before the round used; not used with Paper. |
| SB-T12-Q33 | **The profile's banner: "maker-tall"**: the name, the line "Games built with AI", the Sushi Parade logo and three of the cast, with a free band on top. With a banner itch.io hides the name's heading, and on a phone its Follow button lies over a banner's top right (223 x 26 at 10 px, measured on a live profile), hence the name in the picture and the band. The user agreed to the recommendation, which kept the line "only if it is how you want the whole profile read"; read by the assistant as the line kept, as drawn on the sheet. Not taken: the same without the band; the game's logo and cast alone. |
| SB-T12-Q34 | **The profile's layout: Grid** (was Sidebar): on a computer the three games stand in one row under the text. |
| SB-T12-Q35 | **The profile's links: GitHub and YouTube, no contact email**, as on the README and the channel. Account settings have no YouTube field, so that link is in the text. |
| SB-T12-Q36 | **The old history is deleted from this PC's git store** (`git reflog expire --expire=now --all`, `git gc --prune=now`), after `git bundle verify` passed on the backup bundle, now the only copy. |
| SB-T12-Q37 | **The assistant pushes `main` once, after the close** (the user's OK in chat 6's round). |
| SB-T12-Q38 | **The user's two asks at the end of chat 6 become ticket SB-T22**, which SB-T13 now waits for (ticket rule 3): the GitHub and LinkedIn profiles, and the trailer's YouTube description researched and rewritten ("it's very short right now and reads as AI"). Both came after the quiet zone's edge (312k at the last count), and the description needs research, drafts and the user's pick, so neither was squeezed into the close. |

## Result

Closed on 2026-12-03 (chat 6). Everything a reviewer sees is public and was checked signed out.

- **Criterion 8, a store-style page: met.** `https://iantutunaru.itch.io/sushi-parade`: the icon in the text, the
  cover, five screenshots, the 24 s trailer (`https://youtu.be/qg6dI57UkxM`), the theme T1; public since 3
  December and the first result for its title. On the live page, from Run game to a board that can be tapped:
  1.1 s and 0.6 s on the iPhone (Done when 7, the run log, chat 5).
- **Criterion 9, the README: met but for one link.** Pitch, play link, trailer, how AI was used, the days, chats,
  dollars and hours from `metrics.md`, each AI model with its licence, the art pipeline beside the code workflow,
  the note on bought assets. Not met as written: the link to the setup repo, which stays private (Q7); the
  README describes the setup instead.
- **Criterion 7, "what I would test next": met**, in the README (the A/B on the Win panel's x2 and its metric;
  next a mock paid continue; SB-T11's Result).
- **Criterion 11, the path to about 100 levels: met**, in the README (SB-T14's Result).
- **Pulled in by the user beyond the Done when:** the YouTube channel (Q25 to Q29), the itch.io profile (Q31 to
  Q35), the history rewritten without the publisher's name and moved to a new repo (Q22 to Q24, Q36).
- **Not tested, said in the README (Q9):** no first-time player watched, no Android phone, haptics on a device,
  Safari's seven-day rule.
- **The numbers at the close** (`npm run usage -- --write`, chat 6 still running): 68 chats, $609.20, 72.3 h of
  chat time; this ticket: 6 chats against 2 planned (the trailer redone after research, the history rewrite, the
  channel and the profile).

## Handoff

Closed in chat 6 (2026-12-03). Nothing is left for a chat of this ticket.

**Waiting on the user (none of it blocks SB-T13):**
- Send the page's link to friends and family with the two questions at the end of `page/page-text.md`, and to a
  tester with an Android phone before a recruiter gets it (SB-T11-Q1, Q7).
- When they like: delete `iantutunaru/Project-Sushi-Belt-old` (private, the old history) and the bundle
  `E:\Documents\Claude\Games for CV\Sushi-Belt-history-before-rewrite-2026-12-03.bundle`, since Q36 the only
  copy of the old history on this PC.

**Asked by the user at the end of chat 6, now ticket SB-T22 (Q38):** the GitHub and LinkedIn profiles, and the
trailer's YouTube description researched and rewritten. SB-T13 waits for it.

**For SB-T13:** run `npm run usage -- --write` again for the final numbers (chat 6 was still running at its
last run) and bring the README's numbers line, cost table and hours sentence in line. The capture tools' fixed
ports: the note in the tickets index.

**Start line:** **Model:** Opus, high effort.
`Read docs/tickets/closed/SB-T22-profiles-trailer-text.md and do it.`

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
  `npm run zip:game` on b8a89cc passed (sha256 `a6274bac...71b0f6`); `node tools/play_check.mjs` on the preview of that build: every check true, no page error.
- **Helper:** round-checker: run 1 on the round's checklist: 153k tokens, 59 tool calls, 6.6 min; 6 findings, all 6 true and fixed in this chat (the x2 detour in R6 and R7, the old save on itch.io, the history search before the push, "Interactive tutorial" dropped, 45 photos and 2 icons, the YouTube description's address); its summary is in the checklist's Automatic section.
- **The user's verdict on the video** (sent to the phone): rejected, Q18; the round was therefore not handed over.
- **A wait that proved nothing:** the loop meant to wait for the round check watched its record file, which was
  empty and never written, and ended after 10 s; its result was not used.
- **Not done in this chat:** the new trailer, the round (the user's), the live address, Done when 7, the fresh
  read, the close. Peak context: about 355k tokens (the size hook said 351k at the user's verdict and 360k at the round check's report; the chat was then summarized, so its true peak is not known).

### Chat 3 (2026-12-03, Fable 5.2, high effort)

- **Model:** the header asks for Opus; the user asked for Fable in the first message. One other chat had written in
  the checkout in the last 30 minutes (the start hook); the tree was clean, the last commit chat 2's.
- **The research** (`docs/research/trailer.md`, the hand-over's finite list): six App Store previews of five sort
  puzzles measured from their streams by `tools/trailer_probe.py` (28 to 30 s each; four of six one unbroken take of
  one level, five of six with a hand always on screen, none with words of its own, one end card, three silent);
  Apple's and Google Play's video advice read on their pages; itch.io's trailer box is 16:9 and all 62 YouTube
  trailers on 121 mobile game pages are wide (`tools/itch_trailer_boxes.py`); the three reference pages hold no
  trailer to learn from (a 116 minute stream, a 60 s app video, none); the rulebook's entries (`RB find video` 29,
  `RB find trailer` none). Chat 2's five hypotheses against it: the file's section 6.
- **The probe's proofs:** on the rejected cut it finds the five cuts and the card (4.2, 8.2, 12.4, 17.2, 22.2, 27.1 s)
  and three of the game's own panel changes; on an unbroken clip (`blocker.mp4`) none; a missing file exits 1.
  **A wrong number went to the user first:** the first run read only 4 s of each stream and gave "0 to 1 cuts in
  30 s", said in a progress note and corrected in the next; the probe now fails when a read stops short (it then
  failed on all six until it read the MP4 file itself). The tall-or-wide test also passed its fail case at first
  (YouTube's oEmbed answers 200 x 113 for a tall video by its watch address): by the `/shorts/` address two known
  tall videos come back tall and two wide ones wide, and the 62 were read again.
- **The cut tool** (`tools/page_cut.py`, rewritten): named cuts or a JSON file; parts joined by 0.4 s dissolves; a
  wide or a tall frame; the game's paw (`art/sprites/t10/paw.png`) gliding from tap to tap and pressing, with the
  ring; a caption a part; the end card; one loop under all. `take5` in `tools/page_video.mjs`: level 5 whole at a
  tap every 1.2 s, recorded without music (`ok`, 18.4 s, 11 taps, loop none).
- **Three drafts** sent to the user (`SendUserFile`): A one take, wide, 20.4 s; B three parts with a line each,
  wide, 24.4 s; C the take, tall, 20.4 s; each `ok` by the tool. One round with the grilling skill: Q19 (B) and Q20
  (wide), the user: "Agree with both".
- **The final cut:** `python tools/page_cut.py art/work/page/video-nomusic page --gif`: 24.4 s, 1920 x 1080, 1,464
  frames, sound mean -23.8 dB, peak -4.4 dB, 11.8 MB; the GIF 2.75 MB (level 5, six seconds, five taps). A 38 s cut
  and an unknown cut name exit 1. Looked at: the probe's sheet of the whole (one hard cut, at 20.33 s, the
  Collection closing), close frames of the paw before a tap, the ring, the three lines, the countdown, the curtain
  bought, the end card.
- **Texts:** the README's GIF alt text and comment, `page/README.md`, the checklist's note, R2, R4 and video line.
  `check_text.py` 0 issues on the four texts; `tools/readme_links.py` 29 links, 0 missing. No game code changed:
  `npm test` and the typecheck were not rerun.
- **Helper:** round-checker, run 2 on what the trailer changes: 159k tokens, 54 tool calls, 9.1 min; 6 findings, 6
  true, 6 fixed, none passed on or dropped. The first is a fault in the picked cut: a clip's sound track holds no
  samples while the game is silent and `atrim,asetpts` closed the gaps up, so the effects ran ahead of the
  picture and ended at 12.9 s of 24.4 (the three drafts the user watched had it; chat 2's rejected cut, made by the
  same lines, most likely too [I, not measured]). Checked here on the parts (take5: 7.07 s of sound under 8.90 s of picture), fixed in
  `segment()` (`aresample=async=1:first_pts=0,apad`), with a check of each part's sound length (unfilled: exit 1;
  filled: passes) and the cut made again; a sound now rises 0.37 to 0.40 s after each of level 5's first five taps
  and 0.13 to 0.16 s after the purchase's. R2 tells the user and asks them to listen. The rest: Q19 and Q20
  logged, checks not shown to fail marked in the checklist, two stale lines, a file size. Its summary: the
  checklist's Automatic section. Left to the user's eye: three logos at once in the dissolve into the end card.
- **Not measured:** the store videos' tap pace; Mythic GME's cuts (a script in the hidden browser pane did not
  finish); whether itch.io reshapes its box for a tall video. In the research file's Known gaps.
- **Not done in this chat:** the round (the user's), the live address, Done when 7, the fresh read, the close. The
  size hook said 331k tokens while the hand-over was written.

### Chat 4 (2026-12-03, Opus 5.5, high effort)

- **The user's OK:** "you have my permission to use my Chrome to do the itch and github pages". The round's
  reply did not come first; the assistant filled the itch.io draft (R5) itself, in Chrome, and saved it as a Draft.
- **The zip, rebuilt on f0058aa:** `npm run zip:game`: 4.621 MB, 20 files, the play check from a nested folder
  passed; the same 20 files byte for byte as chat 2's zip (only the zip's dates differ).
- **The itch.io draft, filled and saved (still Draft):** the new zip uploaded and played in the browser (itch.io
  dropped the old upload itself); tagline; Pricing No payments (the draft had "$0 or donate"); Orientation
  Portrait (the draft had Default); genre Puzzle; the ten tags; the description from `page/page-text.md` with its
  five headings, two pictures and two links; the cover; the five screenshots in order; Classification (inputs,
  A few minutes, English, Color-blind friendly, One button); External links: Source code; the theme T1 (colours,
  banner, background tile). Each field read back after a reload. The names seen: `page/settings.md`, marked
  [filled]. Not filled: the trailer (no YouTube link yet), "Statement of AI usage (optional)" (a box the list did
  not know; left empty).
- **Found:** with the game embedded, the theme's Screenshots "Auto" hides the five screenshots on the PC. Sidebar
  shows them beside the text: `docs/design/sb-t12-shots-placement.png`; the user picked Sidebar (Q21), saved.
- **Played on the draft (PC, Chrome):** Run game opened level 1 with the ring; one tap served the tanuki and the
  next customer sat down. Sound not judged (R6 stays the user's).
- **GitHub:** still private, 10 commits not pushed. Not made public: R1's read and R3's search for the publisher's
  name (only the user knows it) come first.
- **R3's search found the publisher's name** in two commits (30 Nov, 1 Dec), three lines of two research files
  still there; the assistant's own search for the name's spellings found the same three. Q22 and Q23: the old
  history saved as a bundle outside the repo (`Sushi-Belt-history-before-rewrite-2026-12-03.bundle`, 203 MB, in
  the folder above the repo, never to be pushed), `git-filter-repo` 2.47.0 (MIT) with three replacements and a
  catch-all, 228 commits kept. Proof: on the rewritten repo the searches of today's files, of every commit's changes,
  of every message and of every file in every commit find nothing; on the backup the same searches find the two
  commits and two files. The trees differ in those three lines only. The 56 commit ids quoted in 30 files were
  mapped to the new ones from filter-repo's commit map (each a word that is the prefix of exactly one rewritten
  commit; a second run finds none left); `npm test` 137 passed, the typecheck clean. The remote `origin` was
  removed by the tool and added again; the user force-pushes.

### Chat 5 (2026-12-03, Fable 5.2, high effort)

- **Model:** the header asks for Opus; the user asked for Fable in the first message. One other chat had written in
  the checkout in the last 30 minutes (the start hook); the tree was clean, the last commit chat 4's.
- **The user's reply and OKs:** "all tests pass" (R1, R2, R6, R7; R3's push was the user's force push); "you have
  my permission to upload the video to my YouTube channel and publish Git and Itch"; "can you also
  beautify/finish setting up my YouTube channel?" (work pulled into the ticket by the user; the size raised to 6).
- **The push checked:** GitHub's `main` was the rewritten 1862586, an ancestor of local `main`. **But GitHub still
  served the old history:** its activity list showed the force push with the old tip be020e2, and the API gave
  back that commit, the first rewritten one's old twin, and both old research files at the old tip (their blob
  ids equal the local old ones, not the rewritten ones). GitHub's help page on removing data says Support only
  helps where the data cannot be made harmless otherwise. Q24: the old repo renamed `Project-Sushi-Belt-old`
  (private), a new `Project-Sushi-Belt` created (a new repo id), `main` pushed, then Public. Checked on the new
  repo: its tip equals local `main`; its activity is one branch creation; the two old commit ids give "No commit
  found" (422) by the API and 404 signed out, while a rewritten commit gives 200 and the old repo still finds the
  old tip; signed out the front page shows the banner, the GIF, three screenshots, the play and trailer links;
  the old repo's address gives 404 signed out.
- **The trailer on YouTube** (`https://youtu.be/qg6dI57UkxM`): the 11.8 MB file went in as two parts joined in the
  page, sent on only when its sha256 matched the file's; title and description from `page/settings.md`, not made
  for kids, no paid promotion, "No" to the altered-content question (it asks about realistic footage), category
  Gaming; Unlisted first, Public after Q26. Signed out, YouTube's oEmbed answers 200 with the title; a made-up id
  400. The thumbnail: Q28 (the served picture equals YouTube's frame 1, difference 0.0; frames 2 and 3: 13.3, 18.4).
- **The itch.io page published** with the trailer's address; read back after a reload. Signed out: 200, the title,
  the banner, the trailer's iframe, Run game, five screenshots, no draft notice; a made-up address 404. The
  display name changed (Q30). The user's link to itch.io's indexing page, read in this chat: the page meets its
  conditions and is the first result for "Sushi Parade", signed out.
- **The YouTube channel** (found: name, handle and picture set; no banner, description, links or videos):
  `tools/channel_kit.py` drew three banners and three thumbnail frames and their sheets; the safe-area check
  failed the first layout and fails its fail case (`check`: exit 1). One round with the grilling skill, Q24 to
  Q30, all as recommended. Set and published: banner A, the About text, two links, the Home tab with the trailer.
  Signed out the channel page holds the banner, the text, both links and the trailer's player.
- **The README:** the trailer link (a text link and the GIF), the numbers from `npm run usage -- --write` (67
  chats, $593.23, wall 71.4 h: model 29.7, tools 11.1, user 22.9; $30.11 a ticket), 232 commits, 31 rounds.
- **Helper:** checker, the fresh read of `git diff 4b35c29..12eca51`: 164.4k tokens, 43 tool calls, 6.1 min; 16
  findings, no publisher name anywhere. 12 true and fixed here: (2) `page_cut.py` passed a part that ends past
  its clip; the helper expected a short picture, the run showed a frozen last frame under padded silence, so the
  fix compares the part's end with the clip's length (9.0 to 19.5 s of an 18.3 s clip: exit 1; the page's cut
  again: ok); (3) `page_kit.py readme` took every PNG in `page/screenshots` (now the five numbered; a stray PNG:
  still 5) and `page/README.md` did not say the picks are copied by hand; (4) the README said the style model's
  training set used two icon packs: `art/pipeline/seed_jobs.py` and `SOURCES.md` show five icons of one, the other
  a look reference (README, `credits.py`, `CREDITS.md`); (5) `readme_links.py` passed a wrong-case path on
  Windows (now MISSING, exit 1; the right one passes); (6) the alt text "counts down from five" against the
  rule's 6; (7) 30 rounds, 31 files; (8) Q17's wording; (10) time limits ended in a traceback; (11) `zip_check.py`
  without node (exit 2 now, run with node off the PATH); (14) the cut's fixed seconds, said in `page/README.md`;
  (15) two stale lines in this ticket's facts; (16) a link's label. 1 true and left for chat 6: (1)
  `page_video.mjs` prints `ok` without asking whether the scene reached its moment. 3 not checked here, left
  for chat 6: (9), (12), (13). None dropped, none passed on to the user.
- **Checks:** `npm test` 137 passed, the typecheck clean, `check_text.py` 0 issues on the README,
  `readme_links.py` 29 links none missing, `zip_check.py` PASSED.
- **Not done in this chat:** Done when 7 (R9 is the user's), finding 1 and the three unchecked ones, the local
  `git gc`, the close. Peak context: not known exactly; the size hook (330k) had not spoken when the hand-over was
  written.
- **After the hand-over, the user's reply:** the channel, the page and the repo "all look good"; the phone number
  added on YouTube, the selfie check pending (up to 24 hours); R9's recording in Downloads; "can we also update
  my itch profile?" (to chat 6, the hand-over's step 1; the size hook said 331k).
- **Done when 7, the live page's first tap** (R9: `SB-T12-r1-R9-first-tap.MP4`, 58.0 s, 1170 x 2532, 60 frames
  a second, an iPhone in private tabs; `tools/trailer_probe.py` for the sheet, then a frame every 0.1 s around
  the moments, `docs/sessions/SB-T12-shots/SB-T12-r1-R9-moments.png`; read to 0.1 s). Load 1 (the recording
  starts on the open page): Run game tapped at 0.9 s, the game's first picture at 2.0 s, the first plate leaves
  its ring at 5.7 s: **1.1 s from Run game to a board that can be tapped, 4.8 s to the user's first tap** (the
  user looked at the board for about 3.5 s). Load 2 (a new private tab; the address entered at about 31.2 s,
  the page shown at 32.0 to 32.2 s): Run game at 33.2 s, the first picture at 33.8 s, the plate leaves at
  34.7 s: **0.6 s to the board, 1.5 s to the first tap; about 3.5 s from the address to the first tap.** Both
  loads show the logo over level 1, so each was a first visit for the save; the second board came faster,
  so the browser most likely still held the files [I, not measured]. The recording stays out of git: its
  frames between the loads show the browser's own suggestions.

### Chat 6 (2026-12-03, Fable 5.2, high effort)

- **Model:** the header asks for Opus; the user asked for Fable in the first message. One other chat had written
  in the checkout in the last 30 minutes (the start hook); the tree was clean, the last commit chat 5's.
- **The itch.io profile as found:** the old text, a GitHub link, white default colours, the layout Sidebar and
  no banner (chat 5's hand-over said it had one: the page's banner box was empty, height 0). What a profile's
  theme can change, read off `static.itch.io/user.css` and seven public profiles before the round: one background
  colour, text and link colours, the font, a banner shown whole at the window's width and at most its own size
  (with one, the name's heading is hidden), the layout column or grid. The editor itself, read in Chrome after
  the round, adds: a background picture, the banner's Size (Fixed width, Full width), the font's size, B. Radius,
  and an order and a Hide for each project.
- **The sheet** `docs/design/sb-t12-profile-looks.png` (`tools/profile_kit.py`): the live profile page with each
  option's colours, layout, banner and text swapped in, drawn by headless Chrome at a computer's and a phone's
  width. Its checks: pass (A 41% background and 339 link pixels, B 33% and 279, C 50% and 666); `check`, A's
  page holds C's colours: exit 1; `check-blank`, B's frames show no page: 0% and 0, exit 1.
- **One round with the grilling skill:** Q31 to Q37 and the OK for Chrome, all as recommended. The draft text:
  `check_text.py` 0 issues.
- **Set in the user's Chrome.** Account settings: the text through Redactor's `code.set` and then `code.sync`
  (after `code.set` alone the form still held the old text); "Profile updated"; read back after a reload. The
  theme editor is a React panel: the colours typed into their fields; the selects set through the native value
  setter with a change event (a plain form fill was put back); the banner's file input caught at its `click()`
  and given the file. After a banner is uploaded a Size select appears, so a select is found by its options,
  not by its place: the first try set the wrong one, put right before saving. Saved; after a reload the page
  has Grid, the banner at 1920 x 620, the three colours, no name heading. Signed out
  (`curl`): the new page passes nine marks (colours, grid, banner and its picture, the new text, the YouTube
  link, the old text gone); the page saved before the change fails all nine. The YouTube handle's address
  answers 200, a made-up one 404.
- **The thumbnail (Q28):** YouTube had verified the account: Studio took `page/youtube/trailer-thumbnail.jpg`
  ("Changes saved"; the uploader sits behind the thumbnail's Options menu, its file input given the file
  directly). From outside: the served 1280 x 720 picture differs from the pick by 0.8 (frame 2: 13.6, frame 3:
  47.3; mean per channel at 320 x 180) and its ETag is a timestamp of the minute of the upload.
- **The first read's open findings** (commit 2dfe5a2): (1) fixed: `page_video.mjs` fails a scene that never
  reached its moment (`take5`, `purchase`: ok; `SB_SHORT=1`: "until won not reached", "until warning not
  reached", exit 1). (9) measured, partly false: a crash leaves no Chrome here (13 processes during a run, 0
  after), but it left the scratch profile folder (9 after 9 runs; 0 after the fix) and a traceback; both tools
  now stop Chrome's tree and remove the profile at exit, say so when the game does not start (a dead address:
  video exit 2, shots MISS exit 1) and give every message to Chrome a 30 s limit (`SB_SEND_LIMIT_MS=1`: "Chrome
  did not answer Page.enable within 1 ms", exit 1). The fixed ports stay: the index's note. (12), (13) fixed:
  the two docstrings; `itch_trailer_boxes.py` looks at its limit before the browse pages too (`SB_LIMIT_S=0`
  stops before the first request).
- **Helper:** checker, the second read of `git diff 12eca51..HEAD`: 114.8k tokens, 19 tool calls, 4.2 min; 11
  findings, no publisher name anywhere. 9 true and fixed (commit 62492b2): (1) a wait or play cut short by the
  scene's limit was no miss (`SB_LIMIT_MS=6000` on `purchase`: "the 6 s limit cut a wait short", exit 1); (2),
  (3) the sheet's check could pass on frames that drew nothing, and the swaps did not ask whether they changed
  anything (the checks above); (4) a Chrome that cannot be started ended in a traceback and exit 1
  (`SB_CHROME=C:/nope.exe`: a line and exit 2, both tools); (5) `purchase` never asked whether the curtain was
  bought (now the save must hold it; `SB_POOR=1`, 0 coins: "decor:curtain:0 not owned", exit 1); (6) the usage
  example of `page_shots.mjs` named `page/screenshots`; (7) `art/references/SOURCES.md` said both packs were in
  the seed set, against its own line 75; (8) `>=` and what the 20 s covers; (9) Ctrl+C skipped the cleanup. 1
  true, replaced with this hand-over: (10) the hand-over's "a banner". 1 true and passed to the user: (11)
  itch.io's Follow button over the banner on a phone, checked on a live profile, which became the banner
  "maker-tall" (Q33). None dropped. The fixes are tools' checks with their fail cases run; no third read.
- **The old commits (Q36):** the bundle verified ("records a complete history ... is okay"); before, an old
  commit of `.git/filter-repo/commit-map` was found and 650 objects were unreachable; after, that commit is
  not found, its rewritten twin is, 0 unreachable.
- **Numbers:** `npm run usage -- --write`: 68 chats, $609.20, wall 72.3 h (model 30.1, tools 11.4, user 23.2),
  $30.95 a ticket; the README's numbers line, cost table and hours sentence follow it.
- **Checks:** `npm test` 137 passed, the typecheck clean; `check_text.py`, `readme_links.py` and `handoff-size`
  as the closing commit's message gives them.
- **Outside the ticket:** the capture tools' fixed ports (a note in the index); the user's two asks during the
  close, the GitHub and LinkedIn profiles and the trailer's description, written up as ticket SB-T22 (Q38).
- **Peak context:** 312k at the usage run before the close's edits (`metrics.md`, row e7fc6527); the size hook
  (330k) spoke at 335k during the close's edits.
