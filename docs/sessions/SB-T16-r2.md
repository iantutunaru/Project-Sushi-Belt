# SB-T16 round 2: the motion on the phone and the PC, on and off (~20 min)

**Why.** Every moment of play now answers with motion, at the strength you picked on the options page in round 1:
the tap, a plate set down, customers changing over, a finished order, the win; and since then the rest: the ice
breaking off a frozen plate, a refused tap showing why (the tray's holes flash red, or the ice glints), the countdown's
number ticking, the plates of a strike flashing white, buttons bouncing, panels popping in and out, a short fade
between screens, the chef and the customers breathing a little, and a bought item dropping into its slot. There is a
new **Motion** switch in Settings: off means no camera shake, no confetti, no breathing and thinner bursts. None of
this has been seen on the phone yet. This round judges it there, measures the frame rate with everything on (the page
sends the numbers itself), and tries the switch.

**Where to start.** The PC is on and this chat's preview server runs on port **4173**. iPhone on the home Wi-Fi,
Chrome. The links send the round's taps, events and frame rate to the PC; the small line at the bottom left reads
`t16r2 · L9 · ...` and says `sent N` after a level ends. Two writes, both yours to undo: R7 turns Motion off on the
phone (turn it back on in Settings at the end, or leave it), and R8 may spend coins on the PC.

| Row | Where | Bring back |
|---|---|---|
| R1 | Open [level 9](http://192.168.10.18:4173/?level=9&round=t16r2) (or type `192.168.10.18:4173/?level=9&round=t16r2`) and play it at your normal pace. Watch the plates: a tapped plate pops and a small ring of dust puffs where it left the belt; at a customer it squashes into the order, the customer bounces and the tick draws itself in; in the tray it settles lightly; the chef's new plate drops onto the belt | Is the strength right: too little, right, or too much? |
| R2 | Same play: one plate is under **ice** from the start. About 12 seconds after your first tap the ice cracks and light blue shards fly off; at about 24 seconds it melts away with more shards and a white glint on the plate's rim | Do the shards and the glint read as ice breaking, with the plate's colour readable all the time? |
| R3 | Same play: when a customer finishes and leaves, they duck behind the counter and the next one hops in from the doorway with the order bubble over their head, in about a third of a second. For an instant the arriving bubble passes behind the bubble of the customer seated nearest the door | Does the change-over read clearly, that instant included? |
| R4 | Same play, the end: the last plate lands at half speed for a moment, confetti falls over the board, the panel pops in, the stars are stamped one by one and the coins fly to the counter. Tap the panel off its buttons once: everything jumps to the end. (A plate still in the air at the very end may stop there: a known glitch, asked about separately) | Does the win feel like the big moment? |
| R5 | Open the [level 9 link again](http://192.168.10.18:4173/?level=9&round=t16r2). First tap the iced plate: it shakes and the ice glints. Then play on, serving what the customers ask for; when a plate **nobody asks for** comes round, tap it into the tray. Once all four tray holes are full (about 25 to 40 seconds in), tap one more plate nobody asks for: it shakes and the four holes flash a red ring | Are the two reasons clear: the glint for the ice, the red rings for the full tray? |
| R6 | Same play: stop tapping until the chef's bubble turns red and a number counts down on the station's front; the chef jumps and each new number pops in. Let it run out once: the plates at the chef's spot flash white and tumble off, the screen gives a small shake. Then start tapping again right away (two more run-outs fail the level). If it fails, tap the round **house** button on the panel's top-right corner (not Continue); if you win, the same house button on the Win panel | Do the countdown and the strike read clearly? |
| R7 | On **Home**, tap the gear at the top left: **Settings** has a **Motion** row. Note what it shows first (On or Off), then set it to **Off** and close Settings. Open the [level 9 link again](http://192.168.10.18:4173/?level=9&round=t16r2) and play it to the win | What did Motion show first? With it off (no confetti, no shake, no breathing, thinner bursts), does the game still show clearly what happened? |
| R8 | On the **PC**, in Chrome: open [level 9 on the PC](http://localhost:4173/?level=9&round=t16r2) and play it to the win with Motion on. Then tap the round **house** button on the Win panel's top-right corner. On Home, if you have 40 coins or more, tap an empty dashed slot on the wall (or Collection, then Decor), buy an item and close the sheet: as it closes, the item drops into its slot with a burst of paper bits | Anything different from the phone? Did the item drop in as the sheet closed (or not enough coins)? |
| R9 | Anywhere | How warm is the phone at the end? Anything odd? |

Reply in one line, for example: `R1 right · R2 yes · R3 yes · R4 yes · R5 yes · R6 yes · R7 On, yes · R8 same, yes · R9 cool, none`.

**Automatic (done before the round).** On the preview build of commit `554bf06` plus the Home fix of round check 2 (port 4173, `dist/`, committed with this
checklist), which holds the fresh read's fixes (below): `npm run typecheck` clean, `npm test` 125 passed (once 124: the
checker test the index notes as timing out at 5 s on a busy PC; alone 12 of 12 passed, no core file changed), `node tools/play_check.mjs` through
every screen with the motion on and with `SB_MOTION=off` (the device's reduced motion): every check true, no error, no
placeholder. `npm run levels` on HEAD and on `ed6be97~1` (before the ticket): the same seeds and numbers on all 20 rows
(the unfiltered diff shows only the folder and the timings, the filtered one nothing). The link answers at
`192.168.10.18:4173`.
**The fresh read's fixes** (`tools/motion_fixes_check.mjs`, new: every line fails on the build before the fixes and
passes on this one): the tray's red rings and the frost's glint flash at most 2.3 times a second under taps every
150 ms (before 6.7); two frost cracks in one tick keep one depth each (before both took the second plate's); no input
while a screen fades out (before Resume or Continue could be tapped then). Not shown to fail, checked by reading and in
this round: a bought item drops in as its screen closes (R8; before, under the open screen's dim), the chef breathing
half a breath off the first seat, the overlay closed during its fade-in.
**Headless frame check** (`tools/frame_trace.mjs`, iPhone size, the build before the ticket against the one of
`05f906e`, before the fixes): level 13 for 30 s at CPU 4x, Phaser's step p99 2.0 ms against 5.4 ms before, one long
frame (35 ms, the opening's shader link) against two; at 6x 2.4 against 2.4 ms, one long frame each. Level 9 played to
the win at 4x: the step p99 3.5 against 2.1 ms, slow steps over 8 ms 11 against 5 (seven during play of 9 to 16 ms with
no single call over 1 ms in them, under a 60 Hz frame), long frames 2 against 2: the opening (39 ms) and the frame where
the Win panel opens, 47 ms against 36 ms before (SB-T18 left a 43 ms frame there on the phone). The phone's numbers in
this round are the measure (Done when 9: SB-T04's bar, a 30 s run averaging at least 58, no second under 50).
**The round check** (one run, on the checklist before the fixes above): 5 findings, all fixed. R5 asked for plates
nobody orders at level 9's start, where every plate is wanted (simulated at your speed: the tray first fills at 25 to
27 s, the refusal at 29 to 42 s; now worded so); R6 had no way out of a Fail panel, and the Win and Fail panels' Home is
a round house button at the top-right corner (now named in R6 and R8); R8 sent you to the Shop, which sells only coin
packs and No ads (now an empty slot or Collection, and the drop-in fixed to play as the sheet closes); R4 asked you to
tap fast at the end, where a plate sent at the win stops in mid-air (a glitch from before this ticket: the core stops at
the win and the view draws its flights; the "tap fast" is gone, the glitch is a question to you); R3 and R4 asked two
things (now one each; R7 and R8 keep two short answers). Holding: R2's ice at 12.0 s and 24.0 s after the first tap, the
refused glint, the strike's flash, shake and star, the gear at the top left and the Motion row, Motion kept across a
fresh link, the status line, the servers. It could not tell: feel, readability, heat and the phone's frame rate (this
round). **Second run** (rows R3 to R8 and commit `554bf06`): 2 findings, both fixed. Through an empty slot's sheet the
wall stays in view, and the bought item showed at once, vanished at the close, then fell (now the wall keeps what it
showed until the sheet closes: the checker's probe saw the item at rest under the open sheet before, and none until it
falls from y 49 to 109 after the close); R5's timing (the holes first full at 25.5 to 27 s). Holding: R5 then R6 in one
play at your speed (failed at 78 s at 1.0 s a look, won at 70 s at 1.5 s), the house button on both panels, the input off
during every scene change and on again after it, motion on and off (and on in every fade on the build before), the
fixes check on this build and failing on `05f906e`.

## Results

Round played 2026-12-02 on the iPhone (iOS Chrome 158), about 17:53 to 17:59 UTC, and on the PC (Chrome 158) at 18:00, on
the build of `2220ea6`. Four phone page loads and one PC load sent their files
(`docs/sessions/{events,frames,taps}/2026-12-02T17-5*_t16r2_*`, `2026-12-02T1[78]-*_t16r2_Chrome-*`); read with
`tools/fps_read.py` and `tools/frame_read.py`.

| Row | The user | The files |
|---|---|---|
| R1 (the strength) | "right" | Level 9 won in 52.5 s (first load). |
| R2 (the ice breaking) | "yes" | Two `frostMelted` in the first play. |
| R3 (the change-over) | "all good" | 13 change-overs in the first play. |
| R4 (the win) | "yes" | The seconds round the win and the panel's pop: 60, 59, 60. |
| R5 (the two reasons) | "yes" | Second load: one `tapRefused` logged in the first play's file; the second play failed at 48.1 s (overflow, 14 served). |
| R6 (the countdown, the strike) | "yes" | As R5. |
| R7 (the switch) | "yes, all good" | Fourth load, Motion off: level 9 won in 46.3 s. The third load: Home, then level 20 opened from Home for 8 s. |
| R8 (the PC, the drop-in) | "all good" | PC: level 9 won; then 30 s on Home. |
| R9 (heat, anything odd) | "cool, all good"; and "the timeout counter near chef has its number not centred" | |

**The frame rate (Done when 9).** SB-T04's bar is a 30 s run averaging at least 58 with no second under 50.
- **Play with every effect on:**
  - The first 30 s average 59.7 with a worst second of 52 (load 1), and 59.7 with 52 (load 4, Motion off). Both meet the bar.
  - Load 2 averaged 59.5, but its worst second was 49: the level's first second, with a 166 ms gap where the level is built.
  - Every second after a level's first is 58 to 61.
- **The heaviest moment** (the win's confetti, the panel's pop, the stars, the coins): its seconds were 60, 59 and 60.
- **The seconds under 50** are the screens being built: a level's first second (49 to 52; level 20 opened from Home 45 to 50), and one second at 44 two to four seconds after each win, as the page was left. This happened with Motion off as well.
- **What the phone's step split shows** (`frame_read.py`, load 1):
  - Every core event's step is at most 7 ms, the effects included (`plateLanded` 7, `orderComplete` 7, `won` 7).
  - The 3 slow steps are all builds that send textures to the GPU: 59 ms at the opening, with 10 or more texture renders, and 32 ms after the win.
  - These are the long frames SB-T18 left where a level or panel is built (82 and 43 ms), which SB-T11 measures again.
- The PC averaged 169 and met the bar. The phone was cool.

**What it settles.** Done when 9 and 12 are met: every row passed on the phone and the PC, with the motion on and off, and the frame rate holds through play and the win with every effect on. Two follow-ups:
- The plate tapped at the win that stops in mid-air (SB-T16-Q31: fixed in this ticket).
- The countdown number not centred (a feedback hypothesis, checked headless before any fix).
