// SB-T19 chat 4 (Q10): the chef's bubble at other sizes, shot in the running game (headless Chrome, iPhone size).
// node art/pipeline/t19_bubble_sizes.mjs <url ?level=N&test> <outPrefix> <state: pair|stack|single|frost|count> <play|idle> <f:g,...>
// Freezes the level scene when the chef's bubble shows <state>, then for each option re-renders the chef view with the
// bubble scaled by f about its tail tip and its contents by g about the bubble's centre, and screenshots to
// <outPrefix>_<state>_<f>.png (options must differ in f). `1:1` shoots the build as it is. For t19_bubble_sheet.py,
// give <outPrefix> as <dir>/o. The sizes are relative to the build's bubble (SB-T19-Q10's sheet was made on 4111c30's 92 x 72).
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, state, mode, optsArg] = process.argv.slice(2);
const opts = optsArg.split(',').map((s) => s.split(':').map(Number));
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9352;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbbs-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--mute-audio', '--window-size=390,844', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch {}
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
const evaluate = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result?.value;
};
const touch = async (p) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await sleep(40);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Page.navigate', { url });
await sleep(3000);
if (await evaluate("!!document.querySelector('.sb-pause.on')")) { await touch({ x: 195, y: 60 }); await sleep(300); }
const cond = {
  pair: 'c.board && c.board.visible',
  stack: 'c.plateUnder.visible && !(c.board && c.board.visible) && !c.bang.visible',
  single: 'c.plate.visible && !c.plateUnder.visible && !(c.frost && c.frost.visible) && !c.bang.visible',
  frost: 'c.frost && c.frost.visible',
  count: 'c.bang.visible && c.plate.visible',
}[state];
console.log('hook', await evaluate(`(() => {
  const s = window.__sb.game.scene.getScenes(true).find(s => s.board && s.board.sim);
  if (!s) return 'no level scene';
  const c = s.board.views.chef;
  window.__c = c; window.__s = s; window.__f = [1, 1]; window.__frozen = false;
  // Undo last frame's change, let the view render, keep its values, apply the option.
  const orig = c.render.bind(c);
  const keep = new Map();
  c.render = (sim, time) => {
    window.__args = [sim, time];
    for (const [o, v] of keep) { o.x = v.x; o.y = v.y; o.setScale(v.sx, v.sy); }
    orig(sim, time);
    keep.clear();
    const [f, g] = window.__f;
    const b = c.bubble;
    const parts = [c.bubble, c.bang, c.plate, c.plateUnder, c.board, c.frost].filter(Boolean);
    for (const o of parts) keep.set(o, { x: o.x, y: o.y, sx: o.scaleX, sy: o.scaleY });
    const ax = b.x, ay = b.y + (1 - b.originY) * b.displayHeight; // the tail tip: the frame's pivot is the body's centre
    const cx = ax, cy = ay + (b.y - ay) * f; // the bubble's new centre
    const b0 = keep.get(b);
    for (const o of parts) {
      const v = keep.get(o);
      if (o === c.bubble || o === c.bang) { o.x = ax + (v.x - ax) * f; o.y = ay + (v.y - ay) * f; o.setScale(v.sx * (o === c.bang ? 1 : f), v.sy * (o === c.bang ? 1 : f)); }
      else { o.x = cx + (v.x - b0.x) * g; o.y = cy + (v.y - b0.y) * g; o.setScale(v.sx * g, v.sy * g); }
    }
  };
  const iv = setInterval(() => { if (${cond}) { clearInterval(iv); s.scene.pause(); window.__frozen = true; } }, 5);
  return 'ok';
})()`));
for (let i = 0; i < 600 && !(await evaluate('window.__frozen')); i++) {
  if (mode === 'play') {
    const p = await evaluate('__sb.botTarget() ?? null');
    if (p) await touch(p);
    await sleep(450);
  } else {
    if (i === 0) { const p = await evaluate('__sb.anyPlate()'); if (p) await touch(p); }
    await sleep(250);
  }
}
const frozen = await evaluate('window.__frozen');
console.log('frozen', frozen);
if (frozen) {
  for (const [f, g] of opts) {
    await evaluate(`window.__f = [${f}, ${g}]; window.__c.render(...window.__args); true`);
    await sleep(250);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const file = `${out}_${state}_${f}.png`;
    writeFileSync(file, Buffer.from(shot.data, 'base64'));
    console.log(file, await evaluate(`JSON.stringify({bx: __c.bubble.x, by: __c.bubble.y, bs: __c.bubble.scaleX, w: __c.bubble.displayWidth, h: __c.bubble.displayHeight})`));
  }
}
ws.close();
proc.kill();
