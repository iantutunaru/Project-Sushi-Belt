# Vision: Sushi Belt

Settled in SB-T01 (decisions `SB-T01-Q1` to `Q3` in `docs/tickets/closed/SB-T01-design-round.md`). A change here
is a decision: log it with a new id.

## Pitch

Plates of sushi loop on a conveyor belt. Tap a plate to send it to the customer who ordered that dish before the
belt overflows. Levels add dishes, kitchen speed and blockers. Coins from levels buy deluxe dishes and decorate the
restaurant. A 2D portrait conveyor-sort puzzle for the browser, in a woodblock-sticker style (food-icon shapes drawn like
a Japanese woodblock print, with a white cut edge), built to drop into a swipe-feed web portal.

## Pillars

Every feature serves at least one. **A feature that serves none is cut, and the idea goes to the backlog.**

1. **Read at a glance.** Every plate, order and danger is readable in under a second, with no text.
   (Criteria 1, 13, 15.)
2. **Short, tense, fair.** Short levels where the belt builds the pressure; every fail has a cause the player can
   see; retry is one tap. (Criteria 2, 5, 12.)
3. **Tasty feedback.** Every tap answers with sound, motion and a reaction from the customer. (Criterion 3.)
4. **A restaurant worth growing.** Coins from levels visibly grow the restaurant and the dish collection.
   (Criteria 10, 11.)

## Target player and session

- **The swipe-feed player** (the design target): on a phone, one hand, portrait, first visit, never seen the game,
  leaves within seconds if it does not play at once. Plays 1 to 5 levels a visit. The first action is gameplay
  (SB-T01-Q12).
- **The hiring reviewer** (the pacing check): plays on the itch.io page, phone or desktop with a mouse, for about
  5 to 10 minutes. The first ~10 levels are paced so the reviewer meets the core loop, at least two level
  mechanics, a coin reward, a shop or decor purchase and the rewarded-ad moment within about 5 minutes. The README
  says a live launch would stretch that ramp.

## Out of scope

- Live events.
- Real in-app purchases or a real ad SDK (the shop and the ads are mock screens; Safety in `AGENTS.md`).
- Accounts, cloud save, leaderboards: progress saves locally only.
- Story or dialogue.
- A level editor screen (levels come from a data table and a generator).
- A landscape layout: on a wide screen the portrait game sits in a centred column. Orientation is never locked.
- Multiplayer.
- Languages other than English; there are almost no words on screen.
- Boosters and lives (SB-T01-Q23), held in the backlog.
