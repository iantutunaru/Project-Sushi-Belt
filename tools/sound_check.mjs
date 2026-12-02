// Headless sound check (SB-T09 Done when 1, 4, 5, 6): headless Chrome with real touches at iPhone size, from a first
// visit, reads the game's audio through the `?test` hook (`__sb.audio()`: the loop playing, the effects played lately,
// the sounds Phaser has playing) and counts `navigator.vibrate` calls. Checks, in order:
//   1. level 1 on a first visit: the level loop starts once it has loaded behind play;
//   2. the bot's taps: the tap and the served sound, a 15 ms buzz per served dish (the countdown's buzzes not counted);
//      a serve soon after another rises (@cents);
//   3. the automatic pause: nothing plays while paused; the tap on "tap to continue" brings the loop back;
//   4. Home (Pause, Home): Home's loop; Settings: Music off stops it at once and stays off after a reload once the
//      loops are in the cache, on brings it back; Sound off: the next button is silent at once and after a reload;
//      Sound on: the next button sounds; Haptics off: kept after a reload, and no buzz on a served dish;
//   5. a loop that finishes loading while the game is paused (its download held until the pause) stays silent until
//      the tap on "tap to continue" (SB-T09 chat 2, the fresh read's finding 1).
// The game is never heard (--mute-audio); the hook reports what it plays. Usage: node tools/sound_check.mjs <url>
// Time limit: 4 minutes in all; it says so if it stops there, and closes its Chrome on a stop or an error.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl, chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
if (!rawUrl) throw new Error('usage: node tools/sound_check.mjs <url>');
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test';
const port = 9341;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'sbsound-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--mute-audio', '--window-size=390,844', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let ws;
// Close Chrome and its profile on every way out: the end, the time limit, an error.
const cleanup = async () => {
  try { ws?.close(); } catch { /* closed */ }
  proc.kill();
  await sleep(300);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold it */ }
};
const deadline = setTimeout(async () => {
  console.log('STOPPED at the 4-minute limit');
  await cleanup();
  process.exit(3);
}, 240_000);
const fatal = async (e) => {
  console.log(`ERROR ${e?.message ?? e}`);
  clearTimeout(deadline);
  await cleanup();
  process.exit(2);
};
process.on('uncaughtException', fatal);
process.on('unhandledRejection', fatal);
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
  } catch { /* not up yet */ }
}
if (!target) throw new Error('headless Chrome did not start');
ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
const errors = [];
const held = []; // music downloads held by row 5
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); }
  if (m.method === 'Fetch.requestPaused') held.push(m.params.requestId);
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
});
const send = (method, params = {}) => new Promise((res) => { pending.set(++id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

const touch = async (p) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await sleep(40);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const audio = () => ev('__sb.audio()');
const state = () => ev('__sb.state()');
// Every vibrate call is counted (the game asks navigator.vibrate at each buzz).
const spyVibrate = () => ev("window.__vib = []; navigator.vibrate = (p) => (window.__vib.push(p), true); true");
const overlayOn = () => ev("document.querySelector('.sb-pause')?.classList.contains('on') ?? false");
const load = async (u) => {
  await send('Page.navigate', { url: u });
  await sleep(300);
  for (let i = 0; i < 80 && !(await ev("!!window.__sb && __sb.state().scene !== 'boot'")); i++) await sleep(100);
  await sleep(400);
  if (await overlayOn()) { await touch({ x: 195, y: 422 }); await sleep(200); }
  await spyVibrate();
};
const waitFor = async (expr, ms = 8000) => {
  for (let t = 0; t < ms; t += 100) { if (await ev(expr)) return true; await sleep(100); }
  return false;
};
const tapId = async (name) => {
  const t = (await ev('__sb.taps()'))[name];
  if (!t) throw new Error(`no tappable ${name}`);
  await touch(t);
  await sleep(250);
};
const rows = [];
const row = (name, ok, detail) => { rows.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`); };

// 1. First visit: level 1, the loop starts once it has loaded behind play.
await load(url);
const first = await state();
const music1 = await waitFor("__sb.audio().music === 'level'", 15000);
row('1 first visit plays the level loop once loaded', first.scene === 'level' && music1, `scene ${first.scene}, music ${(await audio()).music}`);

// 2. The bot's taps: tap, served (a buzz each), a serve soon after another rises.
for (let i = 0; i < 40 && (await state()).phase !== 'won'; i++) {
  const p = await ev('__sb.botTarget()');
  if (p) await touch(p);
  await sleep(350);
}
const a2 = await audio();
const vib2 = await ev('window.__vib');
// The served dish's buzz is [15]; the countdown's [30, 70, 30] is not counted.
const servedBuzz = (v) => v.filter((p) => JSON.stringify(p) === '[15]').length;
const served = a2.counts.served ?? 0;
row('2 taps and serves sound, each serve buzzes', (a2.counts.tap ?? 0) > 0 && served > 0 && servedBuzz(vib2) >= served,
  `served ${served}, served buzzes ${servedBuzz(vib2)}, all buzzes ${vib2.length}`);
// A run needs serves within 1.5 s of each other: level 10's orders of several dishes, the bot tapping every 200 ms.
await load(url + '&level=10');
for (let i = 0; i < 60 && !(await audio()).recent.some((r) => /^served@/.test(r)) && (await state()).phase !== 'failed'; i++) {
  const p = await ev('__sb.botTarget()');
  if (p) await touch(p);
  await sleep(200);
}
const runServed = (await audio()).recent.filter((r) => r.startsWith('served'));
row('2 a run of serves rises', runServed.some((s) => s.includes('@')), runServed.join(' '));

// 3. The automatic pause holds every sound; the tap brings the loop back.
await load(url);
await waitFor("__sb.audio().music === 'level'", 15000);
await ev("window.dispatchEvent(new Event('blur')); true");
await sleep(400);
const paused = await audio();
await touch({ x: 195, y: 422 });
await sleep(400);
const resumed = await audio();
row('3 nothing plays while paused; the loop is back after the tap', paused.playing.length === 0 && resumed.playing.includes('music:level'),
  `paused [${paused.playing}], after [${resumed.playing}]`);

// 4. Home, Settings: Music, Sound, Haptics each off at once and after a reload, and back on.
await tapId('pause');
await tapId('pauseHome');
await waitFor("__sb.state().scene === 'home'");
const home = await waitFor("__sb.audio().music === 'home'", 6000);
row('4 Home plays its own loop', home, (await audio()).music);
await tapId('settings');
await tapId('set:music');
const mOff = await audio();
await load(url);
// Read only once both loops are in the cache: before that, no loop could play whatever the switch says.
const mLoaded = await waitFor("__sb.audio().loaded.length === 2", 15000);
await sleep(500);
const mOffReload = await audio();
await tapId('settings');
await tapId('set:music');
const mOn = await waitFor("__sb.audio().music === 'home'", 3000);
row('4 Music off stops the loop at once, stays off after a reload, on brings it back',
  mOff.music === null && !mOff.playing.some((k) => k.startsWith('music')) && mLoaded && mOffReload.music === null && !mOffReload.playing.some((k) => k.startsWith('music')) && mOn,
  `off ${mOff.music}, loops loaded after the reload ${mLoaded}, then ${mOffReload.music} [${mOffReload.playing}], on ${mOn}`);
await tapId('set:sound');
const before = (await audio()).counts.button ?? 0;
await tapId('set:haptics');
const atOnce = (await audio()).counts.button ?? 0;
await load(url);
await tapId('settings');
const after = await audio();
const st = await state();
row('4 Sound off: the next button silent at once, still off after a reload', atOnce === before && st.settings.sound === false && after.recent.length === 0,
  `buttons ${before} then ${atOnce}; after the reload recent ${after.recent.length}`);
await tapId('set:sound');
// The switch's own click comes before it turns Sound on; Motion off and on again is the next button.
await tapId('set:motion');
await tapId('set:motion');
const back = await audio();
row('4 Sound on again: the next button sounds', back.recent.includes('button'), back.recent.join(' '));
row('4 Haptics off is kept after a reload', st.settings.haptics === false, `haptics ${st.settings.haptics}`);
// Haptics still off, Sound on: serve dishes on level 1, no served buzz.
await load(url + '&level=1');
for (let i = 0; i < 30 && ((await audio()).counts.served ?? 0) < 2 && (await state()).phase !== 'won'; i++) {
  const p = await ev('__sb.botTarget()');
  if (p) await touch(p);
  await sleep(350);
}
const hServed = (await audio()).counts.served ?? 0;
const hBuzz = servedBuzz(await ev('window.__vib'));
row('4 Haptics off: no buzz on a served dish', hServed > 0 && hBuzz === 0, `served ${hServed}, served buzzes ${hBuzz}`);

// 5. A loop whose download ends while the game is paused stays silent until the tap.
await send('Fetch.enable', { patterns: [{ urlPattern: '*music_*', requestStage: 'Request' }] });
held.length = 0;
await load(url);
for (let t = 0; t < 8000 && held.length < 2; t += 100) await sleep(100);
const gotHeld = held.length;
await ev("window.dispatchEvent(new Event('blur')); true");
await sleep(400);
const pausedOn = await overlayOn();
for (const requestId of held.splice(0)) await send('Fetch.continueRequest', { requestId });
await send('Fetch.disable');
const loadedPaused = await waitFor('__sb.audio().loaded.length === 2', 10000);
await sleep(600);
const p5 = await audio();
const stillPaused = await overlayOn();
await touch({ x: 195, y: 422 });
const back5 = await waitFor("__sb.audio().playing.some((k) => k.startsWith('music'))", 3000);
row('5 a loop loaded during a pause stays silent until the tap', pausedOn && gotHeld >= 1 && loadedPaused && stillPaused && !p5.playing.some((k) => k.startsWith('music')) && back5,
  `held ${gotHeld}, paused ${pausedOn}, loaded while paused ${loadedPaused}, playing then [${p5.playing}], still paused ${stillPaused}, after the tap ${back5}`);

if (errors.length) row('no page errors', false, errors.slice(0, 3).join(' | '));
const failed = rows.filter((r) => !r.ok).length;
console.log(failed ? `${failed} of ${rows.length} failed` : `all ${rows.length} passed`);
clearTimeout(deadline);
await cleanup();
process.exit(failed ? 1 : 0);
