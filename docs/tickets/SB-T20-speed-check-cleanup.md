# SB-T20 Speed check and cleanup

**Model:** Fable, high effort (chat 1: the user's pick; chat 2: its question round re-evaluates how the last four
tickets are run, SB-T20-Q8). **Size:** 2 chats.
**Depends on:** none. **Settles:** why the chats ran slower, in numbers; the leftovers cleared; the rules and files
changed so that a chat gets more done; why tickets overran and what changes for SB-T09, SB-T11, SB-T12 and SB-T13.

## Goal

The user: "the last couple of chats have been running slower and slower", meaning long silent waits, less done per
chat, and long checks at the end of a chat (SB-T20-Q1). Measure it, clear what can be cleared, change what causes
it, and look at why tickets need more chats than planned.

## Done when

1. The slowness is measured from the transcripts, by scripts kept in `tools/`. Done, chat 1.
2. The leftovers are cleared (SB-T20-Q2). Done, chat 1.
3. The chat size line is in `AGENTS.md` (SB-T20-Q4). Done, chat 1.
4. The brief for the 2-minute hook is in this file (SB-T20-Q3, Q11). Done, chat 1.
5. The file changes are made: the wait rule in the ticket rules and the cause and time limit of
   `tools/commons_search.py` (Q3); the `art/` and `tools/` script lists moved out of `AGENTS.md` (Q4); the recheck
   line in `docs/sessions.md` (Q7); the hand-over limit with its script, shown to pass and to fail (Q10).
6. The overrun look: the run logs of SB-T15, SB-T17, SB-T19 and SB-T16 read, the causes named with their numbers, a
   question round, and the rule changes for SB-T09, SB-T11, SB-T12 and SB-T13 logged (Q5, Q8).
7. A note in the index asks the stage close to run the scripts again and judge the larger chats (Q4).
8. The fresh read of the ticket's diff, then the close.

## Facts (measured 2026-12-02, chat 1)

From all 54 chats' transcripts in `~/.claude/projects/`, by `tools/chat_times.py` (tool time by kind of command),
`tools/chat_readin.py` (the model's seconds per request, quick tools, context at the first project edit),
`tools/chat_long_calls.py` (calls over N seconds), `tools/chat_close.py` and `tools/chat_helpers.py` (the helper
agents). The timing was shown on both cases: the calls it lists at 601 s are the ones whose own result says "did not
complete within its 600s timeout"; a plain Edit or Read shows 0.1 s. Cost and wall time from `npm run usage`.

Not slower:

- The model: a median of 4.2 to 5.4 s per request in every build chat since day 1; about 5k output tokens per model
  minute throughout.
- Read, Edit, Write, Grep: 0.1 s in every chat.
- The checks: `npm test` about 9 s; a headless play-through about 84 s in SB-T06 and about 105 s now.
- The PC (i7-14700K, 63.7 GB): 33.7 GB free, the CPU near idle when measured.

Slower or wasteful:

| What | Measured |
|---|---|
| Dead waits, SB-T19 chats 3 and 4 | 27.5 of 109 wall minutes: `commons_search.py` never returned (601 s, cause unknown), a wait loop whose exit condition could not come true (601 s), a screenshot script retried to its 280 s limit twice (453 s). All foreground, against the shared "Long runs" rule. Two more foreground waits of 271 s and 218 s in SB-T19 chat 1, one of 218 s in SB-T16 chat 4. |
| Working room per chat | The first request carries 92k tokens (81k on 2026-11-30; what fills it is not measured). In 5 of the last 8 build chats the first project edit came at 178k to 196k. Chats end near 265k. |
| Planned chats against ran | SB-T07 2 and 5; SB-T14 2 and 4; SB-T15 1 to 2 and 5; SB-T18 1 to 2 and 3; SB-T17 2 to 3 and 14; SB-T19 1 and 4. |
| SB-T16's hand-over | 19.7k of the file's 39.8k characters. |
| `AGENTS.md` | 10.3k of 11.9k characters is "Where things are"; 5.8k of that is the `art/` and `tools/` script lists. |
| Round check | Full runs of 18.1, 10.5, 14.4 and 9.3 min; a recheck of the fixed rows 4.0 min. Twice in full in SB-T16 chat 3: 24.9 of 52 min. Of a full run 6 to 11 min is the checker's own requests (46 to 80 of them). Found: 9 findings in SB-T19, all true; a blocker in SB-T16 (blank stages at 3x). |
| Fresh read | 5.5, 1.7 and 2.3 min; 5 findings each, all true. |
| The app | Open since 09:49 with 33 chat processes alive, 13.8 GB in all. Not tied to the slowness (Q1). |
| Git | 3,155 loose objects, no pack, 160 MB. |

Totals when measured: 54 chats, $397.67 (ccusage's estimate), 43.2 h wall time (model 22.7, tools 9.1, user 11.3).

## The overrun look (chat 2)

Read: the run logs and decisions of SB-T15, SB-T17, SB-T19 and SB-T16; `npm run usage` (cost and peak context per
chat); `python tools/chat_readin.py 27` (context at the first project edit, what was read before it). "Work room"
below is a chat's peak context less its context at the first project edit: a measured stand-in for the tokens a
chat has for its own work.

| Ticket | Planned, ran | Cost | Where the chats went |
|---|---|---|---|
| SB-T15 | 1 to 2, ran 5 | $29.84 | Chat 1 stopped at the quiet zone before the views. Chats 4 and 5 came from the user's round 2 and 3: the plates changed (Q18), the dish size reopened (Q22), the frame-rate miss looked into (Q20). |
| SB-T17 | 2 to 3, ran 14 | $89.75 | Chats 1 to 7 found the look (planned: 2): 10 decisions replaced an earlier one, three of them SB-T15's (Q13 the view, Q14 the station, Q15 the icons), made in words before a photo or a mock-up existed; the style pass went through three methods (Q3, Q10, Q19) and was then dropped for the board (Q28). Chats 8 to 10 put it into the game (planned: 1; the perspective needed a camera and new view code). Chats 11 to 13 were added by the user's notes: the name, the logo, Home, the panels, the play icon, the curtains. Chat 14 closed. 11 of the 14 run log entries end with "stopped at the quiet zone"; every chat peaked at 243 to 267k. A fact missed until chat 8: levels use 3 to 5 tray slots, the painted counter had 4 holes. |
| SB-T19 | 1, ran 4 | $34.38 | Chat 1 reached the quiet zone with the option sheets alone. Added by the user: denser frost options, the strike stars (Q8), the larger bubble (Q10). Four facts in the ticket were wrong (the bubble showed no board; the mark on level 1; the old mark 25 px, not 52, which led to Q7; the frost's place on a stack). 27.5 minutes of dead waits. |
| SB-T16 | 4, at chat 5 | $27.20 | Chat 1 stopped before the options page after two question rounds; chat 2 reached the quiet zone "from reading the views". |

The causes, with their numbers:

1. **A chat holds about 104k tokens of work.** Over the 22 chats of SB-T17, SB-T19 and SB-T16: the first request
   carries 85 to 90k, the first project edit comes at 107 to 196k, the peak is 224 to 284k; the work room is 72 to
   163k (median 103k for SB-T17). The sizes were estimated on 2026-11-30, when build chats peaked at 301 to 406k
   (SB-T03 397k, SB-T04 406k, SB-T06 331k; SB-T08 378k and SB-T14's first 335k the day after): about twice the
   work room. From SB-T15 on no chat passed 300k. SB-T20-Q4 (quiet zone 330k) gives back about 180k.
2. **The ticket file is read again by every chat and grows.** SB-T17's own file was the largest thing read before
   the first edit in 10 of its 14 chats: 26k characters in chat 4, 59k in chat 10. Its hand-overs were kept one
   under another (248 of 793 lines at the close), its run log is 367 lines. `docs/tickets/README.md` (13k) and
   `src/README.md` (19 to 22k) are read in full by most build chats.
3. **Looks decided before they were seen.** See SB-T17 above. SB-Q23's rule 2 asks for reference photos first; it
   does not ask for a mock-up at game size before a decision that a later ticket builds on.
4. **Work added in the middle of a ticket** was taken into the running ticket each time: about 3 chats in SB-T17,
   2 in SB-T19, 2 in SB-T15.
5. **Stale facts in a ticket written earlier:** five found late (four in SB-T19, one in SB-T17), two of which led
   to a decision or a rebuild (SB-T19-Q7, SB-T17-Q47).
6. **Dead waits** (Facts): fixed by Q3.

Not known: what fills the first request's 85 to 92k (the app's own prompt, the tool list, the skills list and the
shared rules load before the project's files; `AGENTS.md` was 3k of it and is 1.8k now). A test for the stage
close: one chat opened with the connectors this project does not use switched off, its first request read with
`python tools/chat_readin.py`.

## Decisions

| Id | Decision |
|---|---|
| SB-T20-Q1 | "Slower" is long silent waits and less done per chat, and the checks at the end of a chat are long too. Not the app window. |
| SB-T20-Q2 | Stop the three servers and ComfyUI; pack the git store; keep `art/work/` until the stage close. |
| SB-T20-Q3 | Dead waits: a hook in agent-setup that refuses a foreground command asking to wait longer than 2 minutes, a line in the ticket rules (every wait loop and network script carries a time limit), and a request time limit in `commons_search.py` once the cause of its hang is found. |
| SB-T20-Q4 | More work per chat: read less (the `art/` and `tools/` script lists move from `AGENTS.md` to `art/README.md` and `tools/README.md`, one line each stays; hand-overs held to what is open) and larger chats for this project, quiet zone 330k, planned 400k (changes SU-Q103 for this project only). Judged after the next two chats by the true findings of their fresh reads. |
| SB-T20-Q5 | The evaluation covers the speed and a mid-stage look at why tickets overrun, with rule changes for the four tickets left. The game against the 15 criteria stays with SB-T11. |
| SB-T20-Q6 | The results live in this ticket; the measuring scripts in `tools/`; the chats labelled in `tools/usage.mjs`. |
| SB-T20-Q7 | After a round check's findings are fixed, the second run rechecks only the fixed rows and their siblings. A line in `docs/sessions.md`. The fresh read stays as it is. |
| SB-T20-Q8 | Chat 2, on Fable at high effort, makes the file changes and then does the overrun look with its question round. SB-T16's chat 5 does not wait for it. |
| SB-T20-Q9 | SB-T20's changes are committed on `sb-t16`, by path. The user starts SB-T16's chat 5 after chat 1's last commit. |
| SB-T20-Q10 | A hand-over is at most 6,000 characters; the rest goes to the run log or the decisions table. A script prints the ticket's section sizes and fails above the limit, run at each close. SB-T16's present hand-over stays as it is for chat 5. |
| SB-T20-Q11 | The hook is built in agent-setup by a chat the user starts there once the branch `ianis/real-stretch-counts` is merged, from the brief below. |
| SB-T20-Q12 | **Work that comes up in the middle of a ticket goes to the backlog by default** (`docs/design/backlog.md`), with its cost in chats; the user pulls it into a ticket by saying so; what fails one of the 15 criteria is fixed at once (ticket rule 3). As recommended. Not taken: into the running ticket as until now (about 7 chats in SB-T15, SB-T17 and SB-T19), a new ticket right away. |
| SB-T20-Q13 | **A look, a layout or a sound is decided only on something seen or heard**: a sheet at game size (a rough mock-up is enough) or a page with play buttons, never on a description, also for a later ticket (ticket rule 8; extends SB-Q23's rule 2). As recommended. |
| SB-T20-Q14 | **The sizes of the tickets left, with a chat ending at each long step of the user's** (over about 45 minutes; the hand-over written before the step is handed over): SB-T09 2 chats (was 1), SB-T11 3 (was 1 to 2), SB-T12 2 (was 1), SB-T13 1; 8 chats against 4 to 5. Estimates from the measured work room (about 104k a chat before, about 180k to the new quiet zone), not measurements; each ticket's chats are listed in its file. As recommended. Not taken: the old sizes. |
| SB-T20-Q15 | **Three working rules:** a chat that starts a ticket checks the ticket's facts that name code or files against the code before its first question round (rule 1); the hand-over sits above the run log and replaces the one before it, and a continuing chat reads to the end of the hand-over (rule 5, the ticket template); the hand-over is written before a long step is handed to the user (rule 8). As recommended. |

## Brief for the 2-minute hook (agent-setup)

- **What it does.** A PreToolUse hook on Bash and PowerShell. It refuses a call whose `timeout` is above 120000 ms
  unless `run_in_background` is true, and says: run it in the background, say when it should end, report at each
  check. With the timeout at 2 minutes or less, the tool itself moves a command that is still running to the
  background, so a hung command or a wait loop costs 2 minutes at most.
- **The calls it would have caught** (all asked for 400000 or 600000 ms in the foreground): SB-T19 chat 3, the
  Commons search (601 s); SB-T19 chat 4, the wait loop (601 s) and the retried screenshot script (453 s); SB-T19
  chat 1, a wait loop (271 s) and a ComfyUI batch (218 s); SB-T16 chat 4, two play-throughs in one call (218 s).
  `python tools/chat_long_calls.py 200 a965685d 846b9d4d 01ac374d d446abc6` prints them.
- **Pass case:** `timeout` 600000 with `run_in_background` true; `timeout` 120000 in the foreground; no `timeout`.
- **Fail case:** `timeout` 600000 in the foreground.
- **To settle there:** whether helper agents fall under it (the round checker's own runs reached 181 s), and
  whether the limit is one number for every project.

## Run log

- **Chat 1** (2026-12-02, Fable at high, started by the user as a question round; peak context under the 250k
  quiet zone, no helpers). Measured the 54 chats (Facts). Two question rounds, Q1 to Q11. Stopped the Vite servers
  on 5173, 5174 and 4174 and ComfyUI (port 8188); afterwards nothing listened on 4173 to 4176, 5173, 5174 or 8188.
  `git gc`: 3,155 loose objects to 0, two packs, 155.76 MiB; `git fsck --connectivity-only` reported nothing but
  dangling objects. The five scripts copied into `tools/` and run from there. The chat size line added to
  `AGENTS.md`; the hook's own pattern matches the new file and not the one before it. No game code changed, so the
  tests were not rerun.

## Handoff

Open, for chat 2:

1. **File changes** (Done when 5):
   - Q3: a line in the ticket rules of `docs/tickets/README.md`: every wait loop and network script carries a time
     limit, and a run over 2 minutes goes to the background. Find why `tools/commons_search.py` hung in SB-T19 chat
     3 (the call is in `python tools/chat_long_calls.py 600 a965685d`; cause unknown, not looked into), then give
     its requests a time limit.
   - Q4: move the `art/` and `tools/` script lists from `AGENTS.md` to `art/README.md` and `tools/README.md`; one
     line each stays. The five `chat_*.py` scripts are not listed anywhere yet: list them in `tools/README.md`.
   - Q7: the recheck line in `docs/sessions.md`.
   - Q10: the 6,000 character limit in ticket rule 5 and the script that prints a ticket's section sizes and fails
     above it; show it failing on `SB-T16-motion-feedback.md` as it is now and passing on a short hand-over.
2. **The overrun look** (Done when 6), then its question round.
3. **Tidy the scripts:** `tools/chat_times.py` keeps two dead lines and an unused `model_time`; the fresh read
   covers all five.
4. **Index note** for the stage close (Done when 7), the fresh read, the close.

Gotchas:

- Every chat until the close shares the `sb-t16` checkout: `git status` and the last commits first, commit by path.
- The scripts sort chats by the transcript file's change time; a chat the app touched later can show up among the
  "last N".
- `tools/usage.mjs` still warns about two chats with no ticket id (93f5e022, 03c2e3e6); not this ticket's.
- ComfyUI is stopped; a chat that makes art starts it again.

**Model:** Fable, high effort.

`Read docs/tickets/SB-T20-speed-check-cleanup.md and do it.`
