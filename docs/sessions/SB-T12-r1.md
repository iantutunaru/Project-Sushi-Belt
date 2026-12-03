# SB-T12 round 1: read, upload, check, publish (~60 min)

**Not handed over yet (2026-12-03).** The user watched the trailer before the round and rejected it (SB-T12-Q18):
it is redone in chat 3, and R2, R4 and the video's line under "Automatic" are rewritten for the new cut before
this round starts.

**Why.** Everything the page and the repo show is ready: the game's zip, the page kit in `page/`, the README. This
round is the part only you can do: read the texts once, put the repo and the video online, fill the itch.io page,
check the game on it, and publish. The itch.io draft still holds an old build from before the last fix, so the new
zip replaces it. One round is expected; a failed row gets a fix and a second, shorter round.

**Where to start.** The PC, in a browser where you are signed in to GitHub, YouTube and itch.io. The files are in
`E:\Documents\Claude\Games for CV\Project Sushi Belt`: the texts and pictures in `page\`, the game's zip at
`dist-itch\sushi-parade.zip` (4.6 MB, built from commit 1193f38). For the phone rows: the iPhone, in a browser
where you are signed in to itch.io.

**What this round changes, and how each change is undone.** Every step here is yours; the assistant uploads and
publishes nothing.

| Change | Undo |
|---|---|
| The repo is pushed and made public (its whole history: code, tickets, session notes, `metrics.md`) | GitHub, the repo's Settings, "Change repository visibility", back to Private |
| The trailer is on YouTube | delete the video in YouTube Studio |
| The itch.io draft gets the new zip, its texts, pictures and theme | the fields can be changed back; the old zip is rebuilt from commit 88d977a if ever wanted |
| The itch.io page is Public | "Visibility & access" back to Draft |

Button and menu names on GitHub, YouTube and itch.io are written from memory where `page/settings.md` does not
mark them as seen; if one reads differently, take the closest and say which in R5.

## Rows

| Row | Where | What to do | Bring back |
|---|---|---|---|
| R1 | The PC, this repo's folder | Read `README.md` and `page\page-text.md` once, top to bottom (in the app's file pane, or any Markdown preview). Look for the publisher's name, anything private, and any fact you know to be wrong. Three lines to check on purpose: "Built in 4 days by Ianis Tutunaru" with "the art and the music" (the sound effects are Kenney's and scripted, so the line says music, not sound); "nothing was bought" under Credits; the paragraph "The setup behind it" | `pass`, or each line to change |
| R2 | The PC | Play `page\sushi-parade-trailer.mp4` with sound (it was also sent to you in the chat). It is 29 s: the first tap, an order, the frozen plate, the countdown, a win, a purchase, the end card. A white ring marks each tap, and one music track runs under all of it | `pass` if you would show it, or what to change |
| R3 | GitHub | First push: run the command under this table. Then on `github.com/iantutunaru/Project-Sushi-Belt`: **Settings**, down to **Danger Zone**, **Change repository visibility**, **Public**. Open the repo's front page in a private window (not signed in) | `pass` if the README shows its banner, the moving GIF and three screenshots. The play link leads nowhere until R8: expected |
| R4 | YouTube | Upload `page\sushi-parade-trailer.mp4` with the title and description from `page\settings.md`, "YouTube"; not made for kids; Unlisted or Public | the video's link |
| R5 | itch.io, Dashboard, **Sushi Parade**, **Edit game** | Fill the page from `page\settings.md`, top to bottom: delete the old upload and add `dist-itch\sushi-parade.zip`, the fields, the description from `page\page-text.md` with its two pictures, the cover, the five screenshots in order, the YouTube link from R4, the Metadata tab. **Save** with visibility still **Draft**. Then **View page**, **Edit theme**: the colours, `banner.png` and `background-tile.png` from the settings list's theme table; save the theme | Any field whose name or options differed from the list, and one screenshot of the whole draft page, named `SB-T12-r1-R5-page.png` |
| R6 | The PC, the draft page | Click **Run game**. Play level 1 and level 2 with the sound on. Then reload the page and click **Run game** again | `pass` if the game played with sound and music, and after the reload it opened level 3 (the number beside the Pause button), not level 1 with the logo; else what happened |
| R7 | The iPhone, the draft page (from your itch.io dashboard, or the edit page's **Secret URL**) | Tap **Run game**, play one level with the sound on (the ring switch on the side set to ring). Close the tab, open the page again, **Run game**. Then leave the game with the browser's back | `pass` if it played with sound, came back on the next level (the number beside the Pause button) instead of level 1 with the logo, and back returned to the page; else what happened |
| R8 | itch.io, the edit page | **Visibility & access**: **Public**, **Save**. In a private window on the PC open `https://iantutunaru.itch.io/sushi-parade` | `pass` if the page shows with its banner and colours, the trailer plays and **Run game** starts the game; and the address, if it differs |
| R9 | The iPhone, a **private tab**, after R8 | Start a screen recording (Control Centre). Type `iantutunaru.itch.io/sushi-parade` into the private tab, tap **Run game**, and tap a plate as soon as you see one you can tap. Close the tab. Do the same once more in a new private tab. Stop the recording | the recording, named `SB-T12-r1-R9-first-tap.mp4` (the next chat reads the time from the load to your first tap off its frames, twice) |
| R10 | Anywhere | | Anything odd |

The push, in a terminal in the repo's folder:

```powershell
git push origin main
```

**Reply** in one line, for example: `R1 pass · R2 pass · R3 pass · R4 https://youtu.be/... · R5 "Release status" has
no Released, took ... · R6 pass · R7 pass · R8 pass · R9 clip sent · R10 none`. If R1 or R2 needs a change, say so
before going on: the texts and the video are fixed first, then the rest follows.

**After the round, no reply needed.** Send the page's link to friends and family with the two questions at the
end of `page\page-text.md`, and to a tester with an Android phone before a recruiter gets it (SB-T11-Q1, Q7).

## Automatic (done before the round)

On commit 1193f38 (the game's code unchanged since SB-T11's close, be020e2):

- **The zip:** `npm run zip:game`: the build, `dist-itch/sushi-parade.zip` (4,621,276 bytes, 20 files, sha256
  `a6274bac...71b0f6`), the size report (2.594 MB before the first level, 1.792 MB behind play), and
  `tools/zip_check.py`: itch.io's rules hold and the zip plays from a nested folder, every check of the play check
  true. Its fail cases were run in chat 1 (a zip without `index.html` at its root, one that asks by absolute path:
  exit 1 each).
- **The video:** `tools/page_cut.py`: 29.1 s, 1080 x 1920, 1,746 frames (60 a second), sound mean -23.1 dB, peak
  -5.0 dB. Passing case: this cut. Failing case: a 35 s cut, exit 1. The clips under it: six scenes recorded with
  the music files blocked, each `ok` with no loop playing; the same demand without the block fails (`loop home`,
  exit 1). Looked at: one frame a second of the whole video, the frame 0.1 s after a tap in each scene (the mark
  sits where the plate was tapped), a close-up of the mark's two steps, the end card.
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
- **Round check:** run 1 was started in chat 2 and had not reported when this was written; its findings go here before the round is handed over.
