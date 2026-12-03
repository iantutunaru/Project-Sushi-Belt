# SB-T11 Portal fit and release check

**Model:** Opus, high effort. **Size:** 3 chats (SB-T20-Q14; was 1 to 2).
**Depends on:** SB-T09 (the game complete: art, juice, audio). **Settles:** criteria 5, 6, 7 and 12 to 14 measured
on the finished game; all 15 criteria listed with their evidence before the page is made (criterion 1 without a
first-play test, SB-T11-Q7).

## Goal

Check the finished game the way a swipe-feed portal and a first-time player will meet it, fix what fails, and
leave a table of the 15 acceptance criteria (`docs/brief.md`) with evidence for each.

## Facts this ticket rests on

- The logger and its events are built by the earlier tickets (SB-Q21); this ticket audits them and adds the A/B
  difference.
- Frame tests so far (SB-T04): the cross-origin host page (`spikes/host/`, the servers in `.claude/launch.json`),
  a draft itch.io upload; pause on `visibilitychange`, `blur` and scroll-out under half, resume only on a tap.
  Music did not exist then. Since SB-T09 (round 2, `docs/sessions/SB-T09-r2.md`): on the bare page, with music, the
  pause after the Home Screen, a lock and a tab switch is silent and the sound comes back after the tap, in iPhone
  Chrome and Safari; a loop that loads during a pause waits for the resume (`tools/sound_check.mjs` row 5). Not yet
  tried inside the itch.io frame.
- Changed after SB-T09's round, not yet seen on the phone (SB-T21): the lanterns in front of the wall picture, and the
  frozen plate's new frost (the dish frozen, the coloured rim clear, SB-T21-Q2); a phone row on a level with ice
  (level 9) looks at both.
- Targets (SB-Q13): under 3 MB on the wire to the first level, under 5 MB in total. Criterion 5: loads in about
  15 s or less on a mid-range phone. Criterion 13: playable within about 3 s.
- The user's phone is an iPhone 13, faster than mid-range. Whether an Android phone can be borrowed was not
  answered (SB-Q22): ask at the start.
- Unknown, found out here: whether a save survives in Safari inside itch.io's frame (SB-T04's Handoff;
  `docs/research/itchio-html5.md`).
- The first-play test: two people who have never seen the game (SB-Q22), run with the `usability-test` skill.
- **From SB-T18 (`closed/SB-T18-frame-stalls.md`, Result):** SB-T04's frame-rate bar met on a first visit on the
  iPhone 13 in iOS Chrome (average 59.9, worst second 52), on the local server; to re-check on the itch.io page.
  The phone runs plain script 10 to 25 times slower than the PC (a number loop 79 to 87 ms against 3.3 to 8.6
  ms); the phone warm after 13 minutes of play. On a desktop browser Phaser 4.2.1 links a shader the first time a
  batch draws a new number of textures: about 17 ms each, headless, not measured as a problem.

## Done when

1. **In a frame:** in the cross-origin host page and in a draft itch.io upload, on the iPhone in Safari and
   Chrome: the game pauses and its sound and music stop when the frame is hidden or scrolled out; it resumes on a
   tap; taps work after.
2. **Size and load:** bytes on the wire to the first level and in total against SB-Q13 (`tools/build_size.mjs`
   or its successor); time to the first tap accepted on the iPhone. A mid-range phone is stood in for by headless
   Chrome with the processor and network slowed, the settings written down and the result labelled as a
   stand-in; an Android phone is used as well if one is at hand.
3. **Analytics audit:** a scripted play-through in which every event of `docs/design/rules.md` section 10 fires
   with the right data; `session_end` on hide; the export command works; nothing shows on screen.
4. **The A/B switch** (SB-Q21): one small difference picked in this ticket's round, set by a link parameter, the
   version in every event; and the "what I would test next" text for the README: the idea, the metric it moves,
   how the result would be read.
5. **Save inside itch.io's frame** on iPhone Safari: does progress survive leaving and coming back. Recorded; if
   it does not, the page text says so (SB-T12).
6. **Frame rate** (SB-T07-Q34): measured across a whole level on the iPhone (the user saw it drop late in a level
   in SB-T07's round 2), and the stall of 0.7 to 1.0 s early in the first play after each page load that round's
   tap files show (`docs/sessions/SB-T07-r2.md`, Still unknown). Fixed here if the cause is in the game. The
   whole-level run and the phone's heat are first measured and fixed in SB-T15 (SB-T14-Q18); here they are
   re-checked on the complete game.
7. **Haptics** on an Android phone if one is at hand; otherwise stated as untested on a device.
8. **First-play test: not run (SB-T11-Q7).** Was: two first-time players, about 5 minutes each, no help given,
   watched for the first right tap within about 5 s with no text (criterion 1), where they stall and what they say
   the game is. Instead: two questions for the friends and family who get the final link (Result), and criterion 1
   listed as not tested with first-time players.
9. **Release check:** no debug UI; the test hook and the round-only link parameters show nothing in a normal
   run; no placeholder art; no errors in the console over a full play-through.
10. **The criteria table** in this file: all 15, each with its evidence (a file, a measurement, a round) or what
   is still open.
11. **Checks, close:** `npm test`, `npm run typecheck`, the play check on the production build; close by the
    ticket rules.

## The question round covers

- Android phone: yes or no.
- What the A/B versions differ in (candidates: the Continue offer against the backlog's paid mock offer; where
  the x2 button appears), and the metric.
- Who the two players are and when, so the test script fits them.

## User steps

- The frame and load checks on the phone; the draft upload to itch.io. (No first-play test, SB-T11-Q7.)

Rounds: at most two in a chat (ticket rule 8); the phone checks are one round, chat 2's probe (SB-T11-Q6) another.

Chats (SB-T20-Q14): chat 1, the facts check, the questions, the analytics audit, the A/B switch, size and load,
the release check and the phone round's checklist; chat 2, after the phone round and the draft upload: their
results and the fixes (the frame-rate probes, SB-T11-Q6 to Q10; no first-play test, SB-T11-Q7); chat 3, the
confirming round, the criteria table, the fresh read and the close. Each long step of the user's ends its chat (rule 8).

## Decisions

| Id | Decision |
|---|---|
| SB-T11-Q1 | **No Android phone in this ticket.** The mid-range load time is a slowed headless Chrome, labelled a stand-in (Done when 2); haptics stated as untested on a device (Done when 7). The user sends the itch.io link to a tester with an Android phone after the page is published and before a recruiter gets it (SB-T12's time). |
| SB-T11-Q2 | **The A/B difference: how prominent x2 is on the Win panel.** A as today (big Next, x2 under it); B makes x2 the big button and Next a smaller "No thanks". Metric: the share of wins where the x2 ad is watched (`ad_offer`, placement x2); guardrail: levels played per session. B's look picked on a sheet of game-size shots. The paid fail offer (backlog) is the README's "what I would test next" idea instead. Not taken: the paid continue now (a price, a coin sink, a new event); x2 before the coins count up (harder to read). |
| SB-T11-Q3 | **The two first-time players** play as soon as they get the itch.io link (the draft page); the script (chat 2) fits that. |
| SB-T11-Q4 | **The draft upload is made by the assistant in the user's Chrome**, with the user's OK given in chat (AGENTS.md, Safety: "publish or upload anything" only with the user's OK): a new draft project "Sushi Parade" that SB-T12 fills in and publishes; kept a draft here. Not taken: a throwaway test project (a different address for the save test). |
| SB-T11-Q5 | **B's look: B1**, the Win panel's two rows swapped size for size (x2 the big orange button, a blue "No thanks" the size of A's x2 under it, "Next" again once x2 is used), picked on `docs/design/sb-t11-ab-win.png`. Not taken: B2 (a smaller No thanks) and B3 (plain text): they also shrink the way on, so a change in x2 watches could not be told from players not finding Next. |
| SB-T11-Q6 | **The frame-rate dips outside play get a short phone probe in chat 2** (round `docs/sessions/SB-T11-r2.md`): the same steps at the phone's full pixel density and at 2x (the `dpr` link parameter), read by `tools/ad_fps.py`. If 2x holds 60 through the mock ad, the cause is the number of pixels drawn and the fix options go to the user; if not, it is recorded as unknown and left. Not taken: record and leave now (it would not be known whether a weaker phone also dips inside a level). |
| SB-T11-Q7 | **No watched first-play test in this ticket** (reopens SB-Q22 and Q3; Done when 8). Nobody can play in front of the user now; friends and family get the final itch.io link after SB-T12 publishes, with two short questions (this file, Result). The criteria table says criterion 1 was not tested with first-time players. Not taken: two players watched on the user's iPhone from the local server (exact times in the round files); one player watched. |
| SB-T11-Q8 | **The fix for the pixel load is picked on one more probe** (round `docs/sessions/SB-T11-r3.md`), after round 2 showed the mock ad at 45 frames a second at the iPhone's 3x density and at 60 at 2x: 3x with the browser's smoothing off (the new `aa=0` link parameter; Phaser's `antialiasGL` is on by default and nobody chose it), 2x with smoothing off, and 2x as seen, each measured through the ad and looked at on level 1, Home and the Shop. The fix and its confirming look are chat 3's. Not taken: cap the density at 2x now (proven on the phone, but it would never be known whether 3x sharpness could be kept); only make the ad cheap (the Win panel's dip and weaker phones stay as they are). |
| SB-T11-Q9 | **The one-off long frames on Home, the Shop and the Collection are recorded as known and left**: single frames of up to 87 ms on the tap that opens a panel (round t11r1), a different cause from the pixel load (the panel is built then); the user reported nothing odd there in two rounds. Round 3's files show whether fewer pixels ease them. |
| SB-T11-Q10 | **The fix for the pixel load: the game asks for a drawing surface without the browser's smoothing, and the density stays as the screen's own** (`src/main.ts`, Phaser's `antialiasGL` off; `aa=1` turns it on for a round that compares). Round t11r3 on the iPhone 13: at 3x the mock ad holds 60 frames a second with smoothing off against 45 with it on, Home and the Shop 59.6 against 57.7, and the user saw nothing worse. Built in chat 2; confirmed on every screen in chat 3's round. Not taken: a cap at 2x as well (the user saw blurrier sprites at 2x, with smoothing on and off); leave it. |

## Result

**The two questions for friends and family (SB-T11-Q7)**, sent with the final link; SB-T12 checks the wording:

1. What did you tap first, and how long did it take before you knew what to do?
2. In one sentence, what is the game about?

A third, if the user wants one: Where, if anywhere, did you get stuck or stop playing?

**The README's "what I would test next" (Done when 4), for SB-T12** (chat 1's draft, reworded in chat 3: the build can
run the test by link, it does not split visitors itself): *What I would test next.* The build has an A/B switch: a link
with `ab=B` makes the Win panel's x2 (a rewarded ad that doubles the coins) the big button and Next a smaller "No
thanks"; every logged event carries the version. Metric: the share of wins whose x2 ad is watched; guardrail: levels
played a session. Read: B wins if its share is higher at the agreed confidence and levels a session do not drop. At a
30% base rate [I, not measured], seeing a rise to 35% at 95% confidence and 80% power takes about 1,400 wins per version
(two-proportion test). The next test: a mock paid continue beside the rewarded Continue on the Fail panel (the genre's
top hook), measured by continues per fail and coins spent, guarded by retries a fail.

**The 15 criteria (Done when 10).** The evidence was collected by a reader and each line checked against its file by
chat 2; row 5 completed by chat 3 from round r4. Every round is the user's own, on an iPhone 13 and a PC; no first-time player and no other phone has
played (SB-T11-Q1, Q7).

| # | Criterion (short) | State | Evidence |
|---|---|---|---|
| 1 | Core loop understood within 5 s, no text | **Not tested with first-time players** (SB-T11-Q7) | What exists: level 1 teaches with no text, a hand taps a plate after 2 s without a tap, a first visit goes straight into level 1 (`docs/design/rules.md`, teaching levels and "First visit"); the user's rounds `SB-T06-r2` R1 (the first-move hint: "Yes, much better now") and `SB-T14-r1` R1 (levels 1 to 5 read without text); the user's own first tap 2,174 ms after a cold load (`SB-T11-r1` R1) |
| 2 | A curve over 20 or more levels; fail, then retry in one tap | Met | `src/data/levels.ts` (20 rows, the last Hard); the curve in `docs/design/rules.md` section 5 and in numbers in `closed/SB-T14-blockers-levels.md` (33 to 46 s on levels 6 to 10, 45 to 63 s from 11); `npm run levels`; retry: `SB-T08-r1` R2 pass |
| 3 | Juice: feedback, particles, sound and music, shake, haptics | Met; haptics untested on a device | `SB-T16-r2` R1 and R6 (the strength, the countdown and strike with its shake); `SB-T09-r2` R2 ("none" missing, late or too loud); haptics: none on the iPhone, no Android phone at hand (SB-T11-Q1) |
| 4 | Title screen, settings, progress saved, no placeholder art, no debug UI | Met | Home is the title screen (rules section 7); `SB-T09-r2` R6 (Sound, Music, Haptics off at once and kept); the save: `SB-T08-r1` R7 and `SB-T11-r1` R6 (Safari inside itch.io's frame, after closing the tab and Safari; the 7-day rule untested); the release check (run log, chat 1) |
| 5 | Loads in about 15 s on a mid-range phone; steady frame rate in portrait | Load: met on a stand-in. Frame rate: met on the iPhone 13, in levels and outside play (SB-T11-Q10); no weaker phone tried | Stand-in (headless Chrome, CPU 4x): 12.21 s on DevTools' Slow 4G preset (562.5 ms, 1.44 Mbps), 9.21 s on a lighter 150 ms, 1.6 Mbps (run log, chats 1 and 3). iPhone 13 on the shipped build (`SB-T11-r4`): level 9 whole level average 60.0, worst second 59; outside play, the Fail panel, the Win panel and the mock ad 60 in every second, Home and its panels 59.8 over 70 s (`SB-T11-r5`). The same round with the old smoothing back on: the ad 45.5 (rounds `SB-T11-r2`, `r3`: 45.0 to 46.5) |
| 6 | Analytics events, local logging | Met | The play check's audit: every event of rules section 10 with its data, `session_end` on hide, the export; A and B all true, 35 events; shown to fail on five deliberate breaks (run log, chat 1). Not shown to fail: x2 watched, Continue watched, the export |
| 7 | A "what I would test next" note | Text drafted; the README is SB-T12's | The A/B switch is built (SB-T11-Q2, Q5; rules section 10); the note's draft in the run log, chat 1 |
| 8 | Store-style page | SB-T12 | |
| 9 | README | SB-T12 | |
| 10 | A rewarded-ad moment with a mock ad, logged | Met | `SB-T08-r1` R1 (x2) and R2 (Continue) pass; `ad_offer` in rules section 10; `SB-T11-r1` R1; the mock ad seen in rounds t11r2 and t11r3 |
| 11 | 20 or more levels; the README says how the count scales | Levels met; the README text is SB-T12's | `src/data/levels.ts`; the scaling path in `closed/SB-T14-blockers-levels.md`, Result, chat 2, item 8 |
| 12 | Runs in an iframe: pauses and mutes when hidden, resumes | Met (iPhone) | `SB-T11-r1` R4 (a cross-origin frame, Chrome and Safari), R5 and R7 (itch.io's frame) |
| 13 | Playable within about 3 s, the first action on the first screen | Met on the iPhone on Wi-Fi | First tap 2,174 ms after a cold load, the player's reaction included (`SB-T11-r1` R1). The stand-in: 1.96 s with the CPU slowed 4x, 9.21 s with 150 ms and 1.6 Mbps as well, 12.21 s with DevTools' Slow 4G; the criterion does not say which network |
| 14 | Total download under about 5 MB | Met | 4.386 MB raw, 3.271 MB on the wire in all, 1.485 MB to playable (run log, chat 1); comparable portal games 1.96 and 7.18 MB (`docs/research/portal-size.md`) |
| 15 | One art style across every screen | Met | The every-screen sheet judged one style (SB-T17-Q61, `closed/SB-T17-board-ui-art.md`, Result 5); `SB-T17-r1` R1; the art added later seen on the phone: `SB-T19-r1`, `SB-T11-r1` R2 and R3. No every-screen sheet was judged after SB-T19 and SB-T21; every screen was looked at on the phone for edges on the shipped build (`SB-T11-r4`, `r5`) |

## Handoff

None: the ticket is closed (2026-12-03). Next: SB-T12, from its file (its facts hold what this ticket learned, the
itch.io draft's old build among them).

## Run log

### Chat 1 (2026-12-02, Opus, high effort)

- Facts checked against the code before the round: every file and decision the ticket names exists as stated. The
  start hook reported one other chat writing in the checkout in the last 30 minutes; the tree was clean.
- Question round: Q1 to Q4; Q5 (B's look) picked on `docs/design/sb-t11-ab-win.png` (A and three B looks at game size,
  from `tools/win_shot.mjs`).
- **A/B (Done when 4):** `WinLayout` in `src/screens/ResultPanels.ts`, set from the version in `src/main.ts`; rules
  section 10 and `src/README.md` say what differs. Draft of the README's text, for SB-T12: *What I would test next.*
  The build already runs an A/B test: version B makes the Win panel's x2 (a rewarded ad that doubles the coins) the big
  button and Next a smaller "No thanks". Metric: the share of wins whose x2 ad is watched; guardrail: levels played a
  session. Read: B wins if its share is higher at the agreed confidence and levels a session do not drop. At a 30% base
  rate [I, not measured], seeing a rise to 35% at 95% confidence and 80% power takes about 1,400 wins per version
  (two-proportion test). The next test: a mock paid continue beside the rewarded Continue on the Fail panel (the
  genre's top hook), measured by continues per fail and coins spent, guarded by retries a fail.
- **Analytics audit (Done when 3):** `tools/play_check.mjs` checks every rules-10 event with its data, the version on
  each, `session_end` on a hide and `session_start` on a show, `sbLog.json()`, and no text on the page. A and B: all
  true, 35 events, no page errors. Fail case: five deliberate breaks (no version, `shop_open` removed, an extra field on
  `level_start`, text on the page, no `session_end` on hide) failed 7 rows; restored. Not shown to fail: x2 watched,
  Continue watched, the export.
- **Size and load (Done when 2, stand-in):** `npm run size`: 2.594 MB raw (1.466 gzip) before the first level, 4.386 MB
  raw (3.222 gzip) in all; SB-Q13's 3 and 5 MB met even raw. `tools/load_check.mjs`, headless Chrome at 390 x 844 x 3,
  cache off, median of 3: CPU 4x + slow 4G (150 ms, 1.6 Mbps) playable 9.21 s, first tap accepted 9.34 s; CPU 4x + fast
  3G (562.5 ms, 1.44 Mbps) 12.21 s and 12.38 s; CPU 4x alone 1.96 s; PC 0.80 s; 1.485 MB on the wire to playable,
  3.271 MB in all (the preview server gzips; itch.io's CDN gzips the scripts too: `board-*.js` arrives as 399,966
  bytes). Fail case: the motion page, never a level, stopped at a 20 s limit with exit 1. Labelled a stand-in (Q1).
- **Release check (Done when 9, headless):** no text on the page in a normal run, no placeholder texture, no page errors
  over the play check's full run, A and B. The round status line only with `round=`, the hook only with `test`;
  `motion` (the options page, kept to the stage close, SB-T16-Q18) and `level=` open only by link.
- **Found and fixed:** `src/assets/sprites/manifest.json`'s hash of `tools/build_sprites.py` was stale (SB-T21 edited a
  comment after its build), so `art.test.ts` failed; `python tools/build_sprites.py` left all three sheets byte for
  byte and refreshed the hash; 137 passed.
- **itch.io draft (Q4):** made in the user's Chrome: project `sushi-parade` (id 5503853), Draft, the zip of commit
  658193f (`python tools/itch_zip.py game`, 4.6 MB, 20 files) played in the browser; options in the hand-over. Run game
  on the PC: level 1 with the logo.
- **Host page:** `spikes/host/main.ts` `page=game` frames the game from the other port (headless shot); built into
  `dist-alt/`, served on 4176 for R4.
- Phone round `docs/sessions/SB-T11-r1.md`, R1 to R8. Round check run 1 (round-checker, about 158k tokens, 17 min):
  7 findings, all true, all fixed: R1's reset did not give a first visit (now port 4177); R3 started from a pause button
  that does nothing on an end panel (now the panel's house button) and named items not as shown (Red lantern, Wave
  print, the $0.99 button); R4's button taps pause the frame by themselves (now "Hide in 5 s" on the host page and a
  swipe); level 1 can end between R5's and R7's steps (now one plate, then the away-and-back); R1 and R2 asked about
  stutter, which the files measure (dropped); SB-T11-Q5 was missing from the table (logged). Its note on the hand-over
  naming the draft's address and id: kept, the address is the page SB-T12 publishes and the id opens nothing without
  the user's sign-in. Run 2 (about 99k tokens, 8 min) rechecked the fixed rows: R1's first visit, the report handler
  on the new port, R4's delayed hide (shown both ways headless) and the scroll-out pause all hold; 3 findings, all true,
  fixed after it and not rechecked (two runs per round): the phone had opened 4177 in SB-T18 (R1 moved to 4178); no
  space under the host box on a phone (the box now 55svh); R3's step back to A did nothing (dropped).
- Peak context: not measured (`tools/chat_times.py` has no peak column); 129 requests when the hand-over was drafted.
- **Round t11r1 results (the user's reply, 2026-12-02): all 8 rows pass.** Done when 1: the game goes silent and pauses
  when the cross-origin frame is hidden or swiped away (Chrome, Safari) and when the browser is left from itch.io's frame
  (Safari Home Screen and lock, Chrome tab switch); back on a tap, taps work. Done when 2: `first_tap` 2,174 ms from a
  cold first visit on the iPhone 13 (iOS Chrome, local Wi-Fi). Done when 5: the save survives in Safari inside itch.io's
  frame after closing the tab and after closing Safari (level 2 both times). Done when 6: level 2 average 58.9, worst
  second 50; level 9 whole level average 59.9, worst second 53 (SB-T04's bar met); the longest gap 126 ms, so SB-T07's
  early stall did not show; outside play the worst second fell to 44 to 50 (not judged). SB-T21's lanterns and frost
  confirmed on the phone; B's Win panel as built.

### Chat 2 (2026-12-02 to 12-03, Fable 5.2, high effort)

- **Model:** the header asks for Opus; the chat ran on Fable 5.2. It said so in its first message and stopped; the
  user answered "Carry on here".
- **Round 1's open item, measured** (`python tools/fps_read.py`, `frame_read.py` and the events files): the dip
  outside play is not one-off hitches. During the mock ad the phone runs a steady 44 to 46 frames a second with no
  frame over 33 ms and the game's own step at 3 to 4 ms; the Win panel alone 55 to 58 (one second at 48); Home, the
  Shop and the Collection 50 to 58 with single long frames (up to 87 ms) on the taps that open a panel (Q9: left).
- **Question rounds:** Q6 (probe the dip), Q7 (no watched first-play test; the user: "we will have to skip testing on
  other people's phones", "I will be sending the final itch link to friends and family", then "No watched test" on a
  follow-up), Q8 (the fix picked on one more probe; "Agreed"), Q9.
- **Round 2** (`docs/sessions/SB-T11-r2.md`, the `dpr` link parameter): all rows as expected; 3x 45.0, 44.8, 45.2,
  2x 60.0, 60.0; nothing looked less sharp at 2x on level 1. New tools: `tools/ad_fps.py` (the ad's seconds; shown to
  print round 1's dip as below the bar and a 60-frame stretch as at the bar) and `tools/ad_dry_run.mjs`.
- **Found in the code:** Phaser's `antialiasGL` is on by default (`node_modules/phaser/src/core/Config.js`, line 362)
  and `src/main.ts` never set it, so the game's WebGL surface is smoothed. Its cost on the phone: unknown, round 3.
- **Round 3** (`docs/sessions/SB-T11-r3.md`): the `aa=0` link parameter (`src/main.ts`), `smooth` in the frames
  file's first line (`src/platform/probeHooks.ts`). Headless: smoothing on without the parameter, off with it, at 3x
  and 2x; the play check as shipped, with `aa=0` and with `dpr=2`: all true, 35 events, no errors; typecheck clean,
  `npm test` 137 passed.
- **SB-T12's facts** updated (the draft, the save in Safari, no first-play test, no Android phone, the zip command).
- **Helpers:** reader (the criteria's evidence): 94.6k tokens, 22 calls, 2.2 min; every line it gave was checked
  against its file, two line numbers were off by one or two, none wrong. Round-checker, round 2: run 1 119.8k tokens,
  8 min, 4 findings, all true, fixed; run 2 63.8k tokens, 3 min, 1 finding, true, fixed after it. Round 3: run 1
  125.3k tokens, 7.4 min, 4 findings, all true, fixed (among them this chat's own pixel figure, which did not
  reproduce, and a claim about what smoothing changes that the code contradicts); run 2 53.2k tokens, 1.5 min, 3
  findings, all true, fixed after it (Home's dashed empty decoration spots are drawn live; Home's numbers cannot be
  split from the seconds before them).
- Peak context: about 330k tokens at the last commit (the size hook's own figure, at the quiet zone's start).
- **Round 3's result** (the user's reply: `R1 done · R2 no · R3 sprites got blurrier · R4 sprites got blurrier · R5
  none`): three of four loads arrived. At 3x the ad ran at 46.5 with smoothing on and at 60 in every second with it
  off; at 2x with smoothing on, 60. Home and the Shop (mixed figures): 57.7, 59.6, 59.5. So the cost is the smoothing,
  and 2x is out on its look.
- **The fix (Q10, "Agreed"):** `src/main.ts` asks for an unsmoothed surface unless the link says `aa=1`. Headless at
  iPhone size: the default link reports smoothing off, `aa=1` on, `aa=0` off. The play check on the fixed build: every
  check true, 35 events, no page error; type check clean; `npm test` 137 passed. Not yet seen on the phone as the default: chat 3's
  round.

### Chat 3 (2026-12-03, Opus 5.5, high effort)

- Model and effort matched the header. The start hook reported one other chat writing in the checkout in the last 30
  minutes; the tree was clean and the last commit was chat 2's.
- **Round t11r4** (`docs/sessions/SB-T11-r4.md`): level 9 through with an idle fail first (the Fail panel 26.0 s after one
  tap, headless), the Win panel, the mock ad, Home, and one `aa=1` load of the ad. Dry runs: `tools/ad_dry_run.mjs` on
  the default and `aa=1` links (`ad_fps.py` printed smoothing OFF and on), a scratch walk of R1's path; play check all
  true. Round check run 1 (round-checker, 132k tokens, 17 min): no row to fix; 2 findings, both true: the message's R1
  wording (put back); headless desktop Chrome stops sending a round's files after about 64 KB on one page (cause not
  known; a note in the tickets index).
- **Round t11r4's results:** all rows passed by the reply. The ad 60 in every second as shipped, 45.5 with `aa=1`;
  level 9 whole level 60.0, worst second 59. Criterion 5 completed, the criteria table out of draft.
- **Fresh read** (checker, 145k tokens, 6.5 min, `git diff fd52585..HEAD` without the round data files): 12 findings,
  11 true and 1 partly. Fixed: criterion 5's "Home and the panels" figure (it was a mixed minute; now the windows it
  rests on); `load_check.mjs`'s profiles relabelled from Chrome's own source (`front_end/core/sdk/NetworkManager.ts`,
  devtools-frontend, read 2026-12-03 [V]: DevTools' Slow 4G is 562.5 ms, 1.44 Mbps, called Fast 3G before May 2024),
  so `slow4g` is now that preset and `target4g` the lighter 150 ms, 1.6 Mbps one, rerun at 11.81 and 9.36 s against
  chat 1's 12.21 and 9.21; criteria 5 and 13 and round 1's file relabelled; round 4's idle-fail figure reworded (its 55
  is the second in which the level opened); the stale chat plan and decision order; a play-check row for B's button
  ("No thanks", then "Next" after x2; false with the relabel removed, true restored, A and B all true, 35 events); the
  A/B note reworded (the build runs the test by link, it does not split visitors), moved into Result for SB-T12; the
  dry-run tools stop with exit 2 when Chrome does not start (exit 1 before, shown with a program that is not Chrome);
  `load_check`'s median says NOT SEEN instead of NaN and the version regex in the play check takes `ab=B` only (both
  not shown to fail); two stale comments. Dropped: `WinLayout` repeating `AbVersion`, since `screens/` may not use
  `analytics` (`src/README.md`, the layer map). Passed to the user: finding 1, below.
- **Round 4's R3:** the files held no `shop_open` in rounds 3 and 4, though round 1's files hold one from the phone;
  the user: "Looked at Home only". Rounds 3 and 4 corrected; the Shop, the Collection and Settings went to round 5 (the
  target's fourth round, past the cap of three, by the user's choice of the offer).
- **Round t11r5** (`docs/sessions/SB-T11-r5.md`): the three screens. Round check run 1 (round-checker, 95k tokens, 7
  min): no finding; its note that `docs/sessions.md` said events go out only when a play ends was true (they go within a
  second of each event, `src/main.ts`) and is fixed. Results: all rows pass, `shop_open` logged, Home and its panels
  59.8 over 70 s.
- Checks at the close: `npm run typecheck` clean, `npm test` 137 passed, the play check on the production build all
  true for A and B.
- Peak context: not measured by a tool; the chat was restarted once mid-way (a question interrupted, asked again).
