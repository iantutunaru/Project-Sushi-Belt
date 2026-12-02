# SB-T17: the name, the logo and the menus against the design skills

Chat 11 onwards (the user's notes after chat 10: use `design-lenses`, `web-look`, `web-check` and `web-text` for the
name, the logo and every panel's layout). Beside chat 7's `sb-t17-kit-check.md`. Rulebook ids are cited as printed by
`rb.py show` in the chat that used them.

## The name (SB-T17-Q50, chat 11)

- **Question:** the game's name, seen on the first-visit logo, Home, the browser tab, the README and itch.io.
  Pillar 1, Read at a glance.
- **Taken names** [S, search results only, no store or trademark check]: Sushi Belt (itch.io, Munro,
  https://munro.itch.io/sushi-belt), Sushi Loop (several, one a conveyor game for Steam,
  https://remote-game-studios.itch.io/sushi-loop), Sushi Spin (https://toucharcade.com/games/sushi-spin), Sushi Go Round
  (https://www.crazygames.com/game/sushi-go-round), Sushi Rush (https://n8dawg.itch.io/sushi-rush). No game found under
  Sushi Parade, Plate Parade, Kaiten Kitchen, Kaiten Rush, Nigiri Rush.
- **Lenses:** Schell #42 Head and Hands (ch. 13): a name sets the player's idea of the play, and a wrong idea loses
  the players who would like the game (the book's case: a sequel's name promised action, the game was psychological
  puzzles). Kaiten Kitchen promises cooking, Nigiri Rush reflexes. Schell #11 Unification (ch. 6): one theme,
  reinforced by every means.
- **Rulebook (web-text):** content-021 (practice) the most informative word first: "Sushi" leads; trust-032 (practice)
  a distinct character; content-047 (practice) a tagline states the value: none written yet (the itch.io page's
  line, for the README ticket).
- **Picked:** Sushi Parade (as recommended).

## The logo (SB-T17-Q53, chat 11)

- **Method:** painted from text with FLUX.2 Klein 4B (base model; the woodblock LoRA flattens the gloss the user's
  references ask for). 12 spelling tests, then 6 directions x 4 seeds: "SUSHI PARADE" spelled right in every image;
  a repeated word on a ribbon was garbled ("PARDDE") and the stamps' kanji were invented, so neither is used.
- **Fixed (every option):** logo-002 (practice) reads at a glance; logo-022 (practice) works small and in grey (the
  sheet's bottom row, 150 design px); logo-001 (practice) drawn, not typed (painted lettering).
- **Open points the options answered:** gloss against logo-023 (practice, flat colour only; the user's references
  choose gloss); a mark beside the name (logo-026, logo-010) against the name alone (logo-040, few ideas); the theme
  in the lettering (logo-005, practice: the arched parade, L4) against legibility (logo-002).
- **Picked:** L6, gold pop and an indigo seigaiha ribbon with a nigiri on the I (as recommended). Bends logo-023 on
  the user's references. The chef sprite beside it dropped (Q55; logo-040, Sellers ch. 8 "cut before adding").

## Home and the win and fail panels (SB-T17-Q54, Q52; chat 12)

Sheet: `docs/design/sb-t17-menus.png` (`art/pipeline/t17_menus.py sheet`), every option drawn by the game itself through
a temporary switch (`?lay=1|2|3`, `LAYOUT_PICK` in `src/view/layout.ts`) and shot by `tools/play_check.mjs` (all three
pass every screen, no errors). Entries printed by `rb.py show` in chat 12.

- **Question (Home):** where the logo, the Level button and Shop, Collection, Settings go. Screen: the phone portrait
  design, 540 x 960 design px (390 CSS px wide on the test phone: 1 design px = 0.72 CSS px).
- **Question (panels):** how the win and fail panels' rows sit inside the washi border; one family for both panels.
- **Fixed (every option):** forms-100 (practice) the control used most is the largest (Level, Next, Retry); layout-136
  (practice) the one action gets every emphasis (go green, 72 high, Q38); colour-049 (practice) bright colour on the
  things to act on; phone-021 (practice) tap size: go 52 CSS px high, round Home 46, bar buttons 51, Level 72; the x2 and
  Continue buttons 38 CSS px high (over WCAG's 24 AA, under Apple's 44 guide; their width is 145 to 166 CSS px); the
  painted logo in every new Home (Q53), so the name leaves the top bar, which keeps the coins in the place they have in
  play (navigation-027, practice).
- **The panels' rule (Q52), measured in code:** `column()` in `src/screens/ResultPanels.ts`: 44 design px from the panel's
  edge to the first and last row (about 31 inside the brown line), 26 between rows, every row centred on the panel; the
  panel's height follows its rows. The sides keep the 440 width (70 px beside the 300-wide main button).

**Home H1: the logo big over the wall**
- Answers: logo 420 wide at the top (y 86 to 345), Level 320 x 100 over the station, a bottom bar.
- Follows: layout-023 (practice) one large image as the focal point; layout-019 (practice) the top holds one message
  with one action; navigation-131 (practice) the frequent things at the thumb; navigation-078, navigation-079
  (practices) bar buttons one size, evenly spaced, tied by one shared element (the top bar's cloth turned over).
- Bends: pillar 4 (A restaurant worth growing): the logo covers the wall picture, two lanterns, the doorway and the
  counter's runner, the decor the player buys.
- At risk: layout-064 (practice, conflict with layout-037): the logo far larger than anything else on the page.

**Home H2: the logo over the station (lead)**
- Answers: logo 400 wide over the station (y 355 to 600), Level under it at y 705, the same bottom bar; the wall and the
  counter with their decor stay in view.
- Follows: layout-023, navigation-131, navigation-078, navigation-079 as H1; spacing-030 (practice) the logo and Level
  read as one group; pillar 4: every decor slot visible.
- Bends: nothing printed here; the station and the chef's lane are covered (they are empty at Home).
- At risk: layout-037 (practice): the logo sits on the board's busiest painted part; it keeps its own white cut edge.

**Home H3: today's panel, lower, with the logo above**
- Answers: the washi panel (Q43) 50 px lower, the logo 340 wide over it, no bottom bar.
- Follows: layout-192 (practice) the menu grouped on its own card; spacing-030 (practice).
- Bends: navigation-131 (practice) a little: Shop, Collection and Settings sit mid-screen, not in a bar at the thumb;
  layout-023: a smaller logo competes with the panel.

**Panels P1: the second row as a centred pair**
- Answers: Next or Retry; under it the ad button and the round Home side by side, centred as a group.
- Follows: forms-100 (practice), navigation-078 spacing, the panel rule above.
- Bends: nothing printed here. Win and fail match row for row (navigation-027's "same look", practice).

**Panels P2: one column; x2 beside the coins**
- Answers: win: the x2 button on the coin line it doubles, then Next, then Home alone; fail: Retry, Continue, Home in one
  column (the fail panel 460 design px tall, P1 377, P3 370).
- Follows: spacing-030 (practice) a button sits with the text it follows (x2 by "+15").
- Bends: layout-136 (practice) a little: x2 sits above Next, so the eye meets the ad offer first (Q39: Next leads; it
  still leads by size and colour).

**Panels P3: Home on the panel's corner**
- Answers: Home as a round button on the top-right corner, half over the border; Next or Retry, then the ad button.
- Follows: layout-192 (practice) the modal's own close button where people look for one.
- Bends: the corner button reads as "close", but it leaves the level for Home (a close usually returns to what was
  under the panel); layout-028 (practice): a small corner button is easy to miss, which suits a third choice.

**Recommendation:** H2 and P1. H2 rests on pillar 4 and the practices above (layout-023, navigation-131), with nothing
printed against it; P1 keeps the order Q39 settled (Next first) and fixes the protrusion with the fewest moves. Between
P1 and P2 only practice separates them (spacing-030 against layout-136); the pick of P1 is the assistant's judgement.

**Left out:** the top bar's empty left half on the new Homes (a question of its own, asked with this sheet); the other
menus' recentring (after the pick, by the same rule); labels on the fail panel (no text, pillar 1).

**Picked (chat 12):** H2 (Q56), P3 (Q57, not the recommended P1), Settings to the top bar's left (Q58), the panels as
wide as their widest row plus the margin (Q59).

## Check: the menus after the picks (chat 12)

Checked: the running game (dev server), headless at iPhone size (390 x 844 CSS, 3x), English, every screen of
`tools/play_check.mjs` (`docs/design/sb-t17-screens-c12.png`). Stage: refinement. Depth: quick. The game draws to a
canvas, so web-check's `measure.js` (DOM) does not apply: margins measured on the screenshots by
`tools/panel_margins.py` (content's distance from the panel's edge, the corner button left out), sizes from the code.
Loaded: titles of spacing; find modal, margin, contrast, align; entries read in full: spacing-002, spacing-008,
spacing-011, spacing-012, spacing-018, layout-048, layout-056, layout-031, forms-019, accessibility-040,
accessibility-055, plus the web-look entries above.
Stops the visitor: nothing.

Findings: none.

Against a pick: the corner Home (Q57) reads as a modal's close (layout-192, practice), yet leaves for Home; chosen by the
user over P1.

Met:
- spacing-012 (practice), spacing-018 (practice), layout-048 (practice): measured margins inside the panel's edge (the
  brown line 12 design px in): win 44 top / 41 bottom / 43 left / 44 right; fail 39 / 40 / 43 / 44 (the cross's
  strokes reach 9 px past its row); Pause 48 / 41 / 44 / 44; Settings 53 / 40 / 43 / 43 (the title's glyphs sit low
  in their row). One gap between rows (26), one between list cells (12), every row centred (from the code).
- spacing-008 (practice): list cells 12 apart, groups 26 (a little over twice, the books' example is three times).
- forms-019, layout-031 (practices): one go button per panel, taller and green; the second action smaller and orange.
- phone-021 (practice): the go buttons 52 CSS px high, round Home 46, Home's bar buttons 51, Level 72; the ad
  buttons 38 high (over WCAG's 24, under the 44 guide).
- accessibility-055 (practice): white captions with an ink stroke on the indigo bar (11:1, Q41).

Cannot tell: the Shop's and Collection's margins: the paper's grain and the cells' light ground confuse the
pixel mask (the script reads 29 to 37 there; by the code the cells sit 44 in); a look on the phone settles it.

Does not apply: spacing-011 (no contents list), layout-056 (no implied edges), accessibility-040 (no small grey text).

Not covered: PC width, the phone itself (the phone round), the ad sheet (a mock screen, not a menu), the HARD banner.

