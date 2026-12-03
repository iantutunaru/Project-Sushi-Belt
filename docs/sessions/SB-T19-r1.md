# SB-T19 round 1: the new board art on the phone (~12 min)

**Why.** Five things on the board that were drawn in code are now painted sprites in the game's style, picked by you
from option sheets on the PC: the red-brown wooden board under a linked pair of plates, the ice glaze on a frozen
plate (whole, then cracked halfway through the thaw), the red anger mark with a white edge beside an annoyed customer,
and the stars in the top bar and on the Win panel. The chef's speech bubble is also larger now, and the pair's board
shows inside it too. All of this has only been seen on the PC in headless screenshots. This round is one look at each
on the phone.

**Where to start.** The PC is on and this chat's preview server runs on port **4175** (use 4175 only: 4174 belongs to
another chat). iPhone on the home Wi-Fi, Chrome. Read-only round: nothing is changed on the phone. The links send the
round's taps and events to the PC; the small line at the bottom left reads `t19r1 · L<level> · ...` and says
`sent N` after a level ends.

| Row | Where | Bring back |
|---|---|---|
| R1 | Open [level 7](http://192.168.10.18:4175/?level=7&round=t19r1) (or type `192.168.10.18:4175/?level=7&round=t19r1`) and play it. Two small plates side by side on one wooden board come round the belt: a **linked pair** (one is on the belt from the start, two more come later) | Can you tell both plates' colours on the board, on the near side of the belt and on the far side? |
| R2 | Still level 7: when the belt is busy, the chef holds the next plate up in a **speech bubble** over his head. A linked pair shows in it on its board, but only once or twice a play, from about 20 seconds on, for one to four seconds | Is the bubble's size right now? Did you see a pair on its board in the bubble (yes or no; Retry gives another chance if you want one)? |
| R3 | Win level 7 (Retry if it fails). The **Win panel** shows the level's stars | Do the gold stars look right? |
| R4 | Open [level 9](http://192.168.10.18:4175/?level=9&round=t19r1). One plate is under **ice** from the start, on top of a stack: a white glaze, clear in the middle; a tap on it is refused (it shakes). About 12 seconds after your first tap the ice **cracks**; at about 24 seconds it melts away. Play on and watch that plate as it passes | In both steps (whole and cracked), can you tell the plate's colour under the ice? |
| R5 | Still level 9, once the ice is gone: stop tapping and let the belt fill until the chef's bubble turns **red** with a "!" and a number counts down on the station's front (about 10 seconds after you stop). If you win before the ice is gone, Retry and stop tapping as soon as it melts | Does every seated customer show the red anger mark beside the head, clear of the order bubbles? If a bear or a tanuki (the dark animals) is seated, can you see it on them? |
| R6 | Let that countdown run out once (don't tap): the plates at the chef's spot fall off. Then **start tapping again** right away (if you keep waiting, two more countdowns fail the level) | Does a star fly from the top bar to the chef, and a grey star stay in its place in the bar? |
| R7 | Win level 9 (if it fails, tap **Retry**, not Continue, and repeat R5 and R6 on the way). The Win panel shows a gold star for each one kept and a grey star for each one lost (usually 2 gold, 1 grey) | Do the stars look right, the grey one plainly lost? |
| R8 | Anywhere | Anything odd |

Reply in one line, for example: `R1 yes · R2 right, yes · R3 right · R4 yes · R5 yes · R6 yes · R7 right · R8 none`.

**Automatic (done before the round).** On the preview build of commit `a57df88` (port 4175, folder `dist-alt/`):
`npm test` 124 passed, `npm run typecheck` clean, `node tools/play_check.mjs` through every screen all true, no
placeholder, no errors. The chef's bubble at B (133 x 104 design px, SB-T19-Q10): the new test that the built bubble
is the size the code places it by fails on the old sheet and passes after the build (293 x 273 device px at 2.2);
in a headless frame of level 7 the bubble sits where the option sheet's B showed it (centre 549.5 against 549.0), with
the pair's board inside it and the "!" on its corner in the countdown. Earlier chats' frozen frames at iPhone size:
level 9's countdown (the mark on three animals, the whole frost on a red stack), level 9 at the first thaw step (the
cracked frost), level 7 (the board on the near run and on a side run), the stars in the bar, in flight and on the Win
panel. The frost's colour readability measured in chat 2 (worst colour-blind view 10.7 whole, 14.4 cracked; bar 10).
A frozen plate in the chef's bubble: seen headless on level 15 (its frozen plates are drops 23 and 24), the whole frost on
the red top plate of a stack, the red readable (`docs/sessions/SB-T19-shots/l15-chef-bubble-frost.png`); it cannot happen
on level 9, whose one frozen plate is on the belt from the start.
**The round check** (one run): 5 findings, 5 fixed, none open. R4 said plates come out under ice, but level 9 has one,
on the belt from the start, its steps at about 12 s and 24 s after the first tap; R3 asked about grey stars on level 7,
which a player who takes no strike never sees (the grey now comes in R7 after R6's strike); R6 did not say to tap again after the strike (idle, the level fails about 16 s later); R2 did
not say the pair in the bubble is rare and short (once or twice a play, from about 20 s, 1 to 4 s); the line on the frozen plate in the bubble
(above). Checked and holding: the routes of R1, R5 and R6, the words on screen, both links answering at the PC's Wi-Fi address, the
build matching the commit, the larger bubble clear of the belt's plates. **Second run** on the fixed rows (36 simulated plays of level 9 at four speeds, stopping at 24, 27 or 30 s; 12 of
level 7): 4 findings, 4 fixed, none open. R7's "2 gold, 1 grey" is usual, not sure (2 kept in 29 of 36 plays; at your
careful speed 6 won with 2, 1 with 1, 2 failed), and Continue would leave 1 star (now "Retry, not Continue"); a quick
player can win before the ice is gone (now "Retry and stop as soon as it melts"); R2's timing at your speed; the wording
on the links. Holding: R5 to R7 as one sequence (the countdown 4 to 13 s after the stop, the strike 6 s later, a win in
31 of 33 plays that reached it). It could not tell: how it all looks on the phone, or how your play differs from the
bots'.

## Results

Round played 2026-12-02 on the iPhone (iOS Chrome 158), about 15:18 to 15:21 UTC, on the build of `a57df88`. Three page
loads sent their files (`docs/sessions/{events,frames,taps}/2026-12-02T15-1*_t19r1_*`); the taps replayed with
`tools/tap_detail.probe.ts`, the events read with `tools/pacing_read.mjs t19r1`.

| Row | The user | The files |
|---|---|---|
| R1 (the pair's board on the belt) | "yes, all good" | Level 7 won in 43.8 s, no countdown. |
| R2 (the chef's bubble, the pair in it) | "yes, all good": the size right, a pair seen on its board in the bubble | |
| R3 (the Win panel's gold stars) | "yes" | |
| R4 (the frost whole and cracked) | "yes, all good": the plate's colour readable in both steps | Level 9, first load: won in 45.8 s (one countdown of 1.4 s, ended by a tap). |
| R5 (the anger mark in the countdown) | "yes, all good" | Level 9, second load: a countdown of 6.0 s, the full length, so it ran out (R6), then one of 0.5 s; won in 48.0 s. |
| R6 (the star's flight, the grey star left) | "yes, all good" | As R5. |
| R7 (the Win panel, gold and grey) | "yes, all good" | |
| R8 | "all good" | Frame rate: after the first 10 s every window averages 60 (level 7's last, 2 s on the Win panel, 57.6); the first 10 s of each load lowest (level 7: 56 average, one second at 37 and one at 51; level 9: 59, its first second 51), the level opening. |

**What it settles.** Done when 6 is met: the four art parts and the larger chef's bubble look right on the phone, the
board in the bubble included; every row passed, nothing to fix.
