# Research: CC0 audio sources

For SB-T02, 2026-11-30.

Labels: [V] verified in the text read, [S] search snippet only, [I] inference, [C] sources conflict, NOT FOUND.
Pages were read with WebFetch, which returns a model summary of the page, not the raw text: here [V] means
"verified on the fetched page". OpenGameArt.org and zapsplat.com refused the fetch (HTTP 403), so everything
about them is [S]. Nothing was downloaded.

**Done means:** 3 to 5 sources checked for CC0 audio, each with its licence read on its own page, 2 to 5 example
items that suit the setting, formats, and the attribution rule; plus a list of the checked sources that are not CC0.
Result: 3 CC0 sources (Kenney, Freesound with a filter, OpenGameArt with a filter); 4 checked sources are not CC0.

## 1. Kenney.nl (CC0 site-wide)

- Licence: the support page says all asset-page game assets are "public domain licensed (CC0)" and usable in
  commercial projects [V] https://kenney.nl/support
- Attribution: "Attribution is not required." [V] https://kenney.nl/support. The page does not mention
  redistribution; CC0 itself places no limit on it [I].
- Catch: do not use the Kenney logo on its own [V] https://kenney.nl/support
- 10 audio packs are listed [V] https://kenney.nl/assets/category:Audio
- Examples (each pack page shows "Creative Commons CC0"):
  - Interface Sounds, 100 files, tags interface, click, button (UI taps) [V] https://kenney.nl/assets/interface-sounds
  - Music Jingles, 85 files, tags music, jingle (win and fail stings) [V] https://kenney.nl/assets/music-jingles
  - Casino Audio, 50 files, tags foley, casino, card, dice, chip (chip clinks; no coin tag) [V] https://kenney.nl/assets/casino-audio
  - RPG Audio, 50 files, tags foley, rpg, footstep, weapon [V] https://kenney.nl/assets/rpg-audio; its OpenGameArt
    copy is tagged coin and knife [S] https://opengameart.org/content/50-rpg-sound-effects
  - UI Audio and Impact Sounds are also listed [V] https://kenney.nl/assets/category:Audio
- Formats: the pack pages do not state a format [V] https://kenney.nl/assets/interface-sounds. The OpenGameArt copy
  of Interface Sounds lists 100 OGG files [S] https://opengameart.org/content/interface-sounds. A community GitHub
  port converted them from Ogg Vorbis to WAV, under CC0 1.0 [V] https://github.com/Calinou/kenney-interface-sounds
- Fit: strong for UI, coins and jingles; no Japanese instruments or kitchen sounds seen in the pack list [V]
  https://kenney.nl/assets/category:Audio

## 2. Freesound.org (per-sound licence; filter to CC0)

- Licence: each sound carries its own licence, chosen from CC0, CC-BY and CC-BY-NC [V] https://freesound.org/help/faq/
- Catch: BY needs a credit and BY-NC forbids earning money with the work [V] https://freesound.org/help/faq/. The
  FAQ's "Free Cultural Works" filter includes CC-BY, so it is not a CC0 filter [V] https://freesound.org/help/faq/
- How to filter to CC0: add `&f=license:"Creative Commons 0"` to the search URL; the page then shows that filter
  as active with a "Remove this filter" link [V] https://freesound.org/search/?q=koto&f=license:%22Creative+Commons+0%22
- Still check each item page: the search results do not show a licence per result [V] (same URL).
- CC0 result counts on 2026-11-30: koto 90, shakuhachi 130, taiko 74, sizzle 444, plate clink 30, coin 1,774 [V]
  (search URLs as above, with `q=` changed).
- Examples (licence read on the item page, each "Creative Commons 0"):
  - Koto Hit, mp3, 3.7 s; made with the DSK Asian DreamZ plugin [V] https://freesound.org/people/Mondschein90/sounds/175672/
  - shakuhachi blow 22, wav, 8.2 s [V] https://freesound.org/people/PhonosUPF/sounds/500763/
  - Taiko Drumloop 003 (120 bpm), wav, 10 s loop [V] https://freesound.org/people/Xinematix/sounds/491279/
  - Bacon sizzling, wav, 17.7 s [V] https://freesound.org/people/nayahnaidoo/sounds/656041/
  - restaurant breakfast ambience, wav 16-bit 44.1 kHz stereo, 61.6 s [V] https://freesound.org/people/MaximumROC/sounds/431736/
  - Coin_C_07, wav, 0.29 s [V] https://freesound.org/people/cabled_mess/sounds/350875/
- Item pages say you "can copy, modify, distribute and perform the sound", commercially, without asking [V]
  https://freesound.org/people/nayahnaidoo/sounds/656041/
- Formats: whatever the uploader sent; seen mp3, wav and m4a [V] (item pages above;
  https://freesound.org/search/?q=sizzle&f=license:%22Creative+Commons+0%22). Conversion to ogg would be our job [I].
- Provenance risk: some "CC0" uploads are renders of commercial sample plugins (Koto Hit names one). Whether the
  uploader had the right to dedicate them is unknown; prefer field recordings [I].

## 3. OpenGameArt.org (per-asset licence; filter to CC0)

- Licence: allowed licences include CC0, CC-BY, OGA-BY, CC-BY-SA and GPL, and the terms depend on each work's
  licence [S] https://opengameart.org/content/faq. For CC0 work, a link back to the source is appreciated, not
  required [S] https://opengameart.org/content/faq
- Catch: every asset has its own licence; Japanese-sounding tracks found under CC-BY 4.0 include Kawarayu and
  Samurai [S] https://lpc.opengameart.org/content/kawarayu , https://opengameart.org/content/samurai
- How to filter: the advanced search has a licence filter (`art-search-advanced`, licence CC0); the fetch was refused,
  so the filter's working was not checked [S] (HTTP 403 on https://opengameart.org/art-search-advanced).
- Examples. The item pages were later read by the coordinating chat in the built-in browser (page text, not a
  summary, 2026-11-30); each shows "License(s): CC0":
  - Oriental Somber (Tozan, 2023): "Simple tune Melody with Koto, Shamisen, and Sakuhachi", notice "(CC0)
    Attribution Optional"; files .mid and .ogg (1.4 MB) [V] https://opengameart.org/content/oriental-somber
  - Jaoan: koto track; Jaoan.ogg (677.7 KB) and .mid [V] https://opengameart.org/content/jaoan
  - Boss_Koto: boss_koto.mp3 (4.1 MB) [V] https://opengameart.org/content/bosskoto
  - Treacherous Path Loop: the_treacherous_path_in_game.ogg (224.3 KB) [V] https://opengameart.org/content/treacherous-path-loop
  - Coin Splash: coinsplash.ogg (8.4 KB) [V] https://opengameart.org/content/coin-splash ; 512 Sound Effects (8-bit
    style): CC0, one zip (20.6 MB) [V] https://opengameart.org/content/512-sound-effects-8-bit-style
  - Kenney's Interface Sounds and 50 RPG sound effects are mirrored here, both CC0 [V]
    https://opengameart.org/content/interface-sounds , https://opengameart.org/content/50-rpg-sound-effects
- Formats: per asset; seen ogg, mp3, mid, zip [V] (item pages above)
- No restaurant, sushi or knife-chop sound effects turned up in one search [S] (search 2026-11-30).

## Not CC0 (checked)

- **Pixabay:** own Content License, not CC0, except items published before 9 January 2019 that are CC0 [V]
  https://pixabay.com/service/terms/. No attribution needed [V] https://pixabay.com/service/license-summary/.
  Bans distributing content "on a Standalone basis", i.e. in "substantially the same form" as on the site [V]
  https://pixabay.com/service/license-summary/. The terms do not mention public repos [V]
  https://pixabay.com/service/terms/; raw files in a public repo would likely count as standalone distribution [I].
- **Sonniss GDC bundle:** custom licence, no CC0; royalty-free, no attribution [V] https://sonniss.com/gdc-bundle-license.
  You "may not distribute, publish, sub-license or otherwise supply the sound effects as sound effects"; finished
  games may be shared [V] https://sonniss.com/gdc-bundle-license. Raw files in a public repo: not allowed [I].
- **ZapSplat:** Standard License, copyright kept by ZapSplat; free users must credit "ZapSplat"; no standalone
  redistribution [S] https://www.zapsplat.com/license-agreement (fetch refused, 403).
- **freepd.com:** closed; the home page says it "is now permanently closed" (2008-2025) [V] https://freepd.com/.
  It used to describe its music as Public Domain, not as CC0 [V] https://freepd.com/
- Juhani Junkala and Ovani: not checked (the 512-sounds pack credited to Junkala in the brief shows SubspaceAudio as
  author [S] https://opengameart.org/content/512-sound-effects-8-bit-style).

## Summary

| Source | Licence | Japanese instruments? | Kitchen sounds? | UI sounds? | Music loops? | Formats |
|---|---|---|---|---|---|---|
| Kenney.nl | CC0 site-wide | NOT FOUND | NOT FOUND (chip clinks only) | Yes (100 + UI Audio) | Jingles only | ogg [S] |
| Freesound (CC0 filter) | Per sound; CC0 subset | Yes (koto, shakuhachi, taiko) | Yes (sizzle, plates, ambience) | Coins yes | Some loops (taiko) | mp3, wav, m4a |
| OpenGameArt (CC0 filter) | Per asset; CC0 subset | Yes (koto, shamisen tracks) [V] | NOT FOUND | Coins, 8-bit [V] | Yes [V] | ogg, mp3, mid [V] |
| Pixabay | Own licence (CC0 pre-2019 only) | not checked | not checked | not checked | not checked | not checked |
| Sonniss GDC | Custom, no raw redistribution | not checked | not checked | not checked | n/a | not checked |

## Known gaps

- OpenGameArt: the helper's fetches got 403; the six item pages above were then read in a browser [V]. The FAQ,
  the CC-BY items and the search filter remain [S].
- Kenney formats come from an OpenGameArt snippet, not Kenney's own page; the download zip was not opened.
- Freesound: whether a download needs a login was not checked; the kitchen list lacks knife chop, door chime,
  bell and conveyor hum examples (not searched).
- Japanese-style CC0 music: three koto tracks verified on OpenGameArt [V]; whether each loops cleanly is unheard.
- Juhani Junkala and Ovani licences not checked; ZapSplat read only from snippets.
- Provenance of plugin-rendered Freesound uploads is unknown.

## SB-T09 additions (2026-12-02)

Two helper reads for SB-T09 chat 1 (WebFetch summaries, curl of page HTML, `npm view`, `winget show`); nothing
downloaded. These are leads until each file's licence is read on its own page before use (SB-T09's facts).

### Formats on the iPhone and how Phaser picks one

- MP3 from iOS Safari 4, AAC from iOS 4, WAV from iOS 3.2 [V] https://caniuse.com/mp3 , https://caniuse.com/aac ,
  https://caniuse.com/wav . Ogg Vorbis partial on iOS 17.4 to 18.3, full from 18.4; Opus full from 18.4 [V]
  https://caniuse.com/ogg-vorbis , https://caniuse.com/opus , https://webkit.org/blog/16574/webkit-features-in-safari-18-4/ .
  caniuse covers the `audio` element only, not `decodeAudioData` [V]; Ogg through `decodeAudioData` on iOS: NOT FOUND.
- Opus in WebM refused by `decodeAudioData` on iOS except stereo "family 0"; Opus in MP4 refused on iOS 18 (open bug,
  2026-10) [V] https://bugs.webkit.org/show_bug.cgi?id=327697
- Chrome on iOS uses WebKit, so it behaves as Safari [I].
- Gapless loops: Safari once ignored the LAME/Xing delay and padding of MP3 (0.5 s decoded as 0.552 s) while Chrome
  and Firefox trim it; marked fixed "on macOS Monterey", no iOS version given [V]
  https://bugs.webkit.org/show_bug.cgi?id=228215 . AAC "can also be gapless" if the decoder applies the priming
  (ffmpeg about 1024 frames, Apple about 2112) [V] https://github.com/WebAudio/web-audio-api/discussions/2505 .
  Whether iOS 26 trims MP3 padding, or Chrome trims AAC priming: unknown, to be heard on the phone [I].
- Phaser 4.2.1 `AudioFile.getAudioURL` takes the first URL of a key's list whose type `game.device.audio` reports;
  `Device.Audio` uses `canPlayType` (`mp3` 'mpeg', `m4a` 'x-m4a', `ogg` vorbis, `opus` ogg opus) and counts "maybe"
  as yes [V] https://raw.githubusercontent.com/phaserjs/phaser/v4.2.1/src/loader/filetypes/AudioFile.js ,
  https://raw.githubusercontent.com/phaserjs/phaser/v4.2.1/src/device/Audio.js
- Sizes [I]: 128 kbps is 16 kB a second; a 0.3 s effect about 5 to 7 kB, a 60 s stereo loop about 960 kB (720 kB at
  96 kbps), the same for MP3, AAC or Opus at one bitrate.

### Encoders on Windows

- ffmpeg through winget: `Gyan.FFmpeg` 9.1, GPL-3.0, portable zip of 264 MB (full build); `Gyan.FFmpeg.Essentials`
  9.0.2 [V] (`winget show`); every gyan.dev build is GPLv3 and has libmp3lame, libopus and libvorbis, no libfdk_aac
  [V] https://www.gyan.dev/ffmpeg/builds/ . A tool on the PC, not shipped with the game, so its GPL does not touch the
  repo [I].
- npm, no install: `@breezystack/lamejs` 1.2.7 (LGPL-3.0, released 2023-10-17), `lamejs` 1.2.1 (2021); decoders
  `@wasm-audio-decoders/ogg-vorbis` 0.1.20 (MIT, 2025-10), `ogg-opus-decoder` 1.7.5 (MIT, 2026-08);
  `wasm-media-encoders` 0.7.0 (MIT, LAME and Vorbis); `ffmpeg-static` 5.3.0 (GPL-3.0) [V] (`npm view`). Whether
  lamejs writes the gapless header: NOT FOUND.

### Kenney packs

- 10 audio packs, each page "CC0 License" [V] https://kenney.nl/assets/category:Audio . The download is free (a
  donation pop-up with "Continue without donating"); the zip link is signed per click, a script gets "forbidden", so it
  is downloaded in a browser [V] (https://kenney.nl/assets/interface-sounds page HTML).
- Kenney's own OpenGameArt copies give format and size [V]: Interface Sounds 100 OGG, 834.5 KB
  (https://opengameart.org/content/interface-sounds); RPG 50 OGG, 691 KB
  (https://opengameart.org/content/50-rpg-sound-effects); Music Jingles 85 OGG, 1.1 MB
  (https://opengameart.org/content/85-short-music-jingles); Casino 54 OGG, 876.8 KB
  (https://opengameart.org/content/54-casino-sound-effects-cards-dice-chips); UI 51 WAV, 1.4 MB
  (https://opengameart.org/content/51-ui-sound-effects-buttons-switches-and-clicks). Impact Sounds (130): no copy
  found, format NOT FOUND.

### More CC0 music on OpenGameArt (each page "License(s): CC0" [V])

- Hot Springs Town (Kistol, 2023): cozy, koto; "It should loop relatively seamlessly"; mp3 3.6 MB, ogg 4.4 MB
  https://opengameart.org/content/hot-springs-town (about 2.6 min from size and bitrate [I]).
- Cozy Puzzle In-Game 1 and Cozy Puzzle Title (MintoDog, 2026): "This music is loopable"; bossa nova, not Japanese;
  mp3 5.2 MB and 2.4 MB https://opengameart.org/content/cozy-puzzle-in-game-1 ,
  https://opengameart.org/content/cozy-puzzle-title
- Tozan's koto tracks: asianoriental1 (ogg 1.9 MB), Tyhosiasian (1.1 MB), Lapsy Koto (1.3 MB)
  https://opengameart.org/content/asianoriental1 , https://opengameart.org/content/tyhosiasian ,
  https://opengameart.org/content/lapsy-koto . No track page gives a length; none promises a seamless loop.
- Japanese lofi hiphop track: CC0 on the page, but "Ordered from Fiverr for a project that never got finished":
  the uploader's right to dedicate it is unknown, so not used [I] https://opengameart.org/content/japanese-lofi-hiphop-track
- Freesound needs a logged-in account to download [V] https://freesound.org/help/faq/

### Local AI music (ComfyUI, RTX 4060 8 GB)

- ACE-Step 1.5 (January 2026): MIT on the model page [V] (Hugging Face tag and README), a licence file in the
  weights repo [S]; 6 to 8 GB with the 2B turbo model; native in ComfyUI (`ACEStep15`); turbo split files about
  4.8 + 1.2 + 0.3 GB [V]. Output terms not stated [V]. ACE-Step v1 3.5B: Apache 2.0, 8 GB with CPU offload, 7.7 GB [V].
- Stable Audio Open and Stable Audio 3: Stability AI Community License, "You own any outputs", free under US $1M,
  "Powered by Stability AI" notice [V] https://stability.ai/community-license-agreement
- MusicGen CC-BY-NC 4.0 and YuE2 (24 GB, non-commercial weights) do not fit [V]; MiniMax Music 3 needs a UI credit and
  far more memory [V].
