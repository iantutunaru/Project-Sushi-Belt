// SB-T11 round 2's steps, headless at iPhone size: level 1 played to the win by the greedy bot, the Win panel's x2
// tapped, the mock ad waited out and closed, then 16 s more so the frame-rate window with the ad's seconds is sent
// (a window is logged up to 10 s after the close, and sent a second later).
// With a `round=<name>` link the page sends its files to the PC as in a real round (docs/sessions/events/ and
// frames/); `python tools/ad_fps.py --round <name>` then reads them. Proves a round's links before the user plays.
// Usage: node tools/ad_dry_run.mjs <url> [chrome.exe]   (the ?test hook is added; time limit 90 s)
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl, chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
if (!rawUrl) throw new Error('usage: node tools/ad_dry_run.mjs <url>');
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test';
const port = 9343;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const limit = setTimeout(() => { console.error('ad_dry_run: stopped at its 90 s limit'); finish(2); }, 90000);
const profile = mkdtempSync(join(tmpdir(), 'sbad-'));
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
/** Wait for a kit button by id (up to `ms`), then tap it; false if it never showed. */
const tapButton = async (name, ms) => {
  for (let waited = 0; waited < ms; waited += 100) {
    const t = await evaluate(`(() => { const t = __sb.taps()[${JSON.stringify(name)}]; return t && t.enabled ? t : null; })()`);
    if (t) { await touch(t); return true; }
    await sleep(100);
  }
  return false;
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
const canvas = await evaluate("(() => { const c = document.querySelector('canvas'); return c.width + 'x' + c.height + ' shown ' + Math.round(c.getBoundingClientRect().width) + 'x' + Math.round(c.getBoundingClientRect().height) + ', smoothing ' + (__sb.game.renderer.gl.getContextAttributes().antialias ? 'on' : 'off'); })()");
const x2 = phase === 'won' && (await tapButton('x2', 6000));
const closed = x2 && (await tapButton('adClose', 9000));
if (closed) await sleep(16000);
console.log(`level 1 ${phase}; canvas ${canvas}; x2 ${x2 ? 'tapped' : 'NOT TAPPED'}; ad ${closed ? 'closed' : 'NOT CLOSED'}`);
finish(closed ? 0 : 1);
