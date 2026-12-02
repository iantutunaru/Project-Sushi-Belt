// SB-T16 chat 5: the fresh read's fixes, checked headless on a build (run it on the build before the fixes too: each
// line must fail there). Opens level 9 at iPhone size with the page's ?test hook and checks:
//  - trayFlashesPerSec: TrayView.flash() called every 150 ms for 3 s; flashes started per second (bar: at most 3).
//  - glintsPerSec: a tap refused for frost fed every 150 ms for 3 s; glints drawn per second (bar: at most 3).
//  - thawGlints: a refused tap on a frozen plate, then its thaw 100 ms later; glints drawn (bar: 2, the thaw's always shows).
//  - shardDepths: two frost cracks at belt spots of different depths in one tick; the depths of the emitters with live
//    shards (bar: two different depths, one per plate).
//  - inputDuringLeave: Pause, then Restart; the level scene's input right after the tap (bar: false), and once the level
//    has started again (bar: true).
//  - flightAfterEnd (SB-T16-Q31): a plate tapped on the restarted level, then the level ended under its flight (the phase
//    set to won, as the core does at the last order); how far the drawn plate moves in the next 600 ms (bar: over 20 px).
// Usage: node tools/motion_fixes_check.mjs <url> (e.g. http://localhost:4173/). Prints JSON and exits 1 on a failed bar.
// Stops at a time limit of 60 s.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl] = process.argv.slice(2);
if (!rawUrl) throw new Error('usage: node tools/motion_fixes_check.mjs <url>');
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test&level=9';
const limit = setTimeout(() => {
  console.error('motion_fixes_check: stopped at its 60 s limit');
  process.exit(2);
}, 60000);
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9347;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbmf-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--mute-audio',
  '--window-size=390,844', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { /* not up */ }
}
if (!target) {
  console.error('motion_fixes_check: Chrome did not start');
  proc.kill();
  process.exit(2);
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
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Page.navigate', { url });
for (let i = 0; i < 100 && !(await evaluate("!!window.__sb && __sb.state().scene === 'level'")); i++) await sleep(100);
await sleep(600);
if (await evaluate("!!document.querySelector('.sb-pause.on')")) await touch({ x: 195, y: 422 });
await sleep(300);

const B = "__sb.game.scene.getScene('level').board";
const out = {};

// Repeated refused taps on a full tray: the tray's flash start (flashAt) sampled each frame.
out.trayFlashesPerSec = await evaluate(`new Promise((done) => { const t = ${B}.views.tray; const seen = new Set();
  const iv = setInterval(() => t.flash(), 150); const t0 = performance.now();
  const look = () => { seen.add(t.flashAt); if (performance.now() - t0 < 3000) requestAnimationFrame(look); else { clearInterval(iv); seen.delete(-Infinity); done(seen.size / 3); } };
  look(); })`);

// Repeated refused taps on a frozen plate: glints (fx:spark images) added to the scene.
out.glintsPerSec = await evaluate(`new Promise((done) => { const b = ${B}; const sc = b.scene; let n = 0;
  const on = (go) => { if (go.frame && go.frame.name === 'fx:spark') n++; };
  sc.sys.events.on('addedtoscene', on);
  const plate = { id: 9901, dish: 0 };
  const iv = setInterval(() => b.sim.emit({ type: 'tapRefused', tick: b.sim.tick, plate, slot: 0, why: 'frozen' }), 150);
  setTimeout(() => { clearInterval(iv); sc.sys.events.off('addedtoscene', on); done(n / 3); }, 3000); })`);

// A refused tap on a frozen plate, then its thaw 100 ms later: both glints show (the thaw's says it is free now).
out.thawGlints = await evaluate(`new Promise((done) => { const b = ${B}; const sc = b.scene; let n = 0;
  const on = (go) => { if (go.frame && go.frame.name === 'fx:spark') n++; };
  sc.sys.events.on('addedtoscene', on);
  const plate = { id: 9904, dish: 0 };
  b.sim.emit({ type: 'tapRefused', tick: b.sim.tick, plate, slot: 0, why: 'frozen' });
  setTimeout(() => b.sim.emit({ type: 'frostMelted', tick: b.sim.tick, plate, slot: 0, stepsLeft: 0 }), 100);
  // 700 ms: the thaw's shards (460 ms) are gone before the next line counts the emitters with live pieces.
  setTimeout(() => { sc.sys.events.off('addedtoscene', on); done(n); }, 700); })`);

/// Two frost cracks in one tick at belt spots of different depths: the depths of the emitters holding live pieces (no
// other burst runs then: nothing has been tapped).
out.shardDepths = await evaluate(`new Promise((done) => { const b = ${B}; const n = b.sim.level.beltSpots;
  b.sim.emit({ type: 'frostMelted', tick: b.sim.tick, plate: { id: 9902, dish: 1 }, slot: 0, stepsLeft: 1 });
  b.sim.emit({ type: 'frostMelted', tick: b.sim.tick, plate: { id: 9903, dish: 2 }, slot: Math.floor(n / 2), stepsLeft: 1 });
  setTimeout(() => done(b.emitters.filter((e) => e.getAliveParticleCount() > 0).map((e) => Math.round(e.depth * 10000) / 10000)), 60); })`);

// Pause, then Restart: input while the screen fades out, and once the level is back.
const taps = async () => evaluate('__sb.taps()');
await touch((await taps()).pause);
await sleep(400);
await touch((await taps()).restart);
out.inputDuringLeave = await evaluate("__sb.game.scene.getScene('level').input.enabled");
await sleep(900);
out.inputAfterRestart = await evaluate("__sb.game.scene.getScene('level').input.enabled");

// A plate in flight when the level ends (on the restarted level): the drawn plate carries on, the core no longer steps it.
{
  if (await evaluate("!!document.querySelector('.sb-pause.on')")) await touch({ x: 195, y: 422 });
  const p = (await evaluate('__sb.botTarget()')) ?? (await evaluate('__sb.anyPlate()'));
  if (p) await touch(p);
  out.flightAfterEnd = await evaluate(`new Promise((done) => { const b = ${B}; const f = b.sim.flights[0];
    if (!f) return done(null);
    b.sim.phase = 'won';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const a = b.views.flights.plates.live.get(f.plate.id);
      const at = { x: a.x, y: a.y };
      setTimeout(() => { const c = b.views.flights.plates.live.get(f.plate.id) ?? a;
        done(Math.round(Math.hypot(c.x - at.x, c.y - at.y))); }, 600); })); })`);
}

const depths = out.shardDepths ?? [];
out.pass = {
  trayFlashes: out.trayFlashesPerSec <= 3,
  glints: out.glintsPerSec <= 3,
  thawGlint: out.thawGlints === 2,
  shardDepths: depths.length === 2 && depths[0] !== depths[1],
  inputDuringLeave: out.inputDuringLeave === false && out.inputAfterRestart === true,
  flightAfterEnd: out.flightAfterEnd > 20,
};
out.ok = Object.values(out.pass).every(Boolean);
console.log(JSON.stringify({ url, ...out }, null, 2));
ws.close();
proc.kill();
clearTimeout(limit);
await sleep(300);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold it */ }
process.exit(out.ok ? 0 : 1);
