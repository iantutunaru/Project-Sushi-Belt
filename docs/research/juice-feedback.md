# Motion and visual feedback ("juice"): what is known

Researched on 2026-12-01 for a new ticket on motion and visual feedback, beside SB-T09 (audio and haptics).

**Labels.** [V] the primary source was opened and the claim read there; [S] search snippet or secondary source
only; [I] inference; [C] sources conflict; NOT FOUND. **(2x)** marks a claim read a second time by a separate
fetch of the primary source: the claims the suggestion rests on. Everything else was read once by a research
agent and is a lead of that strength.

**Done means** this finite list, each item answered or marked NOT FOUND: (1) what the game does today, (2) what
Phaser 4.2.1 offers and what it costs, (3) the game-feel talks and Swink's timing, (4) studies that measured
juice, (5) motion timing guidance, (6) genre and publisher practice, (7) reward presentation, (8) haptics
guidance, (9) accessibility of motion. Known gaps are listed at the end.

## 1. What the game does today

Read in `src/view/`, `src/screens/`, `src/scenes/LevelScene.ts` and `src/ui/kit.ts` at commit `a39ccc3`. [V]

| Moment (core event) | On screen today | Missing against rules section 9 |
|---|---|---|
| Tap a plate (`plateSent`) | An arc 70 px high at constant speed, the plate shrinking evenly (`FlightsView`) | No squash, no ease, nothing at the finger, nothing left on the belt |
| Dish arrives (`plateLanded`, seat) | The order bubble is redrawn at once with a tick and a dimmed icon (`CustomersView.drawSpot`) | No landing effect, no customer reaction: the bounce runs only while eating |
| Plate lands in the tray (`plateLanded`, tray) | The plate appears in the slot | No landing effect |
| Order complete (`orderComplete`) | The face bounces on a sine while eating | No burst; the coin burst of rules section 9 is not built (and conflicts with SB-T08-Q5: coins are paid at the win) |
| Customer leaves, the next sits (`customerLeft`, `customerSeated`) | An instant swap | No way out, no way in |
| The chef sets a plate down (`plateAdded`) | The plate appears on the spot | No placing motion |
| Frost thaws a step (`frostMelted`) | A texture swap | No crack or melt |
| Refused tap (`tapRefused`) | A 300 ms plate shake | Built |
| Warning (`overflowWarning`) | The chef shakes, the bubble turns red with "!", a glow pulses, a countdown number, the meter pulses | The number does not tick visibly |
| Strike, fail (`strike`, `failed`) | Plates tumble, the lost star flies to the chef, camera shake 260 ms at 0.006 and 450 ms at 0.012 | Built |
| Win (`won`) | After 900 ms the panel fades in over 160 ms; the stars show all at once; the coins count up and 5 fly to the top bar | Nothing on the board, no confetti, no star reveal |
| Buttons and screens | A button is 94% size while held; an overlay fades in over 160 ms | No release bounce, no panel pop, no motion on close |
| At rest | Nothing: the chef and the customers stand still | No idle motion |

The game uses none of the engine's effect tools yet: no particles, filters, blend modes, tint modes, frame
animation, time scaling, tween chains or stagger. [V] (grep of `src/`)

## 2. The engine: Phaser 4.2.1 as installed

All from the installed package (`node_modules/phaser`: `src/`, `types/phaser.d.ts`, the bundled `docs/` and
`skills/`). [V]

- **Tweens:** `tweens.add`, `tweens.chain` (a sequence), `tweens.stagger` (a delay per target), `tweens.addCounter`
  (a number). Eases: Linear, Quad, Cubic, Quart, Quint, Sine, Expo, Circ, Elastic, Back, Bounce, Stepped, each
  with In, Out and InOut. An unknown ease name falls back to linear without an error.
- **Tweens keep their own clock** (`TweenManager.getDelta` reads `Date.now()`), so `scene.time.timeScale` does not
  slow them; `tweens.timeScale` and a tween's own `setTimeScale` do. (2x)
- **Particles:** `this.add.particles(x, y, texture, config)`; `emitter.explode(count, x, y)` for a burst
  (`ParticleEmitter.js:2653`, 2x). Scale, alpha, rotation and tint change over a particle's life. A texture
  made at run time works (the game already makes its textures that way). Particles batch with images and sprites.
  `reserve` pre-allocates the pool and avoids garbage-collection pauses; `maxAliveParticles` caps the number on
  screen. (2x)
- **Filters** (Phaser 4's replacement for Phaser 3's FX): `obj.enableFilters()`, then
  `obj.filters.internal.addGlow(...)` and others (Blur, Shadow, ColorMatrix, Displacement and more). Each
  filtered object costs a new draw call plus one or more per filter; the source header says "This can be
  expensive. Use sparingly." (2x) Filters break batching.
- **Cheap looks that need no filter:** `setTint`, `setTintMode(Phaser.TintModes.FILL)` for a white flash,
  `setAlpha`, `setBlendMode(Phaser.BlendModes.ADD)`. **`setTintFill()` does nothing in Phaser 4** (the types call
  it a "Deprecated method which does nothing"). (2x) A blend mode change flushes the batch.
- **Camera:** `shake`, `flash`, `fade`, `zoomTo`, `pan`, `rotateTo`. They run on the raw frame time; that a time
  scale does not slow them is [I].
- **Slow motion or a hit stop:** there is no one switch. The scene clock, the tweens, each particle emitter and
  frame animation each have their own time scale; the game's rules run on `sim.advance(delta)` in
  `LevelScene.update`, which can be scaled too. [I]
- **A mood swap** is `setTexture`; it needs no frame animation. [I]
- **Cost notes in the package's "Phaser 4 Rendering Concepts" doc:** keep draw calls to a few hundred; `Text`
  uploads its whole texture again on every change; filling the whole screen repeatedly is expensive; Graphics and
  Shape are a different batch family from Image, Sprite and particles, so layering them between images starts a
  new batch each time. `autoMobileTextures` (default true) limits iOS and Android to one texture per batch
  (`core/Config.js:350`, 2x), so every texture change between images costs a draw call: an atlas avoids that.
- **Possible causes of the phone's heat, not measured (for SB-T15 item 6, not this ticket):** four Graphics
  objects are cleared and redrawn every frame (the belt's 36 slats, the chef's glow and bubble, the hint rings,
  a decor slot's pulse); the canvas is about 1170 x 2532 pixels at the iPhone 13's pixel ratio of 3. [I]
- NOT FOUND: any particle count or per-filter time figure for phones.

## 3. The game-feel sources

- **Jonasson and Purho, "Juice it or lose it" (2012).** The demo's published settings file groups its effects,
  in file order: Colors; Tweening (y, rotation, scale, delay, duration 0.7 s, easing); Stretch and squeeze;
  Sounds; Particles (impact, shatter, trail); Screen shake (power 0.5); Freeze/Sleep; Personality (a face, eyes
  that look at the ball, a smile); "Finish him". [V] (2x)
  https://raw.githubusercontent.com/grapefrukt/juicy-breakout/master/src/com/grapefrukt/games/juicy/Settings.as
  Venue [C]: GDC Vault lists GDC Europe 2012 (https://gdcvault.com/play/1016487/Juice-It-or-Lose); the repo's
  README says Nordic Game Indie Night.
- **Nijman, "The art of screenshake" (2013).** About 30 small tweaks to a dull action game. [V]
  https://www.gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games
  The full list (bigger bullets, muzzle flash, hit animation, knockback, permanence, camera lerp, screen shake,
  sleep on hit, more bass, slow motion and others) is [S], from course slides:
  https://medienwissenschaft.uni-bayreuth.de/wp-content/uploads/GxD-10-Game-Feel.pdf
  What he says about restraint: NOT FOUND (no transcript read).
- **A counterpoint:** Folmer Kelly, "Don't Juice It or Lose It" (GDC Europe 2014): effects that do not fit the
  thing they are on (a bouncy tween on a hard object) reduce immersion. [V]
  https://gdcvault.com/play/1020861/Don-t-Juice-It-or
- **Swink, "Game Feel".** Polish exists to convey the physical properties of objects through their motion and
  interaction: particle sprays at impacts, screen shake, squash and stretch on collision; he advises keeping
  polish to what the prototype needs. [V] https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient
  His three time thresholds are named in Pichlmair and Johansen, "Designing Game Feel. A Survey"
  (arXiv:2011.09201) [V]; the numbers (about 100 ms reads as instant, about 240 ms for one perceive, think and
  act cycle) were found only in course notes on the Model Human Processor [S]. In a primary source: NOT FOUND.
- **Sellers, "Advanced Game Design", ch. 8, "Providing Feedback"** (through the `design-lenses` skill's notes on
  the user's reading copy) [S]: feedback lands within 100 to 250 ms or loses its cause after about a second; full
  state changes are emphatic; engaged players do not read text; an effect with no meaning is read as meaning
  anyway. This is the source of rules section 9's "100 to 250 ms" and "strong effects only for full state
  changes" (SB-T01-Q25).

## 4. Studies that measured juice

| Study | Design | Result |
|---|---|---|
| Kao, "The effects of juiciness in an action RPG", Entertainment Computing 34 (2020) [V] (2x, abstract through https://api.openalex.org/works/doi:10.1016/j.entcom.2020.100359) | N = 3018, four versions of one game: None, Medium, High, Extreme | None and Extreme both gave significantly lower play time, player experience, intrinsic motivation and performance than Medium and High. The abstract gives no Medium against High comparison |
| Kao, Ballou, Gerling, Breitsohl, Deterding, CHI 2024 [V] (2x) https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d | Pre-registered, n = 1,699, 2x2 plus control, an action RPG | Amplified feedback unexpectedly reduced effectance, competence and curiosity (the authors suggest it got in the way of the sense of agency); feedback that depends on success raised all three |
| Hicks, Gerling, Dickinson, Vanden Abeele, CHI PLAY 2019 [V] (2x, abstract) https://dl.acm.org/doi/10.1145/3311350.3347171 | Two studies, 40 and 32 participants, three games | Visual embellishments raised visual appeal in every game; they affected competence only under specific circumstances |
| Juul and Begy, 2016 [V] (2x, full text) https://www.jesperjuul.net/text/juiciness.pdf | A tile-matching game, 46 students, half on a basic and half on a juicy version (longer particle effects, more sounds), 6 minutes | Nothing significant. Quality rated 3.74 juicy against 3.26 basic (p = .20); score 40,340 juicy against 49,682 basic (p = .12); ease of use 4.43 against 4.57. The authors read the lower score as redundant feedback adding cognitive load |
| Singhal and Schneider, CHI 2021 [V] https://uwaterloo.ca/haptic-experience-lab/projects/juicy-haptic-design-vibrotactile-embellishments-can-improve | A Breakout game, 38 players, vibration | Decorative vibration improved the experience against none; low and high strength barely differed |
| Prook, Janssen, Gualeni, FDG 2015 [S] | A casual game, N = 42 | Players given extra praise scored lower and rated the game no differently |

The one tile-matching study is small and found nothing significant; the large studies are on action games. That
the middle amount wins in a tap puzzle too is [I].

## 5. Motion timing guidance

- **Material Design 3** [V] https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration :
  standard motion 300 ms; something entering 250 ms (decelerating), leaving 200 ms (accelerating); emphasized
  500, 400 and 200 ms. Small areas get short durations (200 ms in its example), large ones long (500 ms). Exits
  are shorter than entries. The page says the system is no longer maintained (Material is moving to springs).
- **Apple Human Interface Guidelines, Motion** [V]
  https://developer.apple.com/design/human-interface-guidelines/motion : no numbers. Add motion with a purpose;
  keep feedback animations brief and precise; let people cancel motion and do not make them wait for it; avoid
  motion on interactions that happen often (written for apps); never make motion the only carrier of
  information; 30 to 60 frames a second in games.
- **Disney's twelve principles as the stated core of game feedback:** NOT FOUND in a high-trust source. Squash
  and stretch is in Swink's list and in the Jonasson and Purho demo. [V]

## 6. Genre and publisher practice

- **No published teardown describes the win sequence, the near-fail warning or the fail presentation of a jam or
  sort puzzle** (Bus Jam, Color Block Jam, Pixel Flow, Block Jam 3D, Hexa Sort). NOT FOUND. The two
  Deconstructor of Fun pieces on the genre speak of fast readability, a short feedback loop and each move visibly
  taking the object apart. [V] https://www.deconstructoroffun.com/blog/2026/2/6/sort-puzzles-how-a-new-subgenre-is-born
  and https://www.deconstructoroffun.com/blog/the-screw-puzzle-gold-rush
- **Supersonic on two hybrid puzzles** [V] https://supersonic.com/?p=106545 : vibration and a sharp sound with a
  physical movement on each action; buttons animate, every tap is confirmed at once; hint animations point at
  boosters; partial completions are celebrated; the object visibly comes apart, which shows progress.
- **MondayOFF's publishing team** [V] https://mondayoff.me/How-ToHC/5 : rewards named are end-of-level sequences,
  reward text, special effects, sound, collected objects stacking or growing; examples are confetti, coins and
  "Well Done!" text. It warns that these can overwhelm the player or cover important events, and says to start
  simple.
- **Royal Match (a match-3, the nearest sourced model):** rewards after a win appear in sequence; the King's face
  reacts to the moves left; the fail screen shows a sad King. [V] https://naavik.co/deep-dives/royal-match/
  Animations are short, with debris enough to satisfy without overwhelming; slow animation sequences are named a
  major frustration; no loading between retries. [V]
  https://www.deconstructoroffun.com/blog/2021/3/21/royal-match-the-new-king-from-turkey
  The win celebration runs a few seconds and a tap skips it. [V]
  https://www.gamigion.com/royal-match-has-a-clever-trick-for-creating-coin-demand/
- **Homa** on prototypes needing visual and haptic feedback and confetti early: [S] only (the pages did not open).
  Five hybrid-casual publishers naming techniques: NOT FOUND.

## 7. Reward presentation

- **Dubrofsky on Empires & Allies (2012)** [V] (2x)
  https://www.gamedeveloper.com/design/clicking-and-rewards-in-empires-and-allies : a clicked reward shows
  particles briefly with a sound, moves to its counter in the top bar, and a "+N" text rises and fades in the
  counter's colour. Each time the bonus meter fills, the sound plays at a higher pitch. The counter pulsing about
  30% larger over about a quarter of a second is described for a reward that expires and drifts in by itself
  (the first read had it for every reward: corrected by the second). Takeaway: many forms of instant feedback on
  the core interaction.
- **Wordless rewards with a source:** a rising pitch on repeated success (Dubrofsky), a character's face changing
  (Naavik), a celebration of a partial completion (Supersonic), particles and a counter pulse (Dubrofsky).
- NOT FOUND: a high-trust source on why star reveals and count-ups work, or their timing.

## 8. Haptics guidance (for SB-T09)

- **Android, Haptics design principles** [V] (2x)
  https://developer.android.com/develop/ui/views/haptics/haptics-principles : "less is more"; too much vibration
  annoys, numbs and leads users to switch haptics off; very frequent events get very subtle haptics, important
  ones stronger; given a buzzy haptic or none for touch feedback, choose none; a keyclick lasts 10 to 20 ms;
  design haptics with the visuals and the sound, since out of sync feels broken.
- **Apple, Playing haptics** [V] https://developer.apple.com/design/human-interface-guidelines/playing-haptics :
  one pattern per cause (never the fail pattern for a win); match the haptic to the animation and the sound;
  avoid overuse; make haptics optional. (The web has no vibration on iOS: `docs/research/iphone-web.md`.)

## 9. Accessibility of motion

- **WCAG 2.3.3 Animation from Interactions, Level AAA** [V] (2x)
  https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html : motion animation triggered by
  interaction can be disabled unless it is essential. The harm named: dizziness, nausea and headaches (vestibular
  disorders). Sufficient techniques: the `prefers-reduced-motion` query in CSS (C39) or JavaScript (SCR40), or a
  setting.
- **WCAG 2.3.1 Three Flashes, Level A** [V]
  https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html : no more than three flashes
  in any one second unless small or dim (below the thresholds).
- **`prefers-reduced-motion`** [V] (2x) https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion :
  reports `no-preference` or `reduce` from the device's setting (iOS: Settings, Accessibility, Motion); available
  across browsers since January 2020. Versions per browser (Safari 10.1 with iOS Safari, Chrome 74 with Chrome on
  Android) are from MDN's compatibility data, read once.
- **Xbox Accessibility Guideline 117** [V]
  https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117 : avoid camera shake or
  give an option to turn it off.
- **Game Accessibility Guidelines** [V] https://gameaccessibilityguidelines.com : avoid flicker (more than three
  flashes a second over a quarter of the screen); an option to hide background movement (Intermediate).
- **WCAG 2.2.2 Pause, Stop, Hide** [V] https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html : motion
  that starts by itself, lasts over 5 s and sits beside other content needs a way to pause or hide it, unless
  essential.

## 10. What follows for the game

All [I], for the ticket's question round; none is a decision.

1. **Aim for the middle.** The largest study has no juice and extreme juice both losing to medium and high
   (section 4). The game today sits near "none" on its most repeated action, so the gain is real; the ceiling is
   real too.
2. **Feedback must follow the player's own success.** Amplifying everything lowered the sense of competence;
   feedback tied to success raised it (CHI 2024). So the strong answers go to a wanted dish served, an order
   completed and a win, and a plate parked in the tray gets a small one.
3. **The most frequent action gets the lightest touch.** The tap happens hundreds of times a session; both phone
   makers' guidance and Sellers put weight on full state changes. A tap answers in under 100 ms with something
   small; the order complete and the win carry the show.
4. **Nothing may cover the board.** The belt is the puzzle; a burst that hides a plate's colour breaks pillar 1
   (MondayOFF's warning, Juul and Begy's lower scores).
5. **Motion should fit the material** (Kelly): paper stickers and ceramic plates, so a quick pop and settle, not
   a long jelly wobble.
6. **Particles and plain tints are the cheap tools; filters are not** (section 2). Glows and shadows are drawn as
   images. Every effect's cost is measured on the phone, since it already runs warm.
7. **Reduced motion** is one query in the browser, and camera shake is the effect the guidelines single out.
8. **The win can show its rewards in sequence and must be skippable by a tap** (Royal Match; Apple).

## Known gaps

- Swink's timing numbers and Sellers' 100 to 250 ms rest on secondary notes, not on the books opened here.
- No genre teardown of the win, warning or fail presentation; Royal Match stands in.
- No timing numbers for star reveals or count-ups from a high-trust source.
- No phone figures for particle counts or filter cost; they have to be measured in the ticket.
- The on-stage order of both talks and Nijman's words on restraint (the videos were not watched).
- The full texts of Kao 2020 and Hicks 2019 (what each juice level contained) were not read, only the abstracts.
- Whether the medium amount wins in a tap puzzle, as it did in an action RPG: no study found.
