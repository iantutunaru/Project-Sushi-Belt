# Process decisions

The user's decisions on how this project is set up and run. Newest at the bottom; ids never reused.

| Id | Date | Decision |
|---|---|---|
| SB-Q01 | 2026-11-30 | Profile: **code**. The assistant builds the game (HTML and TypeScript), its tickets, decisions and tests. |
| SB-Q02 | 2026-11-30 | Name **Sushi Belt** (working title) and the description and Safety section in `AGENTS.md`, as drafted from the game brief: a portrait conveyor-sort puzzle for the browser, for a hybrid-casual publisher role; done when all 15 acceptance criteria are met within one working week and the itch.io page is live. Safety: the publisher is never named; asset-pack files stay out of git unless the licence allows; secrets only in `.env`; the user publishes; no real IAP or ad SDK. |
| SB-Q03 | 2026-11-30 | Id prefix **SB** (`SB-Txx`, `SB-Qnn`); no other project under `E:\Documents\Claude` uses it. |
| SB-Q04 | 2026-11-30 | Game: **yes**. The game's design (rules, fail state, level curve, balance, playtests) is decided here; the Game design list is in `AGENTS.md`. |
| SB-Q05 | 2026-11-30 | Testing: the user tests by hand in **the phone's browser and the PC's desktop browser**, first on a local dev server, later on the itch.io page (`docs/sessions.md`). |
| SB-Q06 | 2026-11-30 | **SB-T01 is the design round** (rules, fail state, level mechanics, meta, art style, dish and colour list), before the art timed check (SB-T02) and the phone library check (SB-T03, beside SB-T02). Resolves the brief's two orders (its Art section called the art check the first ticket; its suggested list put the design round first). Reason: the art check's 10 matching sprites need the style and the sprite list. Not taken: art check first (would guess the style and may train the LoRA twice); library check first (the smallest risk). |
| SB-Q07 | 2026-11-30 | **SB-T01 runs on Opus, high effort, 1 chat**: a design round with a fixed aim, since the pitch, platform and criteria are set by the brief. Not taken: Fable (for rounds that re-evaluate the approach, at several times the usage). |
| SB-Q08 | 2026-11-30 | **SB-T01 writes the whole Stage 1 table, with full files for SB-T02 and SB-T03 only**; later tickets stay one-line rows until those two report, since their files depend on the art source and the library. The table includes a ticket that copies the Stalker RTS usage tool and starts `metrics.md`, so hours and AI cost cover every chat from the first. Not taken: all ticket files now (likely rewritten); only the next one or two as rows (a planning step at each later ticket's start). |
