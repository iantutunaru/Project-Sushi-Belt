// The game's one audio director (SB-T09): plays the effects while the Sound switch is on, keeps the wanted music loop
// playing while the Music switch is on and the loop has loaded, fades it at a win or a fail and between Home and a level.
// The switches are read from the save at each call, so a change in Settings holds at once and after a reload (Done when
// 5). The automatic pause (main.ts) pauses every sound with Phaser's pauseAll and resumes them in the player's tap; a
// loop stopped by the Music switch is not paused, so a resume does not bring it back. While paused no loop starts: the
// loader finishes a file outside the game loop, so a loop can arrive behind the pause overlay (SB-T09 chat 2, the
// fresh read); it starts with the resume.
import * as Phaser from 'phaser';
import type { Settings } from '../meta/progress';
import type { SoundOut } from './SoundFx';
import { AUDIO, MUSIC, musicKey, SFX, sfxKey, type MusicKey, type Sfx } from './sounds';

interface Fade {
  sound: Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound;
  from: number;
  at: number;
}

export class GameAudio implements SoundOut {
  private lastAt = new Map<Sfx, number>();
  private want: MusicKey | null = null;
  private current: { key: MusicKey; sound: Fade['sound'] } | null = null;
  private fades: Fade[] = [];
  private paused = false;

  constructor(
    private game: Phaser.Game,
    private settings: () => Settings,
  ) {
    game.events.on(Phaser.Core.Events.POST_STEP, () => this.step());
  }

  /** An effect, `detune` in cents (the served sound's run, SB-T09-Q4). */
  play(cue: Sfx, detune = 0) {
    if (!this.settings().sound) return;
    const key = sfxKey(cue);
    if (!this.game.cache.audio.exists(key)) return;
    const now = performance.now();
    if (now - (this.lastAt.get(cue) ?? -Infinity) < SFX[cue].gapMs) return;
    this.lastAt.set(cue, now);
    this.game.sound.play(key, { volume: SFX[cue].volume, detune });
    this.counts[cue] = (this.counts[cue] ?? 0) + 1;
    this.recent.push({ cue, detune });
    if (this.recent.length > 40) this.recent.shift();
  }

  /** The effects played lately, newest last (the headless check reads them through `?test`). */
  readonly recent: { cue: Sfx; detune: number }[] = [];

  /** How often each effect has played since the page loaded (the headless check). */
  readonly counts: Partial<Record<Sfx, number>> = {};

  /** The loop a screen wants (Home, a level), or none; it starts once loaded and the switch is on. */
  music(m: MusicKey | null) {
    this.want = m;
    this.apply();
  }

  endMusic() {
    this.want = null;
    this.apply();
  }

  restartMusic() {
    const w = this.want ?? 'level';
    this.want = null;
    this.apply();
    this.want = w;
    this.apply();
  }

  /** The Sound switch changed: off silences effects already playing. */
  soundChanged() {
    if (this.settings().sound) return;
    for (const s of this.game.sound.getAllPlaying()) if (s.key.startsWith('sfx:')) s.stop();
  }

  /** The Music switch changed. */
  musicChanged() {
    this.apply();
  }

  /** The automatic pause (main.ts): no loop starts while paused; one wanted meanwhile starts with the resume. */
  setPaused(paused: boolean) {
    this.paused = paused;
    if (!paused) this.apply();
  }

  /** A loop finished loading (behind play). */
  musicLoaded() {
    this.apply();
  }

  /** The loop playing now, for the headless check. */
  get playing(): MusicKey | null {
    return this.current?.key ?? null;
  }

  private apply() {
    const w = this.want;
    const on = this.settings().music && w !== null && this.game.cache.audio.exists(musicKey(w));
    if (this.current && (!on || this.current.key !== w)) {
      this.fadeOut(this.current.sound);
      this.current = null;
    }
    if (on && !this.current && !this.paused) {
      const sound = this.game.sound.add(musicKey(w!), { loop: true, volume: AUDIO.musicVolume }) as Fade['sound'];
      sound.play();
      this.current = { key: w!, sound };
    }
  }

  private fadeOut(sound: Fade['sound']) {
    // The Music switch turned off stops at once (Done when 5); a change of screen or a win or fail fades.
    if (!this.settings().music) {
      sound.destroy();
      return;
    }
    this.fades.push({ sound, from: sound.volume, at: performance.now() });
  }

  private step() {
    if (!this.fades.length) return;
    const now = performance.now();
    this.fades = this.fades.filter((f) => {
      const t = (now - f.at) / AUDIO.fadeMs;
      if (t >= 1 || !this.settings().music) {
        f.sound.destroy();
        return false;
      }
      f.sound.setVolume(f.from * (1 - t));
      return true;
    });
  }
}

/** The director main.ts put in the game registry (absent in a test). */
export const gameAudio = (scene: Phaser.Scene) => scene.game.registry.get('audio') as GameAudio | undefined;

/** The loops' keys, for the loader's file events. */
export const MUSIC_KEYS = (Object.keys(MUSIC) as MusicKey[]).map(musicKey);
