# SB-T12 round 1: read, upload, check, publish (~60 min)

**Handed over on 2026-12-03 (chat 3).** The first trailer was rejected and redone after research (SB-T12-Q18):
you picked the new cut, three parts with a line each in a wide frame (Q19, Q20). R2 and the video's line under
"Automatic" are written for it.

**Why.** Everything the page and the repo show is ready: the game's zip, the page kit in `page/`, the README. This
round is the part only you can do: read the texts once, put the repo and the video online, fill the itch.io page,
check the game on it, and publish. The itch.io draft still holds an old build from before the last fix, so the new
zip replaces it. One round is expected; a failed row gets a fix and a second, shorter round.

**Where to start.** The PC, in a browser where you are signed in to GitHub, YouTube and itch.io. The files are in
`E:\Documents\Claude\Games for CV\Project Sushi Belt`: the texts and pictures in `page\`, the game's zip at
`dist-itch\sushi-parade.zip` (4.6 MB, built from commit b8a89cc). For the phone rows: the iPhone, in a browser
where you are signed in to itch.io.

**What this round changes, and how each change is undone.** Every step here is yours; the assistant uploads and
publishes nothing.

| Change | Undo |
|---|---|
| The repo is pushed and made public (its whole history: code, tickets, session notes, `metrics.md`) | GitHub, the repo's Settings, "Change repository visibility", back to Private |
| The trailer is on YouTube | delete the video in YouTube Studio |
| The itch.io draft gets the new zip, its texts, pictures and theme | the fields can be changed back; the old zip is rebuilt from commit 658193f if ever wanted |
| The itch.io page is Public | "Visibility & access" back to Draft |

Button and menu names on GitHub, YouTube and itch.io are written from memory where `page/settings.md` does not
mark them as seen; if one reads differently, take the closest and say which in R5.

## Rows

| Row | Where | What to do | Bring back |
|---|---|---|---|
| R1 | The PC, this repo's folder | Read `README.md` and `page\page-text.md` once, top to bottom (in the app's file pane, or any Markdown preview). Look for the publisher's name, anything private, and any fact you know to be wrong. Three lines to check on purpose: "Built in 4 days by Ianis Tutunaru" with "the art and the music" (the sound effects are Kenney's and scripted, so the line says music, not sound); "nothing was bought" under Credits; the paragraph "The setup behind it" | `pass`, or each line to change |
| R2 | The PC | Play `page\sushi-parade-trailer.mp4` once with sound. It is the cut you picked in the chat (draft B): 24 s, wide, three parts with a line each (serving, the countdown, a decoration bought), the game's paw at every tap, then the end card. **Its sound is new:** in the drafts you watched, the tap and serve sounds ran ahead of the picture and stopped after 13 s (found by the round check after your pick); they now sit on their taps. Listen for that. One thing for your eye: as the last part dissolves into the end card, three logos show at once for under half a second | `pass` if the sounds sit on the taps and you would show it, or what to change |
| R3 | GitHub | First search the whole history for the publisher's name: run the two search commands under this table with the name in place of `NAME` (only you know it; do not send it to the chat). Both must print nothing. Then push: the third command. Then on `github.com/iantutunaru/Project-Sushi-Belt`: **Settings**, down to **Danger Zone**, **Change repository visibility**, **Public**. Open the repo's front page in a private window (not signed in) | `pass` if both searches printed nothing and the README shows its banner, the moving GIF and three screenshots. The play link leads nowhere until R8: expected. If a search prints a commit, stop before the push and say so |
| R4 | YouTube | Upload `page\sushi-parade-trailer.mp4` (about 12 MB, a wide video) with the title and description from `page\settings.md`, "YouTube"; not made for kids; Unlisted or Public | the video's link |
| R5 | itch.io, Dashboard, **Sushi Parade**, **Edit game** | Fill the page from `page\settings.md`, top to bottom: delete the old upload and add `dist-itch\sushi-parade.zip`, the fields, the description from `page\page-text.md` with its two pictures, the cover, the five screenshots in order, the YouTube link from R4, the Metadata tab. **Save** with visibility still **Draft**. Then **View page**, **Edit theme**: the colours, `banner.png` and `background-tile.png` from the settings list's theme table; save the theme | Any field whose name or options differed from the list, and one screenshot of the whole draft page, named `SB-T12-r1-R5-page.png` |
| R6 | The PC, the draft page | Click **Run game**. The game may open on a later level or on Home, from an earlier round's save: play on from there. Win two levels with the sound on. When the second Win panel shows, read the level number beside the Pause button and tap nothing on the panel (no Next, no x2). Reload the page and click **Run game** again | `pass` if the game played with sound and music, and after the reload it opened the level after the one you just won; else what happened |
| R7 | The iPhone, the draft page (from your itch.io dashboard, or the edit page's **Secret URL**) | Tap **Run game**. It may open on level 2 or on Home with **Level 2**, the save of round t11r1: play on from there. Win one level with the sound on (the ring switch on the side set to ring). When the Win panel shows, read the level number beside the Pause button and tap nothing on the panel. Close the tab, open the page again, **Run game**. Then leave the game with the browser's back | `pass` if it played with sound, came back on the level after the one you just won, and back returned to the page; else what happened |
| R8 | itch.io, the edit page | **Visibility & access**: **Public**, **Save**. In a private window on the PC open `https://iantutunaru.itch.io/sushi-parade` | `pass` if the page shows with its banner and colours, the trailer plays and **Run game** starts the game; and the address, if it differs |
| R9 | The iPhone, a **private tab**, after R8 | Start a screen recording (Control Centre). Type `iantutunaru.itch.io/sushi-parade` into the private tab, tap **Run game**, and tap a plate as soon as you see one you can tap. Close the tab. Do the same once more in a new private tab (if the second one does not show the logo over level 1, say so). Stop the recording | the recording, named `SB-T12-r1-R9-first-tap.mp4` (the next chat reads the time from the load to your first tap off its frames, twice) |
| R10 | Anywhere | | Anything odd |

The two searches (every commit's changes, then every commit's message), then the push, in a terminal in the repo's
folder:

```powershell
git log --all --oneline -i -G "NAME"
```

```powershell
git log --all --oneline -i --grep="NAME"
```

```powershell
git push origin main
```

**Reply** in one line, for example: `R1 pass · R2 pass · R3 pass · R4 https://youtu.be/... · R5 "Release status" has
no Released, took ... · R6 pass · R7 pass · R8 pass · R9 clip sent · R10 none`. If R1 or R2 needs a change, say so
before going on: the texts and the video are fixed first, then the rest follows.

**After the round, no reply needed.** Send the page's link to friends and family with the two questions at the
end of `page\page-text.md`, and to a tester with an Android phone before a recruiter gets it (SB-T11-Q1, Q7).

## Automatic (done before the round)

On commit b8a89cc (the game's code unchanged since SB-T11's close, 4b35c29):

- **The zip:** `npm run zip:game`: the build, `dist-itch/sushi-parade.zip` (4,621,276 bytes, 20 files, sha256
  `a6274bac...71b0f6`), the size report (2.594 MB before the first level, 1.792 MB behind play), and
  `tools/zip_check.py`: itch.io's rules hold and the zip plays from a nested folder, every check of the play check
  true. Its fail cases were run in chat 1 (a zip without `index.html` at its root, one that asks by absolute path:
  exit 1 each).
- **The video** (redone in chat 3, on the same code): `python tools/page_cut.py art/work/page/video-nomusic page --gif`:
  24.4 s, 1920 x 1080, 1,464 frames (60 a second), sound mean -23.7 dB, peak -4.7 dB; the README's GIF 2.75 MB.
  Checks shown to fail: the length (a 38 s cut, exit 1), the cut's name (an unknown one, exit 1), each part's
  sound as long as its picture (with the gaps of a clip's sound left unfilled, `SB_NOFILL=1`: "take5: the part's
  sound lasts 7.07 s under 8.90 s of picture", exit 1; filled: 8.90, 7.60 and 6.50 s, the pictures' lengths).
  Not shown to fail: the frame's size, the 60 frames a second, "has sound" (the music alone passes it) and the
  GIF under 5 MB. Sound against picture in the parts: a sound rises 0.37 to 0.40 s after each of the first five
  taps of level 5 and 0.13 to 0.16 s after each of the purchase's four; under the countdown's taps, half a second
  apart, the sounds overlap and a rise cannot be told. The clips under it: three scenes recorded with the music
  files blocked, each `ok` with no loop playing (the same demand without the block failed in chat 2: `loop home`,
  exit 1). Looked at: two frames a second of the whole video (`tools/trailer_probe.py`: no hard cut between the
  parts, one at the Collection's close, which is the game's own), and close frames of the paw on a plate before
  a tap, the ring after it, each of the three lines, the countdown, the curtain bought, the end card. Why this
  cut: `docs/research/trailer.md`.
- **The texts:** `check_text.py` on `README.md`, `page/page-text.md`, `page/settings.md`, `page/README.md`: 0
  issues (a line with a dash: 1 issue, exit 1). `audit_text.py`: passive 6%, 6% and 7%, reading ease 73, 84 and
  71; the average sentence is 10 to 12 words, under the 15 to 20 target, since most lines are list items and table
  cells. `tools/readme_links.py`: 29 links into the repo, none missing (a made-up file, heading and repo anchor:
  3 missing, exit 1); the 4 outside addresses that are not this repo or the page answer 200.
- **Every claim of the page text and the README** was checked against its source: the rules (`docs/design/rules.md`),
  the level table (Hard levels 10, 15, 20), SB-T11's criteria table, `metrics.md`, the licence research, the two
  credits files. Not checkable from the repo: "nothing was bought" (R1 asks you).
- **Private things in the tracked files:** no e-mail address, no secret itch.io link (a search of every tracked
  file; it finds both in a test line). The publisher's name cannot be searched for here: R1.
- **The tag and option names:** each of the ten tags has its page on itch.io (461 to 457,173 games); "Color-blind
  friendly", "One button", "Interactive tutorial", "A few minutes", "Mouse", "Touchscreen" and "Smartphone" stand in
  itch.io's own browse filters, read on 2026-12-03.
- `npm test` 137 passed, `npm run typecheck` clean, `node tools/play_check.mjs` on the preview of this build:
  every check true, no failed check, no page error (exit 0).
- **The history search of R3:** `git log --all --oneline -i -G "tanuki"` prints 17 commits and with a made-up word
  none; `--grep="zip check"` prints commits and with a made-up word none.
- **Round check (round-checker), run 1** (153k tokens, 59 tool calls, 6.6 min; the R6, R7 and R9 states walked
  headless on the preview build): 6 findings, each checked here and fixed in chat 2. (1) R6 and R7: taking x2 on
  level 2's Win panel and then Next goes to Home (the first purchase's detour, 45 coins), so a correct game would
  have read as a fail: the rows now reload while the Win panel shows. (2) R7: itch.io keeps the save of round
  t11r1 (level 2 in Safari), so the game does not open on level 1: the rows say so and judge from the level just
  won. (3) R3: the push publishes the whole history while R1 reads two files: R3 now starts with a search of the
  history for the publisher's name, run by the user. (4) `page/settings.md`: "Interactive tutorial" dropped, only
  levels 1 and 2 have the ring and the hand (`src/data/levels.ts`), which SB-T12-Q16's condition does not cover.
  (5) README: 47 references, 45 photos and 2 icons. (6) R4: the YouTube description now holds the page's address.
  Cannot tell from here: GitHub's, YouTube's and itch.io's own screens and names (R3 to R5), whether "Edit theme"
  shows on a draft, whether back leaves itch.io's full window on the iPhone (R7), whether two private tabs share
  storage (R9: the second load would then not be a first visit). Confirmed: the zip byte for byte against `dist/`,
  every picture's size, the video's scenes, marks, end card and sound in every second (the first cut), every number in the README
  and the page text against its source, no company named, no secret link or e-mail in the history. 
- **Round check (round-checker), run 2** (chat 3, on what the new trailer changes; 159k tokens, 54 tool calls, 9.1 min):
  6 findings, each checked here, all true and fixed. (1) The trailer's sound: a clip's sound track has no samples
  while the game is silent, and the cut closed those gaps up, so the effects ran ahead of the picture (7.1 s of
  sound under 8.9 s of picture in the first part) and stopped at 12.9 s; the cut now fills the gaps, checks every
  part's sound against its picture, and was made again. (2) Q19 and Q20 were cited before they were logged: now
  in the ticket. (3) The video line named checks not shown to fail: marked. (4) A README comment said chat 3
  for the live address: chat 4. (5) Run 1's "sound in every second" was the first cut's: said so. (6) R4's file
  size: "about 12 MB". Confirmed on the picture, which the sound fix does not change: the three lines spelled
  right and inside the right panel; at all 20 taps the paw's fingertip on the plate or button tapped, with the
  ring; no black frame or jump at the dissolves; the music to the end without a gap or a click; the GIF (6.0 s,
  level 5, five taps). Cannot tell from here: whether you heard the sound's fault on the phone; the publisher's
  name (R3). The recut's sound was not checked by a second helper: R2 asks you to listen.

## Results (2026-12-03)

The user's reply, in SB-T12's chat 5: "all tests pass" (R1, R2, R6 and R7), with the OK for the assistant to
upload the trailer and to publish the repo and the page.

| Row | Result |
|---|---|
| R1, R2 | pass (the user) |
| R3 | the user force-pushed the rewritten history (chat 4 had found the name by R3's search). GitHub still served the old commits, so the history went to a new repo, public since chat 5 (SB-T12-Q24) |
| R4 | done by the assistant: `https://youtu.be/qg6dI57UkxM`, Public (SB-T12-Q26) |
| R5 | done by the assistant in chat 4 |
| R6, R7 | pass (the user) |
| R8 | done by the assistant: Public; signed out the page answers with its title, banner, the trailer's player, Run game and five screenshots |
| R9 | the recording received (58 s, two loads). From Run game to a board that can be tapped: 1.1 s and 0.6 s; to the user's first tap: 4.8 s and 1.5 s; both loads showed the logo over level 1. The moments: `SB-T12-shots/SB-T12-r1-R9-moments.png`; the numbers: SB-T12's run log, chat 5 |
| R10 | "channel, page and repo all look good" |
