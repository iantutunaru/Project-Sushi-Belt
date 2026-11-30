# SB-T06 round 3: no more waiting for the chef (~4 min)

**Why.** In round 2 you were still left waiting with nothing to send, and the kitchen felt a bit slow. Now the chef
hurries when the belt runs low: with fewer than 4 plates on the belt, the next plate comes within 0.6 s
(SB-T06-Q16). The level has 24 customers so it keeps its length; the top bar shows 9 faces and a "+N" count for the
rest.

**Where to start.** The preview server runs on the PC (port 4173, rebuilt). On the iPhone, in **Chrome**, open
`http://192.168.10.18:4173/`.

## Rows

| Row | Where | What to do | What to bring back |
|---|---|---|---|
| R1 | iPhone Chrome | Play the level to the end, trying to win, as fast as you can. | Won or lost; roughly how long; were you ever left waiting with no plate to send? |
| R2 | iPhone Chrome | The feel of the kitchen now. | Too slow / right / too fast |
| R3 | iPhone Chrome | Look at the top bar during play. | Are the faces and the "+N" count readable, and do they go down as customers sit? |
| R4 | Any | Anything odd. | Free text |

Reply in one line, e.g. `R1 won ~35 s, no waiting · R2 right · R3 yes · R4 none`.

## Automatic (done)

- `npm test`: 30 tests pass (the catch-up: a plate within 0.6 s on a low belt, never faster on a fuller one).
- `node tools/play_check.mjs` on the production build: pause and tap, win (greedy bot 21.3 s game time) and Play
  again, overflow fail at 21.1 s and Retry all pass.
- Bot in tests: instant reaction wins in 21.4 s; 1 s reaction wins in 37.4 s.

## Results

The user's replies (2026-11-30): R1 won, "quite fast, but felt natural" (pass, no waiting) · R2 kitchen right; "it's
impossible to lose at the moment if you press every dish as they are all needed. However, it's probably the right
fill for the tutorial level" (pass; with 3 dishes every plate is wanted sooner or later, so tapping everything
cannot lose; a note for SB-T07, whose table, surplus and blockers make later levels losable) · R3 faces and "+N"
read well (pass) · R4 nothing else.
