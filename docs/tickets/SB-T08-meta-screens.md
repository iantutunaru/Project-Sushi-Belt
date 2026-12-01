# SB-T08 Meta and screens

**Model:** Opus, high effort. **Size:** 2 chats (build and one round; the second round and its fixes).
**Depends on:** SB-T07 (the fail rule, stars or not, the event logger). **Settles:** every screen of rules
section 7 working end to end in placeholder art, coins and purchases, the mock ad and mock shop, progress saved
between visits, prices worked out against the 5-minute pacing check.

## Goal

Build the meta layer and the screens of `docs/design/rules.md` sections 6 and 7 on the structure of SB-T06
(`src/README.md`): Home, Pause, Win, Fail, the mock ad, Shop, Collection, decor, Settings and the local save. Art
stays placeholder (SB-T15 puts the sprites in); every button and panel is drawn by one shared kit, so SB-T15
restyles them in one place.

## Facts this ticket rests on

- SB-T07's hand-over: what Fail and Continue do under the picked fail rule, and whether Win shows stars. Rules
  section 6 as written (Continue clears 4 plates and resets the hatch) may no longer fit; it is re-read against
  SB-T07's decisions first.
- Built so far (SB-T06-Q8): minimal Win and Fail panels (`src/screens/ResultPanel.ts`), the automatic pause
  overlay (`src/platform/pause.ts`) with the held-touch release. Not built: coins, Continue, the Pause button and
  menu, Home, the first-visit logo.
- Levels: SB-T07 leaves sample rows only; SB-T14 writes the level table. This ticket's level flow (Level N, Next,
  the new-dish card, the Hard badge) is built against the `LEVELS` list and tested on the sample rows.
- Save: iPhone Chrome may reload a page it kept in the background (SB-T06 round 1, R4), and a save may vanish on
  Safari inside itch.io's frame (`docs/research/itchio-html5.md`; SB-T04 left "Safari storage in itch.io's frame"
  unknown). The save must cope with storage that is missing or cleared.
- The pacing check (SB-T01-Q2): within about 5 minutes a reviewer has a coin reward, a shop or decor purchase and
  the rewarded-ad moment.
- The logger exists (SB-T07); this ticket adds its own events.

## Done when

1. **Screens** (rules section 7), each its own class or scene as `src/README.md` says: first visit straight into
   level 1 with the logo over the live board, fading on the first tap; Home (restaurant with decor slots, logo,
   Level N button with the Hard badge, Shop, Collection, Settings); the Pause button and menu (resume, restart,
   home); Win (coins counted up, stars if SB-T07 picked them, x2 by ad, Next); Fail (a big Retry in one tap,
   Continue by ad, once per attempt); the mock ad (full screen, 5 s countdown, then close, no real brand, the
   reward on close); Shop (mock coin packs and No ads, the "Portfolio demo: no payment is taken" sheet);
   Collection (dishes tab with plain and deluxe, decor tab with buy and place); Settings (sound, music, haptics,
   reset progress). No level map, no debug UI.
2. **One shared kit** for buttons, panels and text (size, colour, font in one module), used by every screen; no
   screen draws its own button.
3. **Meta rules** in plain modules with tests, outside Phaser where they are rules: coins per win and per Hard win,
   x2, Continue (a method on the `Sim` with a test, per SB-T07's hand-over), buying a deluxe dish (it then
   replaces the plain one on the belt), buying and placing decor (about 5 fixed slots, 2 or 3 options each, shown
   behind the customers in every level and on Home), the new-dish card on a dish's first level.
4. **Prices from a table, not by feel:** coins earned level by level (with and without x2) against each price,
   showing that the first purchase is affordable inside the 5-minute check and that the last item is not bought
   out before level 20. The table is in this file; the numbers go to the user as a decision.
5. **Local save** (level reached, coins, owned and placed items, settings), with a version number; a reload mid
   game returns to the same level; missing or cleared storage starts a fresh game without an error; reset
   progress asks once before it clears.
6. **Events** (rules section 10) added to the logger: `ad_offer` (placement, shown, watched), `shop_open`,
   `mock_purchase`, `item_buy`; the level events still fire through the new flow.
7. **Checks:** `npm test`, `npm run typecheck`; `tools/play_check.mjs` extended to click through every screen
   with real touches (first visit, win, x2 ad, buy and place one item, fail, Continue ad, Pause, Settings, reload
   and resume), screenshots in `docs/sessions/`.
8. **The user has clicked through every screen** on the phone and the PC (checklist in `docs/sessions/`).
9. **Docs and close:** `src/README.md`, rules section 6 where numbers changed, close by the ticket rules.

## The question round covers

- The font: an option sheet of two or three free fonts (licence read, file size measured), or text drawn with no
  web font. The user's reference photos of menus or signs first, if they have any (ticket rule 8).
- Home's layout, and where the five decor slots sit behind the customers.
- What Continue does and what Win shows, from SB-T07's pick.
- The price table.
- The wording of the few texts on screen (plain English, no dashes).

## User steps

- Pick the font and approve the price table.
- Click through every screen on the phone and the PC.

Rounds: at most two in a chat (ticket rule 8); chat 1 builds and runs the first click-through, chat 2 the fixes
and the second.

## Decisions

| Id | Decision |
|---|---|
| SB-T08-Q1 | **Font: Lilita One** (OFL 1.1, Latin woff2 10.7 KB, measured 2026-12-01), committed with its OFL.txt; the user agreed to the download. Option sheet `docs/design/font-options.png`. Not taken: Dela Gothic One (too wide for a 390 px phone), Mochiy Pop One (lighter strokes, 18.3 KB), no web font (a different look on every device, criterion 15). |
| SB-T08-Q2 | **Home is the board at rest:** the level's screen with no plates (wall, decor, empty seats, belt); the Level button where the chef stands, Shop, Collection and Settings as round buttons under it; the logo in the top bar. Sheet `docs/design/home-options.png`. Not taken: restaurant on top with a plain button panel. Pillar 4. |
| SB-T08-Q3 | **Five decor slots, two options each, empty at the start:** 1 lantern (left edge), 2 wall art (between seats 1 and 2), 3 plant (between seats 2 and 3), 4 sign (above the door), 5 curtain (over the top of the door), the same spots behind the customers in every level and on Home. A bought item places itself; Collection swaps between owned ones in one tap. 10 decor sprites for SB-T10. Not taken: three options (15 sprites); a free plain item per slot. Pillar 4. |
| SB-T08-Q4 | **The queue count moves to the door as a number** (the user's idea: "+7", "+1", "0"), freeing the top bar; the faces leave the bar. The Pause button takes the left edge, the level number beside it, then the stars and the meter. Replaces the faces of SB-T06-Q16 and SB-T07-Q25. The coin counter: SB-T08-Q13. |
| SB-T08-Q5 | **Coins: 5 a star kept, 10 a star on a Hard level** (15, 10, 5; Hard 30, 20, 10); x2 doubles the win; a fail pays nothing. Replaces rules section 6's 10 and 20 a win (SB-T01-Q19), per SB-T07-Q11. Not taken: a fixed 10 a win; a base plus a star bonus. |
| SB-T08-Q6 | **Continue (the ad) empties the tray, gives one star back and resets the countdown to 6 s; the board then waits frozen for the next tap.** One star left: the next strike fails. Once per attempt. Replaces rules section 6's "clears 4 plates" and completes SB-T07-Q18. Not taken: all three stars back; also clearing the hatch spot. |
| SB-T08-Q7 | **Win panel:** stars, coins counted up, a big Next, x2 (ad mark) and a small Home; Play again goes (Pause, Restart covers it). **Fail panel:** a big Retry, Continue (ad mark, once per attempt, grey after use), a small Home. **Next goes straight into the next level.** |
| SB-T08-Q8 | **The first purchase:** the first time an item is affordable, Next goes to Home once, the affordable slot pulses and the level 1 hint's hand taps it; after that Next goes straight on and a dot on the Home buttons shows something is affordable. Serves the 5-minute check (SB-T01-Q2). Not taken: the dot only; a Decorate button on the Win panel. |
| SB-T08-Q9 | **Level start cards:** a new dish's first level opens with a card (its plate, "New dish", its name; a tap closes it, the board then waits for the first tap); a Hard level shows a red HARD banner over the frozen board that fades on the first tap; the Level button carries the same HARD tag; normal levels no card. |
| SB-T08-Q10 | **Mock shop:** Handful of coins 500 for $0.99, Bag of coins 1,500 for $2.99, Chest of coins 5,000 for $7.99, No ads $3.99 (x2 and Continue then reward at once, no 5 s ad); a tap opens "Portfolio demo: no payment is taken.", its OK grants the pack. Coin items are bought in Collection, the Shop holds only the mock packs. The price table counts earned coins only. |
| SB-T08-Q11 | **Collection:** Dishes tab, every dish met so far with plain and deluxe side by side (deluxe price or Owned), unmet dishes a dark shape with "?"; Decor tab, the 5 slots with 2 options each (Buy, Place, Placed). |
| SB-T08-Q12 | **Words on screen** as put in round 1: Level N, Next, Retry, x2, Continue, Resume, Restart, Home, Shop, Collection, Settings, Sound, Music, Haptics, Reset progress ("Clear all progress? This cannot be undone.", Clear, Keep), "An ad would play here", Close, "Portfolio demo: no real ad", "Portfolio demo: no payment is taken.", OK, the pack names, Dishes, Decor, Buy, Place, Placed, Owned, "New dish", HARD; past the last level that exists, "More levels soon" on the Level button, which replays the last level. |
| SB-T08-Q13 | **A coin counter at the right of the top bar** (the space SB-T08-Q4 freed): Pause, level number, stars, meter, coins. The Win panel's coins fly from each star into it. Keeps rules section 7's coins in the top bar. |
| SB-T08-Q14 | **The queue count is a round badge on the door's top-left corner:** "+N" for the customers waiting behind the door customer, "0" once the door customer is the last, gone when the door is empty. The sign (slot 4) stays above the door. **Built at the door's lower-left corner**: the door customer's order bubble covers the top-left (found in chat 1; for the user's round 1). |
| SB-T08-Q15 | **Prices, the middle set (total 1,050):** decor 40, 45, 50, 55, 60 (first options: lantern, wall art, plant, sign, curtain) and 75, 80, 85, 90, 95 (second options); deluxe 50, 55, 60, 65, 70, 75 in the order the dishes enter. First purchase after level 3 at about 1:21 (level 2 with x2); everything bought at level 30 with x2 on every win, level 60 without. Table and time model under Price table below. Not taken: short (865, done at level 25, a Home detour after level 1); long (1,420, 3 items in 10 minutes without x2). |
| SB-T08-Q16 | **Item names:** Red lantern, Paper lantern; Wave print, Mount Fuji print; Bamboo pot, Bonsai; Wooden sign, Lit sign; Indigo curtain, Wave curtain; Crispy California, Torched salmon nigiri, Deluxe salmon avocado, Deluxe Philadelphia, Deluxe shrimp tempura, Golden dragon. SB-T10 may rename one to fit its art; one table, `src/meta/economy.ts`. SB-T10-Q17 renamed Golden dragon to **Ruby dragon** (it is topped with orange roe; nothing on it is gold). SB-T10-Q19 keeps 2 options a slot. |
| SB-T08-Q17 | **SB-T10 is told** the decor slots, 2 options each, their spots and the names (the user agreed; a note to its session). |

## Price table

Done when 4, for SB-T08-Q15. Printed by `npx vitest run --config vitest.probe.config.ts --reporter=verbose
tools/price_table.probe.ts` (2026-12-01) for a player who buys the cheapest item on sale after each win, coins by
`src/meta/economy.ts` (5 a star, 10 on Hard; SB-T08-Q5). **The time model is an estimate until SB-T14 builds the
levels [I]:** level 1 about 8 s (SB-T07-Q42); levels 2 to 5 unknown, taken as 15, 20, 25, 25 s; levels 6 to 10 at
40 s (the middle of 30 to 50 s), from 11 at 65 s (45 to 90 s); each Win panel 6 s, an x2 ad 7 s more; every 5th
level from 10 Hard; deluxe on sale from the level its dish enters (rules section 8: 1, 2, 5, 8, 11, 15). Earned
coins only (the mock packs are left out).

Earned by level 5, 10, 20, three stars every level: 75, 165, 345 without x2; 150, 330, 690 with x2 on every win.

| Set (total) | First purchase, no x2 | First purchase, x2 every win | Items by ~5 min, no x2 / x2 | Items by ~10 min | All bought, x2 every win | All bought, no x2 |
|---|---|---|---|---|---|---|
| Short (865) | L2, 0:55 | L1, 0:41 | 3 / 5 | 4 / 9 | L25 | L50 |
| **Middle (1,050), picked** | **L3, 1:21** | **L2, 1:09** | **2 / 5** | **4 / 7** | **L30** (L36 losing a star on Hard levels and every 4th level) | **L60** (L71) |
| Long (1,420) | L3, 1:21 | L2, 1:09 | 2 / 4 | 3 / 7 | L41 | L80 |

The middle set's purchases, three stars, x2 on every win: L2 1:09 Red lantern 40, L3 1:42 Wave print 45, L5 2:58
Bamboo pot 50, L7 4:44 Crispy California 50, L8 5:37 Wooden sign 55, L10 7:23 Torched salmon nigiri 55, L11 8:41
Indigo curtain 60, L13 11:17 Deluxe salmon avocado 60, L15 13:53 Deluxe Philadelphia 65, L17 16:29 Deluxe shrimp
tempura 70, L19 19:05 Paper lantern 75, L21 21:41 Ruby dragon 75, L23 24:17 Mount Fuji print 80, L25 26:53 Bonsai 85,
L28 30:47 Lit sign 90, L30 33:23 Wave curtain 95. Without x2 the first three come at L3 1:21, L6 3:09, L9 5:27.

SB-T14 reruns the probe with its measured level lengths; a price changes only by a new decision.

## Run log

- **Chat 1** (2026-12-01, Opus 5.5, high effort; branch `sb-t08-meta-screens`). Two question rounds (SB-T08-Q1 to
  Q17) with two option sheets (`docs/design/font-options.png`, `docs/design/home-options.png`; Lilita One measured
  10.7 KB, Dela Gothic One 13.8 KB, Mochiy Pop One 18.3 KB, all OFL by their `OFL.txt` in google/fonts). Lilita One
  downloaded with the user's OK into `src/assets/fonts/` with its licence. The price table probe and three price
  sets; the user picked the middle one. SB-T10 was told the decor decisions (SB-T08-Q17); it answered that the user
  keeps 2 options a slot (SB-T10-Q19), renamed Golden dragon to Ruby dragon (SB-T10-Q17), and that the seats' round
  faces are placeholders to be re-evaluated in SB-T15 (SB-T10-Q12).
  Built: `src/meta/` (economy, progress, save, flow, `Meta`), `Sim.continueAfterFail` with the `continued` event,
  `src/ui/kit.ts`, the top bar with Pause and coins, the door's queue badge, decor drawn in its slots, deluxe plate
  looks, Home (`HomeScene`), the Win, Fail, Pause, mock ad, message, Shop, Collection, slot and Settings screens, the
  logo, HARD and new-dish cards, the boot choice of first scene, the save on every change, the four new events.
  Found while building: the door customer's order bubble covers the door's top-left, so the queue badge sits at its
  lower-left (rules section 1); the new-dish card showed on every retry and swallowed the next tap, so it now shows
  once per dish (`cardsSeen` in the save). Checked: `npm test` (87 pass), `npm run typecheck`, `npm run build`
  (the font is a 10.67 KB asset; the game's JS 1,439 kB, 382 kB gzip), `node tools/play_check.mjs` on the dev server
  and on the preview build: every screen with real touches from a first visit to the reset, all checks true, no
  errors, 23 screenshots in `docs/sessions/SB-T08-shots/`. Round 1's checklist: `docs/sessions/SB-T08-r1.md`.
  Peak context 375k by `npm run usage` (past the 320k plan: chat 2 starts fresh from this hand-over); $11.66.

## Handoff

**For chat 2** (Opus, high effort), after the user's round 1 (`docs/sessions/SB-T08-r1.md`):

- Read the round's reply into the checklist's Results, a fix list for failed rows as a grilling round, then the fixes
  and round 2 (ticket rule 8: chat 1 built and set up round 1; the fixes and the second round are chat 2's).
- Done when still open: 8 (the user's click-through on phone and PC) and 9 (close: the ticket file to `closed/`, the
  index row, the next ticket marked ready). Items 1 to 7 are built and checked (run log).
- Gotchas: the queue badge moved to the door's lower-left (say so if the user asks about Q14's "top-left"); the
  levels are SB-T07's samples (1, 6, 8, 10, 11), so Next after level 1 opens level 6 and the price table's time model
  is an estimate; the new-dish card shows once per dish; a reload on Home returns to Home, mid level to that level's
  start; Phaser text waits up to 2.5 s for the font at boot; files have mixed line ends (keep each file's own).
