// What the long frames hold (SB-T15-Q20): the iPhone 13 drops about 1.2 frames a second over 34 ms in round 2.
// Opens a level in headless Chrome at iPhone size (390x844 at 3 device pixels), slows the CPU with
// Emulation.setCPUThrottlingRate to come near the phone, keeps it playing with the bot's taps, and records a Chrome
// trace of the renderer's main thread. Every frame over 34 ms (from one Phaser frame's end to the next, as
// src/platform/frameRate.ts counts them on the phone) is listed with what ran in its gap: garbage collection,
// Phaser's step, timers, input, style and paint. The totals over all frames come after.
// Needs the page's ?test hook. Usage:
//   node tools/frame_trace.mjs <url> [level] [seconds] [cpu throttle] [chrome.exe]
// Prints JSON; with SB_TRACE=<file> also writes the raw trace (open it in Chrome's Performance panel).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl, level = '12', secs = '20', rate = '4', chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] =
  process.argv.slice(2);
if (!rawUrl) throw new Error('usage: node tools/frame_trace.mjs <url> [level] [seconds] [cpu throttle] [chrome.exe]');
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + `test&level=${level}`;
const port = 9338;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbtrace-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--mute-audio',
  '--window-size=390,844', '--no-first-run', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });

let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
  } catch { /* not up yet */ }
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
const traceEvents = [];
let traceDone = null;
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); }
  else if (m.method === 'Tracing.dataCollected') traceEvents.push(...m.params.value);
  else if (m.method === 'Tracing.tracingComplete') traceDone?.();
});
const send = (method, params = {}) => new Promise((res) => { pending.set(++id, res); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;
const touch = async (p) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await sleep(40);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};

await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Page.navigate', { url });
for (let i = 0; i < 100 && !(await evaluate("!!window.__sb && __sb.state().scene === 'level'")); i++) await sleep(100);
await sleep(600);
if (await evaluate("!!document.querySelector('.sb-pause.on')")) await touch({ x: 195, y: 422 });
await send('Emulation.setCPUThrottlingRate', { rate: Number(rate) });

// Phaser's frames in page time: step start (PRE_STEP) and end (POST_RENDER), as the phone's frame counter sees them.
await evaluate(`(() => { const g = __sb.game; let a = 0; window.__fr = [];
  g.events.on('prestep', () => { a = performance.now(); });
  g.events.on('postrender', () => { window.__fr.push([a, performance.now()]); }); })()`);

// Overdraw: the screen area every visible textured object covers, clipped to the canvas, over the canvas area (the
// GPU fills and blends each of those pixels every frame). Graphics objects are counted by their bounds.
const overdrawExpr = (sceneKey) => `(() => { const g = __sb.game; const sc = g.scene.getScene('${sceneKey}'); const cam = sc.cameras.main;
  const W = g.scale.width, H = g.scale.height, v = cam.worldView, k = W / v.width; let area = 0; const big = [];
  const walk = (l) => { for (const o of l) { if (!o.visible || o.alpha === 0) continue; if (o.list) { walk(o.list); continue; }
    if (!o.getBounds) continue; const b = o.getBounds();
    const x0 = Math.max(0, (b.x - v.x) * k), y0 = Math.max(0, (b.y - v.y) * k);
    const x1 = Math.min(W, (b.right - v.x) * k), y1 = Math.min(H, (b.bottom - v.y) * k);
    if (x1 <= x0 || y1 <= y0) continue; const a = (x1 - x0) * (y1 - y0); area += a;
    if (a > W * H * 0.05) big.push({ type: o.type, tex: o.texture?.key + ':' + (o.frame?.name ?? ''), share: Math.round(a / (W * H) * 100) / 100 }); } };
  walk(sc.children.list); return { canvas: [W, H], overdraw: Math.round(area / (W * H) * 100) / 100, big }; })()`;
const overdraw = await evaluate(overdrawExpr('level'));

// WebGL calls that can stall a phone's GPU pipe (uploads, buffer reallocations, shader work, sync queries), counted
// for the whole run with the frame they fell in; and Phaser Text redraws (a canvas drawn and uploaded each time).
await evaluate(`(() => { const gl = __sb.game.renderer.gl; window.__gl = { calls: {}, frames: {} }; let frame = 0;
  __sb.game.events.on('postrender', () => { frame++; });
  for (const n of ['texImage2D', 'texSubImage2D', 'bufferData', 'createTexture', 'deleteTexture', 'generateMipmap', 'compileShader',
    'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getError', 'readPixels', 'finish', 'createFramebuffer', 'createBuffer']) {
    const f = gl[n].bind(gl);
    gl[n] = (...a) => { __gl.calls[n] = (__gl.calls[n] ?? 0) + 1; (__gl.frames[frame] ??= []).push(n); return f(...a); };
  }
  const T = Object.getPrototypeOf(__sb.game.scene.getScene('level').add.text(0, 0, '')).constructor.prototype;
  const u = T.updateText; T.updateText = function (...a) { __gl.calls['Text.updateText:' + JSON.stringify(this.text).slice(0, 12)] = (__gl.calls['Text.updateText:' + JSON.stringify(this.text).slice(0, 12)] ?? 0) + 1; (__gl.frames[frame] ??= []).push('Text'); return u.apply(this, a); };
})()`);
await evaluate('window.__gl.calls = {}; window.__gl.frames = {}');
// Tap times in page time, to compare the frames after a tap with the rest.
await evaluate(`(() => { window.__taps = []; __sb.game.scene.getScene('level').input.on('pointerdown', () => __taps.push(performance.now())); })()`);

let tapping = true;
const keepPlaying = (async () => {
  while (tapping) {
    const s = await evaluate('__sb.state()');
    if (s?.phase && s.phase !== 'playing' && s.phase !== 'ready') break;
    const p = (await evaluate('__sb.botTarget()')) ?? (await evaluate('__sb.anyPlate()'));
    if (p) await touch(p);
    await sleep(700);
  }
})();

const categories = ['devtools.timeline', 'v8', 'v8.gc', 'blink.user_timing', 'disabled-by-default-devtools.timeline',
  'disabled-by-default-devtools.timeline.frame', 'disabled-by-default-v8.gc', 'gpu', 'viz'];
await send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: categories, recordMode: 'recordContinuously' } });
// Mark the trace's clock against page time, so page frames can be laid on trace events.
await evaluate(`performance.mark('sb-sync', { detail: performance.now() })`);
await evaluate('window.__fr = []');
await sleep(Number(secs) * 1000);
const frames = await evaluate('window.__fr');
const gl = await evaluate('window.__gl');
const tapTimes = await evaluate('window.__taps');
const phase = (await evaluate('__sb.state()'))?.phase;
const heap = await evaluate('performance.memory ? [performance.memory.usedJSHeapSize, performance.memory.totalJSHeapSize] : null');
const done = new Promise((r) => { traceDone = r; });
await send('Tracing.end');
await done;
tapping = false;
await keepPlaying;
await send('Emulation.setCPUThrottlingRate', { rate: 1 });
if (process.env.SB_TRACE) writeFileSync(process.env.SB_TRACE, JSON.stringify({ traceEvents }));

// The renderer's main thread: the thread named CrRendererMain in the process that holds the page's sync mark.
const sync = traceEvents.find((e) => e.name === 'sb-sync' && e.ph !== 'e');
const pid = sync.pid;
const tid = traceEvents.find((e) => e.ph === 'M' && e.name === 'thread_name' && e.pid === pid && e.args.name === 'CrRendererMain').tid;
// Trace time (µs) = page time (ms) * 1000 + offset; the mark's detail holds page time at its trace timestamp.
const detail = sync.args?.data?.detail ? JSON.parse(sync.args.data.detail) : null;
const pageAtMark = typeof detail === 'number' ? detail : sync.args?.detail;
const offset = sync.ts - pageAtMark * 1000;
const toPage = (ts) => (ts - offset) / 1000;

const main = traceEvents.filter((e) => e.pid === pid && e.tid === tid && e.ph === 'X' && e.dur !== undefined);
const isGc = (n) => /GC|Scavenge|MarkCompact|Sweep|Finaliz/i.test(n);
const kind = (e) => {
  const n = e.name;
  if (isGc(n)) return 'gc';
  if (n === 'FireAnimationFrame') return 'raf';
  if (n === 'TimerFire') return 'timer';
  if (n === 'EventDispatch') return `input:${e.args?.data?.type ?? ''}`;
  if (n === 'FunctionCall') return null; // inside the tasks above
  if (/Paint|Layout|UpdateLayoutTree|Layerize|Commit|PrePaint|RecalculateStyles/.test(n)) return 'style/paint';
  if (/ParseHTML|EvaluateScript|v8.compile|CompileScript/.test(n)) return 'script-load';
  return null;
};
// Top-level tasks (RunTask) and every GC event; GC can sit inside a task, so it is counted on its own.
const tasks = main.filter((e) => e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask');
// The outer GC events only (their V8.GC_* parts sit inside them): young (MinorGC), full (MajorGC), marking steps.
const gcs = main.filter((e) => ['MinorGC', 'MajorGC', 'V8.GCIncrementalMarking'].includes(e.name));
const named = main.filter((e) => kind(e));
const inGap = (list, a, b) => list.filter((e) => e.ts < b && e.ts + e.dur > a);

// Slow steps: frames whose Phaser step (update and render, JS) took longer than SLOW ms, with what ran inside.
const SLOW = Number(process.env.SB_SLOW ?? 8);
const slow = [];
for (const [a0, b0] of frames) {
  if (b0 - a0 <= SLOW) continue;
  const a = a0 * 1000 + offset;
  const b = b0 * 1000 + offset;
  const inner = main.filter((e) => e.ts >= a && e.ts + e.dur <= b && e.dur > 1000 && !/^(RunTask|ThreadControllerImpl::RunTask|FireAnimationFrame|FunctionCall)$/.test(e.name));
  slow.push({ at: Math.round(b0), step: Math.round((b0 - a0) * 10) / 10,
    inner: inner.map((e) => `${e.name}${e.args?.data?.functionName ? '(' + e.args.data.functionName + ')' : ''} ${Math.round(e.dur / 100) / 10}`).slice(0, 8) });
}

const long = [];
const gaps = [];
for (let i = 1; i < frames.length; i++) {
  const gap = frames[i][1] - frames[i - 1][1];
  gaps.push(gap);
  if (gap <= 34) continue;
  const a = frames[i - 1][1] * 1000 + offset;
  const b = frames[i][1] * 1000 + offset;
  const gcMs = inGap(gcs, a, b).reduce((s, e) => s + Math.min(e.ts + e.dur, b) / 1000 - Math.max(e.ts, a) / 1000, 0);
  const by = {};
  for (const e of inGap(named, a, b)) {
    const k = kind(e);
    if (k === 'gc') continue;
    by[k] = Math.round(((by[k] ?? 0) + e.dur / 1000) * 10) / 10;
  }
  const busy = inGap(tasks, a, b).reduce((s, e) => s + (Math.min(e.ts + e.dur, b) - Math.max(e.ts, a)) / 1000, 0);
  long.push({
    at: Math.round(frames[i][1]),
    gap: Math.round(gap * 10) / 10,
    step: Math.round((frames[i][1] - frames[i][0]) * 10) / 10,
    mainBusy: Math.round(busy * 10) / 10,
    gc: Math.round(gcMs * 10) / 10,
    gcNames: [...new Set(inGap(gcs, a, b).map((e) => e.name))].join(' '),
    ...by,
  });
}

// Phaser's step in the frames within 500 ms after a tap, against the frames with no tap in the 500 ms before.
const afterTap = (t) => tapTimes.some((x) => t >= x && t - x < 500);
const stepsOf = (pred) => frames.filter((f) => pred(f[1])).map((f) => f[1] - f[0]).sort((x, y) => x - y);
const stepTap = stepsOf(afterTap);
const stepQuiet = stepsOf((t) => !afterTap(t));

const sorted = [...gaps].sort((x, y) => x - y);
const steps = frames.map((f) => f[1] - f[0]).sort((x, y) => x - y);
const q = (arr, p) => Math.round(arr[Math.min(arr.length - 1, Math.floor(arr.length * p))] * 100) / 100;
const span = (frames.at(-1)[1] - frames[0][1]) / 1000;
const totalBy = (list) => Math.round(list.reduce((s, e) => s + e.dur / 1000, 0));
const gcByName = {};
for (const e of gcs) gcByName[e.name] = Math.round(((gcByName[e.name] ?? 0) + e.dur / 1000) * 10) / 10;
console.log(JSON.stringify({
  url, cpuThrottle: Number(rate), phase, heap, overdraw,
  glCalls: gl.calls, glFramesWithCalls: Object.keys(gl.frames).length,
  frames: frames.length, seconds: Math.round(span * 10) / 10, fps: Math.round((frames.length / span) * 10) / 10,
  gapMs: { p50: q(sorted, 0.5), p95: q(sorted, 0.95), p99: q(sorted, 0.99), max: q(sorted, 1) },
  stepMs: { p50: q(steps, 0.5), p95: q(steps, 0.95), p99: q(steps, 0.99), max: q(steps, 1) },
  taps: tapTimes.length,
  stepAfterTap: stepTap.length && { n: stepTap.length, mean: Math.round(stepTap.reduce((a, b) => a + b, 0) / stepTap.length * 100) / 100, p95: q(stepTap, 0.95), max: q(stepTap, 1) },
  stepQuiet: stepQuiet.length && { n: stepQuiet.length, mean: Math.round(stepQuiet.reduce((a, b) => a + b, 0) / stepQuiet.length * 100) / 100, p95: q(stepQuiet, 0.95), max: q(stepQuiet, 1) },
  long34: long.length, long34PerSec: Math.round((long.length / span) * 100) / 100,
  long34WithGcOver5: long.filter((l) => l.gc > 5).length,
  totals: { mainTasksMs: totalBy(tasks), gcMs: totalBy(gcs), gcByName },
  slowSteps: slow.length, slow: slow.slice(0, 30),
  long,
}, null, 2));
ws.close();
proc.kill();
await sleep(300);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold it */ }
