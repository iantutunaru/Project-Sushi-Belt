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
   user. Set the ticket `active` here.
2. **Scope.** This ticket only. Anything else found goes into this index as a note or a new ticket.
3. **Roadmap changes.** A chat may update later tickets' facts, dependencies and size, and split a ticket, logged
   in a decision. A change to what the user will see or has decided goes to the user first. A result that breaks
   the plan stops the chat there and goes to the user before any downstream work.
4. **Side by side.** Tickets that touch separate files may run at the same time, each in its own worktree, merged
   when it closes.
5. **One source per fact.** The ticket file holds the full result and the run log; its row here holds the status
   plus at most one short line with the ids; a hand-over lists only what is open, with links.
6. **Close.** Decisions under the ticket's own ids (`SB-Txx-Q1`, ...) in the ticket file or a decision log; the
   ticket `done` here; every ticket now `ready` marked; a one-line recommendation for the next. The Size column
   keeps the first estimate and the close writes the actual beside it ("1 chat; ran 2"). The run log gives each
   chat's peak context and each helper's tokens. The file moves to `closed/` (`git mv`) and every path to it
   is fixed (the cleanup dry run's `docs` section shows a broken one). Commit; the user pushes and picks the
   next ticket.
7. **Stage close.** When a stage's last ticket is merged, a fresh chat runs the `stage-close` skill. The next stage
   starts after the user approves its ticket list.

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
## Run log
## Handoff
```

## Stage 1: the game week

Planned in SB-T01 (SB-Q08, SB-Q09; decisions in `closed/SB-T01-design-round.md`). Rows past SB-T04 stay one line
until SB-T03 and SB-T04 report, since their files depend on the art source and the library. SB-T03 and SB-T04 run
side by side, and so do SB-T07 and SB-T08; SB-T05 can run beside any of them.

| Ticket | What | Depends on | User steps | Model | Size | Status |
|---|---|---|---|---|---|---|
| [SB-T01](closed/SB-T01-design-round.md) | Design round (rules, levels, meta, style), Vision and Rules docs, Stage 1 plan with SB-T02 to SB-T04 files | none | grilling answers, style pick, approve the table | Opus, high | 1 chat; ran 1 | done |
| [SB-T02](closed/SB-T02-research.md) | Research: local art fallback, portal download size, iPhone web facts, CC0 audio, itch.io HTML5 rules, CC0 museum prints | SB-T01 | read the findings; approve the local tool shortlist | Opus, high | 1 chat; ran 1 | done (SB-T02-Q1 to Q3) |
| [SB-T03](closed/SB-T03-art-check.md) | Art timed check: style LoRA, 10 woodblock-sticker sprites, palette retune; go or switch for local AI art | SB-T02 | judge the contact sheet; call go or switch | Opus, high | 1 chat; ran 1 | done (SB-T03-Q1 to Q16: go, reference photos first) |
| [SB-T04](closed/SB-T04-library-check.md) | Phone library check: one test scene in PixiJS and Phaser, measured on the iPhone 13; the user picks | SB-T02 | open the test pages on the phone, read out the numbers, pick | Opus, high | 1 chat; ran 1 | done (SB-T04-Q1 to Q7: Phaser 4.2.1, SB-Q15) |
| [SB-T05](closed/SB-T05-usage-tool.md) | Usage tool and `metrics.md`, copied from Stalker RTS `tools/usage.mjs`, covering every chat from the first | none | check the table | Sonnet, medium | 1 chat | done |
| [SB-T06](closed/SB-T06-core-loop.md) | Core loop in placeholder shapes on Phaser 4.2.1 (Vite 8.4, TypeScript 7.0 already set up): belt, tap, tray, customers, overflow, win, fail, retry, one hand-made level; tests; pause screen releases Phaser's held touch pointers (SB-T04 round 5) | SB-T04 | play on phone and PC | Opus, high | 1 to 2 chats; ran 1 | done (SB-T06-Q1 to Q16) |
| SB-T07 | Levels: data table, generator, checker bot, four blockers, teaching levels, 20+ levels | SB-T06 | play levels 1 to 10 and a Hard level; time the levels | Opus, high | 2 chats | ready |
| SB-T08 | Meta and screens: Home, Pause, Win, Fail, mock ad, Shop, Collection, decor, Settings, local save | SB-T06 | click through every screen on phone and PC | Opus, high | 1 to 2 chats | ready |
| SB-T09 | Juice and audio: effects, haptics, audio option sheet, sounds and music | SB-T07, SB-T08 | pick the audio; play with sound on the phone | Opus, high | 1 chat | open |
| SB-T10 | Art pass: sprites for every screen, style held everywhere; per SB-T03: a CC0/CC BY reference photo per object, FLUX.2 Klein 4B + `sb_woodblock_v1` LoRA + BiRefNet, about 5 min per sprite, about 26 to 31 sprites (the chef added by SB-T06-Q9; the plain plate now round, SB-T06-Q11) | SB-T03, SB-T08 | pick from option sheets; check every screen | Opus, high | 1 to 2 chats | open |
| SB-T11 | Analytics events, iframe pause, mute and resume, load time and download size check (target SB-Q13) | SB-T09, SB-T10 | test in an iframe page on the phone; read the load time | Opus, high | 1 chat | open |
| SB-T12 | itch.io page and README: icon, 3 to 5 screenshots, 20 to 30 s video, A/B note, hours and cost, AI models, packs and licences | SB-T11, SB-T05 | record or approve the video; publish the page | Opus, high | 1 chat | open |
| SB-T13 | Stage close (`stage-close` skill) | SB-T12 | approve the retro | Opus, high | 1 chat | open |

Next: SB-T07 (levels: table, generator, checker bot, blockers, built on SB-T06's `LevelDef` and bot) and SB-T08
(screens and meta) are ready and may run side by side; SB-T07 first, since the level ramp drives the 5-minute
pacing check. SB-T10 still waits on SB-T08.
