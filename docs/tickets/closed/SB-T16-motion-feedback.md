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
- **From SB-T18 (the phone's frame stalls, `SB-T18-frame-stalls.md` in `closed/`, Result):** nothing renders into a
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
| SB-T16-Q22 | **The three redraws are a new ticket, [SB-T19](SB-T19-mark-board-frost-art.md)** (SB-T10's method: reference photos, option sheets, the picks into the sprite sheets), run after this ticket's chat 1 and before chat 2, so tier 2's frost shards and glint and the full tray's flash are built on the final looks. Not taken: one more chat inside SB-T16. |
| SB-T16-Q23 | **"The tray" of Q21 is the linked pair's wooden board** (the user's own answer: "the tray that holds 2 dishes which chef prepares", SB-T14-Q1, `BOARD_KEY`), not the counter's tray holes. |
| SB-T16-Q24 | **The new frost keeps the plate's colour readable:** an ice crust seen through, in two visible steps (whole, then cracked). Not taken: an opaque block hiding the dish (a rule change, levels 9 to 19 through the checker again). |
| SB-T16-Q25 | **The tap: A "Pop and puff"** (round 1, R1; the puff on the belt seen). The plate pops to 115% and eases into its arc, a ring of dust where it left the belt. Not taken: B squash and stretch; C pop only. |
| SB-T16-Q26 | **The set-down at a seat and in the tray: A** (R2): the squash, the customer's bounce, the tick drawn in; the tray hole a light settle. Not taken: B with a ring of paper bits; C a soft settle with the tick popped in. |
| SB-T16-Q27 | **The chef's set-down: B "Higher drop"** (R3, the user's own pick against the recommended A): the plate falls 44 design px onto the belt in 180 ms with a firmer squash (0.18). Not taken: A a 26 px drop; C no fall. |
| SB-T16-Q28 | **The change-over: A "Walk over"** (R4): the leaver ducks behind the counter, the arrival hops twice from the door with its bubble. Not taken: B one hop; C pop. |
| SB-T16-Q29 | **The finish: B, the half-speed beat stays** (R5; settles Q11): a third of a second at half speed as the last plate lands, no flash. Not taken: A no beat; C the beat with a white flash. |
| SB-T16-Q30 | **The order's paper bits and the win's confetti stay as built** (R6, "all good"): 16 bits per order, 44 confetti pieces spread over the board's width. |
| SB-T16-Q31 | **A plate in flight when a level is won or failed carries on to its target in the view** (round 2: the core stops stepping at the end, so a plate tapped in the last instant stopped in mid-air on the end screen). The view finishes the flight at the core's speed, never backwards: after Continue a flight to a seat waits there until the core lands it. Not taken: the backlog; leaving it. |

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
- 2026-12-02, chat 5 (Opus, high effort): `npm run levels` before and after the ticket (the same on all 20 rows); a headless frame check against the build before the ticket; the fresh read of the whole diff (`checker`, 219,617 tokens: 16 findings, 12 true, 11 fixed and 1 superseded by this hand-over, 1 passed on to the backlog, 3 dropped: the coin counter's bump is a size change on a 24 px icon, far under WCAG 2.3.1's area, and two names); round 2's checklist through the `round-checker` twice (175,937 and 149,866 tokens; 5 and 2 findings, all true, all fixed); round 2 played, all pass; Q31 and the countdown's centring fixed after it; a narrow fresh read of chat 5's own fixes (`checker`, 89,656 tokens: 4 findings, all true, all fixed: a refused tap hid the thaw's glint, Q31 not yet logged, a comment's claim, the check script's start). Ran past the quiet zone (330k) at the close; the work room and the true findings go to the stage close (SB-T20-Q4 note in the index).
## Handoff

### Chat 5 hand-over (2026-12-02): closed

**Result.** Every Done when is met (1 to 13). The decisions are Q1 to Q31; what each chat built and measured is in the run log above.
- **The core was not touched** (Done when 8): no file under `src/core/` changed, and `npm run levels` prints the same seeds and numbers as `ed6be97~1` on all 20 rows.
- **The frame rate holds** (Done when 9, round 2, `docs/sessions/SB-T16-r2.md`):
  - The first 30 s of play average 59.7 with a worst second of 52, with the motion on and with it off.
  - Every second of play after a level's first is 58 to 61, and the win's seconds are 60, 59 and 60.
  - The seconds under 50 are screens being built: a level's opening (49 to 52) and the screen after a win (44). These are the long frames SB-T18 left, for SB-T11.
  - The phone's step split puts every core event's step, effects included, at 7 ms or less. The phone stayed cool.
- **The user played** (Done when 12) on the phone and the PC, with Motion on and off, and every row passed.
- **Fixed in chat 5:**
  - **From the fresh read:**
    - refused-tap flashes are gated to under three a second;
    - frost shards keep their plate's depth;
    - a bought item drops in as its screen closes;
    - no taps are taken while a scene fades out;
    - the chef breathes out of step with the customers;
    - an overlay closed mid-fade fades from where it was;
    - every number of the bursts is in `MOTION`.
  - **From round 2:**
    - Q31, a plate in flight at a win or fail carries on to its target;
    - the countdown number sits in the middle of its placard (`docs/sessions/SB-T16-shots/countdown-centre-before-after.png`).
  - **From the narrow fresh read of these fixes:** the thaw's glint always shows, even right after a refused tap.
  - **The check:** `tools/motion_fixes_check.mjs` proves all three groups: every line fails on the build before its fix and passes after.

**Open, for later tickets:**
- **SB-T09 (next):** the sound and haptic columns of the cue list (rules section 9). Hang them on the same events, one listener module each (`src/README.md`, "An effect").
- **SB-T11:** the long frames where a level opens and where a screen is built after a win (above).
- **SB-T13 (stage close):** decides whether the `?motion` options page stays (Q18). It also reads this chat's numbers for SB-T20-Q4: the run log line above; peak context about 345k.
- **Backlog:** a kit button whose tap rebuilds its panel (the Settings toggles, a decor Buy or Place) does not show its bounce, because the panel is rebuilt at once.

**Gotchas.**
- **Worktrees:** never junction `node_modules` into a temporary worktree. `git worktree remove --force` deleted through the junction and emptied the project's `node_modules` (fixed with `npm ci`).
- **Flaky test:** `checker.test.ts`, "re-rolls with the next seed", still times out at 5 s on a busy PC (the index's SB-T18 note). Alone it passes.

**Start line for the next chat:** **Model:** Opus, high effort. `Read docs/tickets/closed/SB-T09-juice-audio.md and do it.`
