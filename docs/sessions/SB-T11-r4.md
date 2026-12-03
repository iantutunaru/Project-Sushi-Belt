# SB-T11 round 4: the fix on every screen (~8 min)

**Why.** Round 3 found why the frame rate fell to 45 during the mock ad: the game asked the browser for a smoothed
drawing surface (like MSAA in Unity's Quality settings), a library default nobody chose. With it off, the ad held 60
on your iPhone at its full 3x density and you saw nothing worse on level 1, Home and the Shop. The game now asks for
no smoothing by default (SB-T11-Q10). This round confirms it as the game ships: a whole level (level 9), the mock ad,
and a look at the screens round 3 did not show (the Fail and Win panels, the Collection, Settings). One link at the
end turns the smoothing back on for the ad only, so the fix is measured both ways on the phone. This is the fix's
third and last round.

**Where to start.** The PC is on with this chat's server running: the game on port **4173** (the production build of
commit 5506913). iPhone on the home Wi-Fi, in **Chrome** (links tapped in the chat open in Chrome). The small line at
the bottom left of the game reads `t11r4 · L9 · ...`. One write, yours to ignore: each win adds coins to the save of
the 4173 test site (used only by rounds); nothing is bought.

| Row | Where | Bring back |
|---|---|---|
| R1 | **Level 9 and the Fail panel (the game as it ships):** open [link 1](http://192.168.10.18:4173/?round=t11r4&level=9) (`192.168.10.18:4173/?round=t11r4&level=9`). Before your first tap, look at the plates, the frozen plate, the customers' order bubbles, the belt's edges and the coin number at the top right (no hurry: the clock starts at your first tap). Then tap **one** plate and stop tapping: after about 25 s the belt has overflowed three times and the Fail panel shows (a red cross, **Retry**, **Continue** and a round house button). Look at the panel | Jagged edges, stair-step lines or anything less sharp than you are used to: no, or where? |
| R2 | **Level 9 played through, the Win panel and the ad:** tap **Retry** (not Continue). Play level 9 to its end at your normal pace. If you lose, tap **Retry** and play it again: this row needs a win. On the Win panel, look at it, then tap the small **x2** button under **Next**. A dark screen counts down from 5: wait, then tap **Close**. **Count slowly to fifteen.** The small line at the bottom left then says `sent` and `frames` with numbers | The Win panel and the ad's dark screen: jagged or less sharp, no or where? If the line says `NOT SENT`, say so |
| R3 | **Home, the Shop, the Collection, Settings:** tap the round **house** button at the Win panel's top-right corner. On Home, look at the wall, the decorations you bought in round 1, the dashed outlines of the empty decoration spots, the big **Level** button and the bottom bar. Tap **Shop** (bottom bar): the pack rows and their prices; close it with the red **×**. Tap **Collection** (bottom bar): the **Dishes** tab, then the **Decor** tab; close it. Tap the **gear** at the top left (Settings): the four switches and **Reset progress** (do not tap it); close it. Stay about five seconds | Jagged or less sharp anywhere, no or where? |
| R4 | **The ad with smoothing back on (the old way, for comparison):** open [link 2](http://192.168.10.18:4173/?round=t11r4&level=1&aa=1) (`192.168.10.18:4173/?round=t11r4&level=1&aa=1`). Play level 1 to the win, tap **x2** under **Next**, wait for the countdown, tap **Close**, **count slowly to fifteen** | Done? (`NOT SENT`, if the line says so) |
| R5 | Anywhere | Anything odd? |

Reply in one line, for example: `R1 no · R2 no · R3 no · R4 done · R5 none`. The frame rates and the time of each
play come from the files the links send.

**Expected.** Link 1: the ad at 60 frames a second in every second, level 9 at SB-T04's bar (average at least 58, no
second under 50; round 1 gave 59.9 with the smoothing on), the files saying "3x, smoothing OFF". Link 2: the ad near
45 again (rounds 2 and 3: 45.0, 44.8, 45.2, 46.5), the files saying "3x, smoothing on". On the look: nothing worse
than before (round 3's R2 saw nothing worse on level 1, Home and the Shop).

**Automatic (done before the round).** On the production build of commit 5506913 (`dist/`, port 4173, built this
chat from a clean tree):
- **Both links' states, headless at iPhone size (390 x 844 at 3x):** `node tools/ad_dry_run.mjs` on link 1's address
  with level 1 and on link 2's address (round name `t11dry4`, its files removed after), then
  `python tools/ad_fps.py --round t11dry4`: the default link prints "drawn at 3x (the screen's own 3x), smoothing OFF",
  `aa=1` prints "smoothing on", each with the ad's seconds found (the PC's 170 frames a second say nothing about the
  phone). This is how R2's and R4's files will be read.
- **R1's path, headless (a scratch script, the round's steps with real touches):** level 9 opens with the default link
  (smoothing off); one tap, then none: the Fail panel at 26.0 s, all three stars gone, with Retry, Continue and the
  house button; Retry gives level 9 again with three stars. The greedy test bot lost level 9 when it played on (it taps
  every 50 ms and is not the careful bot), so the win path was proven on level 1 instead (the line above); R2 asks for a
  win at your pace (round 1's R2: you played level 9 to its end).
- **R3's screens, headless:** from the Fail panel's house button, Home (gear, **Level** button, **Shop** and
  **Collection** in the bottom bar), the Shop (four packs with prices and the red ×), the Collection (**Dishes** and
  **Decor** tabs), Settings (Sound, Music, Haptics, Motion, **Reset progress**), each opened and closed by its own
  button; no page error. Home's **Level** button follows the save, not the link, so the Fail panel is looked at on
  level 9 itself (R1).
- `node tools/play_check.mjs` on this build through every screen with real touches: every check true, 35 events, no
  page error (a suite unchanged, rerun).
- `npm run typecheck` clean, `npm test` 137 passed (this chat, at commit 5506913).
- **Round check (round-checker), run 1** (about 132k tokens, 17 min; every row walked headless): no row needs a fix.
  2 findings, both true: the message's R1 had dropped "no hurry, the clock starts at your first tap" (put back); and,
  outside this round, headless desktop Chrome stopped sending a round's events and taps after about 64 KB sent on one
  page (about 100 s in), with the status line at `NOT SENT`; the phone kept sending for 11 to 12 minutes on one page
  in rounds t17r1 and t18r2, so this round is not affected; the cause is not known (a note in the tickets index).
  It confirmed the served build is commit 5506913's, the Fail panel at 26.0 s twice, version A's x2 under Next, the
  house button after Close, every screen's buttons, and `ad_fps.py` reading the default load as smoothing OFF and the
  `aa=1` load as on. The level 9 win could not be done headless (the greedy bot lost it four times); R2's and R3's
  path was walked from a level 1 win. Cannot tell: how edges look on the phone and its frame rates (the round's own
  questions); that the phone's save shows the decorations from round 1.
- **How the result is read:** `python tools/ad_fps.py --round t11r4` (the ad's seconds, each load's density and
  smoothing, the levels' own seconds); `python tools/fps_read.py` on link 1's events file (level 9's whole level
  against SB-T04's bar). Home, the Shop, the Collection and Settings come as one mixed figure, as in round 3.

## Results

The user's reply (2026-12-03): `R1 no · R2 no · R3 no · R4 done · R5 none`. All rows pass. Both page loads reached
the PC (`python tools/ad_fps.py --round t11r4`, `python tools/fps_read.py` and `python tools/frame_read.py` on link 1's
files; iPhone 13, iOS Chrome 158, canvas 1170 x 2025, drawn at the screen's own 3x):

| Load (UTC) | Smoothing (what the browser gave) | Seconds inside the ad | Level 9 | Home and the panels |
|---|---|---|---|---|
| 23:23:17, link 1 (as it ships) | **off** | 60, 60, 60 (3 s after: 60, 60) | the win, whole level 40 s: average 60.0, worst second 59, no frame over 34 ms; the idle fail (R1): average 59.8, every second 59 or more after the page's first (55, the second in which the level opened) the Fail panel, the Win panel and the ad: 60 (the windows at 23:23:47, 23:24:37, 23:24:47); Home about 4 s: 61, 60, 60 |
| 23:25:10, link 2 (`aa=1`) | on | 44, 47, 47, 44 (average 45.5, below the bar) | (level 1: 60.0) | |

- **Settled (SB-T11-Q10 confirmed):** as the game ships, the mock ad holds 60 frames a second at the iPhone's 3x; with
  the old smoothing back on it falls to 45.5 on the same phone in the same round (rounds 2 and 3: 45.0, 44.8, 45.2,
  46.5). Level 9 meets SB-T04's bar (average at least 58, no second under 50) on the shipped build: 60.0 and 59.
- **R1, R2:** nothing jagged or less sharp on level 9 with its frozen plate, the Fail panel, the Win panel and the ad.
- **R3 (found by the fresh read, chat 3):** the files do not show the Shop opened. Opening it logs `shop_open`
  (`src/screens/MetaScreens.ts`, `src/meta/Meta.ts`), and round t11r1's files hold one from the phone, but neither of
  this round's pages has one. Link 1's page was hidden 22 s after the ad's Close (`session_end` 23:25:01), about 5 s
  after the count to fifteen, with about 4 s of Home logged. The Collection and Settings log nothing when opened.
  The user's answer (2026-12-03): "Looked at Home only". So R3 covered Home; the Shop, the Collection and Settings
  went to round 5 (`SB-T11-r5.md`), where they passed.
- **R5:** nothing odd. Every status line sent (no `NOT SENT`).
- Home's frames file holds 4 s of Home (59.7 a second, 2 long frames: SB-T11-Q9 stands).
- Still unknown: the frame rate on a phone weaker than the iPhone 13.
