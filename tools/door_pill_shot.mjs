// The door count's pill at phone size, one shot per count and pill width, set side by side on one sheet (SB-T18-Q1:
// one pill width per number of characters, baked when the level opens, against the pill as wide as its text).
// Opens a level at iPhone size (390x844, 3 device px per CSS px), puts the game loop to sleep, and for each count
// draws the pill at the text's own width ("before") and at the width the game now uses ("after").
//
//   node tools/door_pill_shot.mjs <url> <out.png> [chrome.exe]
//   e.g. node tools/door_pill_shot.mjs "http://localhost:5173/?level=12" docs/sessions/SB-T18-shots/door-pill.png
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const [rawUrl, out] = args;
if (!rawUrl || !out) throw new Error('usage: node tools/door_pill_shot.mjs <url> <out.png> [chrome.exe]');
const chrome = args.find((a) => /chrome\.exe$/i.test(a)) ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test';
const port = 9339;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbpill-'));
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
  await sleep(500);
  // Every count the level can show, with the text's own width and the width the game bakes for its length.
  const counts = await evaluate(`(() => {
    const scene = __sb.game.scene.getScene('level');
    const cv = scene.customers;
    const behindMax = scene.sim.level.customers.length - scene.sim.level.seats - 1;
    const rows = [];
    for (let b = 0; b <= behindMax; b++) {
      const label = b > 0 ? '+' + b : '0';
      rows.push({ label, before: cv.pillWidth(label), after: cv.badgeWidths.get(label.length) });
    }
    return rows;
  })()`);
  // Where the pill sits on the page, in CSS px (the camera's zoom and scroll applied).
  const show = (label, w) => evaluate(`(async () => {
    const g = __sb.game;
    const scene = g.scene.getScene('level');
    const cv = scene.customers;
    const frames = (n) => new Promise((r) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : r()); f(); });
    g.loop.wake();
    cv.bakeBadge(${w});
    cv.badgeText.setText(${JSON.stringify(label)});
    const box = cv.badgeBox(${w});
    cv.badge.setTexture('doorBadge:${w}').setPosition(424 + box.x, 236 + box.y).setVisible(true);
    await frames(3);
    g.loop.sleep();
    await frames(2);
    const cam = scene.cameras.main;
    const rect = g.canvas.getBoundingClientRect();
    const k = rect.width / g.canvas.width;
    const sx = (x) => ((x - cam.scrollX - cam.width * cam.originX) * cam.zoom + cam.width * cam.originX + cam.x) * k + rect.left;
    const sy = (y) => ((y - cam.scrollY - cam.height * cam.originY) * cam.zoom + cam.height * cam.originY + cam.y) * k + rect.top;
    return { x: sx(424 - 40), y: sy(236 - 26), width: sx(424 + 40) - sx(424 - 40), height: sy(236 + 26) - sy(236 - 26) };
  })()`);
  const cells = [];
  for (const c of counts.filter((r) => r.before !== r.after || r.label.length === 1)) {
    const pair = [];
    for (const w of [c.before, c.after]) {
      const clip = await show(c.label, w);
      const shot = await send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } });
      if (!shot.data) throw new Error('no shot: ' + JSON.stringify(shot) + ' ' + JSON.stringify(clip));
      const file = join(profile, `pill-${cells.length}-${pair.length}.png`);
      writeFileSync(file, Buffer.from(shot.data, 'base64'));
      pair.push(file);
    }
    cells.push({ ...c, pair });
  }
  // The sheet: one row per count, before and after, at the phone's own pixel size.
  const html = `<body style="margin:0;padding:12px;background:#fff;font:14px sans-serif">
    <div style="font-weight:bold;margin-bottom:6px">Door count pill at iPhone size (3 px per CSS px). Left: as wide as its text (before). Right: one width per number of characters (SB-T18-Q1).</div>
    ${cells.map((c) => `<div style="display:flex;align-items:center;gap:16px;margin:4px 0">
      <div style="width:150px">${c.label}: ${c.before} to ${c.after} design px</div>
      ${c.pair.map((d) => `<img src="file:///${d.replaceAll('\\', '/')}">`).join('')}
    </div>`).join('')}</body>`;
  await send('Emulation.setDeviceMetricsOverride', { width: 520, height: 80 + cells.length * 108, deviceScaleFactor: 1, mobile: false });
  const page = join(profile, 'sheet.html');
  writeFileSync(page, html);
  await send('Page.navigate', { url: 'file:///' + page.replaceAll('\\', '/') });
  await sleep(500);
  const sheet = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(out, Buffer.from(sheet.data, 'base64'));
  console.log(JSON.stringify({ out, counts }));
} finally {
  ws.close();
  proc.kill();
  await sleep(300);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome still holds it */ }
}
