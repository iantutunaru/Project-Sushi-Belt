<p align="center">
  <a href="https://iantutunaru.itch.io/sushi-parade"><img src="page/banner.png" width="100%" alt="The Sushi Parade logo between a fox and a tanuki. Play the game in your browser."></a>
</p>

# Sushi Parade: a one-tap sushi belt puzzle, built with AI

Serve every order before the sushi belt overflows. Plates of sushi ride a conveyor belt; tap a plate and it flies
to the customer who ordered it. A portrait puzzle for phone browsers with 20 levels, coins, a collection and a
restaurant to decorate.

**[Play it in your browser](https://iantutunaru.itch.io/sushi-parade)** (phone or computer, nothing to install) ·
[watch the 24 second trailer](https://youtu.be/qg6dI57UkxM)

<p align="center">
  <a href="#built-with-ai">How it was built</a> ·
  <a href="#what-was-measured">What was measured</a> ·
  <a href="#from-20-levels-to-100">From 20 levels to 100</a> ·
  <a href="#what-i-would-test-next">What I would test next</a> ·
  <a href="docs/tickets/README.md">Tickets</a> ·
  <a href="docs/design/rules.md">Rules</a>
</p>

<p align="center">
  <b>20</b> levels · <b>22</b> tickets · <b>4</b> days · <b>70</b> AI chats · <b>$638</b> at API prices
</p>

<p align="center">
  <a href="https://youtu.be/qg6dI57UkxM"><img src="page/gameplay.gif" width="216" alt="Six seconds of level 5: a paw taps five plates on the belt one after another, and served customers make way for new ones. The picture links to the trailer on YouTube."></a>
  <img src="page/readme/shot-2.jpg" width="216" alt="Level 9: three customers with their orders, the mouse chef inside the belt, a frozen plate among the plates.">
  <img src="page/readme/shot-3.jpg" width="216" alt="Level 6: the belt is full, the chef's countdown shows 5 and the customers look annoyed.">
  <img src="page/readme/shot-5.jpg" width="216" alt="The collection's Decor tab: lanterns, prints, plants, runners and curtains with their prices in coins.">
</p>

Built in 4 days by Ianis Tutunaru, with an AI coding agent writing the code and local AI models making
the art and the music. It is a portfolio game for a hybrid-casual publisher role. The brief asked for a small
game that feels finished, made within one working week, that fits a swipe feed of portrait web games.

## What is in the game

- One tap sends a plate to the customer who ordered it, or to your tray if nobody is waiting for it. When the
  belt is full the chef counts down from 6. A spot must be free in time or a star is lost, and the third lost
  star ends the level.
- 20 levels follow a measured curve: 5 that teach without a word of text, then stacked plates, plates linked in
  pairs, frozen plates and 3 Hard levels. Bots play every level before it ships.
- 6 dishes, a mouse chef and 5 animal customers share one woodblock-sticker style.
- Stars pay coins, and coins buy deluxe dishes and 10 pieces of decor.
- The shop and the rewarded ad (double coins after a win, continue after a fail) are mock screens. Nothing is
  charged and no real ad plays.
- The game logs 12 analytics events locally, has an A/B switch on the Win panel, saves progress in the browser,
  and pauses and mutes itself when its frame is hidden.

## Built with AI

I designed and directed the game, picked every look from option sheets and tested each build on my phone.
Claude Code wrote all the code, the tools and the documents, one ticket per chat. Image and music models running
on my PC made the art and the 2 music loops.

**The numbers.** From the first chat on 30 November to the stage close on 5 December 2026 (the game, the page
and the trailer were done on 3 December), measured from the chat logs with
`tools/usage.mjs` ([metrics.md](metrics.md) has one row per chat):

| | |
| --- | --- |
| Days | 4 |
| Claude Code chats | 70 |
| Cost at API prices (an estimate by ccusage, not a bill) | $638 in total; $29 a ticket on average over the 21 tickets with chats of their own |
| Tickets | 22, each with its decisions and run log in [docs/tickets](docs/tickets/README.md) |
| Commits | more than 240 |
| Rounds I played on the phone and the PC | 31, each a checklist with its results in [docs/sessions](docs/sessions) |
| Automated tests | 137, plus a headless play-through of the built game |

The hours, read with care: the chats add up to 46.8 hours from first prompt to last message, leaving out
18.8 hours where a chat sat silent for more than an hour (left open overnight, mostly). Of these the model
worked 23.8 hours, tools ran 11.6 hours and 11.5 hours waited for me (answers, picks, phone rounds). Chats that ran side by side count twice, so this is more than the hours on the clock. I kept
no count of my own time outside the chats.

**How a ticket ran.**

1. **One ticket, one chat.** The ticket file is the brief: the goal, the facts it rests on and a "done when"
   list. A ticket too big for one chat continues in a fresh chat from a written hand-over.
2. **Facts first.** The agent checks the ticket's facts against the code before it asks anything. Research files
   give a source for every claim.
3. **A question round.** Every open decision comes to me in one round, each with a recommendation. A look, a
   layout or a sound is decided on an option sheet at game size, never from a description. Each answer gets an
   id, such as SB-T07-Q23 for the rule that 3 lost stars end a level.
4. **Build, with checks that prove themselves.** Unit tests, bots that play every level and a headless
   play-through of the built game. A new check counts only after it has been shown to pass and to fail.
5. **A round on the phone.** I run a checklist on an iPhone 13 and a PC. The build sends its own numbers (frame
   rate, taps, events) to the PC, so each result is a file of numbers.
6. **A fresh read.** A second agent that did not write the change reads the whole diff. The chat checks
   each finding against the code, then fixes or drops it.
7. **Close.** The ticket's result, its cost and the next ticket are written down.

**The code workflow beside the art pipeline.**

| | Code | Art |
| --- | --- | --- |
| Made by | Claude Code (Opus 5.5; Fable 5.2 for a few of the harder chats) | FLUX.2 Klein 4B in ComfyUI on an RTX 4060 with 8 GB, with a style model (LoRA) trained for this game |
| Starts from | a ticket and the [rules](docs/design/rules.md) | a reference picture for every sprite, nearly always a photo of the real dish, animal or object |
| My part | answer the question round | pick from 2 to 4 options on a sheet at game size |
| Checked by | tests, bots, the headless play-through, the phone round | plate colours measured under colour-blind simulation, every screen judged for one style, a look on the phone |
| Ends in | TypeScript on Phaser in [src](src/README.md) | the masters with their ComfyUI graphs in `art/sprites` ([art/README.md](art/README.md)), packed into sprite sheets by `tools/build_sprites.py` |
| Speed | the chats in [metrics.md](metrics.md) | the style model trained in 68 minutes; 5.5 seconds an image; about 5 minutes a sprite with the picking |

The board (the belt, the chef's island, the counter) is a Blender model rendered at the game's exact camera, so
the plates ride it in perspective. Sound effects come from Kenney's CC0 packs and from a Python script that
synthesises koto plucks and wood blocks.

**Every AI model and its licence.**

| Model | Used for | Licence |
| --- | --- | --- |
| Claude Opus 5.5, Fable 5.2, Sonnet 5.5 and Haiku 5.5, in Claude Code | the code, the tools, the documents | a paid service |
| FLUX.2 Klein 4B | every sprite | Apache 2.0 |
| Qwen3 4B | FLUX.2 Klein's text encoder | Apache 2.0 |
| `sb_woodblock_v1` | the style model, trained here on 20 images | my own; its training set is described in the [art sources](art/references/SOURCES.md) |
| BiRefNet | cutting sprites out of their background | MIT |
| ACE-Step 1.5 | the 2 music loops | MIT |

Where each licence was read: [docs/research/model-licences.md](docs/research/model-licences.md).

**The setup behind it.** The agent works under a set of rules, skills and helper agents that I keep in a private
repo and share across my projects. In short: facts before assumptions; a check counts only once it has been
shown to fail; decisions are mine and come to me in rounds; the agent never sends or publishes anything. On top
come a profile for code projects (tickets, phone rounds, fresh reads, option sheets), skills (the question
round, the guided phone round, a writing check, a web design rulebook) and helpers (a reader, a checker, a
checker for round checklists). The part that is specific to this game is [AGENTS.md](AGENTS.md).

## What was measured

All on my iPhone 13 and PC; the full table with its evidence is in the
[release check](docs/tickets/closed/SB-T11-portal-release-check.md).

| What | Result |
| --- | --- |
| Download | 4.39 MB of files in all; 1.49 MB on the wire before the first level can be played |
| First tap | 2.2 s after a cold load on the iPhone on Wi-Fi, my reaction time included |
| Load on a slow phone | 12.2 s in a stand-in: headless Chrome with the CPU slowed 4 times on DevTools' Slow 4G. No mid-range phone was tested |
| Frame rate | iPhone 13: level 9 averages 60.0 frames a second, worst second 59; the Win and Fail panels and the mock ad hold 60, Home and its panels 59.8 |
| Inside a frame | pauses and mutes when hidden and comes back cleanly: in a frame from another site in Safari and Chrome on the iPhone, and in itch.io's own frame |
| Levels | 33 to 46 s each for levels 6 to 10, 45 to 63 s from level 11, at my measured tapping speed |
| Colours | the six plate colours stay at least 17.3 apart (CIEDE2000) under 3 colour-blind simulations; the bar was 10 |

## From 20 levels to 100

A level is one row in a table: seats, dishes, customers, order sizes, tray slots, blockers and a seed
([src/data/levels.ts](src/data/levels.ts)). A seeded generator builds the level from its row, and a checker
plays it with bots at my measured speed and re-rolls the seed until the level is fair, winnable and inside its
difficulty band.

Levels from 21 follow the block of 5 that levels 11 to 20 set: a breather with a bigger tray, 3 rising
levels that mix pairs, frost, stacks and "a dish nobody orders", then a Hard level with a small tray. The band
steps down each block until level 26 and then holds. Checking took 0.3 to 61 seconds a row here, so 80 more rows
should take under an hour of machine time (an estimate from these 20 rows), plus the time to write their lines.

## What I would test next

The build has an A/B switch: a link with `ab=B` makes the Win panel's x2 (a rewarded ad that doubles the coins)
the big button and Next a smaller "No thanks". Every logged event carries the version.

- The metric is the share of wins whose x2 ad is watched. The guardrail is levels played a session.
- B wins if its share is higher at the agreed confidence and levels a session do not drop.
- If 30% of wins watch the ad today (assumed, not measured), seeing a rise to 35% at 95% confidence and 80%
  power takes about 1,400 wins per version.
- The build does not split visitors itself. The test runs by sending 2 links.

After that: a mock paid continue beside the rewarded Continue on the Fail panel, measured by continues per fail
and coins spent, guarded by retries per fail.

## Not tested yet

- **No first-time player has been watched.** Level 1 teaches without text, but only I have played it. Friends
  and family get the link with 2 questions.
- **No Android phone.** Every phone number here is from one iPhone 13.
- **Haptics have never been felt on a device.** iPhone browsers cannot vibrate; where a browser can, a served
  dish buzzes once and the countdown's start buzzes twice.
- **Safari's 7-day rule.** Progress survived closing the tab and closing Safari. Safari can delete a site's
  storage after 7 days of use without a visit, and that was not tested.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/` | the game: TypeScript on Phaser 4; [src/README.md](src/README.md) maps it. The rules core in `src/core/` runs without Phaser |
| `docs/design/` | the vision, the [rules](docs/design/rules.md), the backlog and every option sheet |
| `docs/tickets/` | the work, one file per ticket, with decisions and run logs; [the index](docs/tickets/README.md) |
| `docs/decisions/` | the decisions that span tickets |
| `docs/research/` | research files, every claim with its source |
| `docs/sessions/` | the checklists of the rounds I played, with their results |
| `art/` | references and their licences, the pipeline scripts, the masters with their ComfyUI graphs |
| `tools/` | checks, bots and probes, headless play, the art and release scripts; [tools/README.md](tools/README.md) |
| `page/` | the itch.io page kit: icon, cover, screenshots, texts and settings |
| `metrics.md` | cost and time of every chat |

<details>
<summary><b>Run it locally</b></summary>

<br>

Node 24, then:

```
npm install
npm run dev        # the game at http://localhost:5173
npm test           # the unit tests
npm run levels     # every level through the checker
npm run zip:game   # the production build, zipped and played as itch.io serves it
```

</details>

## Credits

- **Ianis Tutunaru:** design, direction, visual picks, playtesting; built with Claude Code.
- **Engine and font:** [Phaser](https://github.com/phaserjs/phaser) 4.2.1 (MIT). Lilita One by Juan Montoreano (SIL Open Font
  License).
- **Sound:** effects from [Kenney](https://kenney.nl)'s CC0 packs and sounds made for this game; music made
  locally with ACE-Step 1.5. The full list: [art/audio/CREDITS.md](art/audio/CREDITS.md).
- **Art:** every sprite was drawn by the image model from a reference picture. The 47 references under a CC BY
  licence (45 photos and 2 icons) are credited by author in [art/references/CREDITS.md](art/references/CREDITS.md), with thanks to the CC0
  sources listed there.
- **Asset packs:** nothing was bought. Two free food icon packs were used with their authors' permission:
  5 of the 20 images in the style model's training set were made with an icon of the
  [Free Food Icon Pack](https://filwarka.itch.io/free-food-icon-pack) by Filwarka as the reference, and
  [400+ Free Food Assets](https://2yeet.itch.io/foodassets) by YEET served as a look reference. Their files
  are not in this repo.

All rights reserved, Ianis Tutunaru. The code and the game are here to read and play, not to reuse. Third-party
parts keep their own licences.
