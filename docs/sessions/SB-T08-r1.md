# SB-T08 round 1: click through every screen (~20 min)

**Why.** The game now has everything around the levels. Home is the restaurant at rest, with a Level button where
the chef stands. A win pays coins (5 a star) that fly up to a counter in the top bar, and x2 doubles them after a
mock ad. A fail offers Continue after a mock ad: the tray empties, you get one star back, and the board waits for
your tap. There is a Pause button, a mock Shop, Collection (deluxe dishes and decor), Settings, and a save that
survives a reload. The art is still placeholder shapes (SB-T15 puts the sprites in); the font is the new one
(Lilita One). This round checks that every screen works and reads well on the phone and on the PC.

**Read-only:** nothing changes on the phone or the PC except the game's own save in the browser. Settings, Reset
progress clears it at the end (R7).

**Where to start.** The PC is on and the preview server runs (port 4173, the build of the commit named in the chat).
Phone on the home Wi-Fi, Chrome. The phone has never saved a game at this address, so it starts as a first visit.
If it starts on Home instead, open Settings, Reset progress, Clear.

## Part A: the phone, [http://192.168.10.18:4173/](http://192.168.10.18:4173/)

| Row | Where | Do | Bring back |
|---|---|---|---|
| R1 | First load | The logo shows over level 1; play it. On the Win panel tap **x2**, wait for the ad's countdown, tap **Close**. | Did the logo fade on your first tap? Did the coins count up and fly to the top bar, and double after the ad? |
| R2 | Next | Tap **Next**. A "New dish" card shows; tap to close it. In this level, tap one plate, then **stop**, and let three countdowns run out. On the Fail panel tap **Continue**, watch the ad, Close. Play on; then **Retry** after the next fail. | Did Continue empty the tray, give one star back and wait for your tap? Was Continue grey on the second fail? |
| R3 | In a level | Tap the **Pause** button (top left): Resume. Pause again: **Home**. | Did Resume carry on where you were? Does Home read as "the restaurant at rest"? |
| R4 | Home | Open **Shop**, tap a coin pack, read the sheet, **OK**. Close. Open **Settings**, switch one off and on. Close. | Did the coins arrive? Is the sheet's wording clear? |
| R5 | Home | Tap **Level N**, win the level (or Retry until you do), tap **Next**. | Did Next take you to Home with a pulsing slot and a hand? Did tapping the slot let you buy it, and does it show? |
| R6 | Home | Open **Collection**: buy a deluxe dish (Dishes), buy and place decor (Decor). Close, play a level. | Do the decor and the deluxe plate (gold ring) show in the level? Anything hard to read in Collection? |
| R7 | In a level | Pull down to reload the page mid level. Then Pause, Home, Settings, **Reset progress**: try **Keep** once, then **Clear**. | Did the reload bring you back to the same level? Did Clear start level 1 with the logo again? |

## Part B: the PC, [http://localhost:4173/](http://localhost:4173/)

| Row | Where | Do | Bring back |
|---|---|---|---|
| R8 | Chrome on the PC, a wide window | Play level 1 with the mouse, Win panel, Next, the Pause menu, Home, Collection, Shop, Settings. Make the window narrow and wide once. | Do all buttons work with the mouse? Does the game stay a centred column at every width? |
| R9 | Anywhere | Anything odd: the font, a word on screen, a button too small, the coins' flight, the door's "+N" badge. | A few words, or "nothing" |

Reply in one line, for example: `R1 yes, yes · R2 yes, yes · R3 yes, yes · R4 yes, clear · R5 yes, yes · R6 yes, names small · R7 yes, yes · R8 yes, yes · R9 nothing`.

**Automatic (done):** `npm test` (87 pass), `npm run typecheck`, `npm run build`, and `node tools/play_check.mjs`
on the preview server: every row above played headless with real touches, from a first visit to the reset, no
errors; screenshots in `docs/sessions/SB-T08-shots/`.

## Results

2026-12-01, the user's reply (the phone and the PC, Chrome, on the preview build):

| Row | Result | The user's words |
|---|---|---|
| R1 | pass | "yes, all works" |
| R2 | pass | "all worked, pass" |
| R3 | pass | "yes, pass" |
| R4 | pass | "all good" |
| R5 | pass | "yes, all good" |
| R6 | pass | "yes, all good" |
| R7 | pass | "yes, all worked" |
| R8 | pass | "Yes, all works" |
| R9 | nothing odd | "all good" |

Every row passed, nothing to fix: no round 2 (the ticket planned one only for fixes).
