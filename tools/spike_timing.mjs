// SB-T04: load a spike page in headless Chrome (phone-sized viewport, cache off) and read the spike's own
// measurement panel (window.__sbHud.summary()) after a wait. A PC reference, not a phone number.
//
// Usage: node tools/spike_timing.mjs <url> [seconds=5] [runs=3] [out.json] [chrome.exe]
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, seconds = '5', runs = '3', out = '', chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] =
  process.argv.slice(2);
const port = 9334;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function once() {
  const profile = mkdtempSync(join(tmpdir(), 'sbt-'));
  const proc = spawn(
    chrome,
    ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--mute-audio',
      '--autoplay-policy=user-gesture-required', '--window-size=390,844', '--no-first-run', 'about:blank'],
    { stdio: 'ignore' },
  );
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
    } catch {
      /* not up yet */
    }
  }
  if (!target) throw new Error('Chrome did not start');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m.result);
      pending.delete(m.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((res) => {
      pending.set(++id, res);
      ws.send(JSON.stringify({ id, method, params }));
    });
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await send('Page.navigate', { url });
  await sleep(Number(seconds) * 1000);
  const r = await send('Runtime.evaluate', {
    expression: 'JSON.stringify(window.__sbHud ? window.__sbHud.summary() : null)',
    returnByValue: true,
  });
  ws.close();
  proc.kill();
  await sleep(500);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    /* Chrome may still hold files */
  }
  return JSON.parse(r.result.value);
}

const results = [];
for (let i = 0; i < Number(runs); i++) {
  const s = await once();
  results.push(s);
  console.log(
    `run ${i + 1}: ttfb ${s?.navigation?.responseStart} dom ${s?.navigation?.domContentLoaded} script ${s?.marks?.script} frame1 ${s?.marks?.frame1} soundLoaded ${s?.marks?.soundLoaded} audio ${s?.audioStates?.at(-1)?.state}`,
  );
}
if (out) writeFileSync(out, JSON.stringify(results, null, 2));
