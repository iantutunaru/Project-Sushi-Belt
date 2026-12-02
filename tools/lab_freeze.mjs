// SB-T16: the motion options page's stages frozen at set ms after their start, headless at phone size, screenshots.
// Usage: node tools/lab_freeze.mjs <base-url> <out-dir> <tab>[&dpr=3]:<FullIndex|->:<T1,T2,...> ...
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [base, outDir, ...jobs] = process.argv.slice(2);
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9341;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbfreeze-'));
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
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result?.value;
};
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
mkdirSync(outDir, { recursive: true });

const FREEZE = `window.freezeAt = (T) => { const g = window.__sb.game; const st = g.scene.getScenes(false).filter(s => s.scene.key.startsWith('stage-'));
  for (const s of st) { if (!s.__orig) s.__orig = s.update; s.update = function(t,d){ this.__orig(t,d); if (this.elapsed >= window.__T) this.scene.pause(); }; }
  window.__T = T; st.forEach(s => s.scene.restart()); return st.length; };
  window.allPaused = () => window.__sb.game.scene.getScenes(false).filter(s => s.scene.key.startsWith('stage-')).every(s => s.scene.isPaused() && s.elapsed >= window.__T);`;

for (const job of jobs) {
  const [tab, full, times] = job.split(':');
  await send('Page.navigate', { url: `${base}/?motion=${tab}&test` });
  await sleep(2500);
  await evaluate(FREEZE);
  if (full !== '-') { await evaluate(`document.querySelectorAll('.ml-label button')[${full}].click()`); await sleep(300); }
  for (const t of times.split(',')) {
    await evaluate(`freezeAt(${t})`);
    for (let i = 0; i < 100; i++) { await sleep(50); if (await evaluate('allPaused()')) break; }
    await sleep(150);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const name = `${tab}-${full}-${t}.png`;
    writeFileSync(join(outDir, name), Buffer.from(shot.data, 'base64'));
    console.log(name);
  }
}
ws.close();
proc.kill();
