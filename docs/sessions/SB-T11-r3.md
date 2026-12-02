# SB-T11 round 3: which fix for the pixel load (~6 min)

**Why.** Round 2 showed the mock ad at 45 frames a second when the game is drawn at your screen's full density (3x)
and at 60 when it is drawn at 2x. There are two ways to draw fewer pixels' worth of work, and this round measures and
shows both so you can pick with numbers (SB-T11-Q8):
- **fewer pixels:** draw at 2x instead of 3x (you saw this in round 2, on level 1 only);
- **no smoothing:** the game has been asking the browser to smooth the edges of drawn shapes (the same thing as MSAA
  in Unity's Quality settings), which multiplies the work per pixel. Nobody chose it; it is the library's default. A
  new link parameter switches it off. Sprites and text are pictures and keep their soft edges either way; only the
  straight edges of shapes drawn by code could look more jagged.

One target (the fix for the pixel load), this is its second round; the pick is confirmed in one more (chat 3).

**Where to start.** The PC is on with this chat's server running: the game on port **4173** (the production build of
this commit's code). iPhone on the home Wi-Fi, in **Chrome** (links tapped in the chat open in Chrome). The small line
at the bottom left of the game reads `t11r3 · L1 · ...`. One write, yours to ignore: each win adds coins to the save of
the 4173 test site (used only by rounds).

**The same steps on every link:**
1. Level 1 opens. Before your first tap, look at the plates, the customers' order bubbles, the belt's edges and the
   coin number at the top right (no hurry: the level's clock starts at your first tap).
2. Play the level to the win. On the Win panel tap the small **x2** button under **Next**. A dark screen counts down
   from 5: wait, then tap **Close**. **Count slowly to fifteen.**
3. Tap the round **house** button at the Win panel's top-right corner. On Home, look at the wall, the lanterns, the
   big **Level** button and the bottom bar. Tap **Shop** (bottom bar) and look at the pack rows, their prices and the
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
- **Where smoothing changes the picture** (level 9's opening board, `tools/board_shot.mjs`, on against off, apart
  from the 0.45% of pixels that differ between two shots of the same state because the board moves at rest): 193 of
  2.96 million pixels, on the edges of the order bubbles and the customers. So the bubbles' outlines are the place to
  look; a headless shot cannot say how it reads on the phone's screen.
- `node tools/play_check.mjs` on the new build through every screen with real touches, as the game is and with
  `?aa=0`: every check true, 35 events, no page error (a suite unchanged). At `?dpr=2` it passed before round 2.
- `npm run typecheck` clean, `npm test` 137 passed.
- `tools/ad_fps.py`: proven both ways before round 2 (`docs/sessions/SB-T11-r2.md`, Automatic); since then it only
  prints the smoothing state.
