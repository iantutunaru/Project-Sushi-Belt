# Guided sessions

What is particular to this project when the user does a round. Where the user tests: the user's phone browser and PC desktop browser (local dev server first, later the itch.io page). The
`guided-session` skill gives the rest. A part that says `none yet` is written by the first round or ticket that
learns it; until then the skill's default holds.

## Tools between rounds

- `node tools/spike_timing.mjs <url>`: loads a page in headless Chrome and reads its measurement panel (PC reference).
- `node tools/build_size.mjs`: raw, gzip and brotli size of the spikes' production build (after `npm run build:spikes`).
- `node tools/play_check.mjs <url>` (SB-T06): plays the game headless with real touches on an iPhone-sized screen;
  run it on the dev or preview server before a round, so the user's round starts from a build that already plays.
- Results the phone sends land in `spikes/results/` as JSON (SB-T04); read them there, not from screenshots.
- A link with `round=<name>` (SB-T07) sends every play's taps to `docs/sessions/taps/` when the play ends; the
  small line at the bottom left of the game says `sent N`, or `NOT SENT` when the PC could not be reached (the
  file is then kept on the phone and goes with the next one). Read them with
  `npx vitest run --config vitest.probe.config.ts tools/tap_read.probe.ts --reporter=verbose` (`SB_ROUND=<name>`
  for one round): it replays each play on the rules core and prints the timing; `tools/tap_detail.probe.ts`, run
  the same way, adds the tap rates, how full the reserve ran, every move to the reserve, the board at a fail and
  what the bots do on the same levels.
- `node tools/shot.mjs <folder> <name>=<url> ...`: phone-sized screenshots of any link, for option sheets.
- A `round=<name>` link also sends the event log since the page loaded to `docs/sessions/events/` (SB-T14), one
  file per load; `node tools/pacing_read.mjs <round>` prints the minute of each pacing moment and every event. A
  play left from Pause is sent as `left` (round t14r1's restarts sent nothing).
- A `round=<name>` link also logs the frame rate (SB-T15): one `fps` event per 10 s in the event log;
  `python tools/fps_read.py <events file>` prints the first tap and SB-T04's bar (average at least 58, no second under
  50) for the first 30 s and the whole of each level, and the trend minute by minute (heat shows as falling numbers).
  The file names the browser: `iOS-Chrome-...` is the iPhone, `Chrome-158.0.0.0` the PC.
- A `round=<name>` link also sends the step split (SB-T18): one line per frame worth reading, to
  `docs/sessions/frames/`, one file per page load; the status line ends in `frames N` once the PC has taken lines.
  `python tools/frame_read.py <files>` prints where a slow step's time goes. (Round t18r1's `x=lean` and `x=batch`
  switches are gone since the fix.)
- A round link sends the page's event log within a second of each event (`src/main.ts`, `onLogged`; seen in SB-T11
  rounds 4 and 5): what is done after the last play (Home, the Shop, a purchase) arrives too. Opening the Collection or
  Settings logs nothing, so a row about them is shown done only by the user's reply. (SB-T17 round 1 found events sent
  only when a play ended; that is no longer so.)
- `node tools/board_shot.mjs <url> <out.png> [ticks]` (SB-T18): a level's opening board, the same on every run;
  `python tools/board_diff.py <before> <after> [<sheet>]` compares two of them pixel by pixel. For a change to how
  the board is drawn that must not change its look: shoot, change, build, shoot, compare.
- A test server started before a change to `vite.config.ts` keeps the old file handling: restart it (SB-T14 chat 3
  found the round 1 preview on 4173 still running the old config, and used 4174).

## Before a round

- The test servers run on the PC (`.claude/launch.json`: dev 5173, dev-host 5174, preview 4173, preview-host 4174;
  `npm run build` before the preview ones). The phone reaches them at the PC's Wi-Fi address (192.168.10.18 on
  2026-11-30; check with `ipconfig`), and the Wi-Fi network profile is Private.
- When another chat's server holds `dist/` (its preview on 4173 or 4174), a round's build goes to `dist-alt/` (gitignored): `npx vite build --outDir dist-alt --emptyOutDir`, then `preview-alt` in `.claude/launch.json` (port 4176; SB-T19 round 1 ran it on 4175). `npm run size` measures `dist/` only.
- **Phone rounds use the production build on the preview server** (port 4173; `npm run build` first), never the dev
  server: the dev server's live-reload client reloads the page when its connection comes back, which iPhone Chrome
  drops in the background (SB-T06 round 1, R4; SB-T06-Q12). The dev server is for the PC only.
- The servers send `Cache-Control: no-store`, so every phone load is a cold load.
- Links tapped in the chat open in the phone's default browser (Chrome): for a Safari row the user types the address
  into Safari's address bar, and each page's panel shows which browser it runs in (SB-T04 rounds 2 to 4).
- A row with a timing or a run gets its numbers from files the page sends itself; a row asks the user only for what
  the page cannot see (heard, felt, looked right).

## Checklists and results

`docs/sessions/<ticket>-r<N>.md` (the skill's default), results under the checklist; the raw numbers in
`spikes/results/`.

After the round-checker's findings are fixed, its second run rechecks only the fixed rows and their siblings, never
the whole checklist again (SB-T20-Q7: a full run took 9 to 18 minutes, a recheck of the fixed rows 4). The brief
for the second run names those rows and the commit that fixed them.

## Writes and undo

- An upload to itch.io is the user's write (a draft first; undo: Delete game on the project's edit page). SB-T04
  round 5 made a draft that the user may delete.

## Safety

none yet

## Overrides

none yet
