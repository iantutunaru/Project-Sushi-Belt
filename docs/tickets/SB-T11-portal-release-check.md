# SB-T11 Portal fit and release check

**Model:** Opus, high effort. **Size:** 3 chats (SB-T20-Q14; was 1 to 2).
**Depends on:** SB-T09 (the game complete: art, juice, audio). **Settles:** criteria 5, 6, 7 and 12 to 14 measured
on the finished game; criterion 1 tested with two first-time players; all 15 criteria listed with their evidence
before the page is made.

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
8. **First-play test:** two first-time players, about 5 minutes each, no help given. Watched: is the first right
   tap made within about 5 s with no text (criterion 1); where they stall; what they say the game is. The logger
   gives the times. Each finding is fixed here, or goes to the user as a new ticket if it changes a rule.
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

- Bring two first-time players and watch them with the script.
- The frame and load checks on the phone; the draft upload to itch.io.

Rounds: at most two in a chat (ticket rule 8); the phone checks are one round, the first-play test the other.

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

## Handoff

## Run log
