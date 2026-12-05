# Sushi Belt

Profile: code

Sushi Belt (the working title, kept in the docs; the game's name on screen, the README and the itch.io page is
"Sushi Parade", SB-T17-Q50, Q51) is a portfolio game for a hybrid-casual publisher role: a 2D portrait
conveyor-sort puzzle for the browser. Plates of sushi loop on a belt, and the player taps a plate to send it
to the customer who wants that colour before the belt overflows. A light meta layer sits on top: coins
unlock dishes and decorate the restaurant. It is built in HTML and TypeScript with AI-made art, and it must
fit a swipe-feed web portal. Hiring reviewers use the result by playing it on an itch.io page and reading
the public repo. "Done" means all 15 acceptance criteria in the game brief are met within one working
week, the itch.io page is live, and the README shows the hours and AI cost.

**Chat size:** quiet zone 330k, planned 400k (SB-T20-Q4: for this project only; judged at the stage close).

## Safety

This repo and its files are public. Never, without the user's OK:

- Name the publisher the game is made for, anywhere in the project (code, docs, commits, page text). When a
  reason is needed, say "a portfolio game for a hybrid-casual publisher role".
- Commit bought or itch.io asset-pack files, unless the pack's licence allows it; otherwise they stay out of
  git, with a note saying so. Original AI art may be committed.
- Put secrets (hosted image tool keys, itch.io or butler keys) anywhere but the gitignored `.env`.
- Publish or upload anything: the user pushes to GitHub and publishes on itch.io.
- Add real in-app purchases or a real ad SDK: the shop and the rewarded ad are mock screens only.

## Where things are

- `docs/brief.md`: the game brief this project started from (pitch, platform, art pipeline, the 15 acceptance
  criteria); a copy of the hand-over, the decisions log wins where they differ.
- `docs/tickets/`: the work, one ticket per chat (index and rules in its `README.md`); done and dropped
  tickets in `docs/tickets/closed/`.
- `docs/decisions/`: decision logs, ids `SB-Qnn` (project-wide) and `SB-Txx-Qn` (a ticket's).
- `docs/research/`: research files, every claim with its source and label.
- `docs/design/`: Vision, Rules, Backlog and the option sheets.
- `art/`: art references and their licences, the pipeline that makes the sprites, the masters with their ComfyUI
  graphs; `art/work/` is gitignored scratch. The folders, how to make a sprite and every pipeline script:
  `art/README.md` (SB-T20-Q4).
  **The game's sprite sheets** (SB-T15-Q3, Q4, Q6): `src/assets/sprites/art1.webp` (level 1's board, before the first
  tap) and `art2.webp` (behind play), with their atlases, committed; rebuilt from the masters by
  `python tools/build_sprites.py` (WebP q90 at 2.2 device px per design px), checked by `src/view/art.test.ts` (fails
  when a master changed after the last build); how the code uses them: `src/README.md`, "Art".
- `tools/`: the project's scripts, one line each by purpose in `tools/README.md` (the checks, probes, a round's
  files, headless shots, art, release, cost and chat times). A new script gets its line there, not here (SB-T20-Q4).
- **The game's code:** `index.html` and `src/`. **Read `src/README.md` first**: the module map (layers, the core's
  events, where to add a level, blocker, screen, effect or sprite). Rules core in `src/core/` (no Phaser).
- `spikes/`: SB-T04's PixiJS and Phaser test scenes, probe and iframe host page, with the phone results in
  `spikes/results/`; kept as the record of the library pick (SB-T13-Q5, `spikes/README.md`; PixiJS a
  devDependency); built with `npm run build:spikes`, out of the game's build. Build setup (SB-Q14): `package.json`, `vite.config.ts`, `vitest.config.ts`, `tsconfig.json`; test servers
  in `.claude/launch.json`.
- **Game design:**
  - Vision: `docs/design/vision.md` (pillars; a feature that serves none is cut, the idea goes to the backlog)
  - Rules: `docs/design/rules.md`; a rule change is a decision with a new id, edited in the same commit; a measured result is recorded in the ticket that measured it
  - Data: `src/data/levels.ts` (the level table, 20 rows of levers and a seed, built by `src/core/generator.ts` when a level opens; SB-T14 chat 2, the curve in numbers in its ticket), `src/data/dishes.ts` (plate colours, placeholder symbols); tuning not per level in `src/core/tuning.ts`; coins, prices and the mock packs in `src/meta/economy.ts` (SB-T08-Q5, Q10, Q15)
  - Backlog: `docs/design/backlog.md`
  - Playtests: none yet
  - Builds: `npm run build` to `dist/` (the game only); played through the dev server (5173) or `npm run preview` (4173)
  - Levers: `LevelRow` in `src/core/generator.ts`; the list and ranges in `docs/design/rules.md` section 5 (SB-T07-Q31): plates nobody orders, reserve slots, share of stacks, dishes, the rule "a dish nobody orders"; the blockers, linked pairs and frozen plates (SB-T14-Q1, Q2, Q6); length by customers and order size
  - Batch: `npm run levels` (`tools/check_levels.probe.ts`): every table row through the checker, the next passing seed for a row that fails, the curve in numbers; SB-T14's `tools/table_draft.probe.ts`: the curve table on fresh bot runs, a reworked row tried in `tools/table_rows.ts` first
  - Probe: `npm run probe` (`tools/*.probe.ts`, specs from `tools/probe_gen.ts` on the game's generator; results `docs/research/difficulty-probe.md`, `docs/research/reserve-choice-probes.md`, `docs/research/lever-sweep.md` and SB-T14's `docs/research/blocker-probe.md` from `tools/blocker_probe.probe.ts`, `blocker_paired.probe.ts` and `blocker_seeds.probe.ts`, `docs/research/chef-wait-options.md` from `tools/chef_wait_options.probe.ts`)
  - Tests: `npm test` (Vitest, `src/**/*.test.ts`), `npm run typecheck`, `node tools/play_check.mjs <url>` (headless play-through)
  - Fairness: the checker's bar, `src/core/checker.ts` (SB-T07-Q32, Q36 to Q38; SB-T14-Q8, Q9, Q12 to Q15; rules section 5): winnable by the careful bot at the user's speed and slowed by half, no dead end, an idle player and (from level 6) one who never digs lose, the slope band for tapping everything, from level 11 the slower player's sawtooth band; bots and speeds in `src/core/bot.ts`
  - Match length: the checker's length side, the planner at 1.0 s a look (the user's SB-T14 round 1 times, SB-T14-Q16): none on the teaching levels 1 to 5 (SB-T07-Q42), 30 to 50 s for levels 6 to 10, 45 to 90 s after (rules section 5)
  - Also: none yet
- **Guided sessions:** `docs/sessions.md` (notes for a round the user does; where the user tests: the user's phone browser and PC desktop browser (local dev server first, later the itch.io page)).
- **Stage close:**
  - Tickets: `docs/tickets/README.md`; a stage is one table; parked status: held
  - Decisions: the stage-close ticket's `SB-Txx-Qn`, in its file
  - Retro: the stage-close ticket file
  - Roadmap: `docs/tickets/README.md`
  - Cleanup: generic `--tickets docs/tickets`
  - Tests: `npm test`, `npm run typecheck`, `node tools/play_check.mjs` against `npm run preview`
  - Branch: own branch, merged into main on the user's OK
  - Push: no, the user pushes
  - Also: none
