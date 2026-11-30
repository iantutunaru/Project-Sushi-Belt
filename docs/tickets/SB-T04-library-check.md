# SB-T04 Phone library check: PixiJS against Phaser on the iPhone 13

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** SB-T01, SB-T02 (the iPhone facts). Runs beside SB-T03 (separate files). **Settles:** the rendering
library, picked by the user from measured numbers; the project's build setup is chosen with it.

## Goal

Build the same small test scene in PixiJS and in Phaser (current stable versions, read from npm at the start), and
measure both on the user's iPhone 13 in Safari and Chrome (SB-T01-Q30). The brief sets the bar: loads in about
15 s or less on a mid-range phone, steady frame rate in portrait (criterion 5), playable within about 3 s
(criterion 13), total download under about 5 MB (criterion 14), pauses and mutes when hidden (criterion 12).

## Done when

1. **Test scene, the same in both** under `spikes/pixi/` and `spikes/phaser/` (TypeScript, one bundler for both):
   a portrait stadium belt with 12 plates looping, 30 particles, tap a plate to fly it in an arc to a target, a
   looping sound, the Page Visibility API pausing the loop and muting the sound. Placeholder shapes only.
2. **Measured on the phone** over the local network from the dev machine (the PC's LAN address), and again as a
   production build: cold load time to first frame and to first tap accepted, frame rate in portrait over 30 s
   (an on-screen counter that only the spike shows), gzipped and raw download size of the production build, pause
   and mute when the tab is switched and when the page sits in an iframe that is scrolled out or hidden, and whether
   vibration works (per SB-T02's iPhone facts). Each number in a table with how it was taken. Also run the list
   "To measure on the phone in SB-T04" in `docs/research/iphone-web.md` (iOS and browser versions first: the phone
   may be on iOS 27; audio unlock gesture, ringer switch, events after lock and app switch). Size target: under 3 MB
   on the wire to the first level, under 5 MB in total (SB-T02-Q3, `docs/research/portal-size.md`).
3. **The PC browser** gets the same table for reference.
4. **Pick to the user** with the numbers and a recommendation; the user picks. Logged as `SB-T04-Qn`, and as an
   `SB-Qnn` line, since the library holds project-wide.
5. **Close** by the ticket rules; the spike folders stay as measured evidence or are removed, as the user decides.

## User steps

- Open the test pages on the iPhone 13 (Safari, then Chrome) and read out or screenshot the numbers.
- Pick the library.

## Decisions

| Id | Decision |
|---|---|

## Run log

## Handoff
