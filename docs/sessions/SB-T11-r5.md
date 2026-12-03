# SB-T11 round 5: the Shop, the Collection and Settings (~2 min)

**Why.** Round 4 confirmed the fix (the game drawn without the browser's smoothing) on level 9, the Fail and Win
panels, the mock ad and Home. The Shop, the Collection and Settings were not opened in rounds 3 and 4 (the user: "Looked
at Home only"; the files hold no Shop opening). This round looks at those three screens on the shipped build, the last
screens not yet seen with the fix. The fix's fourth round (SB-T11-Q10), past the cap of three: the user chose it (the answer
"Looked at Home only" to the offer of this round); a look only, nothing measured against a bar or changed.

**Where to start.** The PC is on with this chat's server running: the game on port **4173** (the production build of
commit ede3056). iPhone on the home Wi-Fi, in **Chrome**. The small line at the bottom left of the game reads
`t11r5 · L1 · ...`. Read-only: nothing is bought or changed.

| Row | Where | Bring back |
|---|---|---|
| R1 | Open [the link](http://192.168.10.18:4173/?round=t11r5) (`192.168.10.18:4173/?round=t11r5`). If a level opens instead of Home, tap the round **Pause** button at the top left, then **Home**. On Home tap **Shop** (bottom bar): look at the four pack rows, their prices and the small text; stay about five seconds; close it with the red **×** | The Shop: jagged edges, stair-step lines or anything less sharp than usual, no or where? |
| R2 | Tap **Collection** (bottom bar): look at the **Dishes** tab, then tap the **Decor** tab and look; close it with the red **×** | The Collection: jagged or less sharp, no or where? |
| R3 | Tap the **gear** at the top left (Settings): look at the four switches and **Reset progress** (do not tap it); close it. Count slowly to ten before leaving the page | Settings: jagged or less sharp, no or where? |
| R4 | Anywhere | Anything odd? |

Reply in one line, for example: `R1 no · R2 no · R3 no · R4 none`.

**Automatic (done before the round).** On the production build of commit ede3056 (`dist/`, port 4173):
- **The round's path, headless at iPhone size (390 x 844 at 3x), a scratch script with real touches, round name
  `t11dry5` (its files removed after):** a fresh profile opens level 1 (smoothing off); Pause shows **Resume**,
  **Restart** and **Home**; Home leads to the Shop, the Collection with its **Dishes** and **Decor** tabs, and Settings,
  each opened and closed by its own button; no page error.
- **How R1 is shown done:** opening the Shop logs `shop_open`, and the page sends its event log within a second of each
  event. Passing case: the headless walk's events file holds a `shop_open`. Failing case: round 4's two files hold none,
  the Shop not having been opened. The frames file (sent every 10 s) gives the frame rate on Home and its panels, as
  one mixed figure.
- **Round check (round-checker), run 1** (about 95k tokens, 7 min; the rows walked headless from a save like the
  phone's: level 3, a lantern and the wave print placed): no finding. It confirmed ede3056 changes nothing a normal run
  draws (a `label` read for the `?test` hook, comments), the status line `t11r5 · L1`, that the phone's load opens Home
  (round 4's pages set no level to resume) with the Pause path working too, every screen and its close button, smoothing
  off, no page error, and `shop_open` in its own events file against none in round 4's. Cannot tell: how the screens look
  on the iPhone (the round's question); R2 and R3 done, since the Collection and Settings log nothing. Its note outside
  the round (the session notes said events go out only when a play ends) fixed in `docs/sessions.md`.
- `node tools/play_check.mjs` on this build, A and B: every check true, 35 events, no page error (chat 3, after the
  fresh read's fixes); `npm run typecheck` clean, `npm test` 137 passed.

## Results

The user's reply (2026-12-03): `R1 no · R2 no · R3 no · R4 none`. All rows pass. One page load reached the PC
(`docs/sessions/events/2026-12-03T09-39-02_t11r5_*`, iPhone 13, iOS Chrome 158; the frames file's first line: 3x,
canvas 1170 x 2025, smoothing 0):

- **R1 shown done:** `shop_open` at 09:39:18.
- **R1 to R3:** nothing jagged or less sharp in the Shop, the Collection's two tabs or Settings. With round 4, every
  screen of the game has now been looked at on the shipped build (SB-T11-Q10 confirmed).
- **Frame rate on Home and its panels** (one mixed figure, 70 s): average 59.8; every second 59 to 61 except two at 51,
  the page's first second and the second the Shop opened (09:39:18, a frame of 153 ms: the panel built on the tap,
  SB-T11-Q9, recorded and left).
- **R4:** nothing odd.
