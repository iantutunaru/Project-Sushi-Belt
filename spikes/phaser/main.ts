// SB-T04 test scene in Phaser 4 with its built-in sound (SB-T04-Q1). Draws the shared SceneSim; input, loop
// and sound are Phaser's own.
import * as Phaser from 'phaser';
import { Hud } from '../shared/hud';
import { PauseController } from '../shared/pause';
import { BELT, COLOURS, CUSTOMERS, PLATE_INNER_R, PLATE_R, SceneSim, fitDesign } from '../shared/scene';
import loopUrl from '../assets/loop.wav?url';

let game: Phaser.Game;
const soundMgr = () => game?.sound as Phaser.Sound.WebAudioSoundManager | undefined;
const hud = new Hud({
  lib: 'phaser',
  version: Phaser.VERSION,
  audioState: () => {
    const m = soundMgr();
    if (!m) return 'none';
    return m.context ? m.context.state : 'html-audio';
  },
});

const dpr = Number(new URLSearchParams(location.search).get('dpr')) || window.devicePixelRatio || 1;
// Textures are drawn this many times larger and shown scaled down, so they stay sharp at device pixels.
const TEX = Math.ceil(dpr);

class TestScene extends Phaser.Scene {
  private sim = new SceneSim();
  private plates: Phaser.GameObjects.Image[] = [];
  private dots: Phaser.GameObjects.Image[] = [];
  private flashes: Phaser.GameObjects.Rectangle[] = [];
  private soundStarted = false;
  pause!: PauseController;

  constructor() {
    super('test');
  }

  create() {
    (window as unknown as { __sbSim: SceneSim }).__sbSim = this.sim; // test hook: plate positions for scripted taps
    // Belt band and frame.
    const { cx, top, bottom, r, width } = BELT;
    const belt = this.add.graphics();
    const band = (w: number, colour: number) => {
      belt.lineStyle(w, colour, 1);
      belt.beginPath();
      belt.moveTo(cx + r, top);
      belt.lineTo(cx + r, bottom);
      belt.arc(cx, bottom, r, 0, Math.PI);
      belt.lineTo(cx - r, top);
      belt.arc(cx, top, r, Math.PI, Math.PI * 2);
      belt.strokePath();
    };
    band(width + 8, 0x0e161b);
    band(width, 0x55646d);

    // Customers.
    for (const c of CUSTOMERS) {
      const g = this.add.graphics();
      g.fillStyle(0xf3efe6, 1);
      g.fillRoundedRect(c.x - c.size / 2, c.y - c.size / 2, c.size, c.size, 16);
      g.fillStyle(c.colour, 1);
      g.fillRoundedRect(c.x - c.size / 2 + 10, c.y - c.size / 2 + 10, c.size - 20, 22, 6);
      this.flashes.push(this.add.rectangle(c.x, c.y, c.size, c.size, 0xfff2a0, 0).setDepth(0.5));
    }

    // Plates: one texture per colour, then images.
    const R = PLATE_R * TEX;
    COLOURS.forEach((colour, ci) => {
      const g = this.make.graphics({}, false);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(R, R, R);
      g.fillStyle(colour, 1);
      g.fillCircle(R, R, PLATE_INNER_R * TEX);
      g.generateTexture(`plate${ci}`, R * 2, R * 2);
      g.destroy();
    });
    this.plates = this.sim.plates.map((p, i) => {
      const img = this.add.image(p.x, p.y, `plate${p.colourIndex}`).setScale(1 / TEX).setDepth(1);
      img.setInteractive(new Phaser.Geom.Circle(R, R, R), Phaser.Geom.Circle.Contains);
      img.on('pointerdown', () => {
        if (this.sim.tap(i)) {
          hud.mark('tap1');
          hud.log('tap', `plate ${i}`);
        }
      });
      return img;
    });

    // Particles.
    const d = this.make.graphics({}, false);
    d.fillStyle(0xffffff, 1);
    d.fillCircle(8 * TEX, 8 * TEX, 8 * TEX);
    d.generateTexture('dot', 16 * TEX, 16 * TEX);
    d.destroy();
    this.dots = this.sim.particles.map(() => this.add.image(0, 0, 'dot').setDepth(3));

    this.layout();
    this.scale.on('resize', () => this.layout());

    // Sound loads in the background; the scene does not wait for it.
    this.load.audio('loop', loopUrl);
    this.load.once('complete', () => hud.mark('soundLoaded'));
    this.load.on('loaderror', (f: { key: string }) => hud.log('sound-error', f.key));
    this.load.start();
    this.input.on('pointerdown', () => {
      if (this.soundStarted || this.pause.paused) return;
      this.soundStarted = true;
      hud.mark('soundPlay');
      if (this.cache.audio.exists('loop')) this.sound.play('loop', { loop: true });
      else this.load.once('complete', () => this.sound.play('loop', { loop: true }));
    });

    // Count each rendered frame after Phaser's own render, and mark the first one.
    this.game.events.on(Phaser.Core.Events.POST_RENDER, () => {
      hud.frame();
      hud.mark('frame1');
    });
  }

  layout() {
    const cam = this.cameras.main;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const f = fitDesign(w, h);
    cam.setZoom(f.scale * dpr);
    cam.centerOn(270, 480);
  }

  update(_time: number, delta: number) {
    this.sim.update(Math.min(delta, 100));
    for (let i = 0; i < this.plates.length; i++) {
      const p = this.sim.plates[i];
      this.plates[i].setPosition(p.x, p.y).setScale(p.scale / TEX).setDepth(p.flying ? 2 : 1);
    }
    for (let i = 0; i < this.dots.length; i++) {
      const p = this.sim.particles[i];
      this.dots[i].setPosition(p.x, p.y).setScale(p.size / 8 / TEX).setAlpha(p.alpha);
    }
    for (let i = 0; i < this.flashes.length; i++) this.flashes[i].setFillStyle(0xfff2a0, 0.6 * this.sim.customerFlash[i]);
  }
}

const scene = new TestScene();
game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'app',
  backgroundColor: '#1d2a33',
  antialias: true,
  banner: false,
  scale: {
    mode: Phaser.Scale.NONE,
    width: window.innerWidth * dpr,
    height: window.innerHeight * dpr,
    zoom: 1 / dpr,
  },
  scene,
});

window.addEventListener('resize', () => {
  game.scale.resize(window.innerWidth * dpr, window.innerHeight * dpr);
  game.scale.setZoom(1 / dpr);
});

scene.pause = new PauseController(document.getElementById('app')!, (k, d) => hud.log(k, d), {
  pause() {
    game.loop.sleep();
    game.sound.pauseAll();
    hud.setPaused(true);
  },
  resume() {
    // A touch that began before the interruption may never send its touchend; release any held touch pointer
    // so the next tap is not ignored (Pointer.reset() sets active=false for touch pointers).
    for (const p of game.input.pointers) if (p.id > 0 && p.active) p.reset();
    const ctx = soundMgr()?.context;
    if (ctx) {
      const before = ctx.state;
      if (before !== 'running')
        ctx.resume().then(
          () => hud.log('ctx-resume', `${before} -> ${ctx.state}`),
          (e) => hud.log('ctx-resume-failed', `${before}: ${String(e)}`),
        );
      setTimeout(() => hud.log('ctx-after-300ms', ctx.state), 300);
    }
    game.sound.resumeAll();
    hud.setPaused(false);
    game.loop.wake();
  },
});
