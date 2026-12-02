// Wires the frame probe (src/platform/frameProbe.ts, SB-T18) to the browser and to Phaser, in a guided round only.
// `prepareProbe()` runs before the game is made: Phaser keeps its own references to some WebGL functions when it
// builds its renderer (the uniform setters), so the context's functions are wrapped the moment the canvas hands the
// context out; the display list's callbacks and Text's redraw are wrapped on their classes for the same reason.
// `attach(game, ...)` runs once the game exists: the frame's three marks, renders into off-screen textures, touches,
// and the sending of the lines (every 10 s and when the page is hidden).
import * as Phaser from 'phaser';
import { probe, type ProbeLine } from './frameProbe';

type AnyFn = (...args: unknown[]) => unknown;
type Bag = Record<string, unknown>;

/** Wrap every function of a WebGL context (or of an extension object) so each call is counted and timed by name. */
function wrapFunctions(target: object, prefix: string, wrapped: WeakSet<object>) {
  if (wrapped.has(target)) return;
  wrapped.add(target);
  const bag = target as Bag;
  for (const name in target) {
    let f: unknown;
    try {
      f = bag[name];
    } catch {
      continue;
    }
    if (typeof f !== 'function') continue;
    const fn = f as AnyFn;
    const id = probe.glId(prefix + name);
    const isGetExtension = prefix === '' && name === 'getExtension';
    bag[name] = function (this: unknown) {
      const a = performance.now();
      // eslint-disable-next-line prefer-rest-params
      const r = fn.apply(target, arguments as unknown as unknown[]);
      probe.gl(id, performance.now() - a);
      if (isGetExtension && r && typeof r === 'object') wrapFunctions(r, 'ext.', wrapped);
      return r;
    };
  }
}

/** How fast plain JavaScript runs here (the best of three): a number loop and an allocation loop, in ms. */
function bench() {
  let math = Infinity;
  let alloc = Infinity;
  for (let k = 0; k < 3; k++) {
    const a = performance.now();
    let s = 0;
    for (let i = 0; i < 3_000_000; i++) s += Math.sqrt(i) * 1.0001;
    const b = performance.now();
    const arr: { x: number; y: number }[] = [];
    for (let i = 0; i < 200_000; i++) arr.push({ x: i, y: s });
    const c = performance.now();
    math = Math.min(math, b - a);
    alloc = Math.min(alloc, c - b + (arr.length > 0 ? 0 : 1));
  }
  return { math: Math.round(math * 10) / 10, alloc: Math.round(alloc * 10) / 10 };
}

/** The smallest step the clock shows, in ms (1 on the iPhone, far less on the PC). */
function clockStep() {
  let min = Infinity;
  let last = performance.now();
  for (let i = 0, changes = 0; i < 2_000_000 && changes < 20; i++) {
    const t = performance.now();
    if (t !== last) {
      min = Math.min(min, t - last);
      last = t;
      changes++;
    }
  }
  return Math.round(min * 1000) / 1000;
}

export interface ProbeSetup {
  scene: () => string;
  /** Sends the lines to the PC with the file's head; resolves true when the PC took them. */
  post: (head: ProbeLine, lines: ProbeLine[]) => Promise<boolean>;
  /** Shows how many lines the PC has taken. */
  sent: (lines: number) => void;
}

/** Before the game is made: wrap what Phaser will keep references to. Returns the attach step. */
export function prepareProbe() {
  const wrapped = new WeakSet<object>();
  const canvasProto = HTMLCanvasElement.prototype as unknown as { getContext: AnyFn };
  const getContext = canvasProto.getContext;
  canvasProto.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
    const ctx = getContext.apply(this, args);
    if (ctx && typeof args[0] === 'string' && /webgl/.test(args[0])) wrapFunctions(ctx as object, '', wrapped);
    return ctx;
  };

  const list = Phaser.GameObjects.DisplayList.prototype as unknown as { addChildCallback: AnyFn; removeChildCallback: AnyFn };
  const added = list.addChildCallback;
  const removed = list.removeChildCallback;
  list.addChildCallback = function (this: unknown, ...a: unknown[]) {
    probe.objectMade();
    return added.apply(this, a);
  };
  list.removeChildCallback = function (this: unknown, ...a: unknown[]) {
    probe.objectGone();
    return removed.apply(this, a);
  };

  const text = Phaser.GameObjects.Text.prototype as unknown as { updateText: AnyFn };
  const updateText = text.updateText;
  text.updateText = function (this: unknown, ...a: unknown[]) {
    const t = performance.now();
    const r = updateText.apply(this, a);
    probe.textRun(performance.now() - t);
    return r;
  };

  const speed = bench();
  const step = clockStep();

  return {
    attach(game: Phaser.Game, setup: ProbeSetup) {
      const lines: ProbeLine[] = [];
      let sentLines = 0;
      let sending = false;
      const renderer = game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
      const gl = renderer.gl;
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      const head: ProbeLine = {
        head: 1,
        ua: navigator.userAgent,
        dpr: window.devicePixelRatio,
        vw: window.innerWidth,
        vh: window.innerHeight,
        canvas: `${game.scale.width}x${game.scale.height}`,
        // Whether the drawing surface the browser gave is smoothed (multisampled): the `aa=0` link asks for one that is not.
        smooth: gl.getContextAttributes()?.antialias ? 1 : 0,
        benchMath: speed.math,
        benchAlloc: speed.alloc,
        clockStep: step,
        glVersion: String(gl.getParameter(gl.VERSION)),
        gpu: info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '',
        batchSize: game.config.batchSize,
      };

      const send = (last = false) => {
        if (sending || lines.length === 0) return;
        sending = true;
        const batch = lines.splice(0, last ? lines.length : 400);
        void setup.post(head, batch).then((ok) => {
          sending = false;
          if (ok) setup.sent((sentLines += batch.length));
          else lines.unshift(...batch.slice(-2000));
        });
      };

      probe.start(
        () => performance.now(),
        (line) => {
          lines.push(line);
          // A window's line closes 10 s of frames: send what there is.
          if (line.w) setTimeout(send, 0);
        },
        setup.scene,
      );

      // A render into an off-screen texture (a Sketch commit or clear). The renderer makes its nodes after the game
      // has booted, so the handler is wrapped at the first frame that finds it.
      let nodeWrapped = false;
      const wrapNode = () => {
        const node = renderer.renderNodes?.getNode('DynamicTextureHandler') as unknown as { run: AnyFn } | null | undefined;
        if (!node) return;
        nodeWrapped = true;
        const run = node.run;
        node.run = function (this: unknown, ...a: unknown[]) {
          const t = performance.now();
          const r = run.apply(this, a);
          probe.dtRun(performance.now() - t);
          return r;
        };
      };
      wrapNode();
      game.events.on(Phaser.Core.Events.PRE_STEP, () => {
        if (!nodeWrapped) wrapNode();
        probe.preStep(performance.now());
      });
      game.events.on(Phaser.Core.Events.PRE_RENDER, () => probe.preRender(performance.now()));
      game.events.on(Phaser.Core.Events.POST_RENDER, () => probe.postRender(performance.now()));

      for (const type of ['touchstart', 'touchend'] as const)
        window.addEventListener(type, () => probe.touch(performance.now()), { capture: true, passive: true });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) return;
        probe.flush();
        send(true);
      });
    },
  };
}
