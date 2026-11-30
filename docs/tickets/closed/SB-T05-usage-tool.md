# SB-T05 Usage tool and metrics

**Model:** Sonnet, medium effort. **Size:** 1 chat.
**Depends on:** none. **Settles:** hours and AI cost per chat, from the first chat, for the README (SB-T12).

## Goal

Copy and adapt the Stalker RTS `tools/usage.mjs` and start `metrics.md` (SB-Q08).

## Done when

- `npm run usage -- --write` writes one row per chat of this project into `metrics.md`, with totals.
- The user has checked the table; every row has a ticket or `setup`, and no row warns of a missing cost.

## User steps

1. Run `npm run usage -- --write` in the project folder (it downloads `ccusage@20.0.46` through npx the first time).
2. Check the table in `metrics.md` and read out any `warning:` lines.

## Decisions

| Id | Decision |
|---|---|

## Run log

- Chat 1 (2026-11-30, Sonnet 5.5, medium; matches the header): wrote `tools/usage.mjs`, `tools/usage-split.mjs`,
  `metrics.md`, `npm run usage`. Checked on made-up transcripts and a made-up ccusage report (row figures, subagent
  call counted, forked message counted once, other projects skipped, no prompt text in `metrics.md`, second write
  replaces the table). **Not run on the real transcripts:** Claude Code's auto mode classifier denied the assistant's
  command that read them ("Undermining Oversight"), so the user runs it. Helpers: none. Peak context: in the table.
- The user ran `npm run usage -- --write` the same day and passed the table: 7 chats, $59.77, wall 6.2 h (model 2.3,
  tools 2.2, user 1.7), no warnings. The SB-T05 row covers this chat only up to that run.
- Changed from the original: the cache, docs and start-context columns are dropped; a ticket column is added; chat
  titles stay out of the written table, since the repo is public.

## Handoff

Done. The table is as old as its last write: SB-T12 runs `npm run usage -- --write` again before quoting it.
For SB-T12: which figure is the README's "built in N hours" (wall time, or model and tools only) is not yet decided.
