# art/

Art references, the pipeline that makes the sprites, and the masters (moved out of `AGENTS.md` by SB-T20-Q4).
Each script's header gives its use and arguments. The general scripts (generation, sheets, checks, the Commons
search, the game's sprite sheets) are in `tools/` (`tools/README.md`, "Art and sprites").

- `references/`: the references and their licences: `SOURCES.md`, the reference photos in `photos.json`, the
  credits for the README in `CREDITS.md` (written by `tools/credits.py`).
- `pipeline/`: LoRA training config and wrapper (`train_sb_woodblock.yaml`, `train_lora.py`), the job scripts,
  and `comfyui_sprite_workflow_api.json` (one sprite's ComfyUI graph as the example, SB-T03).
- `sprites/`: the masters with their ComfyUI graphs: `sbt03/`, `t10/`, `t17/`, `t19/` (its recipe in
  `sprites/t19/README.md`).
- `work/`: scratch, gitignored.

**How to make a sprite:** the SB-T03 handoff in `docs/tickets/closed/SB-T03-art-check.md`, and SB-T10's gotchas in
`docs/tickets/closed/SB-T10-make-sprites.md`. The game's 47 masters and their size on screen: that ticket's Result.
The jobs need ComfyUI running on port 8188.

## The scripts in `pipeline/`

- **SB-T03** (the art check): `seed_jobs.py`, `build_seed_set.py` (the LoRA's seed set), `sprite_jobs.py` (the 10
  test sprites), `ref_jobs.py` (a sprite from a reference photo).
- **SB-T10** (every sprite): `t10_jobs.py` (every job it ran: `round1`, `moods`, `decor`, `chat2`, `paw2` to
  `paw4`), `t10_picks.py` (`copy`: the picks with their graphs into `art/sprites/t10/`, the coin gold-shifted by
  `t10_coin_gold.py`), `t10_sheet_r1.py` and `t10_sheet_c2.py` (option sheets and the final sheet at game size),
  `t10_hand_guide.py` (the hint paw's pose guide).
- **SB-T15** (art into the game): `t15_framing_sheet.py` (the customers' framing), `t15_plate_sheet.py` (plate
  fill and dish size options at game size, measured; `--fits`).
- **SB-T17** (the board and the UI kit): 19 files `t17_*.py`: the board as a Blender render (`t17_board.py`), its
  style pass (`t17_pass.py`) and layers (`t17_layers.py`), the kit (`t17_kit.py`), the icons (`t17_icons.py`), the
  logo (`t17_logo.py`), the Home and panel option sheet (`t17_menus.py`), and the studies each chat made; the
  header of each says which chat and decision it served. `t17_sheet.py` no longer imports: the note of SB-T17's
  chat 14 in `docs/tickets/README.md`.
- **SB-T19** (the anger mark, pair board, frost and strike stars): `t19_jobs.py` (`round1`, `cracked`, `stars`),
  `t19_cut.py` (the frost made see-through and measured; needs `npm run probe -- tools/t19_layout.probe.ts` first),
  `t19_sheet.py` (option sheets on the game's layers), `t19_stars.py` (the stars' gold shift, lost grey, option
  and reference sheets), `t19_bubble_sizes.mjs` (the chef's bubble at other sizes in the running game, headless)
  and `t19_bubble_sheet.py` (their sheet, SB-T19-Q10).
- **SB-T09** (sound and music): `t09_music.py` (the ACE-Step 1.5 music takes through local ComfyUI, prompt and seed
  beside each take), `t09_synth.py` (original effects made in Python: koto-like pluck, wood block, chime, pop, koto
  runs), `t09_audio_info.py` (length, loudness and pitch direction of a file), `t09_loops.py` (a track cut into a
  loop that restarts cleanly, and the ffmpeg encode), `t09_page.py` with `t09_page.html` (the listening page, served
  at `/art/work/audio/page/` by the dev server). The downloaded packs live outside the repo, in
  `E:\GameDev Assets\Audio` (`Kenney - <pack>`, `OpenGameArt - CC0 Music` with its `License.txt`); ffmpeg is
  winget's `Gyan.FFmpeg.Essentials` (SB-T09-Q1).
