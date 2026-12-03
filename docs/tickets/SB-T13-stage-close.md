# SB-T13 Stage close

**Model:** Opus, high effort. **Size:** 1 chat, a fresh one.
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

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
