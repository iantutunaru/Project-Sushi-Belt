# SB-T06 Core loop in placeholder shapes

**Model:** Opus, high effort. **Size:** 1 to 2 chats. **Status:** active.
**Depends on:** SB-T04 (Phaser 4.2.1, SB-Q15; build setup SB-Q14). **Settles:** the core loop playable on the phone
and the PC in placeholder shapes, on a code structure that later tickets extend without touching each other.

## Goal

Build the core loop of `docs/design/rules.md` sections 1 and 3 on Phaser 4.2.1 (Vite 8.4, TypeScript 7.0): belt,
tap, tray, customers, kitchen, overflow warning, win, fail, retry, on one hand-made level, with tests. The automatic
pause screen releases Phaser's held touch pointers (SB-T04 round 5) and keeps the sound paused.

## Done when

1. The game is the root page (`index.html`, `src/`); `npm run build` builds only the game; the spikes still open on
   the dev server (SB-T04-Q6).
2. `src/core/` holds the rules with no Phaser import, stepped at a fixed 60 ticks a second, sending typed events
   (SB-T06-Q4, Q10). Unit tests (Vitest) cover tap routing, the tray, customers, the kitchen, overflow, win, fail and
   exact replay.
3. The hand-made level (SB-T06-Q1) plays in the browser: win, fail by overflow, retry in one tap.
4. A headless Chrome script plays the built game with real touch events: a win, an overflow fail, a retry, and a tap
   that still works after the pause screen.
5. `src/README.md` maps the modules and events; `AGENTS.md` points to it.
6. The user has played on the phone and the PC (checklist in `docs/sessions/`).

## User steps

- Play the level on the phone (Safari and Chrome) and on the PC; read the starting numbers against the feel.

## Decisions

| Id | Decision |
|---|---|
| SB-T06-Q1 | **One "full loop" level:** 3 dishes (California, salmon nigiri, salmon avocado maki), 3 seats, a 4-slot tray, a 12-spot belt, 8 customers ordering 1 or 2 dishes, plates nobody ordered in the kitchen's list. Winnable and losable to overflow. Not taken: teaching level L1 (cannot fail; SB-T07 makes the teaching levels); both. |
| SB-T06-Q2 | **When the kitchen's plate list ends, it starts again from the top.** The level never gets stuck and a retry plays the same. Not taken: the kitchen stops (and fails a level that can no longer be won, or leaves a stuck board). |
| SB-T06-Q3 | **The belt is a rounded rectangle** filling the lower half edge to edge (plates about 65 px wide on a 390 px phone screen at a 540x960 design size). Not taken: the spike's tall oval (empty sides), a wide oval (wastes height). |
| SB-T06-Q4 | **The rules live in their own plain TypeScript module with no Phaser**, stepped at a fixed 60 ticks a second; Phaser only draws and passes taps. The user adds: everything as modular as possible, so later chats are cheap and changes stay independent and can be extended (SB-T06-Q10). Not taken: the rules inside the Phaser scene. |
| SB-T06-Q5 | **Tests: Vitest 5.1.2** on the rules module, plus a headless Chrome script over the DevTools protocol (as SB-T04's tools) that plays the built game with real touches. Not taken: Node's test runner (imports would need `.ts` endings); Playwright (a browser download of several hundred MB). |
| SB-T06-Q6 | **The belt starts with the list's first 6 plates on it** (half full, tuning); the kitchen starts after the first tap. Not taken: a full belt; 3 plates. |
| SB-T06-Q7 | **Starting numbers (tuning):** belt 120 px/s (about 16 s a lap), a plate ready every 2.5 s, dropped into the first free spot that passes the drop point, 0.35 s flight, 1.2 s eating, 3 s overflow countdown. |
| SB-T06-Q8 | **In this ticket:** HUD (level number, faces of customers still queued, belt fill meter), minimal Win (Play again) and Fail (Retry) panels, the automatic pause overlay with the held-touch release and the sound kept paused. **Waits for SB-T08:** coins, Continue (watch ad), the Pause button and menu, Home, the first-visit logo. Placeholders: each dish a round plate (SB-T06-Q11) in its rules colour with an ink outline and a symbol, so colour and shape go together. |
| SB-T06-Q9 | **The chef stands inside the belt loop** and sets each plate on the belt at one fixed drop point, as in the user's photos of sushi bars and conveyor-belt restaurants (cook in the middle, guests outside). The guests sit along the top counter only. The rule is unchanged; rules section 1 edited; adds one chef sprite to SB-T10's list. Not taken: chefs behind the guests (costs height, smaller plates); an abstract hatch with an empty middle. |
| SB-T06-Q10 | **Modular structure:** `src/core/` rules only, one small file per part, a `Sim` that steps them and sends typed events (effects, sound and analytics only listen); `src/view/` one Phaser class per board part, positions in one `layout.ts`; `src/platform/` pause, resume and sound unlock; `src/screens/` Win and Fail; tuning numbers only in level data or `tuning.ts`; a one-page module map `src/README.md`, pointed to from `AGENTS.md` and kept current by every ticket that changes the structure. |
| SB-T06-Q11 | **Round conveyor-belt plates with a coloured rim**, reopening and replacing SB-T03-Q10 (white rectangular plate), from the user's conveyor-belt restaurant photos: real plates there are round and colour-coded. Rules section 8 edited. SB-T10 redoes the plain plate sprite and checks that two-piece rolls still read on a round plate. Not taken: keep the rectangular plate (picked and checked on SB-T03's contact sheet). |

## Run log

## Handoff
