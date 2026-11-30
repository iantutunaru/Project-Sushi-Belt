# SB-T04 round 5: a draft itch.io upload (~20 min)

**Why.** The game will live on itch.io, inside itch.io's own frame. Before building on Phaser, this checks the real
thing: does the scene run there, pause and go quiet, and what do itch.io's Play and fullscreen buttons do on the
iPhone and the PC. The upload stays a **draft**: nobody but you can see it, and you can delete it after (SB-T04-Q2).

**Note.** On itch.io the panel cannot send to the PC (an https page can't reach a local http address), so it will
say `NOT SENT: screenshot`. Here the screenshots are the results.

## Setup on the PC (you, about 5 min)

1. The file: `E:\Documents\Claude\Games for CV\Project Sushi Belt\dist-itch\sb-t04-spikes.zip` (0.55 MB).
2. itch.io > your Dashboard > **Create new project**.
3. **Title**: anything neutral, e.g. `sb-t04 test`. **Kind of project**: HTML.
4. **Uploads**: upload the zip, tick **This file will be played in the browser**.
5. **Embed options**: **Embed in page**, viewport **360 x 640**; tick **Mobile friendly** and, if offered,
   orientation **Portrait**; tick **Fullscreen button**. Leave SharedArrayBuffer **off** and click to play **on**.
6. **Visibility**: **Draft**. Save. Write down the exact option names you saw (they go into SB-T12).
7. On the phone, open the project page in a browser where you're logged in to itch.io (a draft shows only to you).
   Logging in is your step.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | PC browser, the project page: click **Run game**, then the **Phaser test scene**. Wait for the top line to show `30 s: avg ...`, then click itch.io's **fullscreen button** (bottom right). | Screenshot with the top line in view, before and after fullscreen. Did fullscreen fill the screen? |
| R2 | **iPhone, Safari** (type the itch.io address or open it from your itch.io dashboard): tap **Run game**. | Screenshot right after: did it fill the screen, and what itch.io controls show? |
| R3 | Same: tap **Phaser test scene**, tap 3 or 4 plates on the lower half, wait for `30 s: avg ...`. | Screenshot with the top line in view. Did the loop play? |
| R4 | Same scene, loop playing: swipe to the Home Screen, wait 5 s, come back, tap Paused once. | Silent while away, one tap brought it back? |
| R5 | Go back to the chooser (browser back, or reload and Run game again), open **Probe**, tap **Unlock on touchend**. | Beep? |
| R6 | Leave the game: what does it take to get back to the itch.io page (a close button, browser back, nothing)? | What you did. Anything odd in any row. |

**Reply** with the screenshots plus one line, e.g. `R1 fills, yes · R2 fills, X top left · R3 yes · R4 yes · R5 beep ·
R6 tapped X · option names: ...`.

## Results

(filled in after the round)
