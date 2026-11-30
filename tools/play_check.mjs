// SB-T06 headless check: plays the game in headless Chrome with real touch events (DevTools protocol, trusted
// events like a finger) on an iPhone-sized screen. Checks, in order:
//   1. a tap on a plate still works after the pause screen (SB-T04 round 5: Phaser's held touch pointer),
//   2. a win by a greedy player, then Play again restarts the level,
//   3. an overflow fail when the player stops after one tap: two strikes first, the third fails (fail form B,
//      SB-T07-Q23; a level with one strike fails at the first countdown), then Retry restarts the level.
// Needs the page's ?test hook. Usage: node tools/play_check.mjs <url> [chrome.exe]
// With SB_SHOTS=<folder> set, it also saves screenshots (mid-play, win panel, fail panel) there.
//   e.g. npm run build && npm run preview, then node tools/play_check.mjs http://localhost:4173/
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl, chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
if (!rawUrl) throw new Error('usage: node tools/play_check.mjs <url> [chrome.exe]');
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test';
const port = 9336;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbplay-'));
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
const errors = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(JSON.stringify(m.params.args.map((a) => a.value)));
});
const send = (method, params = {}) => new Promise((res) => { pending.set(++id, res); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;

await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Page.navigate', { url });
for (let i = 0; i < 50 && !(await evaluate('!!window.__sb')); i++) await sleep(100);
await sleep(500);

const touch = async (p) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await sleep(40);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const state = () => evaluate('__sb.state()');
const shots = process.env.SB_SHOTS;
const shot = async (name) => {
  if (!shots) return;
  mkdirSync(shots, { recursive: true });
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(shots, `${name}.png`), Buffer.from(r.data, 'base64'));
};
const overlayOn = () => evaluate("!!document.querySelector('.sb-pause.on')");
const results = {};
const t0 = Date.now();
const waitFor = async (pred, ms) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await pred()) return true;
    await sleep(100);
  }
  return false;
};

// Headless pages may start unfocused: clear any pause first, with a real touch.
if (await overlayOn()) { await touch({ x: 195, y: 422 }); await sleep(200); }
if (shots) { await sleep(2300); await shot('0-first-move-hint'); } // the hand shows after 2 s without a tap

// 1. Pause, resume with a real touch, then tap a plate: the first tap must start the level.
await evaluate("window.dispatchEvent(new Event('blur')); 1");
await sleep(200);
const pausedShown = await overlayOn();
await touch({ x: 195, y: 422 });
await sleep(200);
const resumed = !(await overlayOn());
await touch(await evaluate('__sb.anyPlate()'));
await sleep(200);
results.pause = { pausedShown, resumed, tapAfterResumeStartedLevel: (await state()).phase === 'playing' };

// 2. Win: the greedy bot's target, tapped every 150 ms (about a fast human).
const winStart = Date.now();
let shotMid = false;
const won = await waitFor(async () => {
  const s = await state();
  if (s.phase !== 'playing') return s.phase === 'won';
  const p = await evaluate('__sb.botTarget()');
  if (p) await touch(p);
  if (!shotMid && s.tick > 360) { shotMid = true; await shot('1-mid-play'); }
  await sleep(50);
  return false;
}, 120000);
const winState = await state();
results.win = { won, realSeconds: +((Date.now() - winStart) / 1000).toFixed(1), simSeconds: +(winState.tick / 60).toFixed(1) };
await sleep(1300); // the panel shows after 0.9 s
await shot('2-win-panel');
await touch(await evaluate('__sb.panelButton()'));
await sleep(400);
results.win.playAgainRestarted = (await state()).phase === 'ready';

// 3. Fail: one tap, then nothing; the belt fills, each countdown costs a strike, the last one spills.
const strikesAtStart = (await state()).strikesLeft;
await touch(await evaluate('__sb.anyPlate()'));
let shotWarn = false;
let shotWait = false;
let shotStrike = false;
const strikesSeen = [];
const failed = await waitFor(async () => {
  const s = await state();
  if (!shotWait && s.chefWaiting && s.warning === null && s.phase === 'playing') { shotWait = true; await shot('3a-chef-waiting'); }
  if (!shotWarn && s.warning !== null && s.warning < 120) { shotWarn = true; await shot('3-overflow-warning'); }
  if (s.phase === 'playing' && s.strikesLeft < strikesAtStart && !strikesSeen.includes(s.strikesLeft)) {
    strikesSeen.push(s.strikesLeft);
    if (!shotStrike) { shotStrike = true; await sleep(150); await shot('3b-strike'); }
  }
  return s.phase === 'failed';
}, 150000);
const failState = await state();
// Every strike but the last shows while playing: 3 strikes give [2, 1], 1 strike gives [].
const strikesExpected = Array.from({ length: strikesAtStart - 1 }, (_, i) => strikesAtStart - 1 - i);
results.fail = { failed, strikesAtStart, strikesSeen, strikesOk: JSON.stringify(strikesSeen) === JSON.stringify(strikesExpected), simSeconds: +(failState.tick / 60).toFixed(1), beltAtFail: failState.belt, trayAtFail: failState.tray };
await sleep(1300);
await shot('4-fail-panel');
await touch(await evaluate('__sb.panelButton()'));
await sleep(400);
results.fail.retryRestarted = (await state()).phase === 'ready';

results.errors = errors;
results.totalSeconds = +((Date.now() - t0) / 1000).toFixed(1);
const ok = results.pause.pausedShown && results.pause.resumed && results.pause.tapAfterResumeStartedLevel &&
  results.win.won && results.win.playAgainRestarted && results.fail.failed && results.fail.strikesOk && results.fail.retryRestarted && !errors.length;
console.log(JSON.stringify({ url, ok, ...results }, null, 2));
ws.close();
proc.kill();
await sleep(400);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may hold files */ }
process.exit(ok ? 0 : 1);
