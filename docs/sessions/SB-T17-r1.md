# SB-T17 round 1: the new look on the phone (~12 min)

**Why.** The board and every menu have been repainted: the belt and the chef's station seen in depth, the customers'
counter, the painted top bar, buttons, panels and order bubbles, painted icons, the new logo ("Sushi Parade"), Home
with a bottom bar, the win and fail panels laid out again with Home as a small round button on the panel's corner,
and short curtains over the doorway (a plain white one always, the shop's curtains replace it). On the PC's
every-screen sheet it reads as one style; this round checks it on the phone, where it is small and touched. The page
also sends the load time and the frame rate; you bring back only what you see and feel.

**Where to start.** The PC is on and this chat's preview server runs on port **4174** (the production build of this
chat's commit). iPhone 13 on the home Wi-Fi, cool. Close the other Chrome tabs. Read-only round: nothing is changed on
the phone (the coins and purchases live in the Incognito tab and go when it closes).

**Check at the start of R1 and of R6, right after the page opens.** The small line at the bottom left must read `t17r1 · L<level> · ...` and, within
about 15 seconds of the page opening, end in `frames N`. If the line is missing or `frames` never appears, stop and
say so. A `NOT SENT` now and then is fine if a later `sent N` follows; mention it in R8.

| Row | Where | Bring back |
|---|---|---|
| R1 | In Chrome open a **new Incognito tab** (a first visit), type `192.168.10.18:4174/?round=t17r1`. The logo shows over level 1; play level 1 to level 6 with Next (about 2 to 3 minutes; a failed level: Retry). After level 3 (a level earlier if you took a x2, later if you lost stars), Next takes you to Home once, with a paw over a dashed box at the left of the wall (the lantern's empty place): tap it and buy the Red lantern (40), or tap Level 4; either is fine | Does it all read as one painted style on the phone (board, customers, bubbles, top bar, buttons, panels)? Anything that looks cheap, blurry or out of place, and where |
| R2 | During R1, the doorway at the top right: the white short curtain across the top of the door, the waiting customer under it, his order bubble in front of the curtain's right half (on purpose: on later levels a bigger bubble hides most of the curtain) | Right, or what is wrong (the curtain, the bubble covering another bubble, anything cut off) |
| R3 | On each win panel in R1: Next is the big green button, Home is the small round button on the panel's top-right corner. Press a few buttons slowly: the face should sink onto its darker lip. After level 6's win, tap the corner **Home** | Did the corner Home hit on the first try? Does the panel look tidy (nothing sticking out of the paper)? The press: right or odd |
| R4 | On Home: the logo, the Level button, Shop and Collection in the bottom bar, Settings at the top left. Tap **Shop**: look at the page, then tap the green **$0.99** button beside Handful of coins and OK on the mock sheet (no payment is taken); close. Then open **Collection**, look at both tabs, close; open **Settings**, close | Even margins in Shop, Collection and Settings, nothing cut off or crowded? Anything hard to read or tap. (The small grey line over the word Shop in the bottom bar is the round's own status line, not the game) |
| R5 | Still on Home, tap the **white curtain over the doorway**; in the sheet that opens buy the **Indigo curtain**, close | The indigo curtain hangs over the doorway with its round white crest shown whole: right, or what is wrong |
| R6 | Type `192.168.10.18:4174/?level=12&round=t17r1`, tap one plate to start, then **touch nothing until the Fail panel comes up** (about 25 seconds). Look at the panel: Retry big green, Continue orange under it, Home round on the corner. Tap **Retry** and play the level to its end | The fail panel tidy, or what is off? Smooth play, or any stutter (right as you tapped, or another moment)? |
| R7 | Right after R6, hold the phone | The phone's heat: cool, warm or hot |
| R8 | Anywhere | Anything odd |

Reply in one line, for example: `R1 one style · R2 right · R3 first try, tidy, right · R4 even · R5 right · R6 tidy, smooth · R7 cool · R8 none`.

**Automatic (done before the round).** On the preview build of commit 3d2c27e (ports 4173 and 4174): `npm test` 122
pass, `npm run typecheck` clean, `npm run levels` 0 of 20 rows need a change, `node tools/play_check.mjs` through
every screen with no error and no placeholder, `npm run size` 1.335 MB gzip before the first tap. The look unchanged by
dropping the hidden floor: `board_shot.mjs` and `board_diff.py` on levels 1 and 12 and the Home, Shop and decor shots,
no pixel over 48 of 255. The white curtain seen in play and the indigo one on Home at full size. **The round check**
(three headless runs on 4174: the full walk at 390 x 844, the menus at the phone's 390 x 675, a send check through
level 5): 6 findings, 6 fixed (the
detour to Home after level 3 now in R1; R1 2 minutes, not 4; R2's bubble is in front of the curtain on purpose; R4's
pack button is "$0.99"; the status line runs over "Shop" at 675 high, said in R4; the second line check before R6, not
R5), plus the address sent as text to type into Incognito, not as a link (a tapped link opens normal Chrome). It held:
the status line and the files from 4174 land in this checkout; the logo on level 1; Next green, the corner Home hit
first try headless (its zone about 52 px on the phone); the press look; the coins 90 to 590 with the pack; the doorway
sheet with Indigo curtain 60; level 12 idle failed at 26.0 s, then Retry won. It could not tell: on one headless run
the status line showed `NOT SENT` after level 6 and the tap file came with the next load (a second run through level 5 sent
every file, but did not go as far as level 6 and Home; the sending code is unchanged since SB-T18 round 2, which arrived whole); the finger feel, smoothness and heat. **The second check** (on the fixes, by the code and the first
check's shots): 6 findings, 6 fixed (the detour shows a dashed box, not a lantern, and its level moves with the
stars and a x2; 2 to 3 minutes, the bot's 136 s being a lower bound; the line check at the start of R1 and R6;
two corrections to this paragraph), none open. R5 still works after a lantern buy (550 coins against 60).

## How the numbers will be read (set before the round)

- **Load time** (`python tools/fps_read.py` on R1's events file, the first tap; `node tools/pacing_read.mjs t17r1`):
  SB-T15's round 2, level 1 playable 0.46 s after the page's start, the first tap at 4.7 to 5.0 s. The download grew
  from 0.768 MB to 1.335 MB gzip before the first tap (`npm run size`, the board, the kit and the logo; target under 3).
- **Frame rate** (the same tool, R1's levels and R6's level 12): the bar is an average of at least 58 and no second
  under 50. SB-T18 round 2 met it on the old look.
- **Slow steps** (`python tools/frame_read.py` on the frames files): what remains after SB-T18 was a long frame at a
  level's start and when a panel opens. Headless on the PC (chat 14, `tools/frame_trace.mjs`, level 12, CPU slowed 6x):
  one long frame (35 ms) at the level's start, a shader being linked; Phaser's step p99 3.0 ms (SB-T15 5.8 ms);
  the screen painted 1.56 times a frame (2.38 before chat 14 dropped the hidden floor; SB-T15 about 1.2).

## Results

Round played 2026-12-02 on the iPhone 13 (iOS Chrome 158), about 10:46 to 11:00 UTC. Two loads sent their files: two
events files and two frames files (`*_t17r1_iOS-*`, R1 loaded 10-45-55, R6 10-58-18) and 19 tap files. Read with
`python tools/fps_read.py`, `python tools/frame_read.py`, `node tools/pacing_read.mjs t17r1`.

| Row | The user | The numbers |
|---|---|---|
| R1 | "In all looks good" | The user played on past level 6 to level 15 (12 min). First tap accepted at 4.70 s (SB-T15: 4.7 to 5.0 s, on a download 0.57 MB smaller). The lantern bought at the detour (0:32). Every level meets the bar (average at least 58, no second under 50): levels 2 to 14 average 59.0 to 60.1, worst second 51 to 59; level 15's whole-level window misses with one second at 48, the last second before the page went to the background (`session_end` at 10:11, back 86 s later); its first 30 s and the rest after the return meet it. All windows: average 60.0. |
| R2 | "looks good" | |
| R3 | "pass" | |
| R4 | "all good" | Not in the files: the Home, Shop, Collection and curtain actions after level 15's win were never sent. A page sends its events when a play ends, and R6's address replaced the page before another play ended. |
| R5 | "all good" | (as R4) |
| R6 | "all good" | First tap at 2.43 s. Level 12 idle to the fail, then Retry and won (attempt 2, 43.7 s): both windows meet the bar (worst second 51 at the level's build, then 58). |
| R7 | "slightly warm" | After about 14 minutes of play (SB-T18 round 2: warm after 13). |
| R8 | "all good" | |

**The slow steps** (`frame_read.py`, R1's page, 621 s in levels): long frames 0.05 a second; the core events almost
never slow (a tap 0.2%, a landing, the chef's plate and an order complete 0%, a customer leaving or sitting 0.5 to 0.6%;
SB-T18's target under 10%). What is left: 16 frames with 10 or more renders into textures (a level or a panel being
built; every one slow), and 17 with 1 to 4 (the door count's pill and texts), as SB-T18 left it.

**Settled:** Done when 5 (every piece in the game, judged one style on the PC sheet, Q61, and on the phone, R1 to R5)
and the phone side of Done when 6 (load and frame rate). Nothing failed; no fix list.
