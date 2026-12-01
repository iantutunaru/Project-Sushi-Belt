# SB-T15 Art into the game

**Model:** Opus, high effort. **Size:** 1 to 2 chats.
**Depends on:** SB-T10 (the sprites), SB-T08 (the screens and the shared button and panel kit), SB-T14 (the
blockers and levels). **Settles:** no placeholder art left, the Woodblock Stickers style held on every screen
(criteria 4 and 15), with the download size and the time to the first tap still inside their targets.

## Goal

Put SB-T10's sprites into the game, draw the code-drawn parts in the same style, and decide what loads before the
first tap. Split out of the old SB-T10 row by SB-Q19.

## Facts this ticket rests on

- Where art goes in the code: `src/README.md` ("Art": the texture keys made in `src/view/textures.ts`; positions
  stay in `src/view/layout.ts`), and SB-T08's shared kit for buttons, panels and text.
- The masters are 1024 px; a plate is about 65 px wide on a 390 px wide phone screen (SB-T06-Q3), drawn at device
  pixels (ratio 3 on the iPhone 13).
- Today's download: 0.362 MB gzip, one page (SB-T06 results). Targets (SB-Q13): under 3 MB on the wire to the
  first level, under 5 MB in total. Criterion 13: playable within about 3 s of loading.
- Drawn in code in the style (rules section 8): the belt (washi cream, indigo frame: SB-T03-Q3), panels, buttons,
  the fill meter, the tray, the order bubbles; ink outline, white cut edge, hard shadow.
- **To re-evaluate here, in its own question round (SB-T10-Q12):** how customers show at the seats. The prototype's
  76 px face circles (seat faces r 38 on the 540x960 design, `src/view/layout.ts`) are a placeholder, not the
  user's decision. SB-T10 makes the animal cast full body (head to feet), each in three moods (SB-T10-Q1, Q5), so
  the round chooses the framing: full body behind the counter, a bust crop, or another, and the seat spacing it
  needs.
- **The anger mark** (SB-T10-Q21): drawn in code beside an annoyed customer's head, the same on every animal,
  popping or pulsing in; the `cust_<animal>_annoyed` sprites carry no mark.
- SB-T10's "Result: the masters for SB-T15" (`docs/tickets/closed/SB-T10-make-sprites.md`) lists the 47 masters
  with their size on screen and what its rounds left to code drawing; the whole set judged one style on
  `docs/design/sb-t10-sheet-final.png` (SB-T10-Q30). Late sprites (a look SB-T07's fail
  rule or a blocker needs) are made here with SB-T10's pipeline, reference photo first.

## Done when

1. **A build step** from masters to game-size sprites on one or more sprite sheets, run by one command, with the
   bytes measured. The image format is picked from measured size and from what iPhone Safari and Chrome show.
   Two groups: what level 1 needs (loads before the first tap) and the rest (loads behind play).
2. **Every placeholder replaced:** dishes on plates, the deluxe swap, the chef, customers (more than one face in a
   queue), decor in its slots on Home and behind the customers, blocker looks, the hint's hand, the new-dish
   card, the logo. A check that fails the build if a placeholder texture is still drawn.
3. **Code-drawn parts in the style**, changed in the shared kit and the board's views, not screen by screen.
4. **Still readable** (pillar 1) at game size on the phone: the six dishes told apart, an order bubble matched to
   its plate, the warning and the hint seen. Measured where it can be (dish against plate colour, sizes in
   pixels), the rest in the user's round.
5. **One sheet of every screen** (screenshots from `tools/play_check.mjs`, `SB_SHOTS`), judged one style by the
   user, and the same screens looked at on the phone.
6. **Load and frame rate measured again** on the production build: bytes to the first level and in total against
   SB-Q13; time to the first tap accepted on the iPhone (the `first_tap` event); a 30 s frame rate run on the
   iPhone against SB-T04's bar (average at least 58, no second under 50), its numbers sent by the page, nothing
   on screen in a normal run. **Also, by SB-T14-Q18:** a run across a whole level (SB-T14 round 1: the iPhone 13
   heated up and the game ran below 60 FPS, not measured) and the phone's heat noted; the cause found and fixed
   here if it is in the game. SB-T16 (the effects, since SB-Q25; SB-T14-Q18 named SB-T09) and SB-T11 then
   re-check it.
7. **Checks, docs, close:** `npm test`, `npm run typecheck`, the play check; `src/README.md`; where the sprite
   sheets live and how they are rebuilt in `AGENTS.md`; close by the ticket rules.

## The question round covers

- Sprite sheets committed, or built from the masters on every build.
- What the reviewer sees while the rest loads behind play, if a later level is reached before it has.
- Any late sprite: its reference photo and the pick.

## User steps

- Judge the sheet of every screen, then the same screens on the phone.
- Read out nothing: the page sends its load and frame rate numbers.

Rounds: at most two in a chat (ticket rule 8).

## Decisions

| Id | Decision |
|---|---|
| SB-T15-Q1 | **Customers at the seats: waist up behind the counter, 165 design px tall (option B)**, the counter hiding the lower body; the door customer at 0.8. Sheet `docs/design/sb-t15-framing.png` (`art/pipeline/t15_framing_sheet.py`). As recommended. Not taken: A (130 px, smaller faces), C (head and shoulders in a 76 px badge). |
| SB-T15-Q2 | **The annoyed face shows on every seated customer while the chef's countdown runs**, with the anger mark drawn in code, back to waiting when it clears. As recommended. Not taken: leaving the annoyed sprites out. |
| SB-T15-Q3 | **The built sprite sheets are committed**, rebuilt from the masters by one command; a test fails when a master changed after the last sheet build. The repo builds with Node alone. As recommended. Not taken: building the sheets on every `npm run build` (Python on every build). |
| SB-T15-Q4 | **Two load groups:** level 1's board loads before the first tap, the rest (later dishes, deluxe dishes, decor) behind play. If the rest is not in when a later level or Home is opened, the button waits with a spinner; no placeholder is ever drawn. A returning visitor's first screen waits for both. As recommended. Not taken: one group before the first tap. |
| SB-T15-Q5 | **No late sprites**: frost, the pair's board, the anger mark, the strike stars and the new-dish card are code; a dropped plate is the plate sprite; the cloche stays out (the Lid was dropped, SB-T14-Q4). A look the every-screen sheet shows missing is made then with SB-T10's pipeline. As recommended. |
| SB-T15-Q6 | **WebP at quality 90, at 2.2 device pixels per design pixel** (full sharpness on the iPhone 13: 0.72 fit x ratio 3): 682 KB for 45 sprites as single files (546 KB level 1's group), measured by `tools/sprite_sizes.py`; quality 80 485 KB, AVIF q60 337 KB (needs iOS 16), PNG 4.1 MB. As recommended. |

## Run log

## Handoff
