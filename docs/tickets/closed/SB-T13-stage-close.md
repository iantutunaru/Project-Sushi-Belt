# SB-T13 Stage close

**Model:** Opus, high effort. **Size:** 1 chat, a fresh one; ran 1.
**Depends on:** SB-T12 (the page live, the README written), SB-T22 (the profiles and the trailer's description; SB-T12-Q38). **Settles:** Stage 1 closed: the retro, the cleanup,
the final hours and cost, and what goes back to the project this game was made for.

## Goal

Close the stage with the `stage-close` skill, by the "Stage close" entries in `AGENTS.md` (own branch, merged
into main on the user's OK; the user pushes).

## Facts this ticket rests on

- The brief's last section: a short retro (hours, cost, what AI did well, what broke) goes back to the
  job-applications project, which revises the next game's brief. The user carries it there.
- Kept until this ticket (SB-T04-Q6): `spikes/` with both test scenes, results and tools. `pixi.js` and
  `@pixi/sound` are still under `dependencies` in `package.json` for the spikes.
- The evaluation of SB-T01 to SB-T06 behind SB-Q23 (chat sizes, redone look decisions, the fail rule found
  without bite only after the core loop was built): `docs/decisions/process.md` and
  `docs/research/difficulty-probe.md`.
- The evaluation of SB-T15 to SB-T19 (`closed/SB-T20-speed-check-cleanup.md`: why the chats ran slower and the
  tickets over their sizes, in numbers; SB-T20-Q3, Q4, Q7, Q10, Q12 to Q15) and its note in the index: the chat
  scripts run again, the larger chats judged, the first request's 85 to 92k looked into.
- "Done" for the project (`AGENTS.md`): all 15 criteria met within one working week, the page live, the README
  showing the hours and the AI cost.

## Done when

1. **The skill's steps** run: retro, the revised ticket list for the user's approval, held tickets, cleanup,
   docs, commit.
2. **The retro** in this file, with numbers from `metrics.md`: hours and cost in total and per ticket, planned
   against actual chats, which decisions were reopened and why, what AI did well, what broke, what to do
   differently in the next game. A short copy the user can carry to the job-applications project.
3. **The criteria table** of SB-T11 re-read against the live page: all 15 met, or what is open and why.
4. **Cleanup decided by the user:** `spikes/` and the PixiJS packages (SB-T04-Q6), probe tools, scratch files;
   `metrics.md` written one last time by `npm run usage -- --write`.
5. **Backlog** re-read: what a next stage would take first.

## User steps

- Approve the retro and the cleanup.
- Merge and push.

## Retro (Stage 1, approved: SB-T13-Q1)

Sources: `metrics.md` and `npm run usage` (cost, chats, peak context, time split), the run logs of the 21 closed
tickets (read by three reader helpers, checked here against `metrics.md`), `tools/chat_times.py` and
`tools/chat_close.py` re-run on 2026-12-05 (SB-T20's note), `docs/decisions/process.md`.

### Totals

70 chats by 2026-12-05, this chat included up to the last `metrics.md` write; $638.24 at API prices (ccusage's
estimate, not a bill), $29.38 a ticket on average. The game week ran from 2026-11-30 to 2026-12-03: 4 days.

Hours: 46.8 h of chat time (model 23.8 h, tools 11.6 h, waits for the user 11.5 h), with 18.8 h of breaks left
out (`npm run usage`, SB-T13-Q4). Before Q4 the tool summed 73.0 h: it counted every silence as work, and it ran
a chat's wall time to its last entry of any kind. The breaks: `fe950cb9` (SB-T17 chat 1) 420 min after 19:02,
`82b155ea` (SB-T11 chat 3) 582 min overnight after 23:45, `e72e6c64` (SB-T15 chat 2) 129 min waiting for the
user; `a0a59f0c` (SB-T17 chat 11) showed 486 wall minutes from a late entry that is no message, now 28. Chats that
ran side by side (SB-T10 beside SB-T08 and SB-T14) still count twice.

### Per ticket

Peaks are `metrics.md`'s max context per chat. Cost and hours are the usage tool's (hours = model + tools + user
split, breaks over 60 min left out). Rounds: question rounds / rounds the user played, judged or picked from a sheet.

| Ticket | Estimated chats | Actual chats (peak context each, k) | $ | h | Rounds (grilling / test) | Why the estimate missed |
|---|---|---|---|---|---|---|
| SB-T01 design round | 1 | 1 (301) | 9.10 | 0.7 | 6 / 2 sheets (style re-picked, Q4 to Q34) | held |
| SB-T02 research | 1 | 1 (264) | 12.18 | 0.7 | 1 (Q1 to Q3) / 0 | held |
| SB-T03 art check | 1 | 1 (397) | 21.36 | 3.1 | 0 / 3 contact sheets | held (3 h 3 min of the 6 h stop) |
| SB-T04 library check | 1 | 1 (406) | 14.70 | 1.6 | 1 / 7 phone rounds (r1 to r7) and the pick | held; past 320k context with seven rounds in one chat |
| SB-T05 usage tool | 1 | 1 (144) | 0.70 | 0.1 | 0 / 1 (the user ran the tool: auto mode refused the transcript read) | held |
| SB-T06 core loop | 1 to 2 | 1 (331) | 10.16 | 1.1 | 1 / 3 play rounds | held; past 320k, "three play rounds ran in one chat" |
| SB-T07 difficulty model | 2 | 5 (276, 297, 251, 281, 236) | 39.27 | 2.9 | 9 / 2 play rounds and 1 sheet | Q13: two chats would have meant giving up SB-T07-Q1; chat 1 ran no user round (past the quiet zone); rounds 1 and 2 not played by the end of chats 2 and 3 |
| SB-T08 meta and screens | 2 | 2 (378, 115) | 13.31 | 1.1 | 2 (2 sheets) / 1 (r1, all nine rows passed) | held; chat 1 past 320k, no cause written |
| SB-T10 sprites | 1 to 2 (2 to 3 by Q11) | 2 (305, 273) | 17.13 | 2.1 | 2 / 4 sheets | held inside Q11's size: "moods triple the character sprites" |
| SB-T14 blockers and levels | 2 | 4 (335, 270, 258, 267) | 29.95 | 3.5 | 7 / 3 play rounds | chat 1 past 320k; chat 2 at the quiet zone, so the rounds moved to chat 3; round 2's R4 ("game drags when I have to wait for the chef") gave Q19 and a re-roll in chat 4 |
| SB-T15 art into the game | 1 to 2 | 5 (259, 270, 185, 257, 155) | 29.84 | 2.7 | 1 / 5 (2 sheets, 2 phone rounds, the plate sheet) | chat 1 stopped at the quiet zone before the views; round 2 asked for coloured plates (Q18 to Q20) and showed a frame-rate miss; the dish size reopened (Q22) |
| SB-T18 frame stalls | 1 to 2 | 3 (296, 300, 185) | 26.22 | 1.7 | 1 / 2 phone rounds | round 2 still slow on a customer change (the door pill, 16 and 18%): chat 3 |
| SB-T17 board and UI art | 2 to 3 (4 to 5 after Q8) | 14 (265, 258, 265, 263, 260, 261, 252, 258, 267, 263, 266, 267, 260, 243) | 89.75 | 7.2 | about 20, nearly all sheet picks / 1 phone round (t17r1) | Q8 perspective (replaced SB-T15-Q13); the style pass in three methods (Q3, Q10, Q19, dropped by Q28); the U belt reopened (Q16, Q17); the user's notes reworked picks (Q22 to Q31); "the buttons need to pop" (Q38 to Q46); the counter's 4 holes against 3 and 5 slots found in chat 8 (Q47 to Q49); a new name and logo, Home and the panels from the user's notes (Q50 to Q59); 12 of 14 chats stopped at the 250k quiet zone |
| SB-T16 motion | 4 (Q15: 2) | 5 (268, 284, 224, 265, 359) | 50.19 | 3.3 | 4 / 2 (the options page, r2) | chat 1 stopped before the options page; chat 2's quiet zone came early from reading the views; SB-T19 put between (Q22); chat 4 stopped before the phone round |
| SB-T19 mark, board, frost art | 1 | 4 (272, 264, 275, 254) | 34.38 | 2.8 | 4 (9 sheets) / 1 phone round | chat 1 stopped before the picks; denser frost asked; the stars added (Q8); a wrong fact (the mark 25 px, not 52: Q7); a larger bubble asked (Q10) |
| SB-T20 speed check | 2 | 3 (208, 340, 168; the third 14 min) | 21.09 | 1.0 | 3 / 0 | held (the third chat is 14 minutes under the ticket's label) |
| SB-T21 lanterns, ice | part of a chat | inside SB-T09 chat 2 | (in SB-T09) | | 0 / 1 sheet | held |
| SB-T09 audio | 2 (SB-T20-Q14; was 1) | 2 (351, 340) | 29.85 | 2.2 | 1 / 2 (the listening page, r2) | held at the new size |
| SB-T11 release check | 3 (SB-T20-Q14; was 1 to 2) | 3 (357, 333, 263) | 50.46 | 3.2 | 2 / 5 phone rounds and 1 sheet | held at the new size; the dip outside play took a probe (Q6, Q8, Q10); round 4 missed the Shop, the Collection and Settings, so round 5 |
| SB-T12 page and README | 2 (SB-T20-Q14; was 1) | 6 (352, 367, 355, 284, 350, 338) | 90.27 | 4.1 | 5 / about 8 (sheets, the video verdict, trailer drafts, r1) | Q13 chat 1 at its size before the texts; Q18 the user rejected the cut, the trailer redone; Q22, Q24 the history rewrite (GitHub kept the old commits); the channel and the profile pulled in by the user |
| SB-T22 profiles, trailer text | 1 | 1 (365) | 17.52 | 0.6 | 1 / 0 | held |
| SB-T13 stage close | 1 | 1 (260 at the last `metrics.md` write) | 9.63 so far | 0.3 so far | 2 / 0 | held |
| (planning, setup) | | 4 (258, 272; 98, 116) | 21.18 | 0.9 | | |

### Patterns

1. **The tickets with looks to pick overran most; the rest held.** SB-T17 14 against 2 to 3, SB-T15 5 against 1
   to 2, SB-T19 4 against 1, SB-T12 6 against 2, SB-T16 5 against 4. Held: SB-T01 to T06, T08, T10, T20, T22, and
   T09 and T11 at their new sizes. A pick round costs about a chat: SB-T17 about 20 rounds in 14 chats, SB-T19 4
   in 4, SB-T12 about 8 in 6, SB-T10 4 in 2 (rows above).
2. **Before SB-T20, chats ended at the quiet zone with little work done.** Work room (peak less the context at
   the first project edit): median 104k over 51 chats before SB-T20-Q4 (the same as SB-T20 measured), median
   178k (121 to 255) over the 12 chats after, measured here from `chat_times.py` and `metrics.md` (SB-T16 chat 5
   and SB-T09 chat 1 did not log it). The tickets sized after it held (T09 2 of 2, T11 3 of 3, T22 1 of 1); T12
   overran for work the user added. The price: median $6.84 a chat before, $17.52 after (13 chats, seven of them
   partly on Fable); per k of work room about 50% more.
3. **Decisions were reopened when the user saw the thing.** SB-T17 replaced 10 earlier decisions, and the user
   went against the recommendation on 8 picks there; SB-T15-Q22 (the dish size), SB-T12-Q18 (the cut),
   SB-T01-Q34 and SB-T03-Q15 (the style). SB-T06-Q11 and SB-T10-Q1 came from photos that arrived later.
4. **A fresh read finds real faults every time.** No ticket before SB-T19 had one. Since then ten reads: 5 to
   16 findings each, 75 to 100% true (SB-T19 5, 5, 5; SB-T20 14 of 14; SB-T09 10 of 10; SB-T16 12 of 16;
   SB-T11 11 of 12; SB-T12 13 of 16 and 11 of 11; SB-T22 12 of 14). Reads of the larger chats found more per
   read (10 to 16 against 5), on larger diffs [I].
5. **The same tools broke in the same ways.** BiRefNet cut away light interiors or the background (SB-T03,
   T10, T17, T19); a Bash heredoc broke code (SB-T07, T10, T17); a round's files from headless Chrome or the
   phone went missing (SB-T11's 64 KB stop, SB-T15's R2, R3, R5, SB-T18's empty frame list).
6. **The hours figure counted pauses as work.** 26.4 of the tool's 73.0 h were breaks or no work (Totals).

### Lessons

| Lesson | Became |
|---|---|
| Size a ticket with looks to pick at one chat per pick round, counted in the ticket before it starts (pattern 1) | a line in the next game's brief (the carry copy); for agent-setup's code profile, offered with `setup-promote` on the user's OK |
| Keep the larger chats (quiet zone 330k, planned 400k) (pattern 2) | Q2 of this ticket |
| A look decided only on something seen, reference photos first (pattern 3) | already a rule: SB-Q23, SB-T20-Q13, SU-Q350; no change |
| A fresh read of every code ticket (pattern 4) | already a rule: SU-T19; no change |
| A cut-out step checks that the interior survived; scripts in files, not heredocs (pattern 5) | the heredoc rule exists (`rules-claude.md`, Shell); the cut-out check a line in the next brief's art pipeline |
| A silence over an hour is a break, not work (pattern 6) | `tools/usage.mjs` and `usage-split.mjs` (SB-T13-Q4); a line in the next brief, whose game copies the tool |

### What AI did well

- Decisions rested on measurements: the palette by CIEDE2000 under colour blindness (SB-T01), both libraries
  on the iPhone (SB-T04), the fail rule and the curve by bot sweeps at the user's tap speed (SB-T07, SB-T14),
  the heat cause (SB-T15: 2.52 to 0.29 ms a step) and the frame stalls (SB-T18: average 59.9, worst second 52)
  named from numbers, the overdraw cut from 2.38 to 1.56 (SB-T17).
- One style across 47 masters from a local model with a LoRA trained for the game (SB-T10), at about 5 minutes
  a sprite.
- Checks shown to fail before they counted (the analytics audit on five breaks, `art.test.ts`, `zip_check`).
- The whole game, page, trailer and profiles in 4 days.

### What broke

- Tickets with looks ran 2 to 5 times their size (pattern 1); 12 of SB-T17's 14 chats stopped at the quiet zone.
- Tool failures repeated (pattern 5); Python's launcher installed 164.7 MB into a wrong folder (SB-T09);
  `git worktree remove --force` emptied `node_modules` through a junction (SB-T16).
- Wrong numbers reached the user before they were checked (SB-T12: a cut count from a probe that read 4 s;
  SB-T19-Q7: the mark's size).
- Criterion 1 was never tested with a first-time player (SB-T11-Q7); criterion 9's setup link stays out
  (SB-T12-Q7).

### Criteria against the live page (2026-12-05)

Read signed out at `https://iantutunaru.itch.io/sushi-parade`: Released, HTML5, five screenshots, the trailer
embedded (`qg6dI57UkxM`), the Source code link, the cover; Run game shows level 1's board in the frame. The
trailer's description: both links now clickable (`python tools/yt_description.py qg6dI57UkxM`, exit 0; on
2026-12-03 both were plain text, SB-T22). No game code changed after SB-T11's close (`git log -- src
index.html`), so SB-T11's evidence stands.

| # | State |
|---|---|
| 2, 4, 6, 10, 12, 13, 14, 15 | met (SB-T11's Result) |
| 3 | met; haptics untested on a device (no Android phone, SB-T11-Q1) |
| 5 | met on the iPhone 13 and a slowed desktop stand-in; no weaker phone tried |
| 7, 11 | met in the README (SB-T12) |
| 8 | met, read on the live page today |
| 9 | met but for the setup repo's link, which stays private (SB-T12-Q7) |
| 1 | not tested with first-time players (SB-T11-Q7) |

### Carry copy (for the job-applications project)

> Sushi Parade, the game 1 retro. Built 2026-11-30 to 2026-12-03 (4 days) in 70 Claude Code chats, $638 at API
> prices (an estimate), 47 hours of chat time (breaks over an hour left out; 73 h counted them). 13 of the 15
> criteria met in full; criterion 9 met but for the README's link to the setup repo (kept private); criterion 1
> (understood in 5 s) never tested with first-time players (nobody available).
>
> AI did well: decisions from measurements (the library on the phone, the fail rule by bot sweeps at my tap
> speed, frame-rate causes named from numbers), one art style across 47 sprites from a local model, the whole
> game, page and trailer inside the week.
>
> What broke: tickets with a look to pick ran 2 to 5 times their size (the board and UI art took 14 chats
> against 2 to 3); chats stopped early at a small size until the chat size was raised; the same tool faults
> repeated (cut-outs, capture scripts).
>
> For the game 2 brief: reference photos and the every-screen sheet before any art code; size a look ticket at
> one chat per pick round; large chats (330k quiet zone) from the first chat; a fresh read of every code ticket;
> a first-play test with a new person booked early; count pauses over an hour as breaks; decide early whether
> the setup repo is public, or drop the link from the criteria.

## Decisions

| Id | Decision |
|---|---|
| SB-T13-Q1 | **The retro and its carry copy approved** as written; the user carries the copy to the job-applications project. |
| SB-T13-Q2 | **Two changes offered to agent-setup in one `/setup-promote`, typed by the user:** the larger chats (quiet zone 330k, planned 400k; SB-T20-Q4) as the shared default, and sizing a ticket with looks to pick at one chat per pick round. What fills a chat's first 85 to 92k (SB-T20's open question) is measured in game 2's first chat, opened with the unused connectors off. Not taken: keeping both for this project only. |
| SB-T13-Q3 | **No Stage 2: Stage 1 closes the project.** The backlog stays as the list a later stage would start from. |
| SB-T13-Q4 | **A silence over 60 minutes between two messages is a break, not work:** `tools/usage.mjs` and `usage-split.mjs` leave it out of a chat's wall time and show it as a column; `metrics.md` and the README's hours rewritten. Not taken: one sentence in the README. |
| SB-T13-Q5 | **`spikes/` kept as the record of the library pick** (SB-T04); `pixi.js` and `@pixi/sound` moved to devDependencies; a short `spikes/README.md`. Replaces SB-T04-Q6's "kept until the stage close". |
| SB-T13-Q6 | **Every script in `tools/` kept**, since the tickets cite them; `art/pipeline/t17_sheet.py` stays broken with its note (now in the backlog). |
| SB-T13-Q9 | **The motion options page kept** behind `?motion` as the record of the motion picks (SB-T16-Q18 left it to this ticket); its comment and `src/README.md` say so. Not taken: deleting `src/lab/motionLab.ts` and the switch. Found by the fresh read. |
| SB-T13-Q10 | **`art/work/` kept** (2.3 GB, gitignored; SB-T20-Q2 left it to this ticket), so every pipeline step can run again; the user deletes it by hand when the space is needed. Found by the fresh read. |
| SB-T13-Q7 | **The old chat scratch folders deleted** (126, 1.93 GB, none cited by a doc); this chat's kept. |
| SB-T13-Q8 | **The index's four open notes move to the backlog** with their sizes (the checker test's time limit, the capture tools' fixed ports, headless Chrome stopping after 64 KB, `t17_sheet.py`); SB-T20's note to this ticket removed, the retro answers it. |

## Result

Stage 1 closed and with it the project (SB-T13-Q3). Done when 1: the skill's steps ran (retro, the round Q1 to
Q8 and Q9, Q10, no held ticket, the cleanup, the docs, the commits). 2: the retro above with its carry copy
(Q1). 3: the criteria read against the live page, the table above. 4: the cleanup by the user's answers (Q5 to
Q7, Q9, Q10), `metrics.md` written by `npm run usage -- --write` (70 rows). 5: the backlog re-read, no Stage 2;
the index's notes moved there (Q8).

## Handoff

Open, all the user's:

- Merge `sb-t13-stage-close` into main (asked at the end of chat 1) and push.
- Type `/setup-promote` for SB-T13-Q2: the larger chats (quiet zone 330k, planned 400k) as agent-setup's
  default, and one chat per pick round for a ticket with looks to pick (the retro's Lessons).
- Carry the retro's carry copy to the job-applications project (Q1).
- In game 2's first chat: open it with the connectors that project does not use switched off and read its first
  request with that project's copy of `tools/chat_readin.py` (what fills the 85 to 92k, Q2).
- `art/work/` (2.3 GB, gitignored) stays until the user deletes it by hand (Q10).

**Model:** Opus, high effort.
Start line: `/setup-promote the two changes of SB-T13-Q2 in docs/tickets/closed/SB-T13-stage-close.md`

## Run log

### Chat 1 (2026-12-05, Opus 5.5 at high effort, the header's)

- Facts: three `reader` helpers read the 21 closed tickets (119.5k, 133.1k, 125.5k tokens); their rows checked
  here against `metrics.md` and `npm run usage`. `chat_times.py`, `chat_readin.py 14`, `chat_close.py 14` re-run
  (SB-T20's note). The live page read signed out in the built-in browser; Run game showed level 1 only once the
  hidden pane was in front.
- The round: Q1 to Q8 answered as recommended; Q9, Q10 (from the fresh read) as recommended.
- Q4's check: `fe950cb9` 450 to 30 wall minutes (420 break), `2a137f4c` (no gap) 42 to 42; with
  `USAGE_BREAK_MIN=100000` `fe950cb9` is 450 again. After the fresh read: `abc`, `0`, `-5` exit 2, `60` and
  unset exit 0 with the same totals.
- Cleanup: 126 scratch folders removed (1.93 GB); the second dry run keeps only this chat's.
- Checks: `npm test` 137 passed, but one failure on a cold first run (6.9 s against 2.9 s), its name not
  captured, then four runs all passed (the backlog's checker-test row may be it [I]); `npm run typecheck` clean;
  `npm run build`; `node tools/play_check.mjs http://localhost:4173` errors none (104 s).
- Fresh read (`checker`, 86.4k tokens): 9 findings, 8 true, 7 fixed (the break limit's parsing; the retro's
  counts of reads and Fable chats; the carry copy's cost and criterion 9; the long-frames note restored to the
  backlog; `metrics.md` names the setting; AGENTS.md rewrapped), 1 passed to the user (the motion page and
  `art/work/`: Q9, Q10), 1 dropped (finding 7, SB-T04's text still says "until the stage close": closed tickets
  stay as written, Q5 records the replacement).
- Peak context: 260k at the last `metrics.md` write, before the close's edits.
