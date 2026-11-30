# Research: conveyor-sort genre conventions and portal limits

For SB-T01 (design round), 2026-11-30. Gathered by a helper with web search and page fetches; WebFetch returns a
model summary of a page, not its raw text, so [V] means "verified on the fetched page summary". Labels: [V]
verified, [S] search snippet only, [I] inference, [C] sources conflict, NOT FOUND.

**Done means:** the facts a design round needs on fail states, blockers, level length and count, monetisation
hooks to mock, and portal limits; an item was followed only while a plausible answer could change a design choice.

## 1. Leading titles (AppMagic)

- Pixel Flow! is #1 hybrid-casual puzzle by IAP in Q3 2026 ($31.3M); six of the top ten are flow or conveyor
  games. [V] https://appmagic.rocks/research/Hybridcasual-Puzzles-Q32026
- Pixel Flow mechanic: tap a coloured shooter onto a looping conveyor around a pixel picture; each shooter has
  limited ammo and hits only cubes of its colour. [V] https://apps.apple.com/us/app/pixel-flow/id6751056652
- Colony Flow! is #7, up 434 places; a flow game with ant colonies in place of conveyors. [V] (AppMagic above);
  ants carry cubes to the matching hole, sorting space is limited. [S]
  https://www.bluestacks.com/campaign/com.abi.colony.flow/en
- Q3 2025 sort and jam leaders: Color Block Jam (blocks leave through gates of their colour), Crowd Express
  (passengers onto vehicles of their colour), Coin Sort, Knit Out, Hole People. [V]
  https://appmagic.rocks/blog/q3hybrid2025

## 2. Fail state, win, blockers

- Pixel Flow fails when all 5 waiting slots are full and nothing can be placed; the conveyor's own capacity only
  makes you wait. [V] https://www.pocketgamer.biz/one-genre-three-strategies-how-magic-sort-knit-out-and-pixel-flow-are-redefining-sort-puzzle-monetisation/
  and the App Store page. Strict slot limits define the loss; win is clearing the picture. [V]
  https://www.deconstructoroffun.com/blog/2026/2/13/pixel-flow-the-publishers-dream
- Pixel Flow boards are deterministic, no random reshuffles; the first real friction comes after a long fail-free
  onboarding. [V] PocketGamer.biz above.
- Pixel Flow blockers: double blocks taking two slots. [V] DoF above. Layered shells over inner colours. [S]
- Bus Jam lists 16 obstacles, among them: chain opened by a key of the matching colour, secret passengers (colour
  hidden until neighbours clear), tunnel releasing a queue (next colour hidden; glass tunnel shows it), ice (4
  moves to free), bomb (countdown, level lost at zero), linked passengers filling several slots, locked area
  opening after N of one colour. No introduction levels stated. [V]
  https://rollic.helpshift.com/hc/en/13-bus-jam/faq/562-what-are-the-obstacles
- Crowd Express: frozen buses thaw after N moves; locked buses wait N turns. [S]
  https://rollic.helpshift.com/hc/en/26-crowd-express-boarding-puzzle/faq/590-what-are-the-obstacles/
- Color Block Jam: 12 intro levels, then the menu loop, regular new mechanics and harder levels. [V]
  https://www.gamigion.com/?p=18350
- **Common blocker set [I]:** hidden colour, ice that thaws after N actions, lock and key of a matching colour,
  linked items taking two slots, a countdown that fails the level, a queue with the next colour hidden or shown.

## 3. Level length, launch count, pacing

- Per-level seconds for conveyor or sort games: NOT FOUND.
- Color Block Jam's first session holds players 20 to 30 minutes; from about level 20 to 25 levels get shorter and
  harder. [V] https://appmagic.rocks/blog/hybridcasual-q1-2025
- Pixel Flow: about 51 to 60 minutes a day over about 9 to 10 sessions [V] (DoF; PocketGamer.biz), so about 5.5
  minutes a session. [I]
- Launch count: about 100 levels are enough for a first public version, 200 before reading D14+ metrics. [V]
  a hybrid-casual publisher's blog post on difficulty in hybrid puzzles (source withheld: the project names no publisher, SB-T12-Q23)
- Pacing: rise to a hard or super-hard level, then an easier breather. [S]
  https://www.deconstructoroffun.com/blog/2025/2/3/hybridcasual-puzzles-expanding-the-puzzle-market ; "Hard" and
  "Super Hard" labels shown in the level UI (Bus Jam, Pixel Flow store reviews). [V] A fixed "hard every N levels"
  rule: NOT FOUND; That publisher places spikes by data. [V]

## 4. Monetisation hooks (to mirror as mocks)

- Fail offer (paid continue on the lose screen) is the top hook: Pixel Flow $5.99, about a third of IAP; Color
  Block Jam $4.99, over 20%. [V] https://appmagic.rocks/blog/fail-offers
- Rewarded ads: Pixel Flow keeps them to extra lives in the menu, not skipping hard parts. [V]
  https://appsamurai.com/blog/pixel-flow-an-analysis-of-its-rapid-rise/ ; double coins after a win in Pixel Flow
  and Bus Jam (reviews). [S] Color Block Jam: watch ads to earn coins. [V] Gamigion above.
- Lives that refill over time (Color Block Jam, Pixel Flow). [V]
- Coins: Bus Jam about 10 per regular level (review) [V-review]; Pixel Flow about 20 per level, boosters about
  2,000 (review) [S].
- Boosters: Color Block Jam has Freeze Time, Hammer, Vacuum, +20 s. [V] Gamigion above.

## 5. Portal limits

- YouTube Playables: initial bundle MUST be under 30 MiB, SHOULD be under 15 MiB; SHOULD allow interaction in
  under 5 s. [V] https://developers.google.com/youtube/gaming/playables/certification/requirements_stability ;
  MUST play in all aspect ratios incl. 9:16 and 9:21, MUST NOT lock orientation, touch for all input. [V]
  https://developers.google.com/youtube/gaming/playables/certification/requirements_design
- Poki: players leave if loading takes over 10 s; put players straight into gameplay; rewarded breaks sit beside a
  normal continue button. [V] https://developers.poki.com/guide/requirements-quality ; size limit 5 or 8 MB [C][S].
- CrazyGames: initial download at most 20 MB for mobile homepage; time to gameplay at most 20 s. [V]
  https://docs.crazygames.com/requirements/technical/
- GameSnacks: interactive or loading screen in under 1 s; playable in under 15 s at 10 Mbps; initial download under
  15 MiB, under 5 MiB preferred; 9:16 portrait, no orientation lock. [V]
  https://developers.google.com/gamesnacks/developer
- **Strictest common target [I]:** initial download 5 MB or less; interactive in 5 s or less; portrait first, any
  aspect ratio, orientation never locked.

## Known gaps

- Per-level duration in seconds: NOT FOUND (only first-session and daily figures).
- Level at which each blocker is introduced: NOT FOUND.
- Pixel Flow booster list and continue cost: NOT FOUND; coin figures rest on reviews.
- "Hard every N levels" cadence: NOT FOUND.
- Poki size limit: [C], unverified.
- Official portal session length: NOT FOUND.
