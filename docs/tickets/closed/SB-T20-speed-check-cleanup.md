# SB-T20 Speed check and cleanup

**Model:** Fable, high effort (chat 1: the user's pick; chat 2: its question round re-evaluates how the last four
tickets are run, SB-T20-Q8). **Size:** 2 chats; ran 2.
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
   line in `docs/sessions.md` (Q7); the hand-over limit with its script, shown to pass and to fail (Q10). Done,
   chat 2.
6. The overrun look: the run logs of SB-T15, SB-T17, SB-T19 and SB-T16 read, the causes named with their numbers, a
   question round, and the rule changes for SB-T09, SB-T11, SB-T12 and SB-T13 logged (Q5, Q8). Done, chat 2 (Q12 to
   Q15).
7. A note in the index asks the stage close to run the scripts again and judge the larger chats (Q4). Done, chat 2.
8. The fresh read of the ticket's diff, then the close. Done, chat 2.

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
| Dead waits, SB-T19 chats 3 and 4 | 27.5 of 109 wall minutes: `commons_search.py` never returned (601 s; the cause, found in chat 2, is in the run log), a wait loop whose exit condition could not come true (601 s), a screenshot script retried to its 280 s limit twice (453 s). All foreground, against the shared "Long runs" rule. Two more foreground waits of 271 s and 218 s in SB-T19 chat 1, one of 218 s in SB-T16 chat 4. |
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
   work room. From SB-T15 on no chat passed 300k. With SB-T20-Q4's quiet zone of 330k the work room is about 170k (330k less the median context at the first
   project edit, 160k).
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
| SB-T20-Q14 | **The sizes of the tickets left, with a chat ending at each long step of the user's** (over about 45 minutes; the hand-over written before the step is handed over): SB-T09 2 chats (was 1), SB-T11 3 (was 1 to 2), SB-T12 2 (was 1), SB-T13 1; 8 chats against 4 to 5. Estimates from the measured work room (about 104k a chat before, about 170k to the new quiet zone), not measurements; each ticket's chats are listed in its file. As recommended. Not taken: the old sizes. |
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

## Handoff

Closed 2026-12-02 after 2 chats. Nothing is open in this ticket's own work. Left for others:

- **The 2-minute hook** (Q3, Q11): the brief above, for a chat the user starts in agent-setup.
- **The stage close** (SB-T13): the note of 2026-12-02 in `docs/tickets/README.md`.
- **SB-T16's chat 5 and SB-T09's chat 1** are the first two chats at the larger size (Q4): each writes its fresh
  read's findings and how many were true into its run log.
- `tools/usage.mjs` still warns about two chats with no ticket id (93f5e022, 03c2e3e6); not this ticket's.

### Open: the promotion to agent-setup

**Done 2026-12-02** in a chat of its own: pushed on the setup's branch `ianis/handoff-limit-and-ticket-rules`
(SU-Q348 to SU-Q352, one pull request); the five `chat_*.py` scripts stay here for a later change. This project's
rules now point at the shared ones and `tools/handoff_size.py` is gone. What follows is the plan it started from.

The user typed `/setup-promote` when chat 2 stood at 333k, past the quiet zone, so only the skill's steps 0 and 1
ran. Nothing is changed in the setup. Step 0 (2026-12-02): `repo-state` said `main`, fetched, no uncommitted
changes. Step 1, what goes where (the wording here is the project's; step 3 writes it for any project):

| From | The change | Goes to |
|---|---|---|
| Rule 9 | Every wait loop and network script carries its own time limit and says so when it stops; a long run's output is not piped through `tail` or `head` | `global/rules.md`, "Long runs" (SU-T22-Q3) |
| Rule 5, Q10 | A hand-over is at most 6,000 characters and there is one, above the run log, replacing the one before; a continuing chat reads to its end | `global/rules.md`, "Budget" (beside SU-Q344), and `template/code/docs/tickets/README.md` rule 5 with its ticket template |
| `tools/handoff_size.py` | The script that holds the limit | Not placed yet: `tools/setup_tools.py` or the template; the next chat looks at how the setup ships scripts to a project |
| Rule 1, Q15 | A chat that starts a ticket checks the ticket's facts against the code before its first question round | `template/code/docs/tickets/README.md` rule 1, or `profiles/code.md` "Tickets" |
| Rules 2 and 3, Q12 | Work that comes up mid-ticket goes to the backlog with its cost in chats; found bugs and stale facts go to the index | `template/code/docs/tickets/README.md` (the template names a backlog only for games: `template/entries/game-design.md`) |
| Rule 8, Q13 | A look, a layout or a sound is decided only on something seen or heard, also for a later ticket | `profiles/code.md`, "Visual picks together" |
| Rule 8, Q14 | A step of the user's over about 45 minutes ends the chat; the hand-over is written before it is handed over | `global/rules.md`, "Budget", or the `guided-session` skill |
| `docs/sessions.md`, Q7 | The round-checker's second run rechecks only the fixed rows and their siblings | `global/skills/guided-session/` |

Stays in the project: the chat size (Q4, set for this project only), the sizes of SB-T09 to SB-T13 (Q14), the
script lists, the Commons search's limit. Not decided: the five `chat_*.py` scripts (`tools/chat_log.py` now finds
any checkout's transcripts), which could go to the setup like `usage.mjs` came from another project.

For the next chat's first round: one pull request or several (a change to `global/rules*.md` and `profiles/`
waits for everyone's yes, a skill fix for one approver); the branch name; whether the measuring scripts go too.
The numbers behind each rule are in "The overrun look" and the Facts above. Step 5 afterwards: the project's
`docs/tickets/README.md` keeps only what the shared files do not say.

**Model:** Opus, high effort.

`/setup-promote the rules in the Handoff of docs/tickets/closed/SB-T20-speed-check-cleanup.md`

## Run log

- **Chat 1** (2026-12-02, Fable at high, started by the user as a question round; peak context under the 250k
  quiet zone, no helpers). Measured the 54 chats (Facts). Two question rounds, Q1 to Q11. Stopped the Vite servers
  on 5173, 5174 and 4174 and ComfyUI (port 8188); afterwards nothing listened on 4173 to 4176, 5173, 5174 or 8188.
  `git gc`: 3,155 loose objects to 0, two packs, 155.76 MiB; `git fsck --connectivity-only` reported nothing but
  dangling objects. The five scripts copied into `tools/` and run from there. The chat size line added to
  `AGENTS.md`; the hook's own pattern matches the new file and not the one before it. No game code changed, so the
  tests were not rerun.
- **Chat 2** (2026-12-02, Fable at high, header matches; peak context about 325k, past the old sizes and under
  this project's 330k quiet zone; one `checker`, about 121k tokens; one headless chat run twice on Sonnet).
  - **The Commons hang's cause** (Q3): the script's own ladder of waits after a 429, 20 + 40 + 60 + 80 + 100 =
    300 s for one file, with no end for the run. The files it wrote in SB-T19 chat 3 (gitignored, local times,
    `art/work/t19/stars/refs/star_symbol`): `00` 15:45:28, `02` 15:45:49, `04` 15:46:10, `07` 15:46:32 (one 20 s wait
    each time), `08` 15:46:33, `09` 15:51:34, `10` 15:56:36: 301 s apart twice, then the tool cut the call at 600 s.
    Nothing was printed because the output went through `| tail`. The 429s themselves came from the 480 px
    thumbnails (SB-T19's run log, chat 3).
  - **The time limit** (`--limit`, 100 s; `tools/commons_search_check.py`, a local server, four cases): the script
    passes all four (stops in 0.5 s, 6.5 s and 8.2 s of 8); a copy with the three `left()` tests off fails
    "refused" (cut at 38 s) and "retry-after" (15.6 s, code 0); the script before the fresh read's fix fails
    "slow" (a traceback, code 1). A live run of 3 files: 2.9 s, code 0, before and after the fix.
  - **`tools/handoff_size.py`** (Q10): fails on SB-T16's hand-over (19,706), on a file with two hand-overs of 5,001
    and on one with a 9,020-character "## Handoff, chat 2"; passes on the four tickets left and on this file.
  - **`AGENTS.md`** 11,963 to 7,109 characters (Q4); `tools/README.md` and `art/README.md` name every file in
    `tools/` and `art/pipeline/` (a scratch check: 0 problems; with one name removed and one made up, both
    reported). `t19_layout.probe.ts` runs by `npm run probe -- tools/t19_layout.probe.ts` (run here), not by the
    `npx tsx` line `AGENTS.md` had.
  - **The chat scripts** tidied and put on one `tools/chat_log.py` (the transcripts folder from the checkout's
    path; an error when there is none, shown from a copy in the scratch folder): the output of all five is the
    same before and after for every chat but this one.
  - **The overrun look** (its section above), question round 3, Q12 to Q15; ticket rules 1, 2, 3, 5, 8, 9 and the
    template; the sizes and chats of SB-T09, SB-T11, SB-T12; SB-Q27. The reading of "run at each close" in Q10:
    before a chat's hand-over is committed.
  - **A headless chat quoted the rules** (code profile; Sonnet, in two throwaway worktrees, removed): on the commit
    before this ticket it answered NONE for a rule on waits and for a hand-over limit, and found no file listing
    the scripts; on chat 2's commit `9bd1697` it quoted rule 9, the 6,000 characters of rule 5, `tools/README.md`
    and rule 3's backlog line.
  - **Fresh read** (`checker`, about 121k tokens, 4.7 minutes): 14 findings, all true (one in part), 14 fixed, none
    dropped; one touches a decision and is reported to the user. Fixed: the request's own time limit ended the
    search in a traceback (now a stop; the check's "slow" case); the check covered one guard (now four cases; the
    test at the top of the loop is not isolated, said in its header); `handoff_size.py` passed two hand-overs or a
    renamed one; the hang's evidence cited from gitignored `art/work/` (the times are above); rule 2 against rule
    3 (rule 2 now names what goes to the index and what to the backlog); this file's section order; "gives back
    about 180k" (the work room is about 170k: 330k less the median first edit at 160k; Q14 and rule 8 corrected);
    the five scripts' copied `ROOT` and `ts` (`chat_log.py`); `chat_helpers.py` without a `.meta.json`;
    `chat_readin.py` on a prompt with no answer; `chat_times.py`'s dead skip and its docstring; `npm run probe`
    runs every probe (`tools/README.md`); SB-Q27's rule numbers, `art/README.md`'s stale lines, SB-T12's fresh
    read. True in part: `chat_times.py`'s "usage" pattern is the label in the `--slow` list, kept with a comment.
    **Touching a decision:** Q4 says the larger chats are judged after the next two chats, `AGENTS.md` and Done
    when 7 say at the stage close. Not changed: the index note now has the next two chats record their fresh
    reads' findings and the stage close judge them.
  - Not rerun: `npm test`, `npm run typecheck` (no file under `src/` changed). No server or job of this chat is
    left running.
