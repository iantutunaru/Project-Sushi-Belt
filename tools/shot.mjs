// Screenshots of the game in headless Chrome on an iPhone-sized screen (390x844 at 3x), for option sheets.
// Usage: node tools/shot.mjs <out-folder> <name>=<url> [<name>=<url> ...]
//   e.g. node tools/shot.mjs docs/design/shots peek="http://localhost:5173/?level=dig6&stack=a"
// A url may end in `#taps=N`: the page's ?test hook then taps the bot's plate N times first (needs ?test).
// Env: SB_CHROME (path to chrome.exe), SB_WAIT_MS (wait after load, default 800), SB_AFTER_MS (wait after the
// taps, default 0).
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [outDir, ...pairs] = process.argv.slice(2);
if (!outDir || !pairs.length) throw new Error('usage: node tools/shot.mjs <out-folder> <name>=<url> ...');
const chrome = process.env.SB_CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const waitMs = Number(process.env.SB_WAIT_MS ?? 800);
const port = 9337;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbshot-'));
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
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.value;
const touch = async (p) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await sleep(40);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};

await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
mkdirSync(outDir, { recursive: true });
for (const pair of pairs) {
  const eq = pair.indexOf('=');
  const name = pair.slice(0, eq);
  const [url, hash] = pair.slice(eq + 1).split('#taps=');
  await send('Page.navigate', { url });
  await sleep(waitMs);
  if (await evaluate("!!document.querySelector('.sb-pause.on')")) { await touch({ x: 195, y: 60 }); await sleep(200); }
  for (let i = 0; i < Number(hash ?? 0); i++) {
    const p = await evaluate('__sb.botTarget() ?? __sb.anyPlate()');
    if (p) await touch(p);
    await sleep(450);
  }
  await sleep(Number(process.env.SB_AFTER_MS ?? 0));
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(outDir, `${name}.png`), Buffer.from(r.data, 'base64'));
  console.log(`${name}.png`);
}
ws.close();
proc.kill();
await sleep(400);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may hold files */ }
