# SB-T15 round 3: the new plates and the frame rate on the phone (~15 min)

**Why.** The plates are now coloured all over, with the dish in the middle, so the colour shows at a glance. In
round 2 the phone held almost 60 frames a second but dropped about one frame a second, and only while you were
tapping: the stretches where nobody touched the screen ran at a clean 60. The PC could not reproduce that, so the
page now notes, for every dropped frame, whether a touch came just before it and whether the game's own work was slow.
This round gets those numbers from the phone and checks that the new plates read in the heat of play. The page sends
its own numbers; you bring back only what you see and feel.

**Where to start.** The PC is on and the chat's preview server runs (port **4174**, the build of the chat's last
commit). iPhone 13 on the home Wi-Fi, cool. Close the other Chrome tabs. The line at the bottom left should say
`sent N` after each level.

| Row | Where | Bring back |
|---|---|---|
| R1 | In Chrome open a **new Incognito tab** (a first visit), type `192.168.10.18:4174/?round=t15r3` and play level 1 to level 15 with Next, as in round 2 | Smooth, or any stutter? If you felt one, did it come right as you tapped? |
| R2 | [Level 12](http://192.168.10.18:4174/?level=12&round=t15r3): put the phone down and **touch nothing for 20 seconds** (the level may fail; that is fine), then Retry and play about a minute | Nothing to bring back unless something looked odd (the page compares the still part with the tapping part) |
| R3 | [Level 16](http://192.168.10.18:4174/?level=16&round=t15r3), all six dishes; play about a minute | At a glance, in the rush: could you tell the six dishes apart, and match each order bubble to its plate? |
| R4 | Right after R3 (about 15 minutes of play in all), hold the phone | The phone's heat: cool, warm or hot |
| R5 | [Home](http://192.168.10.18:4174/?round=t15r3) in a normal tab, then Collection | Do the plates look right there (the dishes you have not met show a pale outline on a dark plate)? |
| R6 | Anywhere | Anything odd |

Reply in one line, for example: `R1 smooth · R2 done · R3 told apart, matched fine · R4 cool · R5 fine · R6 none`.

**Automatic (done before the round).** `npm run build`, `node tools/play_check.mjs` on the preview build (every
screen, no errors, no placeholder drawn). The numbers come from the files the page sends to `docs/sessions/events/`,
read with `python tools/fps_read.py <file>`: SB-T04's bar (average at least 58, no second under 50), and per window the
long frames near a touch, the long frames with a slow step of the game's own, the longest touch handling and step.

## Results

none yet
