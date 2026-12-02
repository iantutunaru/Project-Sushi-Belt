// SB-T19-Q8: the strike stars' places on screen for an option sheet. Opens a level headless at iPhone size, sets the
// stars kept, opens the Win panel, hides every star image, freezes the scene once the panel has settled, and writes a
// screenshot with a JSON of each hidden star: its page centre, its page size and whether it is kept.
// SB_KEEP=1 leaves the stars showing (today's look for the sheet).
// Usage: node tools/stars_shot.mjs <url ?level=N&test> <out.png> [kept=2] [win|bar]  (bar: in play, no panel)
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, keptArg = '2', mode = 'win'] = process.argv.slice(2);
const kept = Number(keptArg);
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9344;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbss-'));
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
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result?.value;
};
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Page.navigate', { url });
await sleep(3000);
// The level scene: stars kept as asked, the top bar shows them, then the Win panel opens.
const opened = await evaluate(`(() => {
  const s = window.__sb.game.scene.getScenes(true).find(s => s.board && s.board.sim);
  if (!s) return 'no level scene';
  s.sim.kitchen.strikesLeft = ${kept};
  s.board.hud.refresh(s.sim);
  if ('${mode}' === 'win') s.showWin();
  return 'ok';
})()`);
console.log('win', opened);
await sleep(3000);
// The win shot freezes after the panel's stamps; the bar shot after the same wait, in play.
const stars = await evaluate(`(() => {
  const s = window.__sb.game.scene.getScene('level');
  if (!s.scene.isPaused()) s.scene.pause();
  const found = [];
  const walk = (list) => { for (const o of list) {
    if (o.list) walk(o.list);
    else if (o.texture && o.texture.key === 'art1' && (o.frame.name === 'star' || o.frame.name === 'starLost') && o.visible && o.alpha > 0) {
      // An art frame (src/view/art.ts STRIKE_STAR): the star and its hard shadow (below, right), its origin the pivot
      // on the shape's centre. The shadow is tools/build_sprites.py's SHADOW 5 design px at DENSITY 2.2: 11 device px.
      const b = o.getBounds();
      const fw = o.frame.realWidth;
      const side = b.width * (fw - 11) / fw; // the sticker's larger side (the star is wider than tall), design px
      const c = window.__sb.page(b.x + b.width * o.originX, b.y + b.height * o.originY);
      const e = window.__sb.page(b.x + b.width * o.originX + side, b.y + b.height * o.originY);
      found.push({ kept: o.frame.name === 'star', x: c.x, y: c.y, size: e.x - c.x, design: side });
      if (!${!!process.env.SB_KEEP}) o.setAlpha(0);
    } } };
  walk(s.children.list);
  return found;
})()`);
await sleep(500);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(out, Buffer.from(shot.data, 'base64'));
writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify({ dpr: 3, stars }, null, 1));
console.log(out, stars.length, 'stars');
ws.close();
proc.kill();
