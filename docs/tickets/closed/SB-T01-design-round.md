# SB-T01 Design round: rules, levels, meta, style; Stage 1 plan

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** none. **Settles:** the game's rules, fail state, level mechanics and level-count approach, the meta
layer, the art style and the dish and colour list; the Vision and Rules docs; the Stage 1 ticket table, with full
files for SB-T02 (art timed check) and SB-T03 (phone library check).

## Goal

The brief (`docs/brief.md`) fixes the pitch, platform, meta shape and the 15 acceptance criteria, and leaves the
details marked "refine". This chat settles those details with the user in grilling rounds, writes them down so a
build chat can work from them alone, and plans the rest of the week. No code. Decided before this ticket: SB-Q06 to
SB-Q08 (`docs/decisions/process.md`).

## Done when

1. **Grilling rounds held** (`mattpocock-skills:grilling`, every question with a recommendation; prepare the
   questions with the `design-lenses` skill against the brief's criteria). They cover at least:
   - **Core rules.** What the belt carries, how a tap sends a plate, what a customer wants and how many wait at
     once, what a wrong or missed plate does, what wins a level and what fails it (the belt "overflows": define it).
   - **First level teaches** (criterion 1): what the player sees and does in the first 5 s with no text, and
     the first action on the first screen within about 3 s of loading (criterion 13).
   - **Level mechanics and curve:** speed, colour count, blockers (which ones and what each does), level length
     (sized for a swipe feed), how difficulty ramps over 20 or more levels, retry in one tap (criterion 2).
   - **Level count:** hand-made levels, a difficulty table, a generator, or a mix; how the README's path to about
     100 levels follows from it (criterion 11).
   - **Meta:** coins per level, what dishes unlock and what they change (look only, or play), restaurant decor
     (what can be placed, where it shows), the mock shop screen, and the rewarded-ad moment (double coins or
     continue after a fail) with its mock ad screen (criterion 10).
   - **Screens:** title, level map or level select, in-level HUD, win, fail, shop, settings (criterion 4).
   - **Art style:** candy or paper (criterion 15), picked from a small option sheet of 2 to 4 labelled mock-ups
     made with plain shapes and palettes (contact-sheet size, no AI art yet: SB-T02 makes that), with a
     recommendation.
   - **Sprite list for SB-T02:** the dishes and plate colours, so the art check knows which 10 matching sprites to
     make.
   - **Juice list** (criterion 3): what gives hit feedback, particles, shake, haptics, which sounds and music.
2. **Docs written** and their paths filled in under "Game design" in `AGENTS.md`: Vision (pitch, pillars, target
   player and session, what is out of scope) and Rules (every rule a build chat needs, with the numbers that are
   decided and the ones left to tuning marked as such). Other Game design entries stay `none yet` unless this
   round settles them.
3. **Stage 1 table** in `docs/tickets/README.md`: every ticket for the week, each with a one-line goal,
   dependencies, user steps, model and size. Expected rows (the round may change them): SB-T02 art timed check,
   SB-T03 phone library check (beside SB-T02, separate files), a usage tool and `metrics.md` (copy and adapt the
   Stalker RTS `tools/usage.mjs`, so hours and AI cost cover every chat from the first; SB-Q08), core loop with
   placeholder shapes, levels, meta and screens, juice, art pass, analytics and iframe behaviour, the itch.io page
   and README, and the stage close.
4. **Full ticket files for SB-T02 and SB-T03** in the format of `docs/tickets/README.md`:
   - **SB-T02 art timed check** (brief, "Art pipeline"): train a small style LoRA with ai-toolkit on the RTX 4060
     (8 GB) and make 10 matching sprites from the T01 sprite list with FLUX.2 Klein 4B in ComfyUI (`E:\AI`),
     BiRefNet cut-outs; a time limit set in the ticket; if it fails or overruns, switch to hosted image tools the
     same day. Facts the ticket rests on (tool versions, VRAM needs) are read from the tools on disk, not assumed.
   - **SB-T03 phone library check** (brief, "Platform"): the same small test scene in each candidate library
     (for example PixiJS and Phaser), measured on the user's phone: load time, frame rate in portrait, download
     size, pause and mute when the iframe is hidden. The pick goes to the user with the numbers.
   - The later tickets stay table rows until SB-T02 and SB-T03 report, since their files depend on the art source
     and the library (SB-Q08).
5. **Decisions logged** as `SB-T01-Q1`, ... in the table below (or `docs/decisions/design.md` if they outgrow it);
   a decision that holds project-wide also gets an `SB-Qnn` line.
6. **Close** by the ticket rules (`docs/tickets/README.md`, rule 6): status `done`, SB-T02 and SB-T03 marked
   `ready`, a one-line recommendation for the next, file moved to `closed/`, committed.

## User steps

- Answer the grilling rounds.
- Pick the art style from the option sheet.
- Approve the Stage 1 ticket table before it is committed.

## Decisions

| Id | Decision |
|---|---|
| SB-T01-Q1 | **Pillars:** (1) Read at a glance: every plate, order and danger readable in under a second, no text. (2) Short, tense, fair: short levels, pressure from the belt, every fail has a visible cause, retry in one tap. (3) Tasty feedback: every tap answers with sound, motion and a customer reaction. (4) A restaurant worth growing: coins visibly grow the restaurant and the dish collection. A feature that serves no pillar is cut; the idea goes to the backlog. |
| SB-T01-Q2 | **Target player:** the swipe-feed player (phone, one hand, portrait, first visit, leaves in seconds if it does not play at once; 1 to 5 levels a visit). The first ~10 levels are paced so the hiring reviewer meets the core loop, two or more mechanics, a coin reward, a shop or decor purchase and the rewarded-ad moment within about 5 minutes; the README says a live launch would stretch that ramp. |
| SB-T01-Q3 | **Out of scope:** live events; real IAP or ad SDK; accounts, cloud save, leaderboards (progress saves locally); story or dialogue; a level editor screen; a landscape layout (on desktop the portrait game sits in a centred column); multiplayer; languages other than English (almost no words on screen). Boosters left open for the meta round. |
| SB-T01-Q4 | *(Superseded by Q34.)* **Art style: C, Paper Cut-out** (layered card, white cut edge, hard drop shadow) from `docs/design/style-options.html`. Fallback: A, Candy Gloss, if SB-T03 shows the AI art cannot hold the paper look. Palettes on the sheet are placeholders. |
| SB-T01-Q5 | **One fixed dish per plate colour**: colour and dish shape always go together, and the order bubble shows both. SB-T03 retunes the palette until no pair falls below a set CIEDE2000 distance under protan, deutan and tritan simulation (`tools/palette_check.py`; on the sheet's palettes blue and purple measured 2.1 to 5.7 under deutan). |
| SB-T01-Q6 | **Real time, clock held until the first tap:** the kitchen adds a plate every few seconds and the belt moves; nothing advances before the player's first tap in a level. Difficulty raises the rate of new plates, not the belt speed; tap areas are generous, so the skill is reading, not tapping speed. |
| SB-T01-Q7 | **One tap sends a plate** to a seated customer whose order still needs that dish; with two such customers, the leftmost gets it. |
| SB-T01-Q8 | **Tray:** a tapped plate no seated customer needs goes to a counter tray (4 slots, tuning) and goes out by itself when a customer needs it. With the tray full the tap is refused: the plate shakes and stays on the belt. |
| SB-T01-Q9 | **Overflow fail:** the belt has a fixed number of spots (12, tuning) and a fill meter. When the belt is full and the kitchen has a plate ready, the hatch warns three ways (glow, shake, a ticking countdown of about 3 s); if no spot frees before it ends, plates spill and the level fails. |
| SB-T01-Q10 | **Customers and win:** 3 seats; each customer orders 1 to 3 dishes, shown in the bubble and ticked as they arrive; a complete order eats, pays and leaves, and the next customer sits. A level is a fixed queue of customers shown as a row of faces; the level is won when the last is served. The next customer waits visibly at the door with their order. Patience is not a base rule; it is a candidate blocker. |
| SB-T01-Q11 | **Fixed levels:** each level's plate sequence and customer queue come from a fixed seed; a retry replays the same level. |
| SB-T01-Q12 | **First screen:** a first visit lands straight in level 1, the logo over the live board, fading on the first tap. The title screen (Play, settings) shows on later visits and from pause. |
| SB-T01-Q13 | **Teaching levels:** L1 one dish, one seat, three customers, slow kitchen, a belt too big to overflow; matching plates pulse; a hand icon taps a plate if there is no tap in 2 s; no text. L2 two dishes, two seats. L3 a door customer wants a dish no seated customer wants (first tray use). L4 the first belt fill and hatch warning, still winnable. Then one new mechanic per level with a rest level between. |
| SB-T01-Q14 | **Level length (tuning target, to measure in the first playtest):** 30 to 50 s for levels 1 to 10, 45 to 90 s later; set by the queue length. |
| SB-T01-Q15 | **Difficulty:** levers are kitchen rate, dishes in play (2 rising to at most 6, reached around level 15), seats, order size, belt spots, tray slots, blockers. Sawtooth: every 5th level is Hard (red badge), the next one a breather. |
| SB-T01-Q16 | **Blockers for the week**, introduced around levels 6, 9, 13, 17, then combined: Lid (first tap lifts the cloche, second sends); Frozen plate (untappable until it has gone round twice, frost melts in two steps); Linked pair (two plates on one board, need two customers or two tray slots, refused otherwise); Impatient customer (patience ring; runs out after three warnings and the level fails). Junk plate and VIP order go to the backlog. |
| SB-T01-Q17 | **Level making:** a data table, one row per level (seats, dishes, queue, order sizes, kitchen rate, spots, tray, blockers, Hard flag); a seeded generator builds each level from its row; a headless bot plays every level and the generator re-rolls a seed that cannot be won with margin. Rows 1 to 10 hand-tuned. README path to 100: extend the table's rules, generate, check. |
| SB-T01-Q18 | **Fail and win screens:** Fail shows a big Retry (one tap) and Continue (watch ad) beside it; Continue clears 4 plates and resets the hatch, once per attempt. Win shows coins, then x2 (watch ad) or Next. Mock ad: full-screen panel, 5 s countdown, then close; no real brand. Both ad moments log an event. |
| SB-T01-Q19 | **Coins:** 10 per win, 20 per Hard win, none on a fail (start numbers, tuned against prices). |
| SB-T01-Q20 | **Dishes:** new dishes join play by level progress. Coins buy a deluxe version of each dish (same colour and silhouette, richer detail), which then appears on the belt. A Collection screen shows dishes and deluxe versions. Up to 6 deluxe sprites, set against the art budget in SB-T03. |
| SB-T01-Q21 | **Decor:** about 5 fixed slots (wall art, lantern, plant, door curtain, sign), 2 or 3 options each, bought with coins; shown behind the customers in every level and on Home. No free placement. Final count set by the SB-T03 art budget. |
| SB-T01-Q22 | **Mock shop:** coin packs and No ads at made-up prices; a tap opens a mock sheet ("Portfolio demo: no payment is taken"), grants the coins and logs an event. |
| SB-T01-Q23 | **No boosters and no lives** this week; both go to the backlog with the genre source. |
| SB-T01-Q24 | **Screens:** Home (the title: restaurant with decor, logo, Level N button, Shop, Collection, Settings); in-level HUD (level, coins, customer row, belt fill meter) and Pause (resume, restart, home); Win; Fail; mock ad; Shop; Collection (dishes and decor tabs); Settings (sound, music, haptics, reset progress). No level map. |
| SB-T01-Q25 | **Juice:** tap squash and arc flight; customer bounce and smile; full order coin burst to the counter; refused tap shake and bonk; tray thunk; hatch glow, shake, tick; spill tumble with strong screen shake; win paper confetti and jingle; haptics short on serve, double on warning (iOS Safari support verified in SB-T04); about 10 sound effects and 2 music loops; sound from CC0 packs (licence checked per pack), music from a CC0 pack or an AI tool, via an audio option sheet in the juice ticket. |
| SB-T01-Q26 | **The six dishes**, from `docs/research/sushi-popularity.md`, entering in this order: California roll (L1; cluster of white inside-out slices with orange flecks), Salmon nigiri (L2; oval pillow with striped salmon), Salmon avocado maki (~L5; row of small black-ringed slices), Philadelphia roll (~L8; slices under a draped salmon dome), Shrimp tempura roll (~L11; slices with a golden shrimp tail sticking out), Dragon roll (~L15; long bar under green avocado scales). Spicy tuna (too close to Philadelphia from above) and Rainbow roll go to the backlog. SB-T03's deluxe test dish is Crispy California. |
| SB-T01-Q27 | **SB-T03's 10 sprites:** the 6 dishes, 1 plain paper plate, 1 customer, 1 decor item (lantern), 1 deluxe dish (tests a variant holding its silhouette). The belt, panels, buttons and fill meter are drawn in code in the paper style (flat layers, white edge, hard shadow). |
| SB-T01-Q28 | **Art check bar:** seed set of about 15 to 20 paper-style images from base FLUX.2 Klein, best kept, LoRA trained on them. 6-hour hard stop from the chat's start; gate at 3 hours (LoRA trained, or its samples already show the style), else switch to hosted tools the same day. Training speed on 8 GB is measured in the first run. Pass: the user judges the 10 sprites one style on a contact sheet; BiRefNet cut-outs clean at game size; retuned palette with every pair at least CIEDE2000 10 in normal, protan, deutan and tritan views (a search found 31.6 reachable for 6 colours, with near-black and near-white); time per sprite measured. Hosted fallback candidates listed with licence and cost; the user picks at the switch. |
| SB-T01-Q29 | **Image model: FLUX.2 Klein 4B only** (Apache 2.0). FLUX.3 Image Klein is dropped: its FLUX Kommunity License allows derivatives such as a LoRA only for non-commercial purposes (`docs/research/model-licences.md`). **If FLUX.2 fails the art check, the fallback is another local tool, not a hosted one** (the user does not want art outsourced); this replaces the hosted fallback in the brief and in Q28. |
| SB-T01-Q30 | **Library check:** PixiJS and Phaser, the same test scene (12 plates on a loop, 30 particles, tap-to-fly), measured on the user's **iPhone 13** in Safari and Chrome: cold load time, portrait frame rate, gzipped download size, pause and mute when hidden, whether vibration works. |
| SB-T01-Q31 | **Analytics events**, logged to the console and a local store, exported by a console command, nothing on screen: `session_start`; `session_end` (seconds); `first_tap` (ms from load); `level_start` (level, attempt); `level_complete` (level, seconds, attempts); `level_fail` (level, cause, seconds, customers served); `retry`; `hint_shown`; `ad_offer` (placement, shown, watched); `shop_open`; `mock_purchase` (pack); `item_buy` (kind, id, price). |
| SB-T01-Q32 | **Stage 1 table approved** with a research ticket added first (Q33); the table as committed in `docs/tickets/README.md`. |
| SB-T01-Q33 | **Research ticket first**, as SB-T02; the other tickets shift up by one (SB-Q09). Scope: (1) local image tools as the art fallback (Q29), with licence, 8 GB fit and style holding; (2) download size of 2 or 3 comparable portal games (criterion 14); (3) vibration support and Chrome's engine on iOS in the EU; (4) CC0 audio sources, licences checked; (5) itch.io HTML5 page rules (embed size, mobile full screen, iframe, upload limits). Opus, high; 1 chat; the user reads the findings. |
| SB-T01-Q34 | **Art style reopened (Q4): F2, Woodblock Stickers** from `docs/design/style-options-fusion.html`: the food-icon packs' chunky shapes drawn like a woodblock print (dark ink outline, flat colour with a soft print gradient, washi paper, wave pattern), plus Q4's white cut edge and hard shadow. Fallback: F1 (no white edge). Supersedes the Paper Cut-out look of Q4; Q4's fallback to Candy Gloss is dropped. |
| SB-T01-Q35 | **Packs feed the art as reference and as training data (A + B):** the style description is written from the packs (Filwarka Free Food Icon Pack, YEET 400+ Free Food Assets, in `E:\GameDev Assets\2D\Sprites\Items\Food`), and pack images may go into the LoRA seed set. The user states that both authors allowed any use of their packs; the itch.io pages themselves do not mention AI training (Filwarka forbids redistributing the files). Pack files stay out of git; the user keeps the authors' permissions; the README credits both packs. |
| SB-T01-Q36 | **References:** the 12 rawpixel images in `E:\GameDev Assets\2D\References\Japanese Art` are recorded as CC0 on the user's word (their pages are behind a bot check), listed by id in `art/references/SOURCES.md`; id 431522 looks like a US pomological watercolour, kept for food colour. The research ticket adds 10 to 20 CC0 ukiyo-e prints of food, sushi stalls and restaurants from The Met Open Access and the Art Institute of Chicago, each with its CC0 flag checked. Downscaled copies of the training set are committed. |

## Run log

**Chat 1 (2026-11-30), Opus, high effort.** Six grilling rounds, 36 questions (prepared with `design-lenses`; the
user agreed with most recommendations, changed Q26 to a researched dish list, Q29 to a local-only fallback, Q32 to
add a research ticket first, and reopened the style in Q34 with a fusion of two food-icon packs and Japanese art).

- Written: `docs/design/vision.md`, `docs/design/rules.md`, `docs/design/backlog.md`, two option sheets
  (`docs/design/style-options.html`, `docs/design/style-options-fusion.html`), `docs/research/` (genre, sushi
  popularity, model licences), `art/references/SOURCES.md`, `tools/palette_check.py`; full ticket files for SB-T02
  (research, added by Q33), SB-T03 (art check) and SB-T04 (library check); the Stage 1 table; SB-Q09 to SB-Q11.
- Measured: palette separation (`tools/palette_check.py`): all four first-sheet palettes put blue and purple at
  CIEDE2000 2.1 to 5.7 under deutan simulation; a search reached 31.6 for six colours (with near-black and
  near-white), which set the floor of 10 in Q28.
- Helpers (subagent tokens): art tools on `E:\AI` 58,041; genre research 112,865; sushi popularity 95,033; FLUX.3
  licence 34,685; pack and reference licences 15,831.
- Peak context of this chat: not measured here; SB-T05's usage tool reports it from the transcript.
- Not settled here: the rawpixel references' CC0 status rests on the user's word (bot check); the authors'
  permission for the packs rests on the user's word.

## Handoff

Done. Next: SB-T02 (research), then SB-T03 and SB-T04 side by side; SB-T05 in any gap. Open items carried in the
tickets: the local art fallback list and museum prints (SB-T02), the 8 GB training fit (SB-T03), iOS vibration
(SB-T02, SB-T04).
