# SB-T04 round 1: frame rate, load time and sound on the iPhone (~20 min)

**Why.** Before any game code, we compare the two libraries the game could be built on (PixiJS and Phaser) on your
iPhone 13. Both pages show the same test scene: 12 plates looping on a belt, floating dots, and a plate flies to a
customer when you tap it. A small panel at the top measures everything by itself. **"Send results to PC"** saves the
numbers on the PC, so you don't need to read anything out except what's asked below.

**Where to start.**
- The iPhone is on the same Wi-Fi as the PC.
- Low Power Mode is off (Settings > Battery). The ringer switch is on and the volume is about half.
- The PC is on with the test servers running (I started them).
- If a page doesn't open, Windows may be blocking Node.js. Tell me, and don't change firewall settings yourself.

**How each scene run goes.** Open the address and don't touch anything for 3 seconds. Then tap one plate (the loop
sound starts) and 4 or 5 more plates over the next half minute. The top line counts `30 s run: n/30 s`; when it
shows `30 s: avg ...`, tap **heard loop** until it says yes or no, then tap **Send results to PC** and wait for
`saved: ...`. If a "Paused" screen appears, tap it; the run starts again by itself.

| Row | Where | What to bring back |
|---|---|---|
| R1 | iPhone Settings > General > About | The **iOS Version** line (e.g. 27.1). |
| R2 | **Safari**, a new **Private** tab: `http://192.168.10.18:4173/spikes/pixi/`. One run, Send. Then close the tab, open a new Private tab with the same address, a second run, Send. | The `avg` number from the top line, for both runs. |
| R3 | Safari Private tab: `http://192.168.10.18:4173/spikes/phaser/`. Two runs, as in R2. | Both `avg` numbers. |
| R4 | **Chrome**, a new **Incognito** tab (... > New Incognito Tab): `http://192.168.10.18:4173/spikes/pixi/`. Two runs. | Both `avg` numbers. |
| R5 | Chrome Incognito: `http://192.168.10.18:4173/spikes/phaser/`. Two runs. | Both `avg` numbers. |
| R6 | Safari, normal tab, the **dev server**: `http://192.168.10.18:5173/spikes/pixi/`, one run, Send; then `http://192.168.10.18:5173/spikes/phaser/`, one run, Send. | `saved` shown for both (yes or no). |
| R7 | Safari, `http://192.168.10.18:4173/spikes/pixi/`: tap **Vibrate**, then tap the **switch** next to it twice. Set **felt vibrate** and **felt switch** to yes or no. Send. | Did you feel anything from either? |
| R8 | **On the PC**, in your usual browser: `http://localhost:4173/spikes/pixi/` and then `http://localhost:4173/spikes/phaser/`, one run each, Send. | Your browser's name, and anything odd in any row (stutter, blur, sound glitches, a page that never loaded). |

**Reply in one line**, e.g. `R1 27.1 · R2 59.8 59.9 · R3 ... · R7 none · R8 Chrome, nothing odd`.

## Automatic (done)

- `npx tsc --noEmit`: clean (TypeScript 7.0.2). `npx vite build`: built (Vite 8.4.0).
- `node tools/build_size.mjs`: gzip to first frame, PixiJS 0.110 MB plus the renderer chunks it loads; Phaser 0.382 MB
  (full table in the ticket).
- `node tools/spike_timing.mjs` (headless Chrome on the PC, phone-sized view): first frame PixiJS about 400 ms,
  Phaser about 350 ms (production build).
- In the built-in browser: tap, flight, pause on blur and scroll-out, resume on a tap, and Send all tried.

## Results (2026-11-30, from the user's reply, 11 screenshots and 14 files in `spikes/results/`)

The user sent screenshots instead of the one-line reply. No 30 s run finished before a screenshot or a Send, and no
plate was tapped (`tap1` is empty in every file), so **no frame rate result yet**. Safari was not used.

| Row | Came back | Settles | Still unknown |
|---|---|---|---|
| R1 | "27.2.1" | iOS 27.2.1 on the iPhone 13 | |
| R2, R3 | not done (no Safari screenshots or files) | | Safari numbers |
| R4 | Chrome 158.0.8127.35 Incognito, production, screenshots only: PixiJS first frame 1154 ms (first load), 349 ms (second); 61 fps shown at load | load works over Wi-Fi | 30 s run |
| R5 | same, Phaser: first frame 218 ms, 732 ms; 61 and 56 fps shown at load | | 30 s run |
| R6 | dev server in **Chrome** (not Safari), sent: PixiJS first frame 717, 574, 527, 598 ms; Phaser 1187, 1106, 1193 ms | dev pages load on the phone; Phaser's dev page is about 0.6 s slower (its unminified 7 MB file) | |
| R7 | iOS Chrome: `navigator.vibrate` missing (PixiJS page; the Phaser page's "present" was wrong, see below); switch toggled 5 times; **felt vibrate: yes** | no vibrate API on iOS Chrome | which one was felt: with no vibrate API, likely the switch; asked again in r3 |
| R8 | PC: desktop Chrome 158, sent: PixiJS first frame 95, 529, 222 ms; Phaser 118, 340, 142 ms; 170 fps (170 Hz screen); audio stays `suspended` until a click | PC row for load | |

Facts learned:
- On iOS Chrome 158, both libraries' AudioContext reports **`interrupted`** before any tap, not `suspended`. [V] all
  7 phone files
- Chrome's page area on the iPhone 13 is 390x675 CSS px (screen 390x844). [V] `viewport` in the files
- Phaser assigns `navigator.vibrate = navigator.vibrate || navigator.webkitVibrate || ...` at boot
  (`node_modules/phaser/src/device/Features.js:170`), so `'vibrate' in navigator` turns true with an undefined
  value. [V] The panel now tests `typeof navigator.vibrate === 'function'`.

Changes after this round: the panel sends its results by itself when a 30 s run finishes (`SENT (auto)` on the top
line), and the vibrate check is fixed. The missing rows go to round 3 (`SB-T04-r3.md`).
