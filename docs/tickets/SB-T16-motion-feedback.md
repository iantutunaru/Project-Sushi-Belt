# SB-T16 Motion and visual feedback

**Model:** Opus, high effort. **Size:** 4 chats (chats 1 to 3: the questions, the options page, the picks and tier
1; after SB-T19, chat 4: tiers 2 and 3, the Motion switch, the frame rate run, the cue list and the play round).
**Depends on:** SB-T15 (the customers' framing, the mood sprites, the frame rate fixed), SB-T17 (the final look of
the board and the kit, SB-Q26).
**Settles:** the visual half of criterion 3 (hit feedback, particles, camera shake) and pillar 3 for the eye: every
moment of play and every screen answers with motion, at a medium strength, with the phone's frame rate held; one
cue list that SB-T09 hangs its sounds and haptics on.

Split out of SB-T09 on 2026-12-01 (SB-Q25), after the user played SB-T14's rounds and found the game short of
animation and feedback. The research and the question rounds ran in the chat that wrote this ticket; its decisions
are the table below.

## Goal

Give every moment its visual answer (pillar 3) without hiding the board (pillar 1): the tap, the plate set down,
customers changing over, a finished order, the win, the blockers, the warning, buttons and panels, the Home side,
and a little life at rest. The motion is picked by the user from a page of playing options, then built to match.

## Facts this ticket rests on

- **The anger mark** beside an annoyed customer is drawn in code (`drawAnger` in `src/view/CustomersView.ts`);
  the user left its look to this ticket, where it may be redrawn with the local AI pipeline (SB-T15-Q8).
- **The research: `docs/research/juice-feedback.md`** (read it first; section 10 is what follows for the game).
  In short: the largest study has no juice and extreme juice both losing to medium and high; feedback tied to
  the player's success raises the feeling of competence and amplifying everything lowers it; the most frequent
  action gets the lightest touch; nothing may cover the board.
- **What moves today:** the table in the research file's section 1, read at commit `faae8e9`. SB-T15 replaces the
  drawing code, so read the views again before building. Kept as built: the refused-tap shake, the tumble of a
  strike and a fail with their camera shakes, the lost star's flight, the coin flight and the count-up.
- **Where effects go:** a listener on `sim.on(...)` in its own module, attached in `LevelScene`; the core does not
  change (`src/README.md`, "An effect"). The events: `src/core/events.ts`.
- **What the core gives each moment** (`src/core/tuning.ts`, `src/core/sim.ts`, `src/core/customers.ts`): a plate
  flies 0.35 s (`plateSent`, then `plateLanded` with the flight's target, a seat or a tray slot); a customer eats
  1.2 s after `orderComplete`; **`customerLeft` and `customerSeated` fire in the same tick** (`Sim.stepCustomers`),
  so the next customer can receive plates the instant the last one leaves; the chef's plate appears with
  `plateAdded`; the level is won at the last `orderComplete`, and the Win panel waits 900 ms in the view
  (`PANEL_DELAY_MS` in `LevelScene`), which is where a finish beat fits.
- **The engine, Phaser 4.2.1** (research section 2): bursts are `this.add.particles(...)` with `explode`, a pool
  set by `reserve` and capped by `maxAliveParticles`, and they batch with images; a white flash is
  `setTintMode(Phaser.TintModes.FILL)`, since `setTintFill()` does nothing in this version; filters (glow, blur,
  shadow) cost a draw call per object and one or more per filter; tweens run on their own clock, so slowing time
  means scaling the tweens, the emitters and the delta fed to `sim.advance` each on its own; on phones the
  engine draws one texture per batch, so particle and effect images belong on SB-T15's sprite sheet.
- **The frame rate:** the iPhone 13 heated up and ran below 60 FPS in SB-T14's round 1; SB-T15 item 6 measures
  and fixes it before this ticket. The bar is SB-T04's: a 30 s run averaging at least 58, no second under 50.
- **Flashing today:** the meter's danger pulse runs about 2.3 times a second and the chef's glow about 2.7
  (`Math.abs(Math.sin(time / 140))` and `/ 120` in `HudView` and `ChefView`), under the limit of three a second
  (WCAG 2.3.1, research section 9) but close to it.
- **From SB-T15:** how customers show at the seats, the three mood sprites of each character, the anger mark, the
  sprite sheets. If SB-T15 already swaps a mood, this ticket adds only the motion around the swap.
- **Rules section 9** lists the feedback per event as decided in SB-T01-Q25; this ticket replaces that table with
  the cue list (Done when 11). Its per-order coin burst is already corrected (SB-T16-Q6).
- **In progress in SB-T14 when this was written, not yet committed:** SB-T14-Q19, the chef slides his plate into
  a free spot after waiting (`chefReachSeconds` in `core/tuning.ts`, `plateAdded` gaining `slid` for the view's
  slide in `BeltView`). The core facts above were read before that change landed. At the start read SB-T14's
  decisions and `src/core/events.ts` again; the chef's set-down (Q12) then covers both a plate set at the hatch
  and a plate slid to a free spot.
- **From SB-T18 (the phone's frame stalls, `closed/SB-T18-frame-stalls.md`, Result):** nothing renders into a
  texture during play: a render into a texture costs about 1.2 ms of script on the iPhone 13, and a dozen in one
  frame missed the refresh (`src/README.md`, "Nothing renders into a texture during play"). An effect bakes what it
  needs when the scene starts. Left as they were: a long frame where a level opens (82 ms) and where the Win panel
  opens (43 ms). Re-measure in a round with the effects on (`round=` link, `tools/fps_read.py`,
  `tools/frame_read.py`); SB-T04's bar was met before the effects (average 59.9, worst second 52).

## Rules of this ticket

Decided by the user (the table below); a change is a new decision.

1. **The rules core is not touched and never waits for an animation** (Q13). Motion is drawn over the core's state.
2. **Medium strength** (Q7): the tap answers small and fast, a finished order and the win are the show, the camera
   shakes only on a strike and a fail.
3. **Strong feedback follows the player's success:** a wanted dish served, an order finished, a win. A plate
   parked in the tray gets a smaller answer than a dish served (Q12).
4. **Nothing covers a plate's colour or an order bubble** (pillar 1).
5. **No coins during a level** (Q6): the counter shows only coins that are paid.
6. **Bursts are particles and tints; no filter glows or shadows** unless one is measured on the phone and the user
   agrees.
7. **The win never blocks a button** (Q9).
8. **Motion fits the material:** paper stickers and ceramic plates, a quick pop and settle, no long wobble
   (research section 3, Kelly).

## Done when

1. **The effect modules:** each cue is a listener in its own module, with every duration, distance and strength in
   one motion table (as `core/tuning.ts` holds the rules' numbers), none inside the core, none inside logic.
   `src/README.md` says where a new cue goes.
2. **The motion options page** (Q4, Q14): a local page on the dev and preview servers, built from the game's own
   sprites and views, that plays four moments in two or three variants each, side by side, again on a tap, on the
   phone: (a) tap and lift-off; (b) the set-down at a customer, in the tray and from the chef; (c) a customer
   leaving and the next arriving; (d) the finish: the last plate with and without a half-speed beat of about a
   third of a second, into the win (Q11). Each variant is labelled; one is recommended. The user picks; the picks
   are decisions here. The page is not part of the game's build, or sits behind a link parameter.
3. **Tier 1, built to the picks:**
   - **Tap:** the plate pops under the finger and lifts off easing into its arc, a small puff where it left the
     belt; the answer starts on the next frame.
   - **Set-down, one effect in three strengths** (Q12): at a customer the plate lands with a squash, the customer
     bounces once and turns happy, the bubble's tick draws itself in; in the tray a lighter settle; from the chef
     a small drop onto the belt.
   - **Customers changing over** (Q13): the leaving customer goes out and the next comes in from the door within
     about 0.3 s, shorter than a plate's flight, the order bubble travelling with the arriving customer.
   - **Order complete:** a burst of paper bits in the plate's colour from the seat; a deluxe dish gets its own
     gold-tinted burst (Q16).
   - **Win:** confetti on the board, the chef's happy mood, the panel pops in, the stars are stamped one by one,
     the coin counter pulses as each coin lands. Next and x2 work from the first frame and a tap anywhere jumps
     to the end state (Q9).
4. **Tier 2:** frost throws shards at each crack and glints when the plate is free; a refused tap shows its cause
   (the full tray flashes, the frost glints) on top of the shake; the countdown number ticks visibly, the chef is
   alarmed, the fallen plates of a strike flash; buttons bounce on release, panels pop in and drop out, a quick
   transition between levels and between Home and a level.
5. **Tier 3:** the chef and the customers breathe by a few percent, each out of step with the others (Q10); on
   Home a bought item drops into its slot with a burst, the new-dish card's dish pops in.
6. **The Motion switch** (Q8): a row in Settings, its first position taken from the device's reduced-motion
   setting (`prefers-reduced-motion`), saved with the progress. Off means: no camera shake, no confetti, no idle
   motion, thinner bursts; pops and flights stay, since they say what happened.
7. **Still readable:** screenshots of the heaviest frames (a burst beside the belt, the win's confetti, a strike)
   show every plate on the belt and every order bubble uncovered; no pulse or flash runs faster than three a
   second; the rest in the user's round.
8. **The core untouched:** no change under `src/core/`; `npm test` passes; `npm run levels` prints the same seeds
   and numbers as before the ticket.
9. **The frame rate holds:** on the iPhone, a 30 s run and the heaviest moment (the win's confetti with plates in
   flight) against SB-T04's bar, the numbers sent by the page, the phone's heat noted. An effect that breaks the
   bar is cut down until it holds, and the ticket says what was cut.
10. **The play check passes:** `tools/play_check.mjs` on the preview build, every screen, with the motion on and
    off (a panel that pops in must be tappable from its first frame).
11. **The cue list:** rules section 9 rewritten as one table: the moment, its event, what is seen, its strength,
    and empty columns for the sound and the haptic that SB-T09 fills.
12. **The user plays** on the phone and the PC, with the Motion switch on and off.
13. **Checks, docs, close:** `npm test`, `npm run typecheck`; `src/README.md`; close by the ticket rules.

## The question round covers

- The picks on the options page, and whether the finish beat stays (Q11).
- How the options page is reached, and whether it stays in the repo after the picks.
- Anything SB-T15's customer framing changes in the change-over.
- An effect cut for the frame rate: what goes instead.

## User steps

- Pick on the motion options page, on the phone (chat 1).
- Play on the phone and the PC, with the Motion switch on and off (chat 2).

Rounds: at most two in a chat (ticket rule 8). Chat 1: the options page and the picks. Chat 2: the play round.

## Decisions

From the question rounds of 2026-12-01 (grilling, with `design-lenses` for Q7 to Q16). Every answer was the
recommended one unless the row says otherwise.

| Id | Decision |
|---|---|
| SB-T16-Q1 | **A new ticket for everything seen; SB-T09 keeps what is heard and felt** (SB-Q25). Basis: the code read found 10 moments with no motion, and rules section 9 lists half of them. Not taken: SB-T09 left whole with a rewritten list; one ticket grown to 3 chats. |
| SB-T16-Q2 | **It runs after SB-T15 and before SB-T09** (SB-Q25; SB-Q20 stands: tuned once, on the final look). Not taken: now, on the placeholder shapes. |
| SB-T16-Q3 | **The user's three flattest moments: plates being set down, customers arriving and leaving, the tap.** The user's own answer; these lead tier 1 and the options page. |
| SB-T16-Q4 | **The motion is picked from a page of playing options**, the motion form of an option sheet. Not taken: one version built from the research and judged only by playing. |
| SB-T16-Q5 | **Every screen, not only the board:** the Win and Fail panels, buttons, panels opening and closing, the Home side (pillar 4). Not taken: the board only. |
| SB-T16-Q6 | **No coins during a level.** A finished order gets a burst that is not money; coins stay at the win (SB-T08-Q5). Rules section 9's row corrected. Not taken: reopening the economy so orders pay. |
| SB-T16-Q7 | **Medium strength:** the tap small and fast, the order and the win the show, shake only on a strike and a fail. Basis: research section 4 (Kao 2020; Kao et al. 2024). Not taken: loud (every tap bursts); minimal (easing only). |
| SB-T16-Q8 | **A Motion switch in Settings, starting from the device's reduced-motion setting.** Not taken: following the device silently (a reviewer with the setting on would see a flatter game with no way to know); nothing. |
| SB-T16-Q9 | **The win sequence never makes the player wait:** buttons live from the first frame, a tap jumps to the end. Not taken: buttons after the sequence. |
| SB-T16-Q10 | **Life at rest is in**, as the last tier, off with the Motion switch. Not taken: characters that move only on an event. |
| SB-T16-Q11 | **The last plate's half-speed beat goes on the options page** and is picked by eye; no source covers it. |
| SB-T16-Q12 | **"Plates being set down" means all three:** at a customer, in the tray, from the chef onto the belt; one effect in three strengths, all in tier 1. |
| SB-T16-Q13 | **Motion never changes the rules' timing.** Customers change over within about 0.3 s, drawn over a seat the core already counts as taken. Not taken: a pause in the core (every level longer, all 20 through the checker again). |
| SB-T16-Q14 | **Four moments on the options page:** tap and lift-off, the set-down, the change-over, the finish. The rest is built to match the picks. |
| SB-T16-Q15 | **All three tiers, 2 chats;** SB-T09 shrinks to 1 chat. An effect that breaks the phone's frame rate bar is cut down, not shipped. Not taken: tiers 1 and 2 only. |
| SB-T16-Q16 | **A deluxe dish served gets a gold-tinted burst; the plate stack and the flame burst stay in the backlog.** The plate stack would repeat what the order bubble's ticks say. Not taken: building the plate stack; deluxe landing like plain. |
| SB-T16-Q17 | **The options page is reached by the link parameter `?motion`**, its code a separate chunk loaded only with that parameter, so a player never downloads it; on the dev and the preview server and the phone (chat 1's round). Not taken: a separate `motion.html` (only the dev server has it without a build of its own). |
| SB-T16-Q18 | **The page stays in the repo behind the link until the stage close (SB-T13)**, which decides, as for `spikes/`: it is the evidence of the picks. Not taken: deleted after the picks. |
| SB-T16-Q19 | **The change-over's three variants on the page:** A "Walk over" (the leaver ducks behind the counter; the arrival glides from the doorway to the seat in two small hops, growing from door to seat size, the bubble over its head); B "One hop" (the leaver slides sideways and fades; the arrival jumps in one arc); C "Pop" (no travel: the leaver shrinks away, the arrival pops in at the seat with a puff, the bubble just after). Each about 0.3 s; the next in the queue steps into the doorway. Not taken: leaving through the door (crosses the arrival at seat 3 inside 0.3 s). |
| SB-T16-Q20 | **The other moments' variants:** (a) tap: A pop to about 115% with an eased lift-off and a puff, B squash and stretch along the arc with the puff, C pop only; (b) set-down at a seat, in the tray and from the chef: A squash, the customer's bounce and the tick drawn in (tray a light settle, the chef's plate a drop), B A plus a ring of paper bits at the seat, C a soft settle and the tick popping in; (d) finish: no beat, a 0.33 s half-speed beat, the beat with a white flash on the last plate, each into the win. |
| SB-T16-Q21 | **The anger mark is redrawn with the local AI pipeline, and so are the tray and the frost** (the user's own answer, against the recommendation to keep the code-drawn mark). Where and how: the next round. |
| SB-T16-Q22 | **The three redraws are a new ticket, [SB-T19](closed/SB-T19-mark-board-frost-art.md)** (SB-T10's method: reference photos, option sheets, the picks into the sprite sheets), run after this ticket's chat 1 and before chat 2, so tier 2's frost shards and glint and the full tray's flash are built on the final looks. Not taken: one more chat inside SB-T16. |
| SB-T16-Q23 | **"The tray" of Q21 is the linked pair's wooden board** (the user's own answer: "the tray that holds 2 dishes which chef prepares", SB-T14-Q1, `BOARD_KEY`), not the counter's tray holes. |
| SB-T16-Q24 | **The new frost keeps the plate's colour readable:** an ice crust seen through, in two visible steps (whole, then cracked). Not taken: an opaque block hiding the dish (a rule change, levels 9 to 19 through the checker again). |
| SB-T16-Q25 | **The tap: A "Pop and puff"** (round 1, R1; the puff on the belt seen). The plate pops to 115% and eases into its arc, a ring of dust where it left the belt. Not taken: B squash and stretch; C pop only. |
| SB-T16-Q26 | **The set-down at a seat and in the tray: A** (R2): the squash, the customer's bounce, the tick drawn in; the tray hole a light settle. Not taken: B with a ring of paper bits; C a soft settle with the tick popped in. |
| SB-T16-Q27 | **The chef's set-down: B "Higher drop"** (R3, the user's own pick against the recommended A): the plate falls 44 design px onto the belt in 180 ms with a firmer squash (0.18). Not taken: A a 26 px drop; C no fall. |
| SB-T16-Q28 | **The change-over: A "Walk over"** (R4): the leaver ducks behind the counter, the arrival hops twice from the door with its bubble. Not taken: B one hop; C pop. |
| SB-T16-Q29 | **The finish: B, the half-speed beat stays** (R5; settles Q11): a third of a second at half speed as the last plate lands, no flash. Not taken: A no beat; C the beat with a white flash. |
| SB-T16-Q30 | **The order's paper bits and the win's confetti stay as built** (R6, "all good"): 16 bits per order, 44 confetti pieces spread over the board's width. |

## Run log

- 2026-12-01, the chat that wrote this ticket (Fable, high effort; not a build chat): the code read, three
  research agents on Opus at medium (128k, 124k and 151k tokens), eight single-page checks, two question rounds.
  Peak context about 260k.
- 2026-12-02, chat 1 (Opus, high effort): two question rounds (Q17 to Q24), SB-T19 written, the groundwork
  committed; no helpers. Peak context about 270k (stopped at the quiet zone, before the options page).
- 2026-12-02, chat 2 (Opus, high effort): the composer, the views' hooks, the six effect modules, the win's
  presentation and the options page built and checked; no question round (the quiet zone came early, at about 257k,
  from reading the views); no helpers. Peak context about 295k.
- 2026-12-02, chat 3 (Opus, high effort): the options page's open details looked at frame by frame and fixed, a
  blocker found by the round check (blank stages at 3x) fixed, round 1 (the picks, Q25 to Q30), tier 1 folded in and
  Done when 7's shots; two `round-checker` runs (Opus, high; about 120k and 109k tokens).
- 2026-12-02, chat 4 (Opus, high effort): tiers 2 and 3, the Motion switch, the cue list, tier 2's frames, the play
  check with the motion on and off; no question round (Q14 covers what was built), no helpers. Stopped at the quiet zone
  (250k) before the phone round.

## Handoff

### Chat 1 hand-over (2026-12-02)

**Done.** Two question rounds (Q17 to Q24); SB-T19 split out for the anger mark, the pair's board and the frost art.
The groundwork is committed on branch `sb-t16` (`ed6be97`):
- `src/fx/motion.ts`: the motion table `MOTION` (every number of the tier 1 cues) and `VARIANTS`, the options
  page's patches per moment (tap, seat with the tray, chef, change, finish), applied with `withPatch`.
- `src/fx/clock.ts`: `FxClock`, which runs at the game's speed so the finish beat also slows the views' motion, plus
  the eases.
- Six particle pieces on `art1`: `fx:bit`, `fx:confetti`, `fx:spark`, `fx:puff`, `fx:ring`, `fx:dot`. They are
  white and tinted in the game (`fx_frames` in `tools/build_sprites.py`, +6 KB).
- `CustomersView` motion: `cheer(seat)` (the bounce and the happy mood); `changeOver(seat, leaver, arrives)` (the
  leaver as its own image, ducking, sliding or shrinking; the arrival travelling from the doorway with its bubble,
  through a per-spot transform, `placeOf` and `placeParts`); the next customer stepping into the doorway; ticks
  drawn in with `setCrop`, or popped.
- `LevelScene` ticks an `FxClock` and hands it to `CustomersView`. The doorway step-in is live in the game now;
  nothing calls `cheer` or `changeOver` yet.
- Baked textures are kept when their size matches (`keepBaked` in `src/view/sketch.ts`, used by `bakeTexture` and
  `makeTextures`). Stages side by side on one page must not remove each other's textures, and a level restart now
  bakes nothing twice.

Checked: `npm test` (122 passed), typecheck, `play_check.mjs` on the dev server (no errors, no placeholder).

**Left for the next chat (this ticket's chat 2: the options page, the picks, tier 1), in order:**

1. **The board composer**, `src/scenes/board.ts`: the views LevelScene makes today (BoardView, DecorView, BeltView,
   ChefView, TrayView, CustomersView, FlightsView, optional HudView and HintView) with `refresh(sim)` and
   `render(time)`, an `FxClock` and a `Motion`. LevelScene uses it, so the game and the page draw with one code.
2. **The views' hooks**, each reading the motion table and timed on the `FxClock`:
   - `FlightsView`: the eased path `u = (1 - e) t + e t^2`; the pop over the first `popMs`, on a belt flight only;
     for `stretch > 0`, a squash then a stretch, without rotation; the `arc`.
   - `TrayView.settle(slot)`.
   - `BeltView.dropIn(plateId)`, for a plate set down at the hatch (not `slid`).
3. **The effect modules** in `src/fx/`. Each is a listener on `sim.on`, attached by the composer. They share a
   context: the scene, the views, the motion, the clock, and one particle emitter per piece (with `reserve` and
   `maxAliveParticles`, the tint set per burst with `setParticleTint`, `timeScale` from the clock).
   - `TapFx`: a puff where the plate left the belt.
   - `SetDownFx`. At a seat: a ghost plate at the seat point that squashes and fades at the flights' depth,
     `customers.cheer`, and bits when `seat.bits` is set. In the tray: `tray.settle`. From the chef: `belt.dropIn`.
   - `ChangeOverFx`: `customerLeft` keeps the leaver; `customerSeated` in the same tick calls
     `customers.changeOver(seat, leaver, true)`. A leave with nobody seated calls it with `false`.
   - `OrderFx`: bits in the order's dish colours (`data/dishes.ts`) at depth 40.05, above the bodies and under the
     bubbles (40.1), so no bubble is covered. Gold sparks when a dish of the order plays deluxe (`plateKey(d)` ends
     in `:deluxe`).
   - `FinishFx`. On `plateSent`, it spots the last plate: nobody waiting, and every seated order delivered or
     inbound. From the flight's last 40% until `beatMs` of real time, the clock's `scale`, the sim's delta,
     `tweens.timeScale` and the emitters' `timeScale` all run at `finish.slow`. With `flash`, the ghost plate
     flashes white (`setTintMode(Phaser.TintModes.FILL)`).
   - `WinFx`:
     - Confetti at depth 9.5: over the board, the counter and the customers; under every plate, the chef and the
       bubbles.
     - The panel pop: `Overlay` gets an inner container for the panel and its buttons. It is scaled about the
       panel's centre by moving the container along with the scale.
     - The stars stamped from `starFrom`; the top bar's coin pulse in `HudView` as each coin lands.
     - A tap on the overlay's block completes all of these tweens. The buttons are registered from the first frame,
       as today.
4. **The options page** (Q17, Q18):
   - `?motion` makes `BootScene` load `art1` and `art2` and `import('./lab/motionLab')`, its own chunk, which adds
     its scenes to the running game.
   - One `StageScene` per variant. Each is its own Phaser scene: a camera viewport on a crop of the real board, a
     real `Sim` on a hand-made `LevelDef` (kitchen 99 s, so the chef stays still unless the stage wants him), and the
     variant's motion (`withPatch(MOTION, v.patch)`). A script taps at set times; a tap on a stage restarts it.
   - A header with the moment tabs (a tap; b1 seat and tray; b2 chef; c change-over; d finish), the labels from
     `VARIANTS` with the recommended one marked, "Play all", and a button that shows one stage full screen.
   - Crops, in design px, measured on the level 13 screenshot (2.083 screen px per design px):
     - (a) and (b1): the seats and the far run, y 140 to 480. Tap a plate on the far run so its flight stays inside
       the crop.
     - (b2): the chef's hatch, computed from `CHEF` and the hatch spot's `beltScreen`.
     - (c): y 80 to 340.
     - (d): the whole board, in a 2 x 2 grid at 0.5.
     - Three stages stacked in 960 px leave about 270 px each.
5. **Check it headless** (`tools/shot.mjs` on `?motion` links) and commit. Then **the user's round on the phone**
   (`guided-session`: the page's link on the dev server with `--host`, on port 5174 while another chat holds 5173).
   Log the picks as decisions and fold them into `MOTION`.
6. **Tier 1 in the game**, to the picks:
   - The composer's effects attached in `LevelScene`, the win's presentation, and a `PANEL_DELAY_MS` that fits the
     beat.
   - `src/README.md`: the `fx/` folder (`motion.ts` and `clock.ts` are leaves the views read; the listeners sit above
     `view/`) and where a new cue goes.
   - `npm test`, typecheck, `play_check.mjs` on the preview build.
   - Screenshots of a burst beside the belt and of the win's confetti, for Done when 7.

**Gotchas.**
- `customerLeft` and `customerSeated` fire in one tick. The refresh that draws the new customer runs after both, in
  `update`. `CustomersView` animates only after its first refresh (`settled`), so the level's opening has no motion.
- `drawSpot` returns early when the order and ticks did not change, so per-frame placement goes through `placeParts`
  from `spot.base`. Any part `drawSpot` places must be recorded in `base`, with its alpha.
- Port 5173 was held by another chat's server; this chat's dev server ran on 5174 (`dev-host`).
- Multi-line Python goes in a scratchpad file: two Bash heredocs failed to parse in this chat.
- The size grew. This ticket now needs about 3 chats: chat 2, the page, the picks and tier 1; after SB-T19, chat 3,
  tiers 2 and 3, the Motion switch, the frame-rate run and the play round.

### Chat 2 hand-over (2026-12-02)

**Done** (items 1 to 4 of chat 1's list and most of item 6; commit `6c46ff9` on `sb-t16`):
- **The composer** `src/scenes/board.ts` (`Board`, `DEPTH`): the views, the Sim fed at the game's speed
  (`advance(delta, run)`), `refresh()`, `render(time)`; it is the `FxContext` (`emitter`, `setSpeed`). LevelScene draws
  with it; Home does not (no Sim there).
- **The views' hooks:** `FlightsView` (eased path, pop, squash and stretch, `arc` from the table), `TrayView.settle`,
  `BeltView.dropIn` (fall in the first 60%, squash after; a pair's board, a stack's top and the frost move with it).
- **The effect modules** in `src/fx/`: `TapFx`, `SetDownFx` (ghost plate at the seat, `cheer`, bits, flash),
  `ChangeOverFx`, `OrderFx`, `FinishFx` (`isLastPlate`), `WinFx`. **Changed from chat 1's plan:** the order's bits and
  the confetti sit at `depths.underPlates` (9.5: over the counter and the bodies, under the far run's plates at 10.6
  and the bubbles), not 40.05, where falling bits would pass over the far run's plates (rule 4).
- **The win:** `Overlay.inner`, `pop`, `settle`, `onBackdrop` (`src/ui/kit.ts`); `WinPanel` takes `motion.win`: the
  pop, the stars stamped, `track`/`finish` (a tap off the buttons jumps every part to its end, the coin flights too);
  `HudView.pulseCoins` as each coin lands. `PANEL_DELAY_MS` kept at 900 (the beat ends before it).
- **The options page** `src/lab/motionLab.ts` behind `?motion` / `?motion=<tab>` (its own chunk): tabs a, b1, b2,
  c, d, three stages each on a crop, a hand-made level and a script; Play all, Full per stage, a tap plays a stage
  again, stages loop. Checked in the browser pane at 375x812: every tab draws, the taps fire, tab d reaches the win
  with the pop, the stamps and the count-up.
- `src/README.md`: `fx/`, `board.ts`, `?motion`, where a new cue goes.

Checked: typecheck; `npm test` 122 passed (one run had a checker test time out at 5 s while the PC was busy; the
committed code failed the same way, and the next run passed); `play_check.mjs` on the dev server: no failed check, no
error, no placeholder.

**Left, in order:**
1. Look at the page first for what headless shots could not judge: the puff's colour (`PUFF_TINT` in `TapFx`), the
   tick's pop in seat variant C (the tick's origin is its top-left, so it pops from the corner: centre it if C is
   picked), the confetti's spread, the amount of order bits.
2. **The user's round on the phone** (`guided-session`, its checklist through the `round-checker`): the page on the
   dev server with `--host` (`dev-host`, port 5174), each tab; the picks per moment and whether the beat stays (Q11).
   Log the picks as decisions and fold them into `MOTION`.
3. Screenshots for Done when 7 (a burst beside the belt, the win's confetti, a strike); `play_check.mjs` on the preview
   build; `npm run size` to confirm the lab chunk is not in the first load.
4. Then SB-T19 (the art), then chat 3: tiers 2 and 3, the Motion switch, the frame-rate run, the play round.

**Gotchas.**
- A stage starts inside `game.scene.add(..., true)`, before the page has made its label: the layout skips a missing
  label and runs again at the end of `show()`.
- Python on Windows writes CRLF unless the file is opened with `newline=''`.
- The browser pane throttles a hidden tab, so a screenshot after a wait may show a stage that has not moved. Read a
  stage's state with `?motion=<tab>&test` (`window.__sb.game.scene.getScene('stage-<moment>-<A|B|C>')`).
- `Board.setSpeed` sets `scene.tweens.timeScale`, so every tween in the scene slows during the beat; it goes back to 1
  when the scene shuts down.

**Start line for the next chat:** **Model:** Opus, high effort. `Read docs/tickets/SB-T16-motion-feedback.md and do it.`

### Chat 3 hand-over (2026-12-02)

**Done** (commits `2d80473` to the commit of this hand-over, on `sb-t16`):
- **The options page's open details**, looked at on frames frozen headless at set times (`tools/lab_freeze.mjs`):
  - The tap's puff read as one brown blot, a stain on the belt: its pieces now fly apart into a ring of dust
    (`TapFx`: speed 85 to 130, smaller; `MOTION.tap.puff` 6).
  - The win's confetti all came from one point: Phaser ignores an `x` range on a burst given a point
    (`Particle.fire`), so `WinFx` spreads it with an emit zone over the board's width.
  - Seat variant C's tick popped from the icon's corner: it now scales about its middle (`CustomersView`, the ticks
    loop).
- **A blocker the round check found:** at a 3x screen the page's stages drew nothing (and b2 at 2x). A dynamic texture
  stores an odd size rounded up to even, so `keepBaked` (`src/view/sketch.ts`) never matched, and each stage removed
  the textures of the stages before it. `keepBaked` now accepts the exact or the even-rounded size. The game shares the
  code; its play check passes at 3x and 2x, and level restarts bake right.
- **Round 1** (`docs/sessions/SB-T16-r1.md`): the picks are Q25 to Q30. Every moment took its recommended version
  except the chef's set-down, B (the higher drop). `MOTION.chef` is now B, and the page's variant A carries its own
  numbers. The half-speed beat stays (Q11). The order's bits and the confetti stay as built.
- **Tier 1 in the game:** live through the composer (`Board` attaches every effect with `MOTION`; LevelScene's Win
  panel takes `motion.win`). `PANEL_DELAY_MS` stays at 900: the beat ends before it.
- **Done when 7, in part:** the heaviest frames of level 6 at iPhone size (`tools/game_freeze.mjs`): an order's burst,
  the win's confetti, a strike (`docs/sessions/SB-T16-shots/heaviest-frames-order-win-strike.jpg`). Every plate on the
  belt and in the tray holes and every seated customer's bubble are uncovered. Seen there: during the 0.3 s walk-over,
  the arriving customer's bubble passes behind the bubble of the seat beside the doorway (the seated one stays whole,
  in front). It is the picked variant A; the play round judges it.
- `npm run size`: the lab chunk is dynamic (2.5 KB brotli), out of the first load; the static total is 1.273 MB brotli.

Checked: `npm test` 122 passed, typecheck, `play_check.mjs` on the preview build (ok, no failed check, no error).

**Left, in order:**
1. **SB-T19** (the anger mark, the pair's board and the frost as art), its own chat, before tier 2 (Q22).
2. **This ticket's chat 4:**
   - Tier 2 (Done when 4), then tier 3 (Done when 5).
   - The Motion switch (Done when 6).
   - The cue list in rules section 9 (Done when 11).
   - `src/README.md`: the picks (it already has `fx/`, `board.ts` and `?motion`).
   - Done when 7 for tier 2's frames (a strike's fallen plates flashing).
   - The frame-rate run on the iPhone with every effect on (Done when 9: a `round=` link, `tools/fps_read.py`,
     `tools/frame_read.py`). The bar: a 30 s run averaging at least 58, no second under 50.
   - `play_check.mjs` with the motion on and off (Done when 10).
   - The play round on the phone and the PC, motion on and off (Done when 12). Then close.

**Gotchas.**
- The browser pane, when hidden, shows stale frames of a WebGL canvas. Judge motion on headless frozen frames instead:
  `tools/lab_freeze.mjs` for the page, `tools/game_freeze.mjs` for a level.
- A lab link takes `&dpr=3` to draw as the iPhone does. Check every tab at 3x and 2x after any change to baking.
- Phone rounds use the preview build (`preview-host`, 4174, after `npm run build`), never the dev server
  (`docs/sessions.md`).
- `src/view/CustomersView.ts` and `src/view/sketch.ts` are CRLF in the working copy (git warns); edit them with the edit
  tool or with Python using `newline=''`.

**Start line for the next chat:** **Model:** Opus, high effort. `Read docs/tickets/closed/SB-T19-mark-board-frost-art.md and do it.`

### Chat 4 hand-over (2026-12-02)

**Done** (commit after this hand-over's, on `sb-t16`; stopped at the quiet zone, 250k, before the round):
- **Tier 2** (Done when 4): `src/fx/FrostFx.ts` (light blue shards off the rim at a crack, over their own plate; a white
  glint on the rim when thawed and on a tap refused for frost), `RefusedFx.ts` (`TrayView.flash`: a red ring round each
  tray slot once, 0.34 s), `WarningFx.ts` (`ChefView.alarm`: a 12 px jump as the countdown starts; the camera shakes of
  a strike and a fail moved here from LevelScene, their old numbers in `MOTION.shake`); in `ChefView` each new countdown
  number pops in from 1.4; `BeltView.drop` flashes the fallen plates white for 110 ms; `ui/kit.ts`: buttons bounce on
  release, every panel pops in (from 0.86) and drops out (to 0.9, fading, 0.13 s; its buttons leave the registry and
  stop taking input at once), the Win panel keeps its own pop; `scenes/camera.ts` `fadeIn`/`leave`: a fade through the
  ink colour (0.15 s out, 0.22 s in) on Next, Retry, Restart, Home, Level N and Reset.
- **Tier 3** (Done when 5): the chef and the customers breathe (2.2%, 2.6 s, each customer on its own period and
  phase); on Home a newly placed decor item drops in and bursts (`DecorView.landed`, `HomeScene.dropNew`); the new-dish
  card's dish pops in.
- **The Motion switch** (Done when 6): `settings.motion` in the progress and the save (a save from before takes the
  device's setting), first set from `prefers-reduced-motion` (`main.ts`), a Motion row in Settings; `motionFor(on)` in
  `fx/motion.ts` (off: no shakes, no confetti, no breathing, bursts at half); LevelScene's board and Home's burst use it.
- **The cue list** (Done when 11): rules section 9 rewritten as one table with "With Motion off" and empty sound and
  haptic columns.
- `src/README.md` (tier 2, the switch, the kit's motion); AGENTS.md (`game_freeze.mjs` `mash`, `SB_MOTION=off`).
- **Done when 7, tier 2's frames** (`docs/sessions/SB-T16-shots/tier2-*.png`, headless at iPhone size): the crack's
  shards, the thaw's glint, the strike's white flash, the full tray's rings, the countdown. Every plate on the belt and
  every order bubble is uncovered; the shards cover part of their own frozen plate's rim for under half a second (that
  plate cannot be tapped yet).

Checked: `npm test` 125 passed (the new save test fails on the code before: `settings.motion` undefined); at the end
`checker.test.ts`'s "re-rolls with the next seed" timed out at 5.4 to 5.7 s three times, as did the code before this
chat (stashed), while other chats' servers ran: the index's note of SB-T18 chat 2, no core file changed; typecheck;
`play_check.mjs` on the preview build (`dist-alt`, 4176) with the motion on and with `SB_MOTION=off`: every check true,
no error, no placeholder, the switch's first position follows the device and flips both ways; the same `SB_MOTION=off`
check fails on the old build (4174, no switch: `motionFirst`, `motionFlips`, `motionBack` false).

**Left, in order:**
1. `npm run levels` against the numbers before the ticket (Done when 8; no file under `src/core/` changed:
   `git diff --stat ed6be97~1 -- src/core` is empty).
2. A headless frame check with every effect on (`tools/frame_trace.mjs` at 4x and 6x on a level with frost, and the
   win), before the phone.
3. **The phone round** (`guided-session`, its checklist through the `round-checker`): the preview build on the phone
   with a `round=` link; the frame-rate run (Done when 9: a 30 s run and the win's confetti with plates in flight,
   SB-T04's bar: average at least 58, no second under 50, `tools/fps_read.py`, `tools/frame_read.py`, the phone's heat);
   then play on the phone and the PC with Motion on and off (Done when 12): tier 2 and 3 as listed above, the change-over
   bubble passing behind its neighbour (chat 3), the Settings row. An effect that breaks the bar is cut down and the
   ticket says what.
4. The fresh read of the whole diff (`git diff e41983e~0..HEAD` is this chat's part; the ticket's first commit is
   `ed6be97`): a `checker`, then the close (Done when 13).

**Gotchas.**
- Another chat's servers held 5173, 5174 and 4174; this chat built into `dist-alt` and used `preview-alt` (4176).
- A burst emitted under its plate (as the tap's puff) is hidden by the plate when it is slow or small: the shards
  needed the rim as their start and the plate's depth plus a little.
- `Overlay.destroy()` now animates: code that needs the overlay's objects gone at once must not rely on it.

**Start line for the next chat:** **Model:** Opus, high effort. `Read docs/tickets/SB-T16-motion-feedback.md and do it.`
