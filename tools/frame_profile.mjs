// Where the frame time goes (SB-T15 Done when 6, the phone's heat; SB-T14-Q18): opens a level in headless Chrome at
// iPhone size (390x844 at 3 device pixels), keeps it playing with the bot's taps, and times Phaser's whole step
// (update and render, in JS) per frame under conditions: as built, every Graphics object hidden, every Image hidden.
// The difference says what the code-drawn parts cost against the sprites. Prints the WebGL renderer it ran on: a
// software renderer (SwiftShader) makes drawing cost CPU, so compare the conditions, not the absolute numbers.
// Needs the page's ?test hook. Usage: node tools/frame_profile.mjs <url> [level] [seconds per condition] [chrome.exe]
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl, level = '12', secs = '8', chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
if (!rawUrl) throw new Error('usage: node tools/frame_profile.mjs <url> [level] [seconds] [chrome.exe]');
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + `test&level=${level}`;
const port = 9337;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbprof-'));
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
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => { pending.set(++id, res); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;
const touch = async (p) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await sleep(40);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};

await send('Runtime.enable');
await send('Performance.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Page.navigate', { url });
for (let i = 0; i < 100 && !(await evaluate("!!window.__sb && __sb.state().scene === 'level'")); i++) await sleep(100);
await sleep(600);
if (await evaluate("!!document.querySelector('.sb-pause.on')")) await touch({ x: 195, y: 422 });

const renderer = await evaluate(`(() => { const gl = __sb.game.renderer.gl; const e = gl.getExtension('WEBGL_debug_renderer_info');
  return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); })()`);
// Time Phaser's step (update + render) per frame: from the game's PRE_STEP event to its POST_RENDER event.
await evaluate(`(() => { const g = __sb.game; let a = 0; window.__prof = { ms: [], at: [] };
  g.events.on('prestep', () => { a = performance.now(); });
  g.events.on('postrender', () => { const b = performance.now(); window.__prof.ms.push(b - a); window.__prof.at.push(b); }); })()`);
// The heaviest Graphics objects: command count, depth, position of the first draw command's owner.
const heavy = await evaluate(`(() => { const sc = __sb.game.scene.getScene('level'); const out = [];
  const walk = (l, path) => { for (const o of l) { if (o.list) walk(o.list, path + '/c'); else if (o.type === 'Graphics') out.push({ cmds: o.commandBuffer.length, depth: o.depth, path, visible: o.visible }); } };
  walk(sc.children.list, ''); return out.sort((a, b) => b.cmds - a.cmds).slice(0, 12); })()`);
const objects = await evaluate(`(() => { const sc = __sb.game.scene.getScene('level'); const n = { Graphics: 0, commands: 0, Image: 0, Text: 0, other: 0 };
  const walk = (l) => { for (const o of l) { if (o.list) walk(o.list); else if (o.type === 'Graphics') { n.Graphics++; n.commands += o.commandBuffer.length; }
    else if (o.type in n) n[o.type]++; else n.other++; } }; walk(sc.children.list); return n; })()`);

// Show or hide every object of one type in the level scene (containers walked).
const setType = (type, visible) => evaluate(`(() => { const sc = __sb.game.scene.getScene('level');
  const walk = (l) => { for (const o of l) { if (o.list) walk(o.list); else if (o.type === '${type}') o.setVisible(${visible}); } }; walk(sc.children.list); })()`);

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

const metric = async () => Object.fromEntries((await send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
const measure = async (name) => {
  await evaluate('window.__prof.ms = []; window.__prof.at = []');
  const m0 = await metric();
  await sleep(Number(secs) * 1000);
  const m1 = await metric();
  const p = await evaluate('window.__prof');
  const ms = [...p.ms].sort((a, b) => a - b);
  const span = (p.at.at(-1) - p.at[0]) / 1000;
  const dt = m1.Timestamp - m0.Timestamp;
  return {
    name,
    phase: (await evaluate('__sb.state()'))?.phase,
    fps: Math.round((p.at.length / span) * 10) / 10,
    stepMsMean: Math.round((ms.reduce((a, b) => a + b, 0) / ms.length) * 100) / 100,
    stepMsP95: Math.round(ms[Math.floor(ms.length * 0.95)] * 100) / 100,
    // Share of wall time the page's main thread was busy (Chrome's TaskDuration over the window).
    busy: Math.round(((m1.TaskDuration - m0.TaskDuration) / dt) * 1000) / 10 + '%',
  };
};

const results = [];
results.push(await measure('as built'));
await setType('Graphics', false);
results.push(await measure('Graphics hidden'));
await setType('Graphics', true);
await setType('Image', false);
results.push(await measure('Images hidden'));
await setType('Image', true);
results.push(await measure('as built again'));
tapping = false;
await keepPlaying;

console.log(JSON.stringify({ url, renderer, objects, heavy, results }, null, 2));
ws.close();
proc.kill();
await sleep(300);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold it */ }
