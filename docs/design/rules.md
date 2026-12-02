# Rules: Sushi Belt

Every rule a build chat needs. Settled in SB-T01 (decisions `SB-T01-Qn` in
`docs/tickets/closed/SB-T01-design-round.md`). Numbers marked **(tuning)** are start values to be measured and
changed in play; the rest are decided. A rule change is a decision: log it with a new id and edit this file in the
same commit. A measured result (playtest, bot batch) is recorded in the ticket that measured it, and the number
changed here points to it.

**Re-measured in SB-T07 (SB-Q16; decisions `SB-T07-Qn` in `docs/tickets/closed/SB-T07-difficulty-model.md`):** the
overflow fail (section 3) and the lever list (section 5) were reopened because under them a player who keeps
tapping wanted plates could not lose (`docs/research/difficulty-probe.md`). The pick (SB-T07-Q23, Q29 to Q33)
is written into sections 1, 3 and 5 below. In short: a fail is always "I chose badly" (SB-T07-Q1); some plates
sit on another plate and the tray is the space for moving plates out of the way (Q12, Q14 to Q16, Q20); every
level is a puzzle, reached over a slope (Q17, Q21), and figuring a level out is planning (Q22); plates nobody
orders are the pressure (Q18); the fail is three strikes (Q23). Sections 4 and 6 (blockers, Continue) are re-read
against it by SB-T14 and SB-T08; Continue empties the tray (Q18).

**Meta and screens settled in SB-T08 (decisions `SB-T08-Qn` in `docs/tickets/closed/SB-T08-meta-screens.md`):** sections 1,
6 and 7 below: the top bar, coins by stars, Continue, the screens, the decor slots and the prices.

## 1. The board

- **Portrait.** From top to bottom: HUD, customer row and counter with the tray, the belt loop with the chef
  standing inside it (SB-T06-Q9: the cook works in the middle, the guests sit outside, as in a conveyor-belt
  restaurant). The belt is a rounded rectangle filling the lower half edge to edge (SB-T06-Q3). On a wide screen the game sits in a centred portrait column; orientation is never locked.
- **Belt colours** (SB-T03-Q3): the belt surface is washi cream (`#efe3cc`), indigo only for its frame, so no plate
  colour sits on a belt of nearly its own colour.
- **Belt:** a loop with a fixed number of plate spots, **12 (tuning)**, and a fill meter; the number of spots is a
  small trim per level (SB-T07-Q31). The belt moves at a
  modest, steady speed; difficulty never comes from belt speed (Q6).
- **Kitchen hatch:** the chef sets the level's next plate (or stack, section 3) on the belt at one fixed drop point
  every **2.0 s (tuning, the "kitchen rate"**; 1.6 s until SB-T14-Q19**)**, into the first free spot that passes it.
  **If he has waited 4 s (tuning,** `Tuning.chefReachSeconds`**)** while another spot is free, he slides the plate along
  the belt into the nearest free spot (SB-T14-Q19): no wait over 4 s, and the shorter waits still slow the plates when
  the belt is nearly full (`docs/research/chef-wait-options.md`). The kitchen rate is a fixed value, not a difficulty
  lever: from 1.2 to 2.2 s it did not change who wins under the old drop rule (SB-T07-Q31); with the reach the rate
  sets the inflow, so it is tuned with the reach, never per level. When the level's plate list ends, it
  starts again from the top (SB-T06-Q2). The belt starts with the list's first **6** plates on it **(tuning)**
  (SB-T06-Q6). **Catch-up** (SB-T06-Q16): while the belt holds fewer than **4** plates, the next plate is ready
  within **0.6 s (tuning)**, so a fast player is not left waiting; it never speeds the kitchen on a fuller belt.
- **Tray (the reserve):** on the counter, **4 slots (tuning)**; 2 to 5 per level, a difficulty lever
  (SB-T07-Q31).
- **Seats:** **3** at most (fewer in teaching levels). The **door** shows the next customer with their order.
- **Top bar (HUD, SB-T08-Q4, Q13):** the Pause button, the level number, **three stars** (the strikes left,
  SB-T07-Q24), the belt's fill meter, the coins.
- **Queue count (SB-T08-Q14):** a round badge on the door: "+N" for the customers waiting behind the door
  customer, "0" once the door customer is the last, gone when the door is empty (replaces the faces of SB-T06-Q16
  and SB-T07-Q25). At the door's lower-left corner, since the door customer's order bubble covers the top-left.

## 2. Dishes and plates

- Each dish has **one fixed plate colour and one silhouette**; colour and shape always go together, and an order
  bubble shows both (Q5). At most **6 dishes** in play (Q15).
- The six silhouettes and colours are listed in section 8 (sprite list). No pair may fall below CIEDE2000 **10**
  under normal, protan, deutan and tritan simulation (`tools/palette_check.py`; Q28).
- **Plate colours** (SB-T03-Q2, Q8), palette P1 Muted woodblock; worst pair 23.5 normal, 17.3 protan, 17.4 deutan,
  17.4 tritan:

  | Dish | Plate colour |
  |---|---|
  | California roll | indigo `#3244a4` |
  | Salmon nigiri | vermilion `#cf2422` |
  | Salmon avocado maki | ochre `#e6c957` |
  | Philadelphia roll | pine `#4e8364` |
  | Shrimp tempura roll | plum `#5d324b` |
  | Dragon roll | sakura `#e77ea3` |
- **Art style: Woodblock Stickers** (Q34): food-icon shapes drawn like a woodblock print (dark ink outline, flat
  colour with a soft print gradient, washi paper, wave patterns), with a white cut edge and a hard drop shadow
  around every piece. Option sheet: `docs/design/style-options-fusion.html`. Held on every screen (criterion 15).
- **Deluxe version** of a dish: same colour and silhouette, richer detail. Once bought, it replaces the plain
  version on the belt everywhere (Q20).

## 3. The core loop

- **Clock:** a level starts frozen. Nothing moves and no timer runs until the player's first tap (Q6).
- **Tap a plate on the belt** (generous tap area):
  - if a seated customer's order still needs that dish, the plate flies to them; with two such customers, the
    **leftmost** gets it (Q7);
  - otherwise, if the tray has a free slot, the plate goes to the tray (Q8);
  - otherwise the tap is **refused**: the plate shakes and stays on the belt (Q8).
- **Stacks** (SB-T07-Q12, Q15, Q16): the chef may set down a stack of two plates. Only the top plate can be tapped;
  the covered plate shows a crescent of its rim under the top one, so the player can read it. Moving the top plate
  (to a customer or to the tray) uncovers the one under it. From level 5 (SB-T07-Q20).
- **Tray plates** go out by themselves as soon as a seated customer needs them (leftmost first).
- **Customers:** each orders **1 to 3 dishes (tuning per level)**, ticked off in the bubble as they arrive. A
  complete order: the customer eats, pays and leaves; the door customer sits; the next in the queue appears at the
  door (Q10).
- **Win:** the last customer in the queue is served (Q10).
- **Fail, overflow, three strikes (SB-T07-Q23, replacing Q9):** when the belt is full and the kitchen has a plate
  ready, the hatch warns three ways (glow, shake, a ticking countdown of **6 s (tuning**, SB-T07-Q29: longer than
  the longest decision measured, 5.3 s**)**). If no spot frees before it ends, the chef pushes his plates into the
  spot at the hatch, the plates in that spot fall off, and one of **three** stars is lost: the plates tumble off
  the belt, the star flies from the HUD to the chef and fades, the screen shakes lightly (SB-T07-Q26). The third
  lost star fails the level. Stars left at the win are the level's stars, shown on the Win panel (SB-T07-Q11,
  Q27). In the core: `Tuning.strikes` (3) and `Tuning.overflowSeconds` (6). A level with one strike, where the
  first countdown fails, is a backlog idea for a special level (SB-T07-Q23).
- **Levels are fixed:** a level's plate sequence and customer queue come from its seed; a retry replays it exactly
  (Q11).

## 4. Blockers

**Two blockers (SB-T14-Q6, replacing SB-T01-Q16's four)**, measured before they were built
(`docs/research/blocker-probe.md`; decisions `SB-T14-Qn` in `docs/tickets/closed/SB-T14-blockers-levels.md`). Introduced one
at a time, the pair first, each followed by a rest level, then combined with each other, with stacks and with "a
dish nobody orders" (section 5): the pair at level 7, frost at 9 (SB-T14-Q7). Each looks different
from everything else on the board.

| Blocker | Looks | Rule |
|---|---|---|
| Linked pair (SB-T14-Q1) | two smaller plates side by side along the belt, on one wooden board | Travel in one belt spot and leave together. A tap sends each plate to a customer who needs it, else to the tray; the tap is refused unless both plates have a place, so a parked pair takes two tray slots. A pair is never stacked and carries no other blocker. |
| Frozen plate (SB-T14-Q2, Q17) | a see-through ice glaze over the dish, the plate's coloured rim clear (SB-T21-Q2, the fade of SB-T19-Q6 inverted), so it reads as frozen and its colour stays readable; cracked halfway through the thaw (SB-T19-Q6) | Cannot be tapped until it has gone round the belt **1.5 times (tuning**, `Tuning.frostLaps`**)**, 24 s of play, melting in two equal steps; a tap before that is refused (shake). Only the top plate of a drop can be frozen. 1 or 2 a level (start value). |

What the probe measured: six pairs lower the share of plays tapping everything wins by 7 to 11 points and the
careful player's by 1 to 4 (the one blocker that rewards planning); frost lowers both about alike (a pressure dial).
Dropped after their probes, to the backlog: the Lid (a free lift adds nothing, SB-T14-Q4), the Impatient customer
(a speed fail, against SB-T07-Q1, SB-T14-Q3) and the VIP customer that replaced it (no effect, SB-T14-Q5).

## 5. Levels and difficulty

- **Teaching levels** (Q13), no text anywhere:
  - L1: one dish, one seat, three customers, slow kitchen, a belt too big to overflow. Matching plates pulse; if
    there is no tap within **2 s**, a hand icon taps a plate.
  - L2: two dishes, two seats.
  - L3: a door customer wants a dish no seated customer wants (the first tray use): **one seat** and a 5-spot belt,
    so the door customer's plate waits (SB-T14-Q11).
  - L4: the first belt fill and hatch warning, in a level still winnable: two seats, a 4-spot belt, a 3-slot tray
    (SB-T14-Q11).
  - L5: the first stack, one only (SB-T07-Q20), and the 3rd dish.
  - Then one new thing per level with a rest level between (SB-T14-Q7): 6 plates nobody orders and digging, 7 the
    linked pair, 8 the 4th dish, 9 the frozen plate, 10 the first Hard level, 11 the 5th dish, 12 "a dish nobody
    orders", 16 the 6th dish; the others mix what came before. The table: `src/data/levels.ts`; its curve in numbers:
    SB-T14's ticket. Levels 1 to 5 cannot be lost by a player who is
    present (SB-T07-Q21), also one who taps everything (SB-T07-Q38).
- **Length (tuning target):** 30 to 50 s for levels 6 to 10, 45 to 90 s after; set by the queue length (Q14). At
  the user's measured speed, about 2.6 s a customer (SB-T07 round 2), that is about 12 to 18 customers, then 18 to
  30 (SB-T07-Q32). The teaching levels 1 to 5 last as long as their lesson needs (L1 about 8 s; SB-T07-Q42).
- **Levers (SB-T07-Q31, replacing Q15's list):**
  - difficulty: plates nobody orders (**4 to 16** in a level; 0 to 4 and tapping everything always wins), the
    tray's size (**2 to 5**), the share of the chef's drops that are stacks (none to all), dishes in play (**3 to
    6**; fewer in the teaching levels), and the level rule "a dish nobody orders" (below);
  - length: the number of customers and their order size;
  - small trims: belt spots, seats;
  - fixed values, not levers: the kitchen rate and how far out of order the kitchen's list runs;
  - blockers (section 4, SB-T14-Q1, Q2, Q6): linked pairs and frozen plates, a count each per level.
- **A dish nobody orders** (SB-T07-Q22, Q30): a level rule the generator can set. Every plate nobody orders in that
  level is of one dish that no customer in it orders, so a plate of it in the tray stays there for good. Introduced
  at level 12 (SB-T14-Q7), used now and then after, never the base.
- **Curve:** a slope, then a sawtooth (SB-T07-Q21, Q15). Levels 1 to 5 teach. From level 6 to about 10 a player who
  taps everything wins less and less; after that such a player loses nearly always. From level 10, every **5th**
  level is **Hard** (10, 15, 20, ...; level 5 stays a teaching level, SB-T07-Q39; red badge on its Level button
  and intro), the next one a breather: a smaller puzzle (a 5-slot tray, SB-T14-Q12), never a level that
  tapping everything wins. On a Hard level a careful player sometimes loses a star (SB-T07-Q33) and is not meant to
  lose the level (SB-T14-Q9). From level 11 the sawtooth is held by a second score, the slower player's (below).
- **Pacing check:** within about 5 minutes of play a reviewer has met the core loop, two or more mechanics, a coin
  reward, a shop or decor purchase and the rewarded-ad moment (Q2).
- **Level making** (Q17): a data table, one row per level (seats, dishes in play, queue length, order sizes, plates
  nobody orders and whether they are a dish nobody orders, share of stacks, belt spots, tray slots, blockers and
  their counts, Hard flag, seed). A seeded generator builds the plate sequence and the queue from the row when the
  level opens; the same row and seed give the same level on every phone and every retry, and a test pins every
  level so a generator change cannot move one unnoticed (SB-T07-Q35). The kitchen's list follows the queue. A
  checker plays every level headless and re-rolls it with the next seed when it fails the bar (SB-T07-Q32):
  - winnable: the careful bot (the user's careful speed of round 1) wins 20 of 20 runs (SB-T14-Q15), slowed by half
    5 of 5, and a fast planner wins;
  - a player who does nothing loses; from level 6 a player who never moves an unwanted plate loses;
  - the slope above, measured by 20 plays of tapping everything (one tap every 0.2 s): 20 of 20 on levels 1 to 5
    (SB-T07-Q38); then, wins of 20, level 6 **15 to 20**, 7 **11 to 16**, 8 **8 to 13**, 9 **5 to 10**, 10 **0 to
    5** (SB-T07-Q36); at most 1 after;
  - the length above, measured with a planner looking every 1.0 s (SB-T14-Q16: its times were 0.99 of the user's on
    SB-T14 round 1's levels 6 to 20; 0.75 s, SB-T07 round 2's speed, gave 0.84);
  - Hard levels: the careful bot at the user's speed wins 60 of 60 runs and loses a star in **12 to 30** of them
    (20% to 50%, tuning; checked in SB-T14's playtest); other levels at most **2 of 20** (SB-T07-Q33, SB-T14-Q9,
    Q15);
  - from level 11, the slower player (the planner at half the careful speed, a stand-in for a newer player) wins a
    share of **100** plays inside the band of the level's place in its block of five (SB-T14-Q8, Q12 to Q14):
    breather **75 to 100**, then **65 to 85**, **55 to 75**, **45 to 65**, Hard **35 to 65**; each later block 5
    lower, until the 4th place reaches 30 to 50 (from level 26), then the bands repeat.
  The checker gives each level a difficulty score (the share tapping everything wins, with the Hard flag) and, from
  level 11, the slower player's share. Numbers published for a level come from fresh bot runs, never the checker's
  own (it keeps seeds that landed in a band, some by luck; SB-T14-Q14). Rows 1
  to 10 are hand-tuned. At least **20 levels** this week; the README's path to about 100 is to extend the table's
  rules, generate and check.

## 6. Meta

- **Coins (SB-T08-Q5, replacing Q19's 10 and 20 a win):** **5 a star kept**, **10 a star on a Hard level** (15,
  10, 5; Hard 30, 20, 10), none on a fail **(tuning, against prices)**. x2 doubles a win.
- **Win screen (SB-T08-Q7):** the stars kept, the coins counted up and flying to the top bar's counter, a big
  **Next**, **x2 (watch ad)** under it and a small round Home on the panel's top-right corner (SB-T17-Q57). **Next**
  goes straight into the next level; after the last level, to Home.
- **Fail screen (SB-T08-Q7):** a big **Retry** (one tap, replays the same level), **Continue (watch ad)** under it
  and a small round Home on the panel's top-right corner (SB-T17-Q57). **Continue (SB-T08-Q6, replacing Q18's 4 plates):** the tray is emptied, one star comes back,
  the countdown starts again from 6 s, and the board waits frozen for the next tap; with one star left the next
  strike fails. **Once per attempt.** In the core: `Sim.continueAfterFail()`.
- **Mock ad:** a full-screen panel saying an ad would play here, a **5 s** countdown, then a close button. No real
  brand. Grants its reward on close (Q18).
- **The first purchase (SB-T08-Q8):** the first time an item is affordable, Next goes to Home once; the affordable
  slot pulses and the hint's hand taps it. After that a dot on the Home buttons shows something is affordable.
- **Dishes:** new dishes join play by level progress; a dish's first level opens with a "new dish" card, once per
  dish (SB-T08-Q9; level 1's dishes get none, the level teaches them). Coins buy each dish's deluxe version, on sale
  once the dish is met (Q20, SB-T08-Q11).
- **Decor (SB-T08-Q3):** **5 fixed slots**, **2 options** each, empty at the start: 1 lantern (left edge), 2 wall
  art (between seats 1 and 2), 3 plant (between seats 2 and 3), 4 sign (above the door), 5 curtain (over the top of
  the door). Shown behind the customers in every level and on Home. A bought item places itself; Collection swaps
  between owned ones. No free placement. (SB-T10-Q19 keeps 2 options a slot.)
- **Prices (SB-T08-Q15, tuning; the table in the ticket, `tools/price_table.probe.ts`):** decor 40, 45, 50, 55, 60
  (first options: lantern, wall art, plant, sign, curtain) and 75, 80, 85, 90, 95 (second options); deluxe 50, 55,
  60, 65, 70, 75 in the order the dishes enter; 1,050 in all. The first purchase comes after level 3 (level 2 with
  x2); everything is bought at level 30 with x2 on every win, level 60 without.
- **Mock shop (SB-T08-Q10):** Handful of coins 500 for $0.99, Bag of coins 1,500 for $2.99, Chest of coins 5,000
  for $7.99, No ads $3.99 (x2 and Continue then reward at once). A tap opens a mock sheet ("Portfolio demo: no
  payment is taken."), its OK grants the pack and logs an event (Q22).
- **Not in the game:** boosters, lives (Q23).
- **Save:** progress (level reached, coins, owned and placed items, settings) saves locally between visits, with a
  version number; a reload mid level returns to that level; missing or cleared storage starts a fresh game.

## 7. Screens

(Q24, Q12)

- **First visit:** straight into level 1, the logo over the live board, fading on the first tap.
- **Home** (the title screen; later visits and from Pause; SB-T08-Q2): the board at rest, the level's restaurant
  with its decor, empty seats and the belt; the painted logo over the chef's station and a big **Level N** button
  under it (a red HARD tag on a Hard level; "More levels soon" past the last level, which it replays); Shop and
  Collection as round buttons on a bottom bar; Settings at the top bar's left and the coins at its right (SB-T17-Q56,
  Q58). Tapping a decor slot opens its sheet.
- **In level:** the top bar (section 1), the centre kept clear; **Pause** (resume, restart, home). A Hard level
  opens with a red HARD banner that fades on the first tap (SB-T08-Q9).
- **Win, Fail, mock ad, Shop** (section 6).
- **Collection (SB-T08-Q11):** Dishes tab, every dish met with plain and deluxe side by side (deluxe price or
  Owned), unmet dishes a dark plate and "?"; Decor tab, the 5 slots with their options (Buy, Place, Placed).
- **Settings:** sound, music, haptics, reset progress (asks once: "Clear all progress? This cannot be undone.").
- No level map. No debug UI in a release build.

## 8. Sprite list

**Dishes** (Q26, from `docs/research/sushi-popularity.md`), in the order they enter play. Plate colours: section 2.

Each dish is drawn in **three-quarter view showing the cut face**, so the fillings tell the rolls apart, and sits on
the **plain plate: a round conveyor-belt plate with a rim in the dish's plate colour** (SB-T03-Q9; SB-T06-Q11
replaced SB-T03-Q10's white rectangular plate; SB-T10 checks that two-piece rolls still read on it). Every dish sprite is drawn from a reference photo of the real dish (SB-T03-Q4, Q6).

| Enters | Dish | Silhouette, three-quarter view |
|---|---|---|
| L1 | California roll | two inside-out pieces, rice outside covered in orange tobiko, crab, avocado and cucumber in the cut face |
| L2 | Salmon nigiri | an oval rice pillow under a draped salmon slice with white fat lines |
| L5 | Salmon avocado maki | a few small pieces in dark nori, salmon and avocado in the cut face |
| L8 | Philadelphia roll | pieces with salmon, cream cheese and cucumber in the cut face |
| L11 | Shrimp tempura roll | pieces with a fried shrimp in the cut face and one golden tail sticking out |
| L16 (SB-T14-Q7: off Hard level 15) | Dragon roll | a row of pieces under green avocado scales |

**Deluxe versions** keep the plain dish's arrangement and add detail: Crispy California is the California's two
pieces with a golden fried coating, a mayo zigzag and tobiko on top (SB-T03-Q12).

**The cast** (SB-T10-Q1, Q4, Q5, replacing SB-T03-Q16's human customer): anthropomorphic animals in the
woodblock-sticker style, each drawn from a photo of the real animal. The chef is a mouse in a sushi chef's white coat
and cap (SB-T10-Q15); the customers are five animals: cat, tanuki, fox, rabbit, bear (SB-T10-Q14), each in a
kimono, yukata, jinbei or happi coat kept away from the six plate hues. Each character has three moods, one sprite
each: customers *waiting* (the base sprite), *happy* (a dish arrives, eating), *annoyed* (made for the Impatient blocker's ring,
dropped by SB-T14-Q3; its use is open for SB-T15), shown with an anger mark beside the head (SB-T10-Q16, Q21; a sprite since SB-T19-Q4, the red strokes with the white sticker edge); the chef *calm*, *alarmed* (the hatch countdown), *happy* (the win).
Characters are full body; how they show at the seats is SB-T15's question (SB-T10-Q12).

**AI sprites:** the six dishes and their six deluxe versions (Crispy California first), one round plate (its rim
tinted in code with the dish's plate colour, SB-T10-Q7), the chef and the customers in their moods, the cloche (made, unused since the Lid was dropped, SB-T14-Q4), the
hint's hand (the chef's paw), the coin, the restaurant backdrop with empty decor slots, decor items (5 slots, 2
options each, SB-T08-Q3, SB-T10-Q19), the app icon (the chef's face over a plate), the sprite beside the logo (SB-T10-Q6, Q9); the anger mark, the linked pair's board and the frost in two steps (SB-T19-Q4 to Q6); the strike stars, kept and lost (SB-T19-Q9).
**SB-T03's check made 10:** the 6 dishes, 1 plain plate, 1 customer, 1 lantern, 1 deluxe dish (Crispy California)
(Q27).

**Drawn in code** in the same style (ink outline, white cut edge, hard shadow): the belt, panels, buttons, the
fill meter, the tray, the order bubbles (Q27), the "new dish"
card around the dish sprite; the frost, the linked pair's board, the anger mark and the strike stars were drawn in code until SB-T19 made them sprites (Q4 to Q6, Q9); the logo's lettering is the game's font (SB-T10-Q6, Q9).

**Art sources** (Q35, Q36): the style LoRA's seed set mixes the two food-icon packs (used with the authors'
permission, per the user; pack files never in git), CC0 Japanese references (`art/references/SOURCES.md`) and
images generated by base FLUX.2 Klein 4B. Model: FLUX.2 Klein 4B only (Apache 2.0); if it fails, another local
tool, never a hosted one (Q29).

## 9. Juice

(Q25) Feedback lands within 100 to 250 ms of its cause; strong effects only for full state changes. **The cue list**
(SB-T16 Done when 11, replacing SB-T01-Q25's table; SB-T16-Q1 to Q30): every moment that answers with motion, the
core event it listens to, what is seen and how strong. The numbers are in `src/fx/motion.ts` (`MOTION`); each cue is a
listener on the core's events (`src/fx/`, `src/README.md`). Medium strength (SB-T16-Q7): the tap small and fast, a
finished order and the win the show, the camera shakes only on a strike and a fail; strong answers follow the
player's success (Q12); nothing covers a plate's colour or an order bubble (pillar 1); no coins during a level (Q6).
**Motion off** (Settings, first set from the device's reduced-motion setting, Q8): no camera shake, no confetti, no
idle motion, bursts at half; pops and flights stay. SB-T09 filled the sound and haptic columns (SB-T09-Q4 to Q7): every effect at one loudness, mixed in `src/audio/sounds.ts`; the files and credits in `art/audio/`; with Sound, Music or Haptics off in Settings that part is silent at once.

| Moment | Event | What is seen | Strength | With Motion off | Sound | Haptic |
|---|---|---|---|---|---|---|
| Tap a plate | `plateSent` from the belt | the plate pops to 115% and eases into its 0.35 s arc; a ring of flour dust where it left the belt (Q25) | light | dust at half | a soft click (Kenney `click_003`) |  |
| Dish served | `plateLanded` at a seat | the plate squashes and fades into the order; the customer bounces once and turns happy; the bubble's tick draws itself in (Q26) | strong | same | a koto-like pluck, one pentatonic step higher per serve within 1.5 s, up to five (SB-T09-Q4) | a 15 ms buzz |
| Plate parked | `plateLanded` in the tray | the plate settles with a light squash (Q26) | light | same | a wood thunk (Kenney `impactWood_light_002`) |  |
| Chef sets a plate down | `plateAdded` (not `slid`) | the plate falls 44 design px onto the belt and squashes (Q27); a plate slid to a free spot moves there from his hands (SB-T14-Q20) | light | same | none (every 2 s, SB-T09-Q5) |  |
| Refused tap | `tapRefused` | the plate shakes; `full`: the tray's slots flash a red ring once; `frozen`: the frost glints; a new flash no sooner than 0.34 s after the last | medium | same | a heavier wood knock (Kenney `impactWood_heavy_000`) |  |
| Frost cracks | `frostMelted`, a step left | light blue ice shards fly off the plate's rim; the frost shows cracked (SB-T19-Q6) | light | shards at half | a light glass crack (Kenney `impactGlass_light_000`) |  |
| Frost gone | `frostMelted`, none left | shards and a white glint on the plate's rim: it can be tapped | medium | shards at half | a bright glass tinkle (Kenney `glass_005`) |  |
| Order complete | `orderComplete` | 16 paper bits in the order's dish colours from the seat, under every plate and bubble; gold sparks for a deluxe dish (Q16, Q30); the customer eats, hopping | strong | bits at half | a bell arpeggio |  |
| Customers change over | `customerLeft` and `customerSeated` (one tick) | the leaver ducks behind the counter; the next hops twice from the doorway to the seat with its bubble, in 0.3 s; the next in the queue steps into the doorway (Q28) | medium | same | none |  |
| Countdown starts | `overflowWarning` | the chef jumps, turns alarmed, glows and shakes; his bubble turns red with "!"; the placard shows the seconds, each new number popping in; the seated customers turn annoyed with the anger mark (SB-T19-Q4); the top bar's meter pulses | strong (the warning) | same | a wood block on each whole second shown, the first as it starts | a double buzz, 30 ms, 70 off, 30 |
| Countdown cleared | `overflowCleared` | all of the above stops | none | same | the ticks stop |  |
| Strike | `strike` | the pushed plates flash white and tumble off the belt; a star flies from the top bar to the chef (SB-T07-Q26); a small camera shake | strong | no shake | plates crashing (Kenney `impactPlate_heavy_001`); the run starts again |  |
| Last plate | the last `plateSent` | the game runs at half speed for a third of a second as it lands (Q29) | medium | same | its served sound |  |
| Win | `won` | 44 pieces of confetti over the board, under every plate and bubble; the chef happy; after 0.9 s the panel pops in, the stars are stamped one by one, coins fly to the counter, which pulses as each lands; the buttons work from the first frame and a tap jumps to the end (Q9) | strongest | no confetti | a rising koto run; the level music fades out in 0.4 s (SB-T09-Q6); a chip clink as each coin lands (Kenney `chip-lay-1`) |  |
| Fail | `failed` | the plates tumble off the belt; a strong camera shake; the panel pops in after 0.9 s | strong | no shake | a falling koto run; the level music fades out |  |
| Continue | `continued` | the spilled plates are back on the belt | none | same | the level music again from its start |  |
| Buttons | a kit button released | the face sinks onto its lip while pressed (SB-T17-Q46) and the button bounces once on release | light | same | a click on release (Kenney `click1`) |  |
| Panels | an overlay opens or closes | the panel pops in from 86% as the dim fades in; it drops out (to 90%, fading) in 0.13 s, its buttons dead at once | light | same | none (the button's click covers them) |  |
| Scene change | Next, Retry, Restart, Home, Level N, Reset | a 0.15 s fade to the ink colour, 0.22 s back in; nothing takes a tap while it fades out | light | same | Home's loop and the level's cross over (0.4 s fade out) |  |
| Life at rest | every frame | the chef and the customers breathe, 2.2% taller and back over about 2.6 s, each out of step, the chef half a breath off the first seat (Q10) | ambient | none | the music: Home's loop on Home, the level loop in a level |  |
| Item bought (Home) | an item placed in a decor slot | as its screen closes, it drops into its slot and settles; paper bits burst from it | medium | bits at half | the bell arpeggio as it lands |  |
| New dish | the new-dish card opens | the dish pops in after the panel | light | same | none |  |
| First tap | `started` | the first visit's logo and the HARD banner fade | light | same | its tap |  |

Flashing (WCAG 2.3.1, `docs/research/juice-feedback.md` section 9): no pulse or flash runs faster than three a second
(the chef's glow about 2.7, the meter about 2.3, the anger mark about 2.1, the tray's red ring and the frost's glint at most once every 0.34 s however fast the taps come).

Sound (SB-T09-Q7): 13 effects (Kenney CC0 packs and sounds made in Python) and 2 music loops made locally with
ACE-Step 1.5, picked on the listening page; credits in `art/audio/CREDITS.md`. Haptics: a short buzz on a served dish, a
double buzz as the countdown starts, where the browser can vibrate (none on the iPhone, SB-T04) and Haptics is on.

## 10. Analytics

(Q31) Logged to the console and a local store (localStorage), exported by a console command; nothing on screen
(no debug UI). Every event carries the A/B version (SB-Q21), set by the link (`ab=B`) and remembered; **B differs in
one thing (SB-T11-Q2, Q5):** the Win panel's x2 is the big button and Next a "No thanks" under it (A: the big Next, x2
under it). Metric: the share of wins whose x2 ad is watched (`ad_offer`, placement x2); guardrail: levels played a
session.

| Event | Data |
|---|---|
| `session_start` | none |
| `session_end` | length in seconds (fires when the page is hidden or closed) |
| `first_tap` | ms from load (measures criterion 13) |
| `level_start` | level, attempt |
| `level_complete` | level, seconds, attempts |
| `level_fail` | level, cause (overflow; the patience cause left with the Impatient customer, SB-T14-Q3), seconds, customers served |
| `retry` | level |
| `hint_shown` | level (the hand icon) |
| `ad_offer` | placement (continue or x2), shown (the mock ad opened), watched (its reward given); logged when the offer leaves the screen (SB-T08) |
| `shop_open` | none |
| `mock_purchase` | pack |
| `item_buy` | kind (deluxe or decor), id, price |
