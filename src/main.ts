// Boots the game: Phaser at device pixels (as measured in SB-T04), the level scene, the automatic pause.
import * as Phaser from 'phaser';
import { PauseController } from './platform/pause';
import { LevelScene } from './scenes/LevelScene';
import { chooseTap } from './core/bot';
import { BeltView } from './view/BeltView';
import { PANEL_BUTTON } from './screens/ResultPanel';
import { COLOURS } from './view/layout';
import './style.css';

const params = new URLSearchParams(location.search);
const dpr = Number(params.get('dpr')) || window.devicePixelRatio || 1;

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
    game.sound?.pauseAll(); // undefined until Phaser has booted
    if (firstFrame) game.loop.sleep();
    else game.events.once(Phaser.Core.Events.POST_RENDER, () => pause.paused && game.loop.sleep());
  },
  resume() {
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
