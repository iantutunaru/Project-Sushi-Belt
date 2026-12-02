// Boots the game: the font, the progress (Meta), Phaser at device pixels (as measured in SB-T04), the first scene
// (a first visit goes straight into level 1 with the logo, a reload mid level back into it, else Home; rules
// section 7), the automatic pause.
import * as Phaser from 'phaser';
import { LevelLog } from './analytics/levelLog';
import { EventLog, readAb, type KeyValueStore } from './analytics/log';
import { LEVELS, levelByNumber } from './data/levels';
import { Meta } from './meta/Meta';
import { PauseController } from './platform/pause';
import { FrameRate } from './platform/frameRate';
import { prepareProbe } from './platform/probeHooks';
import { RoundLink, browserLabel } from './platform/round';
import { ArtLoaderScene } from './scenes/artGate';
import { HomeScene } from './scenes/HomeScene';
import type { LevelSceneData, LevelSetup } from './scenes/LevelScene';
import { LevelScene } from './scenes/LevelScene';
import { chooseTap } from './core/bot';
import { TUNING } from './core/tuning';
import { liveTaps, setButtonSound, toPage } from './ui/kit';
import { GameAudio, MUSIC_KEYS } from './audio/GameAudio';
import { Haptics, type Vibrator } from './audio/haptics';
import { queueSfx } from './audio/sounds';
import { allowedTexture, queueArt } from './view/art';
import { BeltView } from './view/BeltView';
import { COLOURS } from './view/layout';
import './style.css';

const params = new URLSearchParams(location.search);
const dpr = Number(params.get('dpr')) || window.devicePixelRatio || 1;
// The drawing surface is asked for without the browser's smoothing (multisampling; SB-T11-Q10). Phaser asks for a
// smoothed one unless told otherwise, and on the iPhone 13 that cost a quarter of the frames whenever two full-screen
// layers lay over the board (the mock ad: 45 frames a second with it, 60 without, round t11r3) for no difference the
// user could see. `aa=1` turns it back on, for a round that compares.
const smoothSurface = params.get('aa') === '1';

// The local store; a browser may block it (private mode), then everything still runs without it.
let store: KeyValueStore | null = null;
try {
  localStorage.getItem('sb');
  store = localStorage;
} catch {
  store = null;
}

// Analytics (rules section 10, SB-Q21): console and local store, nothing on screen. `sbLog()` in the console
// gives every stored event, `sbLog.json()` the same as text, `sbLog.clear()` empties the store.
const loadedAt = new Date().toISOString();
let onLogged: (() => void) | null = null;
const log = new EventLog(store, readAb(params.get('ab'), store), undefined, (name, data) => {
  console.info('[sb]', name, data ?? '');
  onLogged?.();
});
const levelLog = new LevelLog(log);
const sbLog = Object.assign(() => log.all(), { json: () => JSON.stringify(log.all(), null, 2), clear: () => log.clear() });
(window as unknown as Record<string, unknown>).sbLog = sbLog;
let sessionStart: number | null = performance.now();
log.log('session_start');
const endSession = () => {
  if (sessionStart === null) return;
  log.log('session_end', { seconds: Math.round((performance.now() - sessionStart) / 1000) });
  sessionStart = null;
};

// Play time: milliseconds since load, standing still while the game is paused.
let pausedAt: number | null = null;
let pausedTotal = 0;
const clock = () => (pausedAt ?? performance.now()) - pausedTotal;

// Link parameters: `level=<n>` opens level n of the table (SB-T07-Q41); `round` turns a guided round's tap file on.
const levelParam = params.get('level');
const picked = levelParam === null ? undefined : levelByNumber(Number(levelParam));
if (levelParam !== null && !picked) console.warn(`[sb] no level ${levelParam}; the levels are ${LEVELS.map((l) => l.id).join(', ')}`);
const levelLabel = `L${(picked ?? LEVELS[0]).id}`;
const roundName = params.get('round');
const round = roundName ? new RoundLink(roundName, levelLabel) : null;
// In a round the frame probe (SB-T18) wraps WebGL and two Phaser classes before the game is made.
const probeHooks = round ? prepareProbe() : null;
// In a round the event log since this load goes to the PC too (docs/sessions/events/), for the pacing check.
if (round) {
  onLogged = () =>
    round.postEvents(() => ({ kind: 'events', round: round.name, browser: browserLabel(), loadedAt, events: log.all().filter((e) => e.at >= loadedAt) }));
  onLogged();
}
const setup: LevelSetup = {
  // The A/B version's one difference (SB-T11-Q2, Q5): B's Win panel makes x2 the big button.
  winLayout: log.ab,
  levelLog,
  clock,
  firstTap: () => log.log('first_tap', { ms: Math.round(performance.now()) }),
  round: round && {
    meta: {
      round: round.name,
      level: levelLabel,
      stackLook: 'peek',
      // Fail form B is three strikes (SB-T07-Q9, Q23); round 1's tap files say A.
      failForm: TUNING.strikes > 1 ? 'B' : 'A',
      ab: log.ab,
      browser: browserLabel(),
      viewport: { w: window.innerWidth, h: window.innerHeight, dpr },
    },
    post: (file) => round.post(file),
  },
};

// The progress and its save (SB-T08): coins, items, the level reached, the settings.
// The Motion switch starts from the device's reduced-motion setting (SB-T16-Q8).
const reducedMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const meta = new Meta(LEVELS, store, log, !reducedMotion);

// The text waits for the game's font (a short cap, so a blocked font cannot hold the game back).
await Promise.race([document.fonts.load("34px 'Lilita One'").catch(() => undefined), new Promise((r) => setTimeout(r, 2500))]);

/** The motion options page (SB-T16-Q17): `?motion` (or `?motion=<tab>`) opens it instead of the game. */
const motionLab = params.has('motion');
/** A first visit opens level 1 at once: only its art waits (SB-T15-Q4). */
const firstVisitStart = !picked && meta.firstVisit && !motionLab;

/**
 * Loads the art the first screen needs (SB-T15-Q4: `art1`, level 1's board; for any other first screen `art2` too),
 * starts the loader of the rest behind play, then picks the first scene: the `level` link parameter, a first visit,
 * a reload mid level, or Home.
 */
class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }
  preload() {
    queueArt(this.load, 'art1');
    if (!firstVisitStart) queueArt(this.load, 'art2');
    // The effects (89 KB) sound from the first tap; the music loads behind play (SB-Q13, src/scenes/artGate.ts).
    if (!motionLab) queueSfx(this.load);
  }
  create() {
    if (motionLab) {
      // Its own chunk, loaded only with the parameter: a player never downloads it.
      void import('./lab/motionLab').then((m) => m.startMotionLab(game));
      return;
    }
    this.scene.launch('artLoader');
    if (picked) this.scene.start('level', { level: picked } satisfies LevelSceneData);
    else if (meta.firstVisit) {
      meta.enterLevel();
      this.scene.start('level', { level: LEVELS[0], logo: true } satisfies LevelSceneData);
    } else if (meta.progress.inLevel) this.scene.start('level', { level: meta.levelToPlay } satisfies LevelSceneData);
    else this.scene.start('home');
  }
}

const game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'app',
  backgroundColor: COLOURS.backdrop,
  antialias: true,
  // The sprite sheets are power-of-two: mipmaps keep the art smooth where it shows smaller than it was cut (a PC
  // screen at about 1 device pixel per design pixel; SB-T15).
  render: { mipmapFilter: 'LINEAR_MIPMAP_LINEAR', antialiasGL: smoothSurface },
  banner: false,
  scale: {
    mode: Phaser.Scale.NONE,
    width: window.innerWidth * dpr,
    height: window.innerHeight * dpr,
    zoom: 1 / dpr,
  },
  scene: [BootScene, LevelScene, HomeScene, ArtLoaderScene],
});
game.registry.set('dpr', dpr);
game.registry.set('setup', setup);
game.registry.set('meta', meta);
// Sound, music and haptics (SB-T09), each read from the Settings switches at every call.
const audio = new GameAudio(game, () => meta.progress.settings);
const haptics = new Haptics(navigator as Vibrator, () => meta.progress.settings.haptics);
game.registry.set('audio', audio);
game.registry.set('haptics', haptics);
setButtonSound(() => audio.play('button'));
// In a round, the frame rate goes to the PC with the event log (SB-T15 Done when 6): one `fps` event per 10 s.
if (round) {
  const fps = new FrameRate(
    (w) => log.log('fps', { ...w, s: w.s.join(',') }),
    () => (game.scene.isActive('level') ? 'level' : game.scene.isActive('home') ? 'home' : 'boot'),
  );
  // Each frame's step: from Phaser's PRE_STEP to its POST_RENDER (SB-T15-Q20).
  let stepAt = 0;
  game.events.on(Phaser.Core.Events.PRE_STEP, () => (stepAt = performance.now()));
  game.events.on(Phaser.Core.Events.POST_RENDER, () => {
    const now = performance.now();
    fps.frame(now, now - stepAt);
  });
  // Each touch's handling: from the window's capture phase (before Phaser's canvas listener) to its bubble phase
  // (after it). Passive, so the measuring adds no wait to the touch.
  for (const type of ['touchstart', 'touchend'] as const) {
    let at = 0;
    window.addEventListener(type, () => (at = performance.now()), { capture: true, passive: true });
    window.addEventListener(type, () => fps.touch(at, performance.now() - at), { passive: true });
  }
  document.addEventListener('visibilitychange', () => document.hidden && fps.flush());
  // The step split (SB-T18): each frame worth reading as one line, sent to docs/sessions/frames/ on the PC.
  const sceneName = () => (game.scene.isActive('level') ? 'level' : game.scene.isActive('home') ? 'home' : 'boot');
  const attach = () =>
    probeHooks?.attach(game, { scene: sceneName, post: (head, lines) => round.postFrames(loadedAt, head, lines), sent: (n) => round.framesSent(n) });
  if (game.isBooted) attach();
  else game.events.once(Phaser.Core.Events.BOOT, attach);
}

// A session ends when the page is hidden or closed, and a new one starts when it shows again (rules section 10).
// A play still running in a round is sent as it stands.
const leave = () => {
  const level = game.scene.getScene('level') as LevelScene | null;
  if (level?.sys.isActive()) level.leftPage();
  endSession();
};
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') leave();
  else if (sessionStart === null) {
    sessionStart = performance.now();
    log.log('session_start');
  }
});
window.addEventListener('pagehide', leave);

window.addEventListener('resize', () => {
  game.scale.resize(window.innerWidth * dpr, window.innerHeight * dpr);
  game.scale.setZoom(1 / dpr);
});

// A pause that comes before the first frame (a blur or scroll-out while loading) waits for that frame, so the
// board shows under the overlay instead of a black screen.
let firstFrame = false;
game.events.once(Phaser.Core.Events.POST_RENDER, () => (firstFrame = true));

const pause = new PauseController(document.getElementById('app')!, {
  pause() {
    pausedAt ??= performance.now();
    audio.setPaused(true);
    game.sound?.pauseAll(); // undefined until Phaser has booted
    if (firstFrame) game.loop.sleep();
    else game.events.once(Phaser.Core.Events.POST_RENDER, () => pause.paused && game.loop.sleep());
  },
  resume() {
    if (pausedAt !== null) pausedTotal += performance.now() - pausedAt;
    pausedAt = null;
    // A touch that began before the interruption (or on the pause overlay) may never send its touchend to Phaser;
    // release every held touch pointer so the next tap is not ignored (SB-T04 round 5).
    for (const p of game.input.pointers) if (p.id > 0 && p.active) p.reset();
    const ctx = (game.sound as Phaser.Sound.WebAudioSoundManager).context;
    if (ctx && ctx.state !== 'running') void ctx.resume();
    game.sound.resumeAll();
    audio.setPaused(false);
    game.loop.wake();
  },
});

// Headless check hook (tools/play_check.mjs), only with ?test in the address; nothing on screen.
if (params.has('test')) {
  const scene = () => game.scene.getScene('level') as LevelScene;
  const levelOn = () => scene().sys.isActive();
  /** Every texture key an image on screen shows (images in every active scene, inside containers too). */
  const textures = () => {
    const keys = new Set<string>();
    const walk = (objs: Phaser.GameObjects.GameObject[]) => {
      for (const o of objs) {
        if (o instanceof Phaser.GameObjects.Container) walk(o.list);
        else if ((o instanceof Phaser.GameObjects.Image || o instanceof Phaser.GameObjects.Sprite) && o.visible) keys.add(o.texture.key);
      }
    };
    for (const sc of game.scene.getScenes(true)) walk(sc.children.list);
    return [...keys].sort();
  };
  (window as unknown as Record<string, unknown>).__sb = {
    /** The Phaser game, for profiling in the console (SB-T15: where the frame time goes). */
    game,
    /**
     * The sound (SB-T09): the loop playing, the effects played lately (cue and detune), the sounds Phaser has playing,
     * whether the AudioContext runs, whether the browser can vibrate, each effect's plays since the load and the
     * loops in the cache.
     */
    audio: () => ({
      music: audio.playing,
      recent: audio.recent.map((r) => `${r.cue}${r.detune ? '@' + r.detune : ''}`),
      playing: game.sound.getAllPlaying().map((s) => s.key),
      context: (game.sound as Phaser.Sound.WebAudioSoundManager).context?.state ?? 'none',
      vibrate: haptics.supported,
      counts: { ...audio.counts },
      loaded: MUSIC_KEYS.filter((k) => game.cache.audio.exists(k)),
    }),
    /** Which scene shows, the Sim's state in a level, and the progress. */
    state: () => {
      const p = meta.progress;
      const base = { scene: levelOn() ? 'level' : game.scene.isActive('home') ? 'home' : 'boot', paused: !game.loop.running, coins: p.coins, level: p.level, owned: [...p.owned], placed: { ...p.placed }, noAds: p.noAds, settings: { ...p.settings }, inLevel: p.inLevel };
      if (!levelOn()) return base;
      const s = scene().sim;
      return { ...base, levelId: s.level.id, phase: s.phase, tick: s.tick, belt: s.belt.count, tray: s.tray.used, waiting: s.customers.waiting, warning: s.kitchen.warning, chefWaiting: !!s.kitchen.ready, strikesLeft: s.kitchen.strikesLeft };
    },
    /**
     * Every texture key an image on screen shows (images in every active scene, inside containers too): the
     * placeholder check (SB-T15 Done when 2) fails on any key that is not a sprite sheet or a code-drawn style part.
     */
    textures,
    /** The keys of `textures()` that are a placeholder: not a sprite sheet, not a code-drawn style part. */
    placeholders: () => textures().filter((k) => !allowedTexture(k)),
    /** Every tappable on screen (kit buttons, the new-dish card) by id: page position, whether it is enabled, its text. */
    taps: () =>
      Object.fromEntries(
        [...liveTaps()].filter(([, t]) => t.scene.sys.isActive()).map(([id, t]) => {
          const pt = t.point();
          return [id, { ...toPage(t.scene, dpr, pt.x, pt.y), enabled: t.isEnabled, label: t.label }];
        }),
      ),
    /** Design pixels of the scene on screen -> page position (e.g. a decor slot on Home). */
    page: (x: number, y: number) => toPage(levelOn() ? scene() : game.scene.getScene('home'), dpr, x, y),
    /** Page position of the plate the bot would tap now, or null. */
    botTarget: () => {
      const sc = scene();
      const slot = chooseTap(sc.sim);
      return slot === null ? null : sc.toPage(BeltView.slotPoint(sc.sim, slot).x, BeltView.slotPoint(sc.sim, slot).y);
    },
    /** Page position of any plate on the belt. */
    anyPlate: () => {
      const sc = scene();
      const slot = sc.sim.belt.slots.findIndex(Boolean);
      return slot < 0 ? null : sc.toPage(BeltView.slotPoint(sc.sim, slot).x, BeltView.slotPoint(sc.sim, slot).y);
    },
  };
}
