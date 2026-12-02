// SB-T16: a level played headless by the bot (or idle after one tap), the level scene frozen a set time after the
// nth core event, screenshot at iPhone size. Usage: node tools/game_freeze.mjs <url ?level=N&test> <out.png> <event> <afterMs> <play|idle|mash> [nth]
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, event, afterMs, mode, nth = '1'] = process.argv.slice(2);
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9343;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbgf-'));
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
await sleep(2500);
if (await evaluate("!!document.querySelector('.sb-pause.on')")) { await touch({ x: 195, y: 60 }); await sleep(300); }
const hooked = await evaluate(`(() => {
  const s = window.__sb.game.scene.getScenes(true).find(s => s.board && s.board.sim);
  if (!s) return 'no level scene';
  let n = 0;
  window.__frozen = false;
  s.board.sim.on(e => { if (e.type === '${event}' && ++n === ${Number(nth)}) setTimeout(() => { s.scene.pause(); window.__frozen = true; }, ${Number(afterMs)}); });
  return s.scene.key;
})()`);
console.log('scene', hooked);
for (let i = 0; i < 400 && !(await evaluate('window.__frozen')); i++) {
  if (mode === 'play') {
    const p = await evaluate('__sb.botTarget() ?? null');
    if (p) await touch(p);
    await sleep(450);
  } else if (mode === 'mash') {
    // SB-T16 chat 4: taps any plate every 150 ms, so the tray fills and a tap is refused for it ('full').
    const p = await evaluate('__sb.anyPlate()');
    if (p) await touch(p);
    await sleep(150);
  } else {
    if (i === 0) { const p = await evaluate('__sb.anyPlate()'); if (p) await touch(p); }
    await sleep(250);
  }
}
await sleep(300);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log(out, await evaluate('window.__frozen'));
ws.close();
proc.kill();
