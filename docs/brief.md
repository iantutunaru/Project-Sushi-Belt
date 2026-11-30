# Brief: game 1, "Sushi Belt" (working title)

**Model:** Opus, high effort.

The starting hand-over for a new project. Start it with `/setup-init` (game profile), then give the first chat this
file. Everything here was decided by the user in a direction round on 2026-11-30; a line marked "refine" is the new
project's to settle in its own grilling round.

## Why this game exists

A portfolio game for an application to an AI-led game prototyping role at a hybrid-casual mobile publisher. The
role makes 2D and 3D games alone with AI tools (design, code, art, UI) at about one playable prototype a week, and
asks for games that feel complete, not technical demos. Playable web versions are welcome. The publisher also runs
a web portal of portrait games in a swipe feed, so the game is built to drop straight into such a feed.

Do not name the publisher anywhere in this project: its files and repo will be public. Say "a portfolio game for a
hybrid-casual publisher role" when a reason is needed.

## The game

- **Family:** conveyor sort (flow or conveyor puzzles were six of the top ten hybrid-casual puzzles in Q3 2026,
  https://appmagic.rocks/research/Hybridcasual-Puzzles-Q32026; puzzle earned over 60% of hybrid-casual revenue in
  Q3 2025, https://appmagic.rocks/blog/q3hybrid2025).
- **Pitch:** plates of sushi loop on a conveyor; tap a plate to send it to the customer who wants that colour before
  the belt overflows. Levels add speed, colours and blockers. (Refine: the exact rules, fail state, level mechanics.)
- **Hybrid-lite:** a hypercasual core plus one meta layer. Coins earned in levels unlock new dishes and decorate the
  restaurant (a collection), with a mock shop screen. No live events, no real IAP.
- **2D**, portrait, touch first; works with a mouse on desktop.
- **Art style:** candy or paper (refine), food theme.

## Platform

- HTML and TypeScript in the browser. The rendering library (for example PixiJS or Phaser) is picked after a
  measured check on the user's phone: load time and frame rate. The brief sets only the bar below.
- Hosted on an itch.io page (store-style, full-screen on phones), linked from the README.

## Art pipeline

- AI-generated art is the main source, made on the user's PC: ComfyUI in `E:\AI` with FLUX.2 Klein 4B (Apache 2.0)
  for sprites, a style LoRA trained with ai-toolkit on a small seed set for consistency, BiRefNet for cut-outs.
- **First ticket:** a timed check. Train a small LoRA on the RTX 4060 (8 GB) and make 10 matching sprites. If it
  does not work or does not fit the time, switch to hosted image tools the same day.
- itch.io asset packs only to fill gaps; check each pack's licence and keep pack files out of the public repo
  unless the licence allows it.
- The README shows the art pipeline next to the code workflow.

## Time limit and measurement

- One working week or less, from the first chat to the published page.
- Log hours and AI cost from the first chat, the way the user's earlier projects did (tickets, median minutes,
  average cost per ticket); shown on the README as "built in N hours, $X of AI".

## Acceptance criteria (all fifteen)

Plays well
1. Core loop understood within 5 s, no text tutorial: the first level teaches.
2. A difficulty curve over 20 or more levels, or an endless ramp; fail, then retry in one tap.
3. Juice: hit feedback, particles, sound and music, camera shake, haptics on phones.

Feels finished
4. Title screen, settings (sound on and off), progress saved between visits, no placeholder art, no debug UI.
5. Loads in about 15 s or less on a mid-range phone; steady frame rate in portrait.

Shows product thinking
6. Analytics events wired in (level start, fail, complete; session length); local logging is enough.
7. A "what I would test next" note: an A/B idea and the metric it moves.
10. A rewarded-ad moment (double coins or continue after a fail) with a mock ad screen, logged as an event.
11. 20 or more levels in the week; the README says how the count would scale toward the roughly 100 a public
    puzzle launch needs (a level generator or a difficulty table).

Fits a swipe-feed web portal
12. Runs inside an iframe: pauses and mutes when hidden, resumes cleanly.
13. Playable within about 3 s of loading, the first action on the first screen.
14. Total download under about 5 MB (an estimate; measure one comparable portal game to confirm).
15. The art style named above, held across every screen.

Shown on the page
8. A store-style page: app icon, 3 to 5 screenshots, a 20 to 30 s gameplay video.
9. A README with pitch, play link, how AI was used, hours and cost, and a link to `iantutunaru/ai-agent-setup`.

## Repo

- Public repo: code, process files (AGENTS.md, tickets, decisions, metrics) and the AI art pipeline's workflow
  files. Bought assets left out of git, with a note saying so. Original AI art may be committed.
- Name each AI model and its licence in the README.

## Suggested first tickets

1. Grilling round: refine the rules, fail state, level mechanics, meta and style.
2. Art pipeline timed check (above).
3. Library check on the user's phone (load time, frame rate, iframe pause).
4. Core loop playable with placeholder shapes, then levels, meta, juice, art, analytics, page.

## After the game

A short retro: hours, cost, what AI did well, what broke. It goes back to the job-applications project, which
revises the game 2 brief and decides when to apply.
