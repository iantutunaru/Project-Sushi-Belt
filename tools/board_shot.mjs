// A level's opening board as a phone-sized screenshot, the same on every run, for comparing the board before and
// after a change to how it is drawn (SB-T18: the order bubbles as baked images). The level stands at its first frame
// (nothing tapped); with `ticks` the first dish of every seated order is marked delivered, so the ticks and the
// dimmed icons show too. The game loop is put to sleep before the shot.
//
//   node tools/board_shot.mjs <url> <out.png> [ticks] [decor=0|1] [chrome.exe]
//   e.g. node tools/board_shot.mjs "http://localhost:4175/?level=12" shots/l12.png ticks
// Compare two shots with tools/board_diff.py.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const [rawUrl, out] = args;
if (!rawUrl || !out) throw new Error('usage: node tools/board_shot.mjs <url> <out.png> [ticks] [chrome.exe]');
const ticks = args.includes('ticks');
const chrome = args.find((a) => /chrome\.exe$/i.test(a)) ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test';
const port = 9338;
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
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;

try {
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await send('Page.navigate', { url });
  for (let i = 0; i < 100 && !(await evaluate("!!window.__sb && __sb.state().scene === 'level'")); i++) await sleep(100);
  // The new-dish card, if the level opens with one: the level is opened again (the card is now seen).
  await sleep(500);
  // `decor=0` or `decor=1`: every decor slot filled with that shop option (SB-T17's board check), the level reopened.
  const decor = args.find((a) => /^decor=[01]$/.test(a))?.slice(6);
  if (decor) await evaluate(`(() => { const m = __sb.game.registry.get('meta'); for (const k of Object.keys(m.progress.placed)) m.progress.placed[k] = 'decor:' + k + ':${decor}'; })()`);
  if (decor || (await evaluate("__sb.game.scene.getScene('level').blockers > 0"))) {
    await evaluate("(() => { const s = __sb.game.scene.getScene('level'); s.scene.restart({ level: s.level }); })()");
    await sleep(800);
  }
  const state = await evaluate(`(async () => {
    const scene = __sb.game.scene.getScene('level');
    const frames = (n) => new Promise((r) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : r()); f(); });
    if (${ticks}) {
      for (const c of scene.sim.customers.seats) if (c && c.order.length > 1) c.delivered[0] = true;
      scene.dirty = true;
    }
    await frames(4);
    __sb.game.loop.sleep();
    await frames(2);
    return { level: scene.sim.level.id, phase: scene.sim.phase, seats: scene.sim.customers.seats.map((c) => c && c.order.length), textures: __sb.textures(), placeholders: __sb.placeholders() };
  })()`);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(out, Buffer.from(shot.data, 'base64'));
  console.log(JSON.stringify({ out, ...state }));
} finally {
  ws.close();
  proc.kill();
  await sleep(300);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome still holds it */ }
}
