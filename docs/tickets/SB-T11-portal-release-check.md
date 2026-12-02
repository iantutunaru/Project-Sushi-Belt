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
results, the fixes and the first-play test's script; chat 3, after the two players: the findings fixed, the
criteria table, the fresh read and the close. Each long step of the user's ends its chat (rule 8).

## Decisions

| Id | Decision |
|---|---|
| SB-T11-Q1 | **No Android phone in this ticket.** The mid-range load time is a slowed headless Chrome, labelled a stand-in (Done when 2); haptics stated as untested on a device (Done when 7). The user sends the itch.io link to a tester with an Android phone after the page is published and before a recruiter gets it (SB-T12's time). |
| SB-T11-Q2 | **The A/B difference: how prominent x2 is on the Win panel.** A as today (big Next, x2 under it); B makes x2 the big button and Next a smaller "No thanks". Metric: the share of wins where the x2 ad is watched (`ad_offer`, placement x2); guardrail: levels played per session. B's look picked on a sheet of game-size shots. The paid fail offer (backlog) is the README's "what I would test next" idea instead. Not taken: the paid continue now (a price, a coin sink, a new event); x2 before the coins count up (harder to read). |
| SB-T11-Q3 | **The two first-time players** play as soon as they get the itch.io link (the draft page); the script (chat 2) fits that. |
| SB-T11-Q4 | **The draft upload is made by the assistant in the user's Chrome**, with the user's OK given in chat (AGENTS.md, Safety: "publish or upload anything" only with the user's OK): a new draft project "Sushi Parade" that SB-T12 fills in and publishes; kept a draft here. Not taken: a throwaway test project (a different address for the save test). |
| SB-T11-Q5 | **B's look: B1**, the Win panel's two rows swapped size for size (x2 the big orange button, a blue "No thanks" the size of A's x2 under it, "Next" again once x2 is used), picked on `docs/design/sb-t11-ab-win.png`. Not taken: B2 (a smaller No thanks) and B3 (plain text): they also shrink the way on, so a change in x2 watches could not be told from players not finding Next. |
| SB-T11-Q6 | **The frame-rate dips outside play get a short phone probe in chat 2** (round `docs/sessions/SB-T11-r2.md`): the same steps at the phone's full pixel density and at 2x (the `dpr` link parameter), read by `tools/ad_fps.py`. If 2x holds 60 through the mock ad, the cause is the number of pixels drawn and the fix options go to the user; if not, it is recorded as unknown and left. Not taken: record and leave now (it would not be known whether a weaker phone also dips inside a level). |
| SB-T11-Q8 | **The fix for the pixel load is picked on one more probe** (round `docs/sessions/SB-T11-r3.md`), after round 2 showed the mock ad at 45 frames a second at the iPhone's 3x density and at 60 at 2x: 3x with the browser's smoothing off (the new `aa=0` link parameter; Phaser's `antialiasGL` is on by default and nobody chose it), 2x with smoothing off, and 2x as seen, each measured through the ad and looked at on level 1, Home and the Shop. The fix and its confirming look are chat 3's. Not taken: cap the density at 2x now (proven on the phone, but it would never be known whether 3x sharpness could be kept); only make the ad cheap (the Win panel's dip and weaker phones stay as they are). |
| SB-T11-Q9 | **The one-off long frames on Home, the Shop and the Collection are recorded as known and left**: single frames of up to 87 ms on the tap that opens a panel (round t11r1), a different cause from the pixel load (the panel is built then); the user reported nothing odd there in two rounds. Round 3's files show whether fewer pixels ease them. |
| SB-T11-Q7 | **No watched first-play test in this ticket** (reopens SB-Q22 and Q3; Done when 8). Nobody can play in front of the user now; friends and family get the final itch.io link after SB-T12 publishes, with two short questions (this file, Result). The criteria table says criterion 1 was not tested with first-time players. Not taken: two players watched on the user's iPhone from the local server (exact times in the round files); one player watched. |

## Handoff

Chat 1 done (2026-12-02), including the phone round `docs/sessions/SB-T11-r1.md`: all 8 rows pass, results under the
checklist. Chat 2 next.

**Done:** the question round (Q1 to Q5); the A/B switch built and checked (Done when 4 apart from the README text,
drafted in the run log); the analytics audit in the play check (Done when 3, headless); size and load on the
stand-in (Done when 2; the iPhone's own time comes from R1's files); the release check headless (Done when 9); the
draft on itch.io (Q4); the phone round's checklist, round-checked.

**Left for chat 2:**
1. Done when 1, 2, 5 and 6 are met by the round (the run log's chat 1 entry). One thing not judged: frame-rate dips
   outside play (worst second 44 to 50 on the Win panel, the mock ad, Home); decide whether they matter (SB-T04's bar
   is met in every level measured), with `python tools/frame_read.py` on the round's frames files if so.
2. Put in SB-T12's facts: the save survives in Safari inside itch.io's frame (closing the tab, closing Safari); the
   7-day rule is untested.
3. The first-play test's script (Done when 8, `usability-test` skill): two first-time players on the user's iPhone in
   Safari on the draft's secret link (Q3: they play as soon as they get the link), about 5 minutes each, no help. The
   logger sends times only from a `round=` link, and itch.io cannot send to the PC: decide how the times are read (a
   round link on the local server, or `sbLog.json()` copied out afterwards).
4. Chat 3: the findings fixed, the criteria table (Done when 10), the fresh read of the whole diff, the close.

**Gotchas:**
- The draft's secret link is in chat 1's last message only. Never commit it: the repo is public. The project is
  `iantutunaru.itch.io/sushi-parade`, id 5503853, Draft (edit page `itch.io/game/edit/5503853`). Embed: in page 405 x
  720, Mobile friendly, orientation Portrait, Fullscreen button, no auto-start, no SharedArrayBuffer; AI disclosure Yes
  (Graphics, Sounds, Code). SB-T12 may change any of these.
- A new build for itch.io: `npm run build`, `python tools/itch_zip.py game`, upload `dist-itch/sushi-parade.zip` on the
  edit page. In Chrome the file input exists only after "Upload files" is clicked: chat 1 held the input's `click`
  with a page script and gave it the file.
- `src/core/checker.test.ts` "re-rolls" timed out (5.1 s against 5 s) while the browser pane ran the game; it passed in
  2.2 s with the pane closed (the tickets index's SB-T18 note). Close the pane before `npm test`.
- The round's servers: preview 4173 and preview-4178 (`dist/`, the game at commit 88d977a; 4178 is a site the phone
  had never opened (4177 was SB-T18's), for R1's first visit, so its save now holds R1's progress) and preview-alt 4176 (`dist-alt/`, a
  spikes build with the host page and its "Hide in 5 s" button). If gone, start them from `.claude/launch.json`;
  rebuild `dist-alt/` with `npx vite build --mode spikes --outDir dist-alt --emptyOutDir` if it was emptied.
- A tap on the host page's buttons blurs the frame, which pauses the game by itself (round check, headless Chrome);
  R4 uses the delayed hide and a swipe so the hide and the scroll-out are tested apart from that.
- Settings, Reset progress does not give a first visit: it saves `inLevel`, so a reload takes the mid-level path
  (no logo, art2 before the first screen). A first-visit timing needs empty storage (a new port, or a private tab).
- `ab` is remembered per site: the 4178 site keeps B after R1; 4173 never got B.

**Start line:** **Model:** Opus, high effort. `Read docs/tickets/SB-T11-portal-release-check.md and do it.`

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
  88d977a (`python tools/itch_zip.py game`, 4.6 MB, 20 files) played in the browser; options in the hand-over. Run game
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
