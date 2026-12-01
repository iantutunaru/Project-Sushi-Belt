// Boots the game: the font, the progress (Meta), Phaser at device pixels (as measured in SB-T04), the first scene
// (a first visit goes straight into level 1 with the logo, a reload mid level back into it, else Home; rules
// section 7), the automatic pause.
import * as Phaser from 'phaser';
import { LevelLog } from './analytics/levelLog';
import { EventLog, readAb, type KeyValueStore } from './analytics/log';
import { LEVELS, levelByNumber } from './data/levels';
import { Meta } from './meta/Meta';
import { PauseController } from './platform/pause';
import { RoundLink, browserLabel } from './platform/round';
import { HomeScene } from './scenes/HomeScene';
import type { LevelSceneData, LevelSetup } from './scenes/LevelScene';
import { LevelScene } from './scenes/LevelScene';
import { chooseTap } from './core/bot';
import { TUNING } from './core/tuning';
import { liveTaps, toPage } from './ui/kit';
import { BeltView } from './view/BeltView';
import { COLOURS } from './view/layout';
import './style.css';

const params = new URLSearchParams(location.search);
const dpr = Number(params.get('dpr')) || window.devicePixelRatio || 1;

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
// In a round the event log since this load goes to the PC too (docs/sessions/events/), for the pacing check.
if (round) {
  onLogged = () =>
    round.postEvents(() => ({ kind: 'events', round: round.name, browser: browserLabel(), loadedAt, events: log.all().filter((e) => e.at >= loadedAt) }));
  onLogged();
}
const setup: LevelSetup = {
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
const meta = new Meta(LEVELS, store, log);

// The text waits for the game's font (a short cap, so a blocked font cannot hold the game back).
await Promise.race([document.fonts.load("34px 'Lilita One'").catch(() => undefined), new Promise((r) => setTimeout(r, 2500))]);

/** Picks the first scene: the `level` link parameter, a first visit, a reload mid level, or Home. */
class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }
  create() {
    this.sound.mute = !meta.progress.settings.sound;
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
  banner: false,
  scale: {
    mode: Phaser.Scale.NONE,
    width: window.innerWidth * dpr,
    height: window.innerHeight * dpr,
    zoom: 1 / dpr,
  },
  scene: [BootScene, LevelScene, HomeScene],
});
game.registry.set('dpr', dpr);
game.registry.set('setup', setup);
game.registry.set('meta', meta);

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
    game.loop.wake();
  },
});

// Headless check hook (tools/play_check.mjs), only with ?test in the address; nothing on screen.
if (params.has('test')) {
  const scene = () => game.scene.getScene('level') as LevelScene;
  const levelOn = () => scene().sys.isActive();
  (window as unknown as Record<string, unknown>).__sb = {
    /** Which scene shows, the Sim's state in a level, and the progress. */
    state: () => {
      const p = meta.progress;
      const base = { scene: levelOn() ? 'level' : game.scene.isActive('home') ? 'home' : 'boot', paused: !game.loop.running, coins: p.coins, level: p.level, owned: [...p.owned], placed: { ...p.placed }, noAds: p.noAds, settings: { ...p.settings }, inLevel: p.inLevel };
      if (!levelOn()) return base;
      const s = scene().sim;
      return { ...base, levelId: s.level.id, phase: s.phase, tick: s.tick, belt: s.belt.count, tray: s.tray.used, waiting: s.customers.waiting, warning: s.kitchen.warning, chefWaiting: !!s.kitchen.ready, strikesLeft: s.kitchen.strikesLeft };
    },
    /** Every tappable on screen (kit buttons, the new-dish card) by id: page position and whether it is enabled. */
    taps: () =>
      Object.fromEntries(
        [...liveTaps()].filter(([, t]) => t.scene.sys.isActive()).map(([id, t]) => {
          const pt = t.point();
          return [id, { ...toPage(t.scene, dpr, pt.x, pt.y), enabled: t.isEnabled }];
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
