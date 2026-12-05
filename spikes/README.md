# Spikes: the library check (SB-T04)

Before any game code, one test scene was built twice, in PixiJS and in Phaser, and both were measured on an
iPhone 13 in Safari and Chrome: load time, frame rate, touch, sound and pausing inside a frame. Phaser was picked
(SB-T04-Q5, SB-Q15). The ticket with every number: [SB-T04](../docs/tickets/closed/SB-T04-library-check.md).
Kept as the record of that pick (SB-T13-Q5); none of it is in the game's build.

- `shared/`: the scene both libraries draw (12 plates on a belt, particles, the flight), the measurement panel and
  the pause code the game later took over (`src/platform/pause.ts`).
- `pixi/`, `phaser/`: the same scene in each library.
- `probe/`: the audio unlock gesture in plain Web Audio.
- `host/`: a page that puts a page from another port into a cross-origin frame, for the frame tests
  (SB-T04, SB-T11 round 1).
- `results/`: what the phone sent back, one JSON file per run (`python tools/results_table.py` lists them).

Build: `npm run build:spikes` (Vite's `spikes` mode in `vite.config.ts`). `pixi.js` and `@pixi/sound` are
devDependencies, used only here.
