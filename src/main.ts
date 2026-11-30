// Boots the game: Phaser at device pixels (as measured in SB-T04), the level scene, the automatic pause.
import * as Phaser from 'phaser';
import { LevelLog } from './analytics/levelLog';
import { EventLog, readAb, type KeyValueStore } from './analytics/log';
import { ROUND_LEVELS } from './data/roundLevels';
import { PauseController } from './platform/pause';
import { RoundLink, browserLabel } from './platform/round';
import type { LevelSetup } from './scenes/LevelScene';
import { parseStackLook } from './view/stackLook';
import { LevelScene } from './scenes/LevelScene';
import { chooseTap } from './core/bot';
import { BeltView } from './view/BeltView';
import { PANEL_BUTTON } from './screens/ResultPanel';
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
const log = new EventLog(store, readAb(params.get('ab'), store), undefined, (name, data) => console.info('[sb]', name, data ?? ''));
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

// Link parameters of SB-T07's rounds: `level` picks a round level, `stack` the look of a stack (remembered, so a
// later link without it keeps the look), `round` turns the tap file on.
const levelKey = params.get('level') ?? '';
const roundLevel = ROUND_LEVELS[levelKey];
let stackLook = parseStackLook(params.get('stack'));
try {
  if (stackLook) store?.setItem('sb.stack', stackLook);
  else stackLook = parseStackLook(store?.getItem('sb.stack'));
} catch {
  /* blocked store */
}
const roundName = params.get('round');
const round = roundName ? new RoundLink(roundName, `${roundLevel ? levelKey : 'built'} · ${stackLook ?? 'peek'}`) : null;
const setup: LevelSetup = {
  level: roundLevel?.level,
  tuning: roundLevel?.tuning,
  stackLook: stackLook ?? 'peek',
  levelLog,
  clock,
  firstTap: () => log.log('first_tap', { ms: Math.round(performance.now()) }),
  round: round && {
    meta: {
      round: round.name,
      level: roundLevel ? levelKey : 'built',
      stackLook: stackLook ?? 'peek',
      failForm: 'A',
      ab: log.ab,
      browser: browserLabel(),
      viewport: { w: window.innerWidth, h: window.innerHeight, dpr },
    },
    post: (file) => round.post(file),
  },
};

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
  scene: [LevelScene],
});
game.registry.set('dpr', dpr);
game.registry.set('setup', setup);

// A session ends when the page is hidden or closed, and a new one starts when it shows again (rules section 10).
// A play still running in a round is sent as it stands.
const leave = () => {
  (game.scene.getScene('level') as LevelScene | null)?.leftPage();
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
  (window as unknown as Record<string, unknown>).__sb = {
    state: () => {
      const s = scene().sim;
      return { phase: s.phase, tick: s.tick, belt: s.belt.count, tray: s.tray.used, waiting: s.customers.waiting, warning: s.kitchen.warning, chefWaiting: !!s.kitchen.ready, paused: !game.loop.running };
    },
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
    panelButton: () => scene().toPage(PANEL_BUTTON.x, PANEL_BUTTON.y),
  };
}
