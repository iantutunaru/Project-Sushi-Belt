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

## Run log

## Handoff
