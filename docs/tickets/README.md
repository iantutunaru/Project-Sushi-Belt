# Tickets

One file per ticket, `SB-Txx-<slug>.md`; a ticket that is `done` or `dropped` moves to `closed/` (SU-Q166), and
its row here links it there. **One ticket = one chat**; a ticket bigger than a chat continues in
more chats under the same id, never cut down. Decisions behind the tickets are in `docs/decisions/`; a ticket
links the ids. The shared rules and the code profile apply as well; these are the ticket mechanics (SU-Q30).

Status: `open` (dependencies not met), `ready` (can start), `active`, `held` (paused by the user), `done`,
`dropped` (with the reason).

## Rules for every ticket chat

1. **Start.** Read the ticket and the decisions its dependencies logged. Every dependency is `done`, and no active
   ticket is still changing its output; if one is, the choice (start now and rework once, or wait) goes to the
   user. Set the ticket `active` here. The check of the ticket's facts before the first question round: the code
   profile, "Tickets" (SB-T20-Q15, SU-Q350).
2. **Scope.** This ticket only. Anything else found (a bug, a stale fact, work another ticket needs) goes into
   this index as a note or a new ticket; an idea for a look or a feature goes to the backlog (rule 3).
3. **Roadmap changes.** A chat may update later tickets' facts, dependencies and size, and split a ticket, logged
   in a decision. A change to what the user will see or has decided goes to the user first. A result that breaks
   the plan stops the chat there and goes to the user before any downstream work. **Work that comes up in the
   middle of a ticket** goes to `docs/design/backlog.md` (the code profile, "Tickets"); what fails one of the 15
   criteria is fixed at once (SB-T20-Q12, SU-Q350).
4. **Side by side.** Tickets that touch separate files may run at the same time, each in its own worktree, merged
   when it closes.
5. **One source per fact.** The ticket file holds the full result and the run log; its row here holds the status
   plus at most one short line with the ids. The hand-over (6,000 characters, above the run log, replacing the
   one before, checked by the setup's `handoff-size`): the shared rules, "Budget" (SB-T20-Q10, Q15; SU-Q349).
6. **Close.** Decisions under the ticket's own ids (`SB-Txx-Q1`, ...) in the ticket file or a decision log; the
   ticket `done` here; every ticket now `ready` marked; a one-line recommendation for the next. The Size column
   keeps the first estimate and the close writes the actual beside it ("1 chat; ran 2"). The run log gives each
   chat's peak context and each helper's tokens. The file moves to `closed/` (`git mv`) and every path to it
   is fixed (the cleanup dry run's `docs` section shows a broken one). Commit; the user pushes and picks the
   next ticket.
7. **Stage close.** When a stage's last ticket is merged, a fresh chat runs the `stage-close` skill. The next stage
   starts after the user approves its ticket list.
8. **Rounds, looks and tuning (SB-Q23).** At most two play or judging rounds in a build chat; a third starts a new
   chat from the hand-over, and the Size counts it. The user's reference photos are on the table before any
   question about a look. A tuning number comes from a bot sweep set to the user's measured tap speed; a play
   round only confirms it. A look, a layout or a sound is decided only on something seen or heard, at game size
   (the code profile, "Visual picks together"; SB-T20-Q13, SU-Q350). A step of the user's over about 45 minutes
   ends the chat (`guided-session`, section 2; SU-Q351). A Size counts a chat as one build step with its round,
   about 170k tokens of work at this project's chat size (SB-T20-Q4, Q14).
9. **Waits (SB-T20-Q3).** The shared "Long runs" rule: a time limit in every wait loop and network script, long
   runs in the background, no `tail` or `head` on their output (SU-Q348).

## A ticket file

```markdown
# SB-Txx <title>

**Model:** <model and effort, from the tiers in the rules: e.g. Opus, high effort | Fable, high effort,
because ... | Sonnet, medium effort>. **Size:** <n chats>.
**Depends on:** <ids or none>. **Settles:** <what is known or built when it is done>.

## Goal
## Done when
## User steps
## Decisions
| Id | Decision |
|---|---|
## Handoff
## Run log
```

## Stage 1: the game week

Planned in SB-T01 (SB-Q08, SB-Q09; decisions in `closed/SB-T01-design-round.md`). Revised on 2026-11-30 after
SB-T06 (SB-Q16 to SB-Q24, `docs/decisions/process.md`): every open ticket now has its file; SB-T07 became the
difficulty ticket, and SB-T14 and SB-T15 are new. The code tickets run one after another: SB-T07, SB-T08, SB-T14,
SB-T15, SB-T18, SB-T17, SB-T16 (the page, the picks, tier 1), SB-T19, SB-T16 (tiers 2 and 3), SB-T09, SB-T11, SB-T12, SB-T13 (SB-Q18, SB-Q20; SB-T16 added by SB-Q25, SB-T17 by SB-Q26, SB-T18 by SB-T15-Q24, SB-T19 by SB-T16-Q22). SB-T10 runs beside them in its own worktree, since it
changes no game code (SB-Q19).

| Ticket | What | Depends on | User steps | Model | Size | Status |
|---|---|---|---|---|---|---|
| [SB-T01](closed/SB-T01-design-round.md) | Design round (rules, levels, meta, style), Vision and Rules docs, Stage 1 plan with SB-T02 to SB-T04 files | none | grilling answers, style pick, approve the table | Opus, high | 1 chat; ran 1 | done |
| [SB-T02](closed/SB-T02-research.md) | Research: local art fallback, portal download size, iPhone web facts, CC0 audio, itch.io HTML5 rules, CC0 museum prints | SB-T01 | read the findings; approve the local tool shortlist | Opus, high | 1 chat; ran 1 | done (SB-T02-Q1 to Q3) |
| [SB-T03](closed/SB-T03-art-check.md) | Art timed check: style LoRA, 10 woodblock-sticker sprites, palette retune; go or switch for local AI art | SB-T02 | judge the contact sheet; call go or switch | Opus, high | 1 chat; ran 1 | done (SB-T03-Q1 to Q16: go, reference photos first) |
| [SB-T04](closed/SB-T04-library-check.md) | Phone library check: one test scene in PixiJS and Phaser, measured on the iPhone 13; the user picks | SB-T02 | open the test pages on the phone, read out the numbers, pick | Opus, high | 1 chat; ran 1 | done (SB-T04-Q1 to Q7: Phaser 4.2.1, SB-Q15) |
| [SB-T05](closed/SB-T05-usage-tool.md) | Usage tool and `metrics.md`, copied from Stalker RTS `tools/usage.mjs`, covering every chat from the first | none | check the table | Sonnet, medium | 1 chat | done |
| [SB-T06](closed/SB-T06-core-loop.md) | Core loop in placeholder shapes on Phaser 4.2.1 (Vite 8.4, TypeScript 7.0 already set up): belt, tap, tray, customers, overflow, win, fail, retry, one hand-made level; tests; pause screen releases Phaser's held touch pointers (SB-T04 round 5) | SB-T04 | play on phone and PC | Opus, high | 1 to 2 chats; ran 1 | done (SB-T06-Q1 to Q16) |
| [SB-T07](closed/SB-T07-difficulty-model.md) | Difficulty model: event logger, the bot set to the user's tap speed, fail-rule variants measured, the user's pick, then the generator and a checker with a two-sided bar (SB-Q16; `docs/research/difficulty-probe.md`) | SB-T06 | play for tap timing; play the variants; pick | Fable, high (chats 1 to 3); Opus, high (chats 4 and 5) (SB-Q17, SB-T07-Q13, the hand-overs) | 2 chats; ran 5 | done (SB-T07-Q1 to Q42: digging, three strikes, countdown 6 s, the lever list, the generator and the checker) |
| [SB-T08](closed/SB-T08-meta-screens.md) | Meta and screens: Home, Pause, Win, Fail, mock ad, Shop, Collection, decor, Settings, local save, prices worked out against the 5-minute check, one shared button and panel kit, font pick | SB-T07 | pick the font; approve the prices; click through every screen on phone and PC | Opus, high | 2 chats; ran 2 | done (SB-T08-Q1 to Q17: every screen, coins and prices, the save; round 1 passed) |
| [SB-T14](closed/SB-T14-blockers-levels.md) | Four blockers, built in order of measured effect; teaching levels; 20+ levels that pass the checker; the difficulty curve in numbers; the 5-minute pacing check | SB-T07, SB-T08 | play levels 1 to 10 and a Hard level; the pacing check | Opus, high | 2 chats | done (2026-12-01, ran 4 chats; two blockers, 20 levels, the curve in numbers, the pacing check met; the chef's 4 s reach, SB-T14-Q19, Q20) |
| [SB-T10](closed/SB-T10-make-sprites.md) | Make every sprite (`art/` only, no game code): round plate, chef, deluxe dishes, customers, decor, logo, icon; per SB-T03: a reference photo per object, FLUX.2 Klein 4B + `sb_woodblock_v1` LoRA + BiRefNet, about 5 min per sprite | SB-T03 | reference photos first; pick from option sheets | Opus, high | 1 to 2 chats; ran 2 | done (SB-T10-Q1 to Q33: animal cast in 3 moods, 47 masters judged one style, credits list) |
| [SB-T15](closed/SB-T15-art-into-game.md) | Art into the game: sprite sheets, code-drawn parts in the style, what loads before the first tap, every screen judged on one sheet, size and load measured again | SB-T10, SB-T08, SB-T14 | judge the every-screen sheet, then on the phone | Opus, high | 1 to 2 chats; ran 5 | done (2026-12-01; SB-T15-Q1 to Q24: sprites in, heat cause fixed, plates b65, 1.0 MB in all; the board and UI to SB-T17, the frame stalls to SB-T18) |
| [SB-T18](closed/SB-T18-frame-stalls.md) | Frame stalls on the phone: the game's step split into its parts on the iPhone, a phone round, the cause named and fixed if it is the game's, SB-T04's bar met | SB-T15 | one or two phone rounds | Fable, high (chats 1 and 2: the cause unknown, phone only; SB-T15-Q24); Opus, high (chat 3, the close) | 1 to 2 chats; ran 3 | done (2026-12-01; SB-T18-Q1: the cause was the order bubbles drawn again into textures on every core event; nothing renders into a texture in play now; SB-T04's bar met on a first visit, average 59.9, worst second 52) |
| [SB-T17](closed/SB-T17-board-ui-art.md) | Board and UI art: reference photos, the belt and the chef's island with depth (Blender model, woodblock style pass), the chef behind the island's wall, the counter and the UI kit as painted pieces, option sheets, into the game | SB-T15, SB-T18 | judge photos and the shape test; pick from two option sheets; judge every screen, then on the phone | Opus, high | 2 to 3 chats; ran 14 | done (2026-12-02; SB-T17-Q1 to Q68: the board in perspective as a Blender render, the painted kit, icons and logo "Sushi Parade", menus by one rule; the phone round passed, every level at SB-T04's bar; 1.6 MB in all) |
| [SB-T16](closed/SB-T16-motion-feedback.md) | Motion and visual feedback on the final look, every screen: a motion options page the user picks from, the tap, plates set down, customers changing over, the order burst, the win, blockers, buttons and panels, life at rest, a Motion switch, the frame rate held; ends with the cue list (`docs/research/juice-feedback.md`) | SB-T17 | pick on the motion options page; play on phone and PC, motion on and off | Opus, high | 4 chats; ran 5 | done (2026-12-02; SB-T16-Q1 to Q31, SB-Q25: every moment and screen with motion, the Motion switch, the cue list; round 2 all pass, the frame rate held through play and the win) |
| [SB-T19](closed/SB-T19-mark-board-frost-art.md) | Anger mark, the linked pair's board and the frost as art (local AI pipeline, reference photos, option sheets); runs before SB-T16's tier 2 (SB-T16-Q21 to Q24) | SB-T16's tier 1 | reference photos; pick from three option sheets; one look on the phone | Opus, high | 1 chat; ran 4 | done (SB-T19-Q1 to Q10: the mark, board, frost and strike stars as art, the chef's bubble larger; phone round all pass) |
| [SB-T09](closed/SB-T09-juice-audio.md) | Audio and haptics on SB-T16's cue list: audio option sheet, sounds and music, haptics, Settings switches (narrowed by SB-Q25) | SB-T16 | pick the audio; play with sound on the phone | Opus, high | 2 chats (SB-T20-Q14; was 1, before that 1 to 2); ran 2 | done (Q1 to Q7; round 2 all pass; the fresh read's 10 findings fixed) |
| [SB-T11](closed/SB-T11-portal-release-check.md) | Portal fit and release check: frame pause and mute with music, load time and size (target SB-Q13), analytics audit, the A/B switch (SB-Q21), all 15 criteria with evidence (the first-play test of SB-Q22 not run, SB-T11-Q7) | SB-T09 | phone checks; draft upload | Opus, high | 3 chats (SB-T20-Q14; was 1 to 2); ran 3 | done (2026-12-03; SB-T11-Q1 to Q10: the 15 criteria with evidence in its Result, the smoothing fix confirmed on every screen, rounds t11r1 to t11r5) |
| [SB-T12](closed/SB-T12-page-readme.md) | itch.io page and README: zip, icon, 3 to 5 screenshots, 20 to 30 s video, A/B note, hours and cost, AI models, packs and licences | SB-T11, SB-T05 | record the video; upload, check and publish the page | Opus, high (chat 1 ran on Fable, the user's choice) | 2 chats (SB-T20-Q14; was 1); ran 6 | done (Q1 to Q37: the page, the repo, the trailer, the channel and the itch.io profile public; criteria 7, 8, 9 and 11, the setup link of 9 not met as written, Q7) |
| [SB-T13](SB-T13-stage-close.md) | Stage close (`stage-close` skill): retro, cleanup of `spikes/`, final hours and cost | SB-T12, SB-T22 | approve the retro | Opus, high | 1 chat | ready |
| [SB-T20](closed/SB-T20-speed-check-cleanup.md) | Speed check and cleanup: why the chats ran slower, measured from the transcripts; leftovers cleared; larger chats, shorter hand-overs, no dead waits; why tickets overran and what changes for the four tickets left | none | three question rounds | Fable, high (the question rounds re-evaluate how tickets are run) | 2 chats; ran 2 | done (2026-12-02; SB-T20-Q1 to Q15, SB-Q27: the measurements, ticket rules 1, 2, 3, 5, 8 and 9, SB-T09, SB-T11 and SB-T12 resized) |
| [SB-T21](closed/SB-T21-lanterns-ice.md) | Lanterns in front of the wall picture; the frozen plate easier to see (the user's SB-T09 round 2 notes, pulled in from the backlog) | none | pick the frost from the option sheet | Opus, high | a part of a chat | done (Q1 the lanterns, Q2 the frost C) |
| [SB-T22](closed/SB-T22-profiles-trailer-text.md) | Public profiles and the trailer's description: the YouTube description researched and rewritten, the GitHub and LinkedIn profiles in line with the page (SB-T12-Q38) | SB-T12 | answer the round; signed in to YouTube, GitHub and LinkedIn in Chrome | Opus, high (chat 1 ran on Fable, the user's choice) | 1 chat; ran 1 | done (Q1 to Q7: the trailer's description rewritten from the research, the GitHub pins, README and website, four LinkedIn sections; the trailer's links stay plain text until YouTube's review ends) |

Note (SB-T14 round 1, R8, 2026-12-01): the iPhone heats up and the game runs below 60 FPS on it; not measured yet. SB-T14-Q18: measured and fixed in SB-T15 (its item 6), re-checked in SB-T16 (the effects, since SB-Q25) and SB-T11. SB-T15: the heat's main cause fixed; a narrow frame-rate miss with slow steps of the game's own goes to SB-T18 (SB-T15-Q24). SB-T18: fixed, SB-T04's bar met (average 59.9, worst second 52); the phone warm after 13 minutes, recorded for SB-T11.

Note (SB-T18 chat 2, 2026-12-01): `src/core/checker.test.ts`, "re-rolls with the next seed", runs for 2.8 to 6.4 s on the same code depending on what else the PC does, against a 5 s limit; it timed out in 3 of 6 runs while another chat's server ran. Not looked into; a longer limit for that test, or a smaller search in it, belongs to the next ticket that touches the checker.

Next: SB-T13, the stage close, in a fresh chat (Opus at high effort): `Read docs/tickets/SB-T13-stage-close.md and do it.` Best started after YouTube's review of the channel's video verification ends (it usually takes 24 hours from 2026-12-03), so the trailer's links can be read back as clickable there (SB-T22's hand-over).

Note (SB-T12 chat 6, 2026-12-03): 19 tools in `tools/` start headless Chrome on a fixed debugging port (`page_shots.mjs` 9338, `page_video.mjs` 9339), so two runs of one tool at once would meet on the port; not seen to fail. A crash leaves no Chrome behind on this PC (measured on those two) but leaves the tool's scratch profile folder in the temp folder, except in those two since SB-T12. For the next ticket that touches a capture tool: port 0 with the profile's `DevToolsActivePort` file, and the exit cleanup of `page_video.mjs`.

Note (SB-T11 chat 3, 2026-12-03): headless desktop Chrome 158 stopped sending a round's events and taps after about 64 KB sent on one page (about 100 s in; the status line `NOT SENT`), measured by round t11r4's round check; frames files over 60 KB, sent without `keepalive`, still arrived. The iPhone kept sending for 11 to 12 minutes on one page (rounds t17r1, t18r2). Cause not known (`src/platform/round.ts` sends with `keepalive: true`; the PC's handler answers each send). Matters only for a PC-browser round longer than about 100 s on one page; about half a chat.

Note (SB-T17 chat 14, 2026-12-02): `art/pipeline/t17_sheet.py` no longer imports (its `layout()` reads `src/view/layout.ts` as JSON, which chat 12's layout broke), so `t17_icons.py sheet` and `final` fail too; fix it if a sheet script needs it again. On the phone (round t17r1): one long frame at a level's start (a shader link, 35 to 70 ms headless) and the long frames when a level or panel is built remain, for SB-T16 and SB-T11 to hold; the phone slightly warm after 14 minutes.

Note (SB-T20, 2026-12-02) for the stage close, SB-T13: run `python tools/chat_times.py`, `python tools/chat_readin.py 12` and `python tools/chat_close.py 12` again and judge the larger chats (quiet zone 330k, planned 400k, SB-T20-Q4) against SB-T20's numbers; SB-T20-Q4 names the next two chats, so the first two that run at the larger size (SB-T16's chat 5, SB-T09's chat 1) write their fresh reads' findings and how many were true into their run logs, and the stage close reads them there: the work room per chat (peak less the context at the first project edit; about 104k before), the chats per ticket, and the true findings of the fresh reads of the chats that ran past 265k. Also there: what fills a chat's first request (85 to 92k, not measured): one chat opened with the connectors this project does not use switched off, its first request read with `chat_readin.py`.
