# SB-T11 round 3: which fix for the pixel load (~6 min)

**Why.** Round 2 showed the mock ad at 45 frames a second when the game is drawn at your screen's full density (3x)
and at 60 when it is drawn at 2x. There are two ways to draw fewer pixels' worth of work, and this round measures and
shows both so you can pick with numbers (SB-T11-Q8):
- **fewer pixels:** draw at 2x instead of 3x (you saw this in round 2, on level 1 only);
- **no smoothing:** the game has been asking the browser for a smoothed drawing surface (the same thing as MSAA in
  Unity's Quality settings). Nobody chose it; it is the library's default. Whether it costs your phone anything is
  not known (Apple's graphics chips do this smoothing cheaply); this round measures it. A new link parameter switches
  it off. Expected: little or no visible difference, since almost everything the game shows is a picture with its own
  soft edge, and nearly all the shapes drawn by code are baked into pictures too. Where it could show: the edge of a
  picture that is cut straight or turned at an angle, and the one shape still drawn live, the dashed outlines of the
  empty decoration spots on Home's wall and counter.

One target (the fix for the pixel load), this is its second round; the pick is confirmed in one more (chat 3).

**Where to start.** The PC is on with this chat's server running: the game on port **4173** (the production build of
this commit's code). iPhone on the home Wi-Fi, in **Chrome** (links tapped in the chat open in Chrome). The small line
at the bottom left of the game reads `t11r3 · L1 · ...`. One write, yours to ignore: each win adds coins to the save of
the 4173 test site (used only by rounds).

**The same steps on every link:**
1. Level 1 opens. Before your first tap, look at the plates, the customers' order bubbles, the belt's edges and the
   coin number at the top right (no hurry: the level's clock starts at your first tap).
2. Play the level to the win. On the Win panel tap the small **x2** button under **Next**. A dark screen counts down
   from 5: wait, then tap **Close**. **Count slowly to fifteen.** The small line at the bottom left then says
   `sent 1` and `frames` with a number; if it says `NOT SENT`, say so in your reply.
3. Tap the round **house** button at the Win panel's top-right corner. On Home, look at the wall, the lanterns, the
   dashed outlines of the empty decoration spots, the big **Level** button and the bottom bar. Tap **Shop** (bottom bar) and look at the pack rows, their prices and the
   small text. Stay about five seconds, then go on to the next link.

| Row | Where | Bring back |
|---|---|---|
| R1 | **As the game is today (3x, smoothing on):** open [link 1](http://192.168.10.18:4173/?round=t11r3&level=1) (`192.168.10.18:4173/?round=t11r3&level=1`) and do the steps. This is the look the other three are compared with | Done? |
| R2 | **3x, smoothing off:** open [link 2](http://192.168.10.18:4173/?round=t11r3&level=1&aa=0) (`192.168.10.18:4173/?round=t11r3&level=1&aa=0`) and do the steps | Anything worse than link 1 (jagged edges, less sharp): no, or where? |
| R3 | **2x, smoothing off:** open [link 3](http://192.168.10.18:4173/?round=t11r3&level=1&dpr=2&aa=0) (`192.168.10.18:4173/?round=t11r3&level=1&dpr=2&aa=0`) and do the steps | Anything worse than link 1: no, or where? |
| R4 | **2x, smoothing on** (round 2's second link, now also on Home and in the Shop): open [link 4](http://192.168.10.18:4173/?round=t11r3&level=1&dpr=2) (`192.168.10.18:4173/?round=t11r3&level=1&dpr=2`) and do the steps | Anything worse than link 1: no, or where? |
| R5 | Anywhere | Anything odd? |

Reply in one line, for example: `R1 done · R2 no · R3 small text in the Shop softer · R4 no · R5 none`. The frame
rates come from the files the links send.

**Automatic (done before the round).** On the production build of this commit (`dist/`, port 4173):
- **The new link parameter `aa=0`** (`src/main.ts`; the only change to the game's code, and it does nothing without
  the parameter). Shown both ways, headless at iPhone size with the round's own steps (`node tools/ad_dry_run.mjs`,
  round name `t11dry`, its files removed after): without the parameter the browser gave a smoothed surface
  ("smoothing on"), with `aa=0` an unsmoothed one ("smoothing off"), at 3x and at 2x; `tools/ad_fps.py` prints the
  same from the frames file each load sends (a new `smooth` field in its first line), so each of your loads says
  which of the four states it ran in.
- **Where smoothing changes the picture: cannot tell headless.** Level 9's opening board shot with smoothing on and
  off (`tools/board_shot.mjs`, `tools/board_diff.py`) differs only inside the customers, by about one pixel, which
  reads as their idle motion caught at another moment, not as smoothing (the round check: two shots with smoothing on
  were identical, on against off differed in 0.49% of pixels, all in the customers; this chat's own figure of 193
  pixels on the bubble outlines was taken while another headless run loaded the PC and did not reproduce, so it is
  dropped). How it reads on the phone's screen is what R2 and R3 ask.
- **How the result is read:** the ad's seconds with `python tools/ad_fps.py --round t11r3`. Home and the Shop come
  as one figure, mixed with the seconds before them: both the events file and the frames file cut their parcels every
  10 s and label each with the scene on screen when it closes, the Shop is a panel on Home, and neither tool can split
  them. `python tools/frame_read.py` on each load's frames file reaches furthest, since that file is sent every 10 s
  and once more when the page is hidden. Home's numbers are a bonus; the ad's seconds are the target.
- Round check (round-checker), run 1: the rows and steps work as written (the house button after x2, Home with no
  guide, "Shop" in the bottom bar, four packs with prices; the default build smoothed and `aa=0` unsmoothed at 3x and
  2x; the comparison sound). 4 findings, all true, all fixed: the "Why" said only code-drawn shapes could change (they
  are baked into pictures and cannot; reworded, and the cost of smoothing is now stated as unknown); the 193-pixel
  figure above; Home's numbers come from the frames file; the message now names the status line. Cannot tell: how
  smoothing reads on the phone (the round's own question).
- Round check, run 2 (the reworded text only, files read, nothing run): fix 2 (the dropped figure) and fix 4 (the
  status line) hold, the message matches. 3 findings, all true, fixed after it and not rechecked (two runs a round):
  Home's empty decoration spots are drawn live as dashed lines (`src/view/DecorView.ts`, `src/view/decorLook.ts`), so
  "all code-drawn shapes are baked" was not quite true and they are now named as a place to look; the frames file mixes
  scenes in a parcel just as the events file does, so Home and the Shop are read as one mixed figure; the frames file is
  sent every 10 s as well as on hide.
- `node tools/play_check.mjs` on the new build through every screen with real touches, as the game is and with
  `?aa=0`: every check true, 35 events, no page error (a suite unchanged). At `?dpr=2` it passed before round 2.
- `npm run typecheck` clean, `npm test` 137 passed.
- `tools/ad_fps.py`: proven both ways before round 2 (`docs/sessions/SB-T11-r2.md`, Automatic); since then it only
  prints the smoothing state.

## Results

The user's reply (2026-12-03): `R1 done · R2 no · R3 sprites got blurrier · R4 sprites got blurrier · R5 none`.
Three page loads reached the PC, not four (`python tools/ad_fps.py --round t11r3`, `python tools/frame_read.py`;
iPhone 13, iOS Chrome 158):

| Load (UTC) | Drawn at | Smoothing (what the browser gave) | Seconds inside the ad | Level 1 in play | Home and the Shop, mixed |
|---|---|---|---|---|---|
| 22:41:25 | 3x | on | 45, 43, 45, 53 (average 46.5) | 60.0 | 57.7 over 14 s |
| 22:42:19 | 3x | **off** | 60, 60, 60, 60 | 60.0 | 59.6 over 11 s |
| 22:43:05 | 2x | on | 60, 60, 60, 60 | 60.0 | 59.5 over 16 s |

- **Settled (SB-T11-Q8's question):** the cost is the browser's smoothing. At the screen's full 3x with smoothing off
  the mock ad holds 60 in every second, and the 5 s after it too; with smoothing on it is 45 again (round 2: 45.0,
  44.8, 45.2). One load of the 3x-off state; the size and steadiness of the effect (a spread of 0.2 between loads in
  round 2) make one load enough to pick on, and the confirming round measures it again.
- **R2:** nothing looked worse at 3x with smoothing off than as the game is today, on level 1, Home (the dashed
  decoration spots among it) and the Shop.
- **R3, R4:** at 2x the sprites looked blurrier, with smoothing off and on. Round 2's "nothing less sharp" was a look
  at level 1 only, before the first tap; this round's look was longer and on three screens. So 2x is out on its look.
- **Not done:** the fourth load. The third file is 2x with smoothing on by the browser's own report, which is link
  4's state; a 2x load with smoothing off did not arrive. Which link's files went missing cannot be told from the PC
  (the preview server keeps no request log). It does not change the pick: both 2x states are out on the look.
- **Home and the Shop:** 57.7 frames a second with smoothing on at 3x, 59.6 with it off, 59.5 at 2x; each figure is
  mixed with the seconds before it (see "How the result is read"). The single long frames on a tap that opens a panel
  are still there in all three (3 to 4 in 11 to 16 s, the longest 51 ms): SB-T11-Q9 stands.
- Still unknown: the frame rate on a phone weaker than the iPhone 13, with smoothing off or on.
- **Correction (SB-T11 chat 3, the fresh read):** none of this round's three files holds a `shop_open`, which opening
  the Shop logs (round t11r1's files hold one from the phone). So the files do not show the Shop opened; the "Home and
  the Shop" figures above are Home mixed with the seconds before it, and what R2's look covered is the user's word.
