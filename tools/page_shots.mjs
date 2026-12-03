// SB-T12 (Done when 2): the page kit's screenshots, taken from a build in headless Chrome at phone size: the game's
// own 9:16 shape, 360 x 640 at 3x, so 1080 x 1920 px with no band above or below the board (a taller window, such
// as an iPhone's 390 x 844, shows the game with dark bands). Each shot starts from a saved state written into the
// browser's store before the page loads, so it shows a decorated restaurant and a later level without a
// play-through first.
//
//   node tools/page_shots.mjs <url> <out-folder> [name ...]
//     e.g. npm run preview, then node tools/page_shots.mjs http://localhost:4173/ art/work/page/shots
//     (a scratch folder, never page/screenshots: the page's five are picked from it and copied by hand)
//   With names, only those shots; with none, every shot of SHOTS below.
//
// A level shot plays the level with the play check's greedy bot and stops when the board looks as `until` asks
// (plates on the belt, a countdown, the Win panel); it says so when the moment never came and exits 1.
// Needs the page's ?test hook. Env: SB_CHROME (path to chrome.exe), SB_SIZE (the window, default 360x640),
// SB_SEND_LIMIT_MS (the time limit of a message to Chrome, default 30000; 1 is its fail case).
// Time limits: 90 s a shot, 30 s a message to Chrome. A game that does not start is a MISS with its reason, exit 1;
// exit 2 when Chrome did not start.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl, outDir, ...only] = process.argv.slice(2);
if (!rawUrl || !outDir) throw new Error('usage: node tools/page_shots.mjs <url> <out-folder> [name ...]');
const chrome = process.env.SB_CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const LIMIT_MS = 90_000;
const SEND_LIMIT_MS = Number(process.env.SB_SEND_LIMIT_MS ?? 30_000);
const [W, H] = (process.env.SB_SIZE ?? '360x640').split('x').map(Number);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DISHES = ['california', 'salmonNigiri', 'salmonAvocado', 'philadelphia', 'shrimpTempura', 'dragon'];
/** A restaurant with every slot filled and three deluxe dishes owned (src/meta/economy.ts). */
const DECORATED = {
  owned: ['decor:lantern:0', 'decor:wallArt:1', 'decor:plant:1', 'decor:sign:1', 'decor:curtain:1',
    'deluxe:california', 'deluxe:salmonNigiri', 'deluxe:philadelphia'],
  placed: { lantern: 'decor:lantern:0', wallArt: 'decor:wallArt:1', plant: 'decor:plant:1', sign: 'decor:sign:1', curtain: 'decor:curtain:1' },
};
/** A restaurant a few levels in: two slots filled. */
const STARTED = {
  owned: ['decor:lantern:0', 'decor:wallArt:0'],
  placed: { lantern: 'decor:lantern:0', wallArt: 'decor:wallArt:0', plant: null, sign: null, curtain: null },
};
const save = (level, coins, decor, inLevel) => ({
  v: 1,
  progress: {
    level, finished: false, coins, ...decor,
    settings: { sound: true, music: true, haptics: true, motion: true },
    noAds: false, guided: true, inLevel, cardsSeen: DISHES,
  },
});

// `until`: belt N = at least N plates on the belt after `taps` bot taps; warning = a countdown runs (no taps after
// the first); won = the Win panel. `open`: kit buttons tapped in order on Home.
const SHOTS = [
  { name: 'first-level', fresh: true, until: { taps: 0, afterMs: 2600 } },
  { name: 'play-level-4', save: save(4, 60, STARTED, true), until: { taps: 5, belt: 3 } },
  { name: 'play-level-8', save: save(8, 140, DECORATED, true), until: { taps: 9, belt: 5 } },
  { name: 'pair-level-7', save: save(7, 120, DECORATED, true), until: { taps: 6, belt: 5 } },
  { name: 'ice-level-9', save: save(9, 150, DECORATED, true), until: { taps: 4, belt: 5 } },
  { name: 'hard-level-20', save: save(20, 320, DECORATED, true), until: { taps: 8, belt: 5 } },
  { name: 'countdown-level-6', save: save(6, 90, DECORATED, true), until: { warning: true } },
  { name: 'win-level-3', save: save(3, 45, STARTED, true), until: { won: true } },
  { name: 'home', save: save(9, 150, DECORATED, false), open: [] },
  { name: 'shop', save: save(9, 150, DECORATED, false), open: ['shop'] },
  { name: 'collection-dishes', save: save(12, 150, DECORATED, false), open: ['collection'] },
  { name: 'collection-decor', save: save(12, 150, DECORATED, false), open: ['collection', 'tabDecor'] },
];

const wanted = only.length ? SHOTS.filter((s) => only.includes(s.name)) : SHOTS;
const unknown = only.filter((n) => !SHOTS.some((s) => s.name === n));
if (unknown.length) throw new Error(`no such shot: ${unknown.join(', ')} (there are: ${SHOTS.map((s) => s.name).join(', ')})`);

const port = 9338;
const profile = mkdtempSync(join(tmpdir(), 'sbpage-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--mute-audio', `--window-size=${W},${H}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
proc.on('error', (e) => { console.error(`Chrome did not start (${chrome}): ${e.message}`); process.exit(2); });
process.on('SIGINT', () => process.exit(130));
// When the run ends (a throw and Ctrl+C included), Chrome is stopped and its scratch profile removed. Chrome's helper
// processes hold the profile's files for a moment after it dies, so the removal is tried for up to 5 s.
process.on('exit', () => {
  try {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore', timeout: 10_000 });
    else proc.kill();
  } catch { /* already gone */ }
  const nap = new Int32Array(new SharedArrayBuffer(4));
  for (let i = 0; i < 25; i++) {
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* still held */ }
    if (!existsSync(profile)) return;
    Atomics.wait(nap, 0, 0, 200);
  }
  console.error(`could not remove ${profile} within 5 s`);
});
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
  } catch { /* not up yet */ }
}
if (!target) { console.error('Chrome did not start'); process.exit(2); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const done = pending.get(m.id); pending.delete(m.id); done(m.result ?? m.error); }
});
// Every message to Chrome has a time limit; a run that stops there says which message got no answer.
const send = (method, params = {}) => new Promise((res, rej) => {
  const n = ++id;
  const timer = setTimeout(() => { pending.delete(n); rej(new Error(`Chrome did not answer ${method} within ${SEND_LIMIT_MS} ms`)); }, SEND_LIMIT_MS);
  pending.set(n, (v) => { clearTimeout(timer); res(v); });
  ws.send(JSON.stringify({ id: n, method, params }));
});
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.value;
await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

const touch = async (p) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await sleep(40);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const state = () => evaluate('__sb.state()');
const waitFor = async (pred, ms) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await pred()) return true;
    await sleep(80);
  }
  return false;
};
const tapButton = async (bid) => {
  let t = null;
  const ok = await waitFor(async () => { t = (await evaluate('__sb.taps()'))[bid]; return !!t?.enabled; }, 5000);
  if (ok) { await touch(t); await sleep(700); }
  return ok;
};

const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test';
mkdirSync(outDir, { recursive: true });
let scriptId = null;
const failed = [];
for (const s of wanted) {
  const t0 = Date.now();
  // The saved state goes in before any of the page's own script runs; a fresh shot clears the store instead.
  if (scriptId) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId });
  const seed = s.fresh
    ? "try { if (!sessionStorage.getItem('sbShot')) { localStorage.clear(); sessionStorage.setItem('sbShot', '1'); } } catch {}"
    : `try { localStorage.setItem('sb.save', ${JSON.stringify(JSON.stringify(s.save))}); } catch {}`;
  scriptId = (await send('Page.addScriptToEvaluateOnNewDocument', { source: seed })).identifier;
  await evaluate('try { sessionStorage.clear(); } catch {}');
  await send('Page.navigate', { url });
  await sleep(300);
  const up = await waitFor(async () => evaluate("!!window.__sb && __sb.state().scene !== 'boot'"), 15000);
  await sleep(500);
  if (await evaluate("!!document.querySelector('.sb-pause.on')")) { await touch({ x: W / 2, y: H / 2 }); await sleep(300); }
  let ok = up;
  let why = up ? '' : 'the game did not start';
  if (ok && s.open) {
    for (const b of s.open) if (!(await tapButton(b))) { ok = false; why = `no button ${b}`; break; }
    await sleep(600);
  } else if (ok) {
    const u = s.until;
    if (u.won) {
      ok = await waitFor(async () => {
        const st = await state();
        if (st.phase === 'won' || st.phase === 'failed') return true;
        const p = await evaluate('__sb.botTarget()');
        if (p) await touch(p);
        return false;
      }, LIMIT_MS);
      ok = ok && (await state()).phase === 'won';
      why = ok ? '' : 'the bot did not win';
      // The coins count up and the stars land before the panel rests.
      await waitFor(async () => !!(await evaluate('__sb.taps()')).next?.enabled, 8000);
      await sleep(1800);
    } else if (u.warning) {
      const plate = await evaluate('__sb.anyPlate()');
      if (plate) await touch(plate);
      ok = !!plate && await waitFor(async () => { const w = (await state()).warning; return w !== null && w !== undefined; }, LIMIT_MS);
      why = ok ? '' : plate ? 'no countdown came' : 'no plate to tap';
      await sleep(1500);
    } else {
      for (let i = 0; i < u.taps; i++) {
        await waitFor(async () => !!(await evaluate('__sb.botTarget()')), 6000);
        const p = await evaluate('__sb.botTarget()');
        if (p) await touch(p);
        await sleep(650);
      }
      if (u.belt) {
        ok = await waitFor(async () => (await state()).belt >= u.belt, 20000);
        why = ok ? '' : `the belt never held ${u.belt} plates`;
      }
      await sleep(u.afterMs ?? 500);
    }
  }
  const r = await send('Page.captureScreenshot', { format: 'png' });
  const file = join(outDir, `${s.name}.png`);
  writeFileSync(file, Buffer.from(r.data, 'base64'));
  const st = (await state()) ?? {};
  console.log(`${ok ? 'ok  ' : 'MISS'} ${s.name}  ${((Date.now() - t0) / 1000).toFixed(1)} s  scene ${st.scene ?? 'none'}${st.levelId ? ' level ' + st.levelId : ''}${why ? '  (' + why + ')' : ''}`);
  if (!ok) failed.push(s.name);
}
ws.close();
if (failed.length) console.error(`not as asked: ${failed.join(', ')}`);
process.exit(failed.length ? 1 : 0);
