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

## Results

(filled in after the round)
