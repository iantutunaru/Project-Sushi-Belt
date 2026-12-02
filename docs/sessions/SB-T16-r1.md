# SB-T16 round 1: picking the motion on the options page (~10 min)

**Why.** You found the game short of animation and feedback. Before the motion goes into the game, you pick it by
eye: a page plays four moments of play (the tap, a plate set down, customers changing over, the last plate into the
win), each in two or three versions side by side, with the game's own board, characters and rules. Your picks are
then built into the game. Each version has a label; the one marked **★ recommended** is the research's pick. Nothing
here is the game itself: the levels on the page are hand-made so the moment happens within a few seconds.

**Where to start.** The PC is on and this chat's preview server runs on port **4174** (the production build of the
commit that adds this checklist). iPhone on the home Wi-Fi. In Chrome open
[192.168.10.18:4174/?motion=a](http://192.168.10.18:4174/?motion=a). Read-only round: nothing is changed on the phone.

**How the page works.** The row of buttons at the top picks the moment: **a**, **b1**, **b2**, **c**, **d**. Each
moment shows its versions side by side or stacked, each with its label above it. They play by themselves and start again every few
seconds; **tap a version to play it again** from the start. **Full** shows one version over the whole page, **Back**
returns. **Play all** starts every version at once, so you can compare them in step. On tab **d**, once the win
panel is up a tap on the stage does nothing: tap **Next** on its panel or **Play all** to see it again. On the narrow
phone screen a label may be cut short after the ★, so each row below names the recommended version.

| Row | Where | Bring back |
|---|---|---|
| R1 | Tab **a**, "Tap and lift-off": three plates are tapped in turn and fly to a customer or the tray holes on the counter | Your pick: A, B or C (★ = A). And for A and B: does the small puff left on the belt read as dust, or is it not seen at all? |
| R2 | Tab **b1**, "Set-down at a seat and in the tray": the first plate lands at the bear, the second (nobody ordered it) in a tray hole on the counter, the third at the raccoon | Your pick: A, B or C (★ = A; it sets both the landing at a customer and the lighter one in the tray hole) |
| R3 | Tab **b2**, "Set-down from the chef": the chef in the middle puts a new plate on the belt about once a second | Your pick: A, B or C (★ = A) |
| R4 | Tab **c**, "Customers changing over": a customer gets their dish, smiles for about a second, leaves, and the next one in the doorway takes the seat (twice: the bear's seat, then the raccoon's) | Your pick: A, B or C (★ = A) |
| R5 | Tab **d**, "The finish, into the win": the three customers get their last plate and the level is won. The versions are small here: use **Full** on each, one after the other | Your pick: A (no slow beat), B (a third of a second at half speed as the last plate lands) or C (B, and the last plate flashes white); ★ = B |
| R6 | Tab **d**, any version in **Full**: when a customer's order is done, coloured paper bits fly up from them; at the win, confetti falls from the top over the customers | The paper bits: right, too few or too many? The confetti: right, too little or too much? |
| R7 | Anywhere on the page | Anything odd |

Reply in one line, for example: `R1 A, puff seen · R2 A · R3 B · R4 A · R5 B · R6 bits right, confetti too little · R7 none`.

**Automatic (done before the round).**
- On the preview build of this commit: `npm test` 122 passed, `npm run typecheck` clean, `node tools/play_check.mjs`
  through every screen of the game: ok, no failed check, no error, no placeholder art. The page's code is its own
  file, loaded only with `?motion` (the build lists `motionLab` as a separate 6.4 KB file).
- Every tab drawn headless at an iPhone's 3x screen (`&dpr=3`) and at 2x: all five tabs draw every version. Before
  the fix below, tabs a, b1, c and d drew nothing at 3x and b2 nothing at 2x (seen blank); after it, all drawn. The
  cause: a texture made at an odd size is stored one pixel larger, so the page's versions did not recognise the one
  already made and each new version deleted the textures the earlier ones showed. The game uses the same code; its
  play check passes after the fix too.
- Tabs a, b1 and d looked at frame by frame, headless at phone size (b2 and c only at a single moment): each version frozen at set moments (a small script that
  stops the page at a given time after a tap) and the frames compared. Three faults found and fixed before the round:
  the tap's puff was one round brown blot that read as a stain (its pieces now fly apart into a ring of dust; seen as
  one blot before the fix, as six separate spots after); the win's confetti all came out of one point at the top
  centre (now across the board's width; seen in one cluster over the middle customer before, spread from wall to
  doorway after); the tick in b1 version C grew out of the dish icon's corner (now from its middle; seen growing from
  the corner before, from the centre after).
- Seen and left for your eye: the plate landing at a customer covers the customer's face for about a sixth of a
  second while it squashes and fades (where the plate has always landed); in b1 version B the bits round the landing
  are in the plate's colour, so a blue plate's bits are faint on the black bear.

- **The round check** (two runs): 7 findings, 7 fixed, none open. The first run found the blocker above (blank stages
  at 3x) and four wording faults (the recommended mark cut short, tab d's tap after the win, "eats" in R4, a claim of
  frame-by-frame looks at every tab); the second confirmed the fix on every tab at 3x and 2x, at three phone sizes,
  through tab switches, Full, Back and Play all (every stage at least 97% drawn, no page error; blank before the fix),
  the game's play check at 3x and 2x and two level restarts, and found two wording faults (fixed). It could not
  tell: anything only the phone shows (touch, frame rate), and the message to you as sent.

## Results

2026-12-02, on the iPhone in Chrome, the user's reply: `R1 A, puff seen · R2 A · R3 B · R4 A · R5 B · R6 all good · R7 none`.

| Row | Came back | Settles |
|---|---|---|
| R1 | A, the puff seen | SB-T16-Q25: the tap is A, pop and puff |
| R2 | A | SB-T16-Q26: the set-down at a seat and in the tray is A |
| R3 | B | SB-T16-Q27: the chef's set-down is B, the higher drop (not the recommended A); folded into `MOTION.chef` |
| R4 | A | SB-T16-Q28: the change-over is A, walk over |
| R5 | B | SB-T16-Q29: the half-speed beat stays (Q11), no flash |
| R6 | all good | SB-T16-Q30: the order's bits and the confetti stay as built |
| R7 | none | |

Still unknown: how the picks feel inside a whole level (the play round, after SB-T19) and the phone's frame rate with every
effect on (Done when 9).
