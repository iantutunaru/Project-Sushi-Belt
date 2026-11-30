// SB-T04 test scene in PixiJS 8 with @pixi/sound (SB-T04-Q1). Draws the shared SceneSim; input, loop and
// sound are PixiJS's own.
import { Application, Circle, Container, Graphics, Sprite, UPDATE_PRIORITY, VERSION, type Texture } from 'pixi.js';
import { sound } from '@pixi/sound';
import { Hud } from '../shared/hud';
import { PauseController } from '../shared/pause';
import { BELT, COLOURS, CUSTOMERS, PLATE_INNER_R, PLATE_R, SceneSim, fitDesign } from '../shared/scene';
import loopUrl from '../assets/loop.wav?url';

const audioCtx = () => (sound.useLegacy ? null : sound.context.audioContext);
const hud = new Hud({
  lib: 'pixi',
  version: `${VERSION} + sound`,
  audioState: () => {
    const c = audioCtx();
    return c ? c.state : sound.useLegacy ? 'html-audio' : 'none';
  },
});

const dpr = Number(new URLSearchParams(location.search).get('dpr')) || window.devicePixelRatio || 1;

async function start() {
  const app = new Application();
  await app.init({
    resizeTo: window,
    resolution: dpr,
    autoDensity: true,
    antialias: true,
    background: '#1d2a33',
    preference: 'webgl',
  });
  document.getElementById('app')!.appendChild(app.canvas);

  const sim = new SceneSim();
  (window as unknown as { __sbSim: SceneSim }).__sbSim = sim; // test hook: plate positions for scripted taps
  const world = new Container();
  app.stage.addChild(world);

  // Belt band and frame.
  const belt = new Graphics();
  const { cx, top, bottom, r, width } = BELT;
  const band = (g: Graphics, w: number, colour: number) =>
    g
      .moveTo(cx + r, top)
      .lineTo(cx + r, bottom)
      .arc(cx, bottom, r, 0, Math.PI)
      .lineTo(cx - r, top)
      .arc(cx, top, r, Math.PI, Math.PI * 2)
      .stroke({ width: w, color: colour });
  band(belt, width + 8, 0x0e161b);
  band(belt, width, 0x55646d);
  world.addChild(belt);

  // Customers.
  const customers = CUSTOMERS.map((c) => {
    const g = new Graphics()
      .roundRect(-c.size / 2, -c.size / 2, c.size, c.size, 16)
      .fill(0xf3efe6)
      .roundRect(-c.size / 2 + 10, -c.size / 2 + 10, c.size - 20, 22, 6)
      .fill(c.colour);
    g.position.set(c.x, c.y);
    world.addChild(g);
    const flash = new Graphics().rect(-c.size / 2, -c.size / 2, c.size, c.size).fill(0xfff2a0);
    flash.position.set(c.x, c.y);
    flash.alpha = 0;
    world.addChild(flash);
    return flash;
  });

  // Plates: one texture per colour, then sprites.
  const plateTex: Texture[] = COLOURS.map((colour) =>
    app.renderer.generateTexture({
      target: new Graphics().circle(0, 0, PLATE_R).fill(0xffffff).circle(0, 0, PLATE_INNER_R).fill(colour),
      resolution: dpr,
      antialias: true,
    }),
  );
  const plates = sim.plates.map((p, i) => {
    const s = new Sprite(plateTex[p.colourIndex]);
    s.anchor.set(0.5);
    s.eventMode = 'static';
    s.cursor = 'pointer';
    s.hitArea = new Circle(0, 0, PLATE_R);
    s.on('pointerdown', () => {
      if (sim.tap(i)) {
        hud.mark('tap1');
        hud.log('tap', `plate ${i}`);
      }
    });
    world.addChild(s);
    return s;
  });

  // Particles.
  const dotTex = app.renderer.generateTexture({
    target: new Graphics().circle(0, 0, 8).fill(0xffffff),
    resolution: dpr,
  });
  const dots = sim.particles.map(() => {
    const s = new Sprite(dotTex);
    s.anchor.set(0.5);
    s.eventMode = 'none';
    s.zIndex = 3;
    world.addChild(s);
    return s;
  });

  let lastW = 0;
  let lastH = 0;
  const layout = () => {
    const { width: w, height: h } = app.screen;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    const f = fitDesign(w, h);
    world.scale.set(f.scale);
    world.position.set(f.x, f.y);
  };

  app.ticker.add((t) => {
    layout();
    sim.update(Math.min(t.deltaMS, 100));
    for (let i = 0; i < plates.length; i++) {
      const p = sim.plates[i];
      plates[i].position.set(p.x, p.y);
      plates[i].scale.set(p.scale);
      plates[i].zIndex = p.flying ? 2 : 1;
    }
    for (let i = 0; i < dots.length; i++) {
      const p = sim.particles[i];
      dots[i].position.set(p.x, p.y);
      dots[i].scale.set(p.size / 8);
      dots[i].alpha = p.alpha;
    }
    for (let i = 0; i < customers.length; i++) customers[i].alpha = 0.6 * sim.customerFlash[i];
  });
  world.sortableChildren = true;

  // After the renderer's own LOW-priority render: count the frame and mark the first one.
  app.ticker.add(
    () => {
      hud.frame();
      hud.mark('frame1');
    },
    undefined,
    UPDATE_PRIORITY.UTILITY,
  );

  // Sound loads in the background; the scene does not wait for it.
  sound.add('loop', {
    url: loopUrl,
    loop: true,
    preload: true,
    loaded: (err) => {
      if (err) hud.log('sound-error', String(err));
      else hud.mark('soundLoaded');
    },
  });
  let soundStarted = false;
  app.canvas.addEventListener('pointerdown', () => {
    if (soundStarted || pause.paused) return;
    soundStarted = true;
    hud.mark('soundPlay');
    void sound.play('loop');
  });

  const pause = new PauseController(document.getElementById('app')!, (k, d) => hud.log(k, d), {
    pause() {
      app.ticker.stop();
      sound.pauseAll();
      hud.setPaused(true);
    },
    resume() {
      const c = audioCtx();
      if (c) {
        const before = c.state;
        if (before !== 'running')
          c.resume().then(
            () => hud.log('ctx-resume', `${before} -> ${c.state}`),
            (e) => hud.log('ctx-resume-failed', `${before}: ${String(e)}`),
          );
        setTimeout(() => hud.log('ctx-after-300ms', c.state), 300);
      }
      sound.resumeAll();
      hud.setPaused(false);
      app.ticker.start();
    },
  });
}

start().catch((e) => hud.log('error', String(e)));
