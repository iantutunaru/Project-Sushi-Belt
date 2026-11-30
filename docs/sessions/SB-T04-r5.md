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

## Results (2026-11-30, the user's reply and 10 screenshots)

The draft project was made on the user's itch.io account (title "Sushi Bar 0.4 Test", Draft; zip shown as 538 kb).

| Row | Came back | Settles | Still unknown |
|---|---|---|---|
| R1 PC, desktop Chrome 158 | inside itch.io's frame (`iframe true`, 360x640): first frame 1453 ms (ttfb 522 ms, over the internet from itch.io's CDN); 30 s run avg 170, min second 169, 0 gaps; the fullscreen button filled the screen (Chrome's "press Esc" bar showed) | the build runs from itch.io's CDN; fullscreen works on the PC | |
| R2 iPhone | "it filled the screen from beginning"; tapping itch.io's fullscreen button did nothing (screenshot: Chrome, 390x675, the button bottom right) | on the iPhone itch.io starts the game filling the browser window; its fullscreen button has no effect (matches the research: no fullscreen API on iPhone) | |
| R3 iPhone, Phaser scene | iOS Chrome 158, `iframe true`: first frame 292 ms (another load 100 ms); 30 s run avg 59.84, min second 58, gaps over 25 ms 155, max 39 ms; loop played | Phaser passes the frame rate bar inside itch.io's frame | |
| R4 iPhone | paused and silent, one tap brought the loop back, **but after that, plates no longer took taps** (the panel still did) | **bug, fixed below** | |
| R5 | probe beeped on touchend | a touch unlocks audio inside itch.io's frame | |
| R6 | "had to press back twice" in iOS Chrome to leave the game | leaving takes two back steps on the iPhone (the chooser page adds one here) | |

itch.io edit page option names as shown (for SB-T12): Embed options "How should your project be run in your page?":
"Embed in page" with "Manually set size"; "Viewport dimensions" Width and Height; "Frame options": "Mobile friendly" with
"Orientation" (Portrait chosen), "Automatically start on page load", "Fullscreen button", "Enable scrollbars",
"SharedArrayBuffer support (Experimental)". "Visibility & access": Draft, Restricted, Public; a Draft page has a
"Secret URL" link. "Release status": "In development". "Pricing": "$0 or donate", "Paid", "No payments". "AI
generation disclosure": Yes or No. Uploads: "File size limit: 1 GB". [V] screenshots

**The R4 bug.** Cause: Phaser listens for touches on the whole window and has one touch pointer by default
(`input.activePointers` 1, `core/Config.js:281`). The touch on the Paused screen claimed it at `touchstart`; the
Paused screen then called `preventDefault()` on the `touchend`, and Phaser's window handler skips prevented events
(`input/touch/TouchManager.js:300`), so the pointer stayed held. On the iPhone every new touch has a new identifier,
so nothing ever released it. [V] source; reproduced with real touch events in headless Chrome
(`tools/touch_resume_check.mjs`: the first tap after resuming was lost, there because the emulator reuses touch id 1).
Fix: the Paused screen blocks the touch at `touchstart` and lets `touchend` through (`spikes/shared/pause.ts`), and
Phaser's resume releases any held touch pointer with `Pointer.reset()` (`spikes/phaser/main.ts`). After the fix the
check gives 4 of 4 taps for Phaser and PixiJS. Phone check: round 6.

The frame timing gaps: Phaser showed 155 gaps over 25 ms in R3 (inside itch.io's frame, with taps), against 0 to 23
in the local runs, so the gap count moves with the conditions; frames delivered stayed at the bar. [V] This weakens
"steadier timing" as a reason for SB-T04-Q5; the build-speed reason (level 3) does not depend on it. [I]
