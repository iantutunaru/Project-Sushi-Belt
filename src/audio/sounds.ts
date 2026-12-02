// The sound table (SB-T09): every effect and music loop the game plays, its file and how loud. The files are built
// from the masters in art/audio/ by `python tools/build_audio.py` (each effect at one loudness, so `volume` here is the
// mix); the picks and their credits are SB-T09-Q7 and art/audio/CREDITS.md. Effects load before the first tap (89 KB);
// the music loads behind play once art2 is in and starts when it has loaded (SB-Q13).
import type * as Phaser from 'phaser';
import buttonUrl from '../assets/audio/sfx/button.mp3?url';
import coinUrl from '../assets/audio/sfx/coin.mp3?url';
import crackUrl from '../assets/audio/sfx/crack.mp3?url';
import failUrl from '../assets/audio/sfx/fail.mp3?url';
import orderUrl from '../assets/audio/sfx/order.mp3?url';
import refusedUrl from '../assets/audio/sfx/refused.mp3?url';
import servedUrl from '../assets/audio/sfx/served.mp3?url';
import strikeUrl from '../assets/audio/sfx/strike.mp3?url';
import tapUrl from '../assets/audio/sfx/tap.mp3?url';
import thawUrl from '../assets/audio/sfx/thaw.mp3?url';
import tickUrl from '../assets/audio/sfx/tick.mp3?url';
import trayUrl from '../assets/audio/sfx/tray.mp3?url';
import winUrl from '../assets/audio/sfx/win.mp3?url';
import homeM4a from '../assets/audio/music/music_home.m4a?url';
import homeMp3 from '../assets/audio/music/music_home.mp3?url';
import levelM4a from '../assets/audio/music/music_level.m4a?url';
import levelMp3 from '../assets/audio/music/music_level.mp3?url';

/** Each effect: its file, its volume in the mix (0 to 1), and the least time between two plays (ms). */
export const SFX = {
  tap: { url: tapUrl, volume: 0.5, gapMs: 30 },
  served: { url: servedUrl, volume: 0.8, gapMs: 30 },
  tray: { url: trayUrl, volume: 0.6, gapMs: 30 },
  order: { url: orderUrl, volume: 0.75, gapMs: 60 },
  refused: { url: refusedUrl, volume: 0.6, gapMs: 120 },
  tick: { url: tickUrl, volume: 0.55, gapMs: 300 },
  strike: { url: strikeUrl, volume: 0.85, gapMs: 200 },
  fail: { url: failUrl, volume: 0.9, gapMs: 500 },
  win: { url: winUrl, volume: 0.95, gapMs: 500 },
  button: { url: buttonUrl, volume: 0.6, gapMs: 40 },
  coin: { url: coinUrl, volume: 0.45, gapMs: 45 },
  crack: { url: crackUrl, volume: 0.55, gapMs: 60 },
  thaw: { url: thawUrl, volume: 0.65, gapMs: 60 },
} as const;

export type Sfx = keyof typeof SFX;

/** The two loops (SB-T09-Q7): AAC first, MP3 for a browser without it; Phaser takes the first it reports. */
export const MUSIC = {
  level: [levelM4a, levelMp3],
  home: [homeM4a, homeMp3],
} as const;

export type MusicKey = keyof typeof MUSIC;

export const AUDIO = {
  /** The music under the effects. */
  musicVolume: 0.4,
  /** The level music's fade at a win or a fail (SB-T09-Q6), and between Home and a level. */
  fadeMs: 400,
  /** SB-T09-Q4: a serve within this long of the last climbs a step. */
  runWindowMs: 1500,
  /** The served sound's pitch on a run, in cents: the major pentatonic, the base and five steps up. */
  runSteps: [0, 200, 400, 700, 900, 1200],
} as const;

const sfxKey = (cue: Sfx) => `sfx:${cue}`;
export const musicKey = (m: MusicKey) => `music:${m}`;
export { sfxKey };

/** Queue every effect (the boot scene: before the first tap). */
export function queueSfx(load: Phaser.Loader.LoaderPlugin) {
  for (const cue of Object.keys(SFX) as Sfx[]) if (!load.scene.cache.audio.exists(sfxKey(cue))) load.audio(sfxKey(cue), SFX[cue].url);
}

/** Queue both loops (behind play, after art2). */
export function queueMusic(load: Phaser.Loader.LoaderPlugin) {
  for (const m of Object.keys(MUSIC) as MusicKey[]) if (!load.scene.cache.audio.exists(musicKey(m))) load.audio(musicKey(m), [...MUSIC[m]]);
}
