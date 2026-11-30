// SB-T04 round 5 bug check: after "Paused, tap to continue" is tapped with a real touch, do plates still take taps?
// Headless Chrome with touch emulation; touches go through the DevTools protocol (trusted events, like a finger).
// Prints taps before and after the pause. Usage: node tools/touch_resume_check.mjs <url> [chrome.exe]
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
const port = 9335;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbtouch-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--mute-audio', '--window-size=390,844', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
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
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;

await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Page.navigate', { url });
await sleep(2500);

const touch = async (x, y) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  await sleep(60);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(120);
};
// Screen position of a plate on the lower half, computed the way the spikes fit the design area.
const platePos = `(() => { const s = window.__sbSim; const w = innerWidth, h = innerHeight; const k = Math.min(w/540, h/960);
  const ox = (w - 540*k)/2, oy = (h - 960*k)/2; let best = null;
  s.plates.forEach((p, i) => { if (!p.flying && p.y > 600 && (!best || p.y > best.y)) best = { i, x: ox + p.x*k, y: oy + p.y*k }; });
  return best; })()`;
const tapPlate = async () => { const p = await evaluate(platePos); await touch(p.x, p.y); };

await tapPlate();
await sleep(600);
const before = await evaluate('window.__sbSim.taps');
await evaluate("window.dispatchEvent(new Event('blur')); 'paused'");
await sleep(300);
await touch(195, 420); // the Paused overlay covers the page
await sleep(300);
const resumed = await evaluate("!document.querySelector('.sb-pause').classList.contains('on')");
const perTap = [];
for (let i = 0; i < 4; i++) {
  const t0 = await evaluate('window.__sbSim.taps');
  await tapPlate();
  await sleep(500);
  perTap.push((await evaluate('window.__sbSim.taps')) - t0);
}
console.log(JSON.stringify({ url, tapsBeforePause: before, resumed, perTapAfterResume: perTap }));
ws.close();
proc.kill();
await sleep(400);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may hold files */ }
