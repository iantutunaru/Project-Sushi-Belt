# SB-T11 round 1: the game in a frame, on itch.io, and its load on the iPhone (~30 min)

**Why.** The game is complete (art, motion, sound), and now it is checked the way a portal and a first-time player
will meet it. It has been played only on its own page so far, never inside another site's frame with its music, and
never from itch.io. This round:
- plays it inside a frame from another site (a local stand-in for a portal), where it must go silent and pause when the
  frame is hidden or scrolled away, then come back on a tap;
- plays it on the itch.io draft page in Safari and Chrome, where it must go silent and pause when you leave the
  browser, and keep your progress when you leave and come back;
- times a cold first visit (to your first tap) and the frame rate across whole levels;
- looks at three things changed since the last round: the lanterns now hang in front of the wall picture on Home; the
  frozen plate's new frost (the dish frozen, the plate's coloured rim clear); and the A/B test's version B, where the
  Win panel's big button is x2 and Next becomes a smaller "No thanks".

**Where to start.** The PC is on, with three of this chat's servers running: the game on port **4173**, the same
game on port **4178** (a site the phone has never opened, so R1 is a true first visit) and the frame page on port
**4176**. iPhone on the home Wi-Fi, **ringer switch on** (not silent), volume about two thirds up. Chrome
unless a row says Safari: links tapped in the chat open in Chrome; for Safari, type the address into Safari's address
bar. The links with `round=t11r1` send the round's taps, events and frame rate to the PC (the small line at the bottom
left reads `t11r1 · ...` and says `sent N` after a level). The itch.io rows use the draft page's **secret link**, given
in the chat message only (this file is public). Writes, all yours to undo: R1 leaves a save and version B on the 4178 site (used only by this round); R3 takes a
free mock coin pack and buys two decorations on the 4173 site; R5 and R6 make a save on itch.io's draft (yours; it goes with the draft if you delete it).

| Row | Where | Bring back |
|---|---|---|
| R1 | **Chrome:** open [the first visit](http://192.168.10.18:4178/?round=t11r1&ab=B) (or type `192.168.10.18:4178/?round=t11r1&ab=B`). Level 1 opens with the big logo: **tap the glowing plate as soon as you can**. Play level 1 to the win. The Win panel should show a big orange **x2** button with a blue **No thanks** under it (version B): tap **No thanks**. Level 2 opens with its new-dish card: tap the card and play level 2 to its end (win or fail) | Did the Win panel show x2 big and "No thanks" under it? |
| R2 | **Chrome:** open [level 9](http://192.168.10.18:4173/?round=t11r1&level=9) (`192.168.10.18:4173/?round=t11r1&level=9`). Play it to its end at your normal pace. Watch the plate under ice: the dish looks frozen (pale, frosted) while the plate's coloured rim stays clear; the ice cracks after about 12 s and melts at about 24 s | Easy to see which plate is frozen? |
| R3 | Same page: on the Win or Fail panel, tap the round **house** button at its top-right corner. On Home: **Shop** (bottom bar), the green **$0.99** button beside "Handful of coins", **OK** on the demo sheet, close the Shop. **Collection** (bottom bar), the **Decor** tab: buy **Red lantern** (40) and **Wave print** (45) (each places itself), close. Look at the wall on Home | Do the lanterns and their cord hang **in front of** the wall picture (not behind it)? |
| R4 | **The frame page, Chrome then Safari:** open [the frame page](http://192.168.10.18:4176/spikes/host/?page=game&port=4173) (Safari: type `192.168.10.18:4176/spikes/host/?page=game&port=4173`). The game sits in a box from another site; buttons are above it. A tap on any of those buttons pauses the game by itself, so the hide comes 5 s after the tap. In the box: if Home shows, tap the big **Level** button; tap a plate so the music plays. **(a)** Tap **Hide in 5 s**; the game pauses ("tap to continue"): tap it at once so the music plays again, then wait: about 5 s after the button the box disappears. Listen. Tap **Show**, then tap the game: music back; tap a plate: it works. **(b)** Swipe the page up from the empty space under the box (not on the game) until the box is out of sight (do not use the Scroll buttons). Listen. Swipe back down: the game shows "tap to continue"; tap it: music back; tap a plate. Do each step while a level runs with music on (if a level ends, tap **Next** or **Retry** first). Do (a) and (b) in Chrome, then in Safari | For Chrome and Safari, (a) and (b): silent once hidden or swiped away, back on the tap, plates tappable after? |
| R5 | **itch.io in Safari:** type the secret link into Safari's address bar, tap **Run game**. Level 1 opens: tap one plate and wait until the music plays. **(a)** Swipe up to the Home Screen, wait 5 s, open Safari again: listen, then tap "tap to continue" (only that, no plate). **(b)** Lock the phone with the side button, wait 5 s, unlock: listen, then tap "tap to continue". Now play level 1 to the win, tap **Next**, close level 2's card and tap **one plate** in level 2 | (a) and (b): silent while away and paused when back, music back after the tap? |
| R6 | **itch.io in Safari, the save:** close the game's tab (Safari's tab button, the × on the tab). Open a new tab, type the secret link again, **Run game**. Then swipe Safari away in the app switcher (swipe up from the bottom and hold, flick Safari up), open Safari again, the secret link, **Run game** | Each time: did it open in level 2 (or Home with **Level 2**), or back at level 1 with the logo (progress lost)? |
| R7 | **itch.io in Chrome:** tap the secret link in the chat (it opens in Chrome), **Run game**, tap one plate and wait until the music plays. Open a new tab, wait 5 s, switch back to the game's tab: listen, then tap "tap to continue" and play on | Silent while away, music back after the tap? |
| R8 | Anywhere | Anything odd? |

Reply in one line, for example: `R1 yes · R2 easy · R3 in front · R4 Chrome a yes b yes, Safari a yes b yes · R5 a yes b yes · R6 level 2, level 2 · R7 yes · R8 none`. The frame rate and the time to your first tap come from the files the round links send.

**Automatic (done before the round).** On the production build of commit `658193f` (`dist/`, served on ports 4173 and 4178; the
commits after it change tools and docs only, and the host page, built into `dist-alt/` and served on port 4176): `npm run typecheck` clean,
`npm test` 137 passed; `node tools/play_check.mjs` through every screen with every check true and no page error, with
`?ab=A` and with `?ab=B` (35 events each). New checks of this chat, each shown both ways:
- The play check's A/B layout row passed on A (Next above x2) and on B (x2 above No thanks), and failed when the game
  ignored the link's version.
- The play check's event audit passed (every event of rules section 10 with its data, the version on each,
  `session_end` on a hide and `session_start` on a show, no text on the page), and failed on a build with five
  deliberate breaks: no version, `shop_open` removed, an extra field on `level_start`, text on the page, no
  `session_end` on a hide. Its x2-watched, Continue-watched and export rows were not shown to fail.
- `tools/load_check.mjs` (a cold first visit in headless Chrome at iPhone size, the processor 4x slower, standing in
  for a mid-range phone): playable in a median of 9.21 s at 150 ms, 1.6 Mbps (lighter than DevTools' Slow 4G preset; SB-T11 chat 3), 12.21 s on DevTools' Slow 4G (562.5 ms, 1.44 Mbps; the profile was named fast 3G then), 1.96 s with
  only the processor slowed, 0.80 s on the PC; 1.49 MB on the wire to playable, 3.27 MB in all. Its fail case, a page
  that never shows a level, stopped at its limit with exit 1.
- Size (`npm run size`): 2.59 MB raw (1.47 MB gzip) before the first level, 4.39 MB raw (3.22 MB gzip) in all, against
  3 MB and 5 MB (SB-Q13). itch.io's CDN sends the scripts gzipped (checked on the draft's files).
- The draft on itch.io runs the zip on the PC (Run game: level 1 with the logo). The frame page shows the game from the
  other port (headless shot).
- Round check (round-checker): run 1, 7 findings, all fixed (R1's reset gave no first visit; R3's start and item names;
  R4's button taps pause the frame by themselves; level 1 ending between R5's and R7's steps; stutter questions the
  files answer; SB-T11-Q5 not logged). Run 2 on the fixed rows: R1, the report handler on the new port, R4's delayed
  hide and the scroll-out pause hold headless; 3 findings fixed after it, not rechecked (R1 moved to 4178, the host
  box shorter so there is space to swipe under it, R3's step back to A dropped). Cannot tell: whether a tap on the host
  page's buttons pauses the frame on iOS too; whether Safari shares the save between the frame and the bare 4173 page
  (R4's "if Home shows" covers both).

## Results

The user's reply (2026-12-02): `R1 - yes · R2 easy · R3 in front · R4 Chrome a yes b yes, Safari a yes b yes · R5 a yes b
yes · R6 level 2, level 2 · R7 yes · R8 none`. All rows pass.

- **R1:** B's Win panel as built (x2 big, No thanks under it). From the events file (iPhone Chrome, cold first visit on
  4178): `first_tap` 2,174 ms from load, the player's reaction included (criterion 13: about 3 s). Level 2 (`fps_read.py`):
  average 58.9, worst second 50, meets SB-T04's bar; the longest gap 126 ms, so SB-T07's early stall of 0.7 to 1.0 s
  did not show. Level 1 was too short for a window of its own; the first minute with the Win panels, the mock ad and
  level 1 averaged 55.5, worst second 44.
- **R2:** the frozen plate easy to see. Level 9, whole level 50 s: average 59.9, worst second 53, meets the bar. The
  minute after it (Home, the Shop, Collection): average 56.2, worst second 50.
- **R3:** the lanterns hang in front of the wall picture (SB-T21-Q1 confirmed on the phone).
- **R4:** the cross-origin frame in Chrome and Safari: silent when hidden (the delayed hide) and when swiped away, back
  on the tap, plates tappable after (Done when 1).
- **R5, R7:** itch.io's frame, Safari (Home Screen, lock) and Chrome (tab switch): silent away, paused, music back on
  the tap (Done when 1).
- **R6:** the save survives in Safari inside itch.io's frame after closing the tab and after closing Safari: level 2
  both times (Done when 5). Not tested: Safari's 7-day rule (`docs/research/itchio-html5.md`).
- Still unknown: the frame-rate dips outside play (worst second 44 to 50 on panels, the ad and Home) were not judged
  here; they are not in a level, where the bar is met.
