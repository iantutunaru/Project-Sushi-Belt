// SB-T11 (Done when 2): the game's load in headless Chrome at iPhone size, as a stand-in for a mid-range phone, the
// processor and network slowed and the cache off (a cold first visit). Reports, from the start of navigation:
//   playable    the level shown with a plate the player can tap (criterion 13: about 3 s; criterion 5: about 15 s),
//   firstTap    a tap on that plate accepted by the game (the sim's tick moving after it: the level running),
//   bytes       on the wire to playable, and in total once the network has been quiet for 3 s (behind play too).
// Usage: node tools/load_check.mjs <url> [--cpu 4] [--net slow4g|target4g|none] [--runs 3] [--limit 120]
// The network profiles: slow4g is DevTools' "Slow 4G" preset, 562.5 ms, 1.44 Mbps down, 675 kbps up (called "Fast 3G"
// before May 2024); target4g is that preset's figures before DevTools' adjustment, 150 ms, 1.6 Mbps down, 750 kbps up,
// a lighter network (front_end/core/sdk/NetworkManager.ts in ChromeDevTools/devtools-frontend, read 2026-12-03). Time limit: --limit seconds a run (120); a run that is
// never playable within it stops there and says so (exit 1).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const rawUrl = args[0];
if (!rawUrl || rawUrl.startsWith('--')) throw new Error('usage: node tools/load_check.mjs <url> [--cpu 4] [--net slow4g|target4g|none] [--runs 3] [--limit 120]');
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i > 0 ? args[i + 1] : def; };
const cpu = Number(opt('cpu', '4'));
const net = opt('net', 'slow4g');
const runs = Number(opt('runs', '3'));
const limitMs = Number(opt('limit', '120')) * 1000;
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const NETS = {
  slow4g: { latency: 562.5, downloadThroughput: (1.44 * 1e6) / 8, uploadThroughput: (675 * 1e3) / 8 },
  target4g: { latency: 150, downloadThroughput: (1.6 * 1e6) / 8, uploadThroughput: (750 * 1e3) / 8 },
  none: null,
};
if (!(net in NETS)) throw new Error(`--net is one of ${Object.keys(NETS).join(', ')}`);
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(n) {
  const port = 9350 + n;
  const profile = mkdtempSync(join(tmpdir(), 'sbload-'));
  const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--mute-audio', '--window-size=390,844', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  const deadline = Date.now() + limitMs;
  try {
    let target;
    for (let i = 0; i < 50 && !target; i++) {
      await sleep(200);
      try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { /* not up */ }
    }
    if (!target) throw new Error('headless Chrome did not start');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    let id = 0;
    const pending = new Map();
    let bytes = 0;
    let lastNet = Date.now();
    let inFlight = 0;
    ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); }
      if (m.method === 'Network.requestWillBeSent') { inFlight++; lastNet = Date.now(); }
      if (m.method === 'Network.loadingFinished') { bytes += m.params.encodedDataLength; inFlight--; lastNet = Date.now(); }
      if (m.method === 'Network.loadingFailed') { inFlight--; lastNet = Date.now(); }
    });
    const send = (method, params = {}) => new Promise((res) => { pending.set(++id, res); ws.send(JSON.stringify({ id, method, params })); });
    const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.value;
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Network.setCacheDisabled', { cacheDisabled: true });
    if (NETS[net]) await send('Network.emulateNetworkConditions', { offline: false, ...NETS[net] });
    await send('Emulation.setCPUThrottlingRate', { rate: cpu });
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await send('Page.navigate', { url });
    // Playable: the level is on screen and the bot has a plate to tap (performance.now() counts from navigation).
    let playable = null;
    let target2 = null;
    while (Date.now() < deadline) {
      const r = await evaluate("window.__sb && __sb.state().scene === 'level' ? { t: performance.now(), p: __sb.anyPlate() } : null");
      if (r?.p) { playable = r.t; target2 = r.p; break; }
      await sleep(50);
    }
    if (playable === null) throw new Error(`never playable within the ${limitMs / 1000} s limit`);
    const bytesPlayable = bytes;
    // The first tap: a touch on that plate, accepted when the level runs (its tick moves on).
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: target2.x, y: target2.y, id: 1 }] });
    await sleep(40);
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    let firstTap = null;
    while (Date.now() < deadline) {
      const r = await evaluate("({ t: performance.now(), s: __sb.state() })");
      if (r.s.phase === 'playing' && r.s.tick > 0) { firstTap = r.t; break; }
      await sleep(50);
    }
    // Everything: the network quiet for 3 s.
    while (Date.now() < deadline && (inFlight > 0 || Date.now() - lastNet < 3000)) await sleep(200);
    const quiet = Date.now() < deadline;
    ws.close();
    return { playable: Math.round(playable), firstTap: firstTap && Math.round(firstTap), bytesPlayable, bytesTotal: bytes, quiet };
  } finally {
    proc.kill();
    await sleep(400);
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* still locked */ }
  }
}

console.log(`stand-in: headless Chrome, CPU ${cpu}x slower, network ${net}${NETS[net] ? ` (${NETS[net].latency} ms, ${(NETS[net].downloadThroughput * 8 / 1e6).toFixed(2)} Mbps down)` : ''}, cache off, 390x844 at 3x`);
const results = [];
for (let i = 0; i < runs; i++) {
  let r;
  try {
    r = await run(i);
  } catch (e) {
    console.log(`run ${i + 1}: ${e.message}`);
    process.exit(1);
  }
  results.push(r);
  console.log(`run ${i + 1}: playable ${(r.playable / 1000).toFixed(2)} s, first tap accepted ${r.firstTap ? (r.firstTap / 1000).toFixed(2) + ' s' : 'NOT SEEN'}, ` +
    `${(r.bytesPlayable / 1e6).toFixed(3)} MB to playable, ${(r.bytesTotal / 1e6).toFixed(3)} MB in all${r.quiet ? '' : ' (stopped at the time limit before the network was quiet)'}`);
}
const med = (k) => { const v = results.map((r) => r[k]).filter((x) => x != null).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
const secs = (v) => (v == null ? 'NOT SEEN' : `${(v / 1000).toFixed(2)} s`);
console.log(`median: playable ${secs(med('playable'))}, first tap ${secs(med('firstTap'))}, ${(med('bytesPlayable') / 1e6).toFixed(3)} MB to playable, ${(med('bytesTotal') / 1e6).toFixed(3)} MB in all`);
