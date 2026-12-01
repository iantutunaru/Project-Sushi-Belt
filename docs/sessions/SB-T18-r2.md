# SB-T18 round 2: the frame stalls after the fix (~14 min)

**Why.** Round 1 showed what made the phone drop frames: every time anything happened on the board (a tap, a plate
landing, the chef setting a plate down) the game drew every order bubble again from nothing, and on the phone that
took longer than one screen refresh. Now the bubbles are drawn once when a level opens and only switched after that;
the same for the count on the door and the belt meter in the top bar. They should look exactly as before. This round
measures a whole first visit against the frame-rate bar (average at least 58, no second under 50) and repeats round
1's level 12 with its still part, so the same level can be compared before and after. The page sends the numbers; you
bring back only what you see and feel.

**Where to start.** The PC is on and this chat's preview server runs on port **4175** (the one this chat started and
checked with the fix; use 4175 only, the older servers on 4173 and 4174 put the numbers in the wrong folder). iPhone 13 on the home Wi-Fi, cool. Close the
other Chrome tabs. Read-only round: nothing is changed on the phone.

**Check before R1 and before R3.** The small line at the bottom left must read `t18r2 · L<level> · ...` and, within
about 15 seconds of the page opening, end in `frames N`; N grows every 10 seconds. If the line is missing or `frames`
never appears, stop and say so.

| Row | Where | Bring back |
|---|---|---|
| R1 | In Chrome open a **new Incognito tab** (a first visit), type `192.168.10.18:4175/?round=t18r2` and play level 1 to level 15 with Next (about 10 minutes; a failed level: Retry) | Smooth, or any stutter? If you felt one, did it come right as you tapped, or at another moment (which)? |
| R2 | During R1, look at the order bubbles over the customers, the count on the door (`+N`) and the belt meter in the top bar | Did they look right all the time (the dishes in the bubbles, the ticks on delivered dishes, the count, the meter filling and turning red)? If not, what and on which level |
| R3 | [Level 12](http://192.168.10.18:4175/?level=12&round=t18r2): tap one plate to start the level, then put the phone down and **touch nothing until the level fails** (about 25 seconds; the Fail panel comes up), then Retry and play the level to its end | Nothing, unless something looked odd |
| R4 | Right after R3, hold the phone | The phone's heat: cool, warm or hot |
| R5 | Anywhere | Anything odd |

Reply in one line, for example: `R1 smooth · R2 right · R3 done · R4 cool · R5 none`.

**Automatic (done before the round).** On the preview build of this commit (port 4175): `npm test` 118 pass,
`npm run typecheck` clean, `node tools/play_check.mjs` through every screen with no error and no placeholder, also in
a round (the frames files arrive and read). The look, measured: the opening boards of levels 12 and 7 with a tick on
every seat, shot on the build before the fix and after it (`node tools/board_shot.mjs`, `python tools/board_diff.py`):
0.07% of the pixels differ by more than 8 of 255, all of them on the edge lines of the ticks, the door's bubble and the
meter's frame; on other levels (the round check's shots of levels 1, 3, 4, 6 and 15) also on the door count's pill,
which is up to 1 design pixel wider than before (`docs/sessions/SB-T18-shots/bubbles-before-after-l12.png`: before, after, the differences in red). The
view against the rules, by the round check's own script during real-touch play (level 12 idle to the fail, Retry,
won; levels 13, 2 and 6): 188 comparisons of the bubbles, icons, ticks, the door count and the meter, 0 mismatches.
**The round check** (one run, then one more on its fixes): 4 findings, 4 fixed, and the second run found the sheet does not show the pill's difference, now said above (R3 said 20 seconds but the level
fails after about 26, so there was no Retry yet; three more frame kinds given a target; the pill named in the
look's differences; the build committed), none open. It could not tell: whether the phone reaches port 4175 (from
the PC the Wi-Fi address answers). The renders into textures, headless on one play-through: in play one (the door count's pill at a new width), the rest when
a level opens or a panel opens; before the fix 302 in the levels.

## How the numbers will be read (set before the round)

- **The bar** (`python tools/fps_read.py` on R1's events file): average at least 58 and no second under 50, for the
  whole visit and for each whole level. Round 3 of SB-T15 on the same visit: average 58.2, worst second 48.
- **The cause gone** (`python tools/frame_read.py` on the frames files, "by core event"): the frames of a tap
  (`plateSent`), a landing (`plateLanded`) and the chef's plate (`plateAdded`) no longer slow. Round 1's R2 on level
  12, as shipped: 94%, 92% and 100% of them slow (a step of 10 ms or more). Target: under 10% each. The same target
  for the frames where a bubble really changes, which round 1's test switch did not clear: an order complete
  (`orderComplete`: 90% slow as shipped, 5% with the switch), a customer leaving (`customerLeft`: 95% and 89%) and
  one sitting down (`customerSeated`: 100% and 100%).
- **Level 12 before and after** (R3 against round 1's R2 and R3): long frames a second (0.92 as shipped, 0.34 with
  the test switch), slow steps a second (1.29 and 0.47), renders into textures in the level (1450 and 198).
- **The still part** (R3, from the one tap to the fail): the frames with a core event and no touch in the last 2 s. Round 1: all 11
  slow and long.
- **What may remain, known before the round:** a long frame at a level's start and when a panel opens (the scene is
  built); about 0.17 long frames a second on a tap whose step is fast (round 1's R3: the time is outside the game's
  step, and a touch's handling took at most 3 ms). If these are all that is left and the bar is met, the ticket
  closes with them recorded for SB-T16 and SB-T11.

## Results

Round played 2026-12-01 on the iPhone 13 (iOS Chrome 158), about 17:58 to 18:11 UTC. Both loads sent their files: two
events files and two frames files (`*_t18r2_iOS-*`, R1 loaded 17-58-04, R3 18-09-37) and 18 tap files. Read with
`python tools/fps_read.py` and `python tools/frame_read.py`.

| Row | The user | The numbers |
|---|---|---|
| R1 (levels 1 to 15, a first visit) | "pretty smooth" | 671 s in levels: **average 59.9, worst second 52; every whole level meets the bar** (level averages 58.4 to 60.0, worst seconds 52 to 56). 38 frames over 34 ms, 0.06 a second (SB-T15's round 3 on the same visit: 764, about 1.25 a second; average 58.2, worst second 48). The step averages 2.8 ms (round 1: 3.9). No downward trend: minutes 1 to 9 at 59.8 to 60.0. |
| R2 (bubbles, door count, meter) | "yes, all right" | Looked right through the 15 levels. |
| R3 (level 12, still to the fail, Retry, played to the end) | "all good" | 80 s: average 59.9, worst second 54; **0.07 long frames a second** (round 1 on this level: 0.92 as shipped, 0.34 with the test switch); 11 slow steps, 0.14 a second (1.29 and 0.47); 63 renders into textures in the level (1450 and 198). **Still part:** the chef's plate (`plateAdded`) 18 frames, step 4.0 ms on average, 9 ms at most, none slow (round 1: all 11 slow and long). |
| R4 | "warm" | The phone warm after about 13 minutes (round 1: cool after about 8; SB-T15's round 3: a bit warm after 10). |
| R5 | "all good" | Nothing odd. |

**What it settles, by the reading rules above.**

- **The bar is met** on a whole first visit and on every level: average 59.9, no second under 52.
- **The cause is gone.** Slow steps (10 ms or more) by game event in R1: a tap (`plateSent`) 6 of 514 (1%), a landing
  (`plateLanded`) 0 of 513, the chef's plate (`plateAdded`) 0 of 239, an order complete (`orderComplete`) 0 of 225.
  The 1275 frames with a game event and no render into a texture: step 2.8 ms on average, 11 ms at most, none long.
- **Target missed on two events, without dropped frames:** a customer leaving (`customerLeft`) 33 of 207 slow (16%)
  and one sitting down (`customerSeated`) 33 of 184 (18%), against the target of under 10%; their steps average 5.7
  and 6.1 ms, 20 ms at most, and 2 of them are long frames in the whole visit. These are the frames where the count on
  the door changes: its text is drawn again and its pill is baked at a width not seen yet in the level (91 frames with
  1 to 4 renders into a texture, step 8.4 ms on average, 36% slow).
- **What is left of the long frames** (36 logged in R1's levels): 16 where a level opens (step 82 ms on average: the
  scene is built), 16 where the Win panel opens (43 ms), 2 on the door count, 2 with no slow step. The long frames on
  a tap with a fast step, open after round 1 (9 of 35 taps in its R3), are gone with the cause: 1 long frame in 514
  taps.
- **Still not known:** why the phone runs plain script that slowly (number loop 79 and 87 ms; the PC 3.3 to 8.6 ms).
  One touch took 39 ms to handle in R1 (the longest of 1006; in R3 7 ms of 78); not looked into.
