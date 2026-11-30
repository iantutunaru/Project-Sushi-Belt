# Sushi Belt

Profile: code

Sushi Belt (working title) is a portfolio game for a hybrid-casual publisher role: a 2D portrait
conveyor-sort puzzle for the browser. Plates of sushi loop on a belt, and the player taps a plate to send it
to the customer who wants that colour before the belt overflows. A light meta layer sits on top: coins
unlock dishes and decorate the restaurant. It is built in HTML and TypeScript with AI-made art, and it must
fit a swipe-feed web portal. Hiring reviewers use the result by playing it on an itch.io page and reading
the public repo. "Done" means all 15 acceptance criteria in the game brief are met within one working
week, the itch.io page is live, and the README shows the hours and AI cost.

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
- **Game design:**
  - Vision: none yet
  - Rules: none yet
  - Data: none yet
  - Backlog: none yet
  - Playtests: none yet
  - Builds: none yet
  - Levers: none yet
  - Batch: none yet
  - Probe: none yet
  - Tests: none yet
  - Fairness: none yet
  - Match length: none yet
  - Also: none yet
- **Guided sessions:** `docs/sessions.md` (notes for a round the user does; where the user tests: the user's phone browser and PC desktop browser (local dev server first, later the itch.io page)).
- **Stage close:**
  - Tickets: `docs/tickets/README.md`; a stage is one table; parked status: held
  - Decisions: the stage-close ticket's `SB-Txx-Qn`, in its file
  - Retro: the stage-close ticket file
  - Roadmap: `docs/tickets/README.md`
  - Cleanup: generic `--tickets docs/tickets`
  - Tests: none yet
  - Branch: own branch, merged into main on the user's OK
  - Push: no, the user pushes
  - Also: none
