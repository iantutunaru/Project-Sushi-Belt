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

## Run log

## Handoff
