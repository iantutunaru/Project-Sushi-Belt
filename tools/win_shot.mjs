// SB-T11: the Win panel at iPhone size, headless: a first visit to the link (fresh storage), level 1 played to the
// win by the greedy bot, a screenshot once the panel has settled. For the A/B option sheet (SB-T11-Q2).
// Usage: node tools/win_shot.mjs <url> <out.png> [chrome.exe]   (the ?test hook is added; time limit 90 s)
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl, out, chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
if (!rawUrl || !out) throw new Error('usage: node tools/win_shot.mjs <url> <out.png>');
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test';
const port = 9341;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const limit = setTimeout(() => { console.error('win_shot: stopped at its 90 s limit'); finish(2); }, 90000);
const profile = mkdtempSync(join(tmpdir(), 'sbwin-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--mute-audio', '--window-size=390,844', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
function finish(code) {
  clearTimeout(limit);
  proc.kill();
  setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch { /* still locked */ } process.exit(code); }, 500);
}

let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { /* not up yet */ }
}
if (!target) { console.error('headless Chrome did not start'); finish(2); await new Promise(() => {}); }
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
await send('Page.navigate', { url });
for (let i = 0; i < 80 && !(await evaluate("!!window.__sb && __sb.state().scene === 'level'")); i++) await sleep(100);
await sleep(400);
for (let i = 0; i < 1500; i++) {
  const s = await evaluate('__sb.state()');
  if (s.phase === 'won' || s.phase === 'failed') break;
  const p = await evaluate('__sb.botTarget()');
  if (p) await touch(p);
  await sleep(50);
}
const phase = (await evaluate('__sb.state()')).phase;
await sleep(2500);
const r = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(out, Buffer.from(r.data, 'base64'));
console.log(`${phase === 'won' ? 'won' : 'NOT WON (' + phase + ')'}; ${out}`);
finish(phase === 'won' ? 0 : 1);
