// Headless play check (SB-T06, extended in SB-T08): plays the game in headless Chrome with real touch events
// (DevTools protocol, trusted events like a finger) on an iPhone-sized screen, from a first visit with empty storage,
// and clicks through every screen. Checks, in order:
//   1. first visit: straight into level 1 with the logo; the automatic pause, then a tap on a plate still starts the
//      level (SB-T04 round 5: Phaser's held touch pointer);
//   2. a win by a greedy player; the Win panel's coins; x2 through the mock ad (5 s, Close) doubles them;
//   3. Next into the next level, its new-dish card closed by a tap;
//   4. a fail after one tap (two strikes, the third fails); Continue through the mock ad empties the tray, gives one
//      star back and waits for a tap; a second fail offers no Continue; Retry restarts the level;
//   5. the Pause button: Resume, then Home;
//   6. Home: the Shop, a mock coin pack through the "no payment is taken" sheet; Settings, sound off;
//   7. a win with coins to spend: Next takes the one detour to Home, the slot pulses; the slot's sheet buys it;
//   8. Collection: a deluxe dish bought, a decor item bought and another placed;
//   9. a reload on Home returns to Home; a reload mid level returns to the same level;
//  10. Settings, Reset progress, Clear: back to level 1 with the logo, coins 0.
// SB-T11 (Done when 3, 4): the Win panel's layout by the link's A/B version (A: Next above x2; B: x2 above "No thanks",
// SB-T11-Q2, Q5); the page hidden logs session_end and shown again session_start; before the reset, every event of
// rules section 10 with its data and the version on each, the export command (sbLog.json) and no text on the page.
// On every screen it also checks that no placeholder is drawn (SB-T15 Done when 2): every image shows a sprite sheet
// or a code-drawn style part (`__sb.placeholders()`, the list in src/view/art.ts).
// Needs the page's ?test hook. Usage: node tools/play_check.mjs <url> [chrome.exe]
// With SB_SHOTS=<folder> set, it also saves a screenshot of every screen there.
//   e.g. npm run build && npm run preview, then node tools/play_check.mjs http://localhost:4173/
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl, chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'] = process.argv.slice(2);
if (!rawUrl) throw new Error('usage: node tools/play_check.mjs <url> [chrome.exe]');
const withParam = (u, p) => u + (u.includes('?') ? '&' : '?') + p;
const url = withParam(rawUrl, 'test');
/** The A/B version the link asks for (the game's default is A). */
const abWanted = /[?&]ab=b(&|$)/i.test(rawUrl) ? 'B' : 'A';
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
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(JSON.stringify(m.params.args.map((a) => a.value)));
});
const send = (method, params = {}) => new Promise((res) => { pending.set(++id, res); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result?.value;

await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
// SB-T16 (Done when 10): SB_MOTION=off runs the whole check with the device asking for reduced motion, so the game's
// Motion switch starts off (SB-T16-Q8); the settings step checks the switch's first position and flips it both ways.
const motionOn = process.env.SB_MOTION !== 'off';
if (!motionOn) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

const load = async (u) => {
  await send('Page.navigate', { url: u });
  await sleep(300);
  for (let i = 0; i < 80 && !(await evaluate("!!window.__sb && __sb.state().scene !== 'boot'")); i++) await sleep(100);
  await sleep(400);
  if (await overlayOn()) { await touch({ x: 195, y: 422 }); await sleep(200); }
};
const touch = async (p) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await sleep(40);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const state = () => evaluate('__sb.state()');
const taps = () => evaluate('__sb.taps()');
const shots = process.env.SB_SHOTS;
let shotN = 0;
/** Texture keys of images that are neither art nor a code-drawn style part, by screen. */
const placeholders = {};
const shot = async (name) => {
  const bad = await evaluate('__sb.placeholders()');
  if (bad?.length) placeholders[name] = bad;
  if (!shots) return;
  mkdirSync(shots, { recursive: true });
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(shots, `${String(++shotN).padStart(2, '0')}-${name}.png`), Buffer.from(r.data, 'base64'));
};
const overlayOn = () => evaluate("!!document.querySelector('.sb-pause.on')");
const waitFor = async (pred, ms) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await pred()) return true;
    await sleep(100);
  }
  return false;
};
/** Tap a kit button (or the card) by id, once it is on screen and enabled. False if it never was. */
const tap = async (bid, ms = 4000) => {
  let t = null;
  const ok = await waitFor(async () => {
    t = (await taps())[bid];
    return !!t?.enabled;
  }, ms);
  if (!ok) return false;
  await touch(t);
  await sleep(350);
  return true;
};
const hasTap = async (bid) => !!(await taps())[bid];
const results = {};
const t0 = Date.now();

/** Plays with the greedy bot (a tap every ~150 ms) until the level ends; true on a win. */
const playToEnd = async () => {
  await waitFor(async () => {
    const s = await state();
    if (s.phase === 'won' || s.phase === 'failed') return true;
    const p = await evaluate('__sb.botTarget()');
    if (p) await touch(p);
    await sleep(50);
    return false;
  }, 150000);
  return (await state()).phase === 'won';
};
/** One tap, then nothing, until the level fails; `warnShot` names a screenshot of the first countdown (the chef
 * alarmed, the customers annoyed with the anger mark, SB-T15-Q2). */
const waitFail = async (warnShot) => {
  await touch(await evaluate('__sb.anyPlate()'));
  let shotTaken = !warnShot;
  return waitFor(async () => {
    const st = await state();
    if (!shotTaken && st.warning !== null && st.warning !== undefined) {
      await sleep(700);
      await shot(warnShot);
      shotTaken = true;
    }
    return st.phase === 'failed';
  }, 150000);
};

// 1. First visit: level 1 with the logo; the automatic pause, then a tap starts the level.
await load(url);
let s = await state();
results.firstVisit = { level1: s.scene === 'level' && s.levelId === 1, inLevelSaved: s.inLevel };
await shot('first-visit-logo');
await evaluate("window.dispatchEvent(new Event('blur')); 1");
await sleep(200);
const pausedShown = await overlayOn();
await touch({ x: 195, y: 422 });
await sleep(200);
const resumed = !(await overlayOn());
await touch(await evaluate('__sb.anyPlate()'));
await sleep(200);
results.firstVisit.pause = pausedShown && resumed && (await state()).phase === 'playing';
await sleep(800);
await shot('level-1-playing');

// 2. Win, coins, x2 through the mock ad.
const won1 = await playToEnd();
await sleep(1500);
await shot('win-panel');
const coinsWin = (await state()).coins;
const tWin = await taps();
results.ab = { winLayout: abWanted === 'B' ? tWin.x2?.y < tWin.next?.y : tWin.next?.y < tWin.x2?.y };
await tap('x2');
await sleep(300);
await shot('mock-ad-countdown');
const adCloseLate = !(await hasTap('adClose'));
const closed = await tap('adClose', 8000);
await sleep(1200);
await shot('win-after-x2');
s = await state();
// B's way on reads "No thanks" until x2 is used, then "Next" (SB-T11-Q5); A's reads "Next" throughout.
const nextLabels = [tWin.next?.label, (await taps()).next?.label];
results.ab.nextLabel = abWanted === 'B' ? nextLabels[0] === 'No thanks' && nextLabels[1] === 'Next' : nextLabels.every((l) => l === 'Next');
results.win = { won: won1, coins: coinsWin, adCloseOnlyAfterCountdown: adCloseLate, x2Doubled: closed && s.coins === coinsWin * 2, x2Greyed: (await taps()).x2?.enabled === false };

// 3. Next: the next level, its new-dish card.
await tap('next');
await sleep(500);
s = await state();
const cardShown = await hasTap('card');
await shot('new-dish-card');
await tap('card');
results.next = { nextLevel: s.levelId, cardShown, cardClosed: !(await hasTap('card')) };

// 4. Fail, Continue, fail again, Retry.
const failed1 = await waitFail('countdown');
await sleep(1300);
await shot('fail-panel');
await tap('continue');
await tap('adClose', 8000);
await sleep(300);
s = await state();
results.fail = { failed: failed1, continued: s.phase === 'ready' && s.strikesLeft === 1 && s.tray === 0 };
await shot('after-continue');
const failed2 = await waitFail();
await sleep(1300);
const t4 = await taps();
results.fail.secondFail = failed2;
results.fail.continueGreyed = t4.continue?.enabled === false;
await shot('fail-panel-continue-used');
await tap('retry');
results.fail.retryRestarted = (await state()).phase === 'ready';

// 5. The Pause button: Resume, then Home.
await tap('pause');
await shot('pause-menu');
const menuShown = await hasTap('resume');
await tap('resume');
const resumedMenu = !(await hasTap('resume'));
await tap('pause');
await tap('pauseHome');
await sleep(400);
s = await state();
results.pause = { menuShown, resumedMenu, home: s.scene === 'home', inLevelCleared: !s.inLevel };
await shot('home');

// 6. Shop: a mock pack; Settings: sound off.
await tap('shop');
await shot('shop');
await tap('pack:coins500');
await shot('shop-demo-sheet');
const before = (await state()).coins;
await tap('demoOk');
s = await state();
results.shop = { granted: s.coins === before + 500 };
await tap('pack:noAds');
await tap('demoOk');
results.shop.noAds = (await state()).noAds;
await shot('shop-after');
await tap('close');
await tap('settings');
await tap('set:sound');
await shot('settings');
results.settings = { soundOff: (await state()).settings.sound === false };
results.settings.motionFirst = (await state()).settings.motion === motionOn;
await tap('set:motion');
results.settings.motionFlips = (await state()).settings.motion === !motionOn;
await tap('set:motion');
results.settings.motionBack = (await state()).settings.motion === motionOn;
await tap('close');

// 7. A win with coins to spend: the one detour to Home, the slot pulses, its sheet buys it.
await load(withParam(url, 'level=1'));
await touch(await evaluate('__sb.anyPlate()'));
const won2 = await playToEnd();
await sleep(1500);
await tap('next');
await sleep(500);
s = await state();
results.detour = { won: won2, home: s.scene === 'home' };
await sleep(400);
await shot('home-first-purchase-guide');
const spot = await evaluate('__sb.page(28, 140)'); // the lantern slot (layout DECOR_SPOTS)
await touch(spot);
await sleep(400);
await shot('slot-sheet');
await tap('item:decor:lantern:0');
s = await state();
results.detour.bought = s.owned.includes('decor:lantern:0') && s.placed.lantern === 'decor:lantern:0';
await shot('slot-sheet-bought');
await tap('close');

// 8. Collection: a deluxe dish, decor bought and placed.
await tap('collection');
await shot('collection-dishes');
await tap('item:deluxe:california');
await tap('tabDecor');
await tap('item:decor:lantern:1');
await tap('item:decor:wallArt:0');
await shot('collection-decor');
await tap('item:decor:lantern:0');
s = await state();
results.collection = { deluxe: s.owned.includes('deluxe:california'), placedBack: s.placed.lantern === 'decor:lantern:0', wallArt: s.placed.wallArt === 'decor:wallArt:0' };
await tap('close');
await shot('home-with-decor');

// 9. Reloads: on Home, then mid level.
await load(url);
results.reload = { home: (await state()).scene === 'home' };
await tap('play');
await touch(await evaluate('__sb.anyPlate()'));
await sleep(600);
const levelBefore = (await state()).levelId;
await shot('level-with-decor-and-deluxe');
await load(url);
s = await state();
results.reload.sameLevel = s.scene === 'level' && s.levelId === levelBefore;

// SB-T11: the page hidden and shown again (the handler's path; a real hide is the phone round's), then the event audit.
const seen = async () => (await evaluate('sbLog().length'));
const n0 = await seen();
await evaluate(`Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
  document.dispatchEvent(new Event('visibilitychange')); 1`);
const hidden = (await evaluate('sbLog().slice(' + n0 + ').map((e) => e.name)')) ?? [];
await evaluate(`Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
  document.dispatchEvent(new Event('visibilitychange')); 1`);
const shown = (await evaluate('sbLog().slice(' + (n0 + hidden.length) + ').map((e) => e.name)')) ?? [];
results.analytics = { sessionEndOnHide: hidden.includes('session_end'), sessionStartOnShow: shown.includes('session_start') };
await touch({ x: 195, y: 422 }); // the hide paused the game: the tap resumes it
await sleep(300);
const events = await evaluate('sbLog()');
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isStr = (v) => typeof v === 'string' && v.length > 0;
const isBool = (v) => typeof v === 'boolean';
/** Rules section 10: each event's data fields and what each must be. */
const spec = {
  session_start: {},
  session_end: { seconds: isNum },
  first_tap: { ms: isNum },
  level_start: { level: isNum, attempt: isNum },
  level_complete: { level: isNum, seconds: isNum, attempts: isNum },
  level_fail: { level: isNum, cause: isStr, seconds: isNum, customers_served: isNum },
  retry: { level: isNum },
  hint_shown: { level: isNum },
  ad_offer: { placement: (v) => v === 'x2' || v === 'continue', shown: isBool, watched: isBool },
  shop_open: {},
  mock_purchase: { pack: isStr },
  item_buy: { kind: (v) => v === 'deluxe' || v === 'decor', id: isStr, price: isNum },
};
const badData = events.filter((e) => {
  const f = spec[e.name];
  if (!f) return true;
  const d = e.data ?? {};
  return Object.keys(f).length !== Object.keys(d).length || Object.entries(f).some(([k, ok]) => !ok(d[k]));
});
const names = new Set(events.map((e) => e.name));
const missing = Object.keys(spec).filter((n) => !names.has(n));
const ads = events.filter((e) => e.name === 'ad_offer').map((e) => e.data);
Object.assign(results.analytics, {
  everyEvent: missing.length === 0,
  dataRight: badData.length === 0,
  versionOnEach: events.every((e) => e.ab === abWanted),
  x2Watched: ads.some((a) => a.placement === 'x2' && a.shown && a.watched),
  continueWatched: ads.some((a) => a.placement === 'continue' && a.shown && a.watched),
  exportWorks: await evaluate('JSON.parse(sbLog.json()).length === sbLog().length'),
  nothingOnScreen: await evaluate("document.body.innerText.trim() === ''"),
  count: events.length,
  ...(missing.length ? { missing } : {}),
  ...(badData.length ? { badData: badData.slice(0, 5) } : {}),
});

// 10. Reset progress.
await tap('pause');
await tap('pauseHome');
await tap('settings');
await tap('reset');
await shot('reset-confirm');
await tap('confirmClear');
await sleep(500);
s = await state();
results.reset = { level1: s.scene === 'level' && s.levelId === 1, coins0: s.coins === 0, nothingOwned: s.owned.length === 0 };

results.art = { noPlaceholder: Object.keys(placeholders).length === 0, ...(Object.keys(placeholders).length ? { placeholders } : {}) };
results.errors = errors;
results.totalSeconds = +((Date.now() - t0) / 1000).toFixed(1);
const flat = Object.entries(results).filter(([k]) => k !== 'errors' && k !== 'totalSeconds').flatMap(([k, v]) => Object.entries(v).map(([kk, vv]) => [`${k}.${kk}`, vv]));
const failedChecks = flat.filter(([k, v]) => v === false && k !== 'win.coins' && k !== 'analytics.count').map(([k]) => k);
const ok = !failedChecks.length && !errors.length;
console.log(JSON.stringify({ url, ok, failedChecks, ...results }, null, 2));
ws.close();
proc.kill();
await sleep(400);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may hold files */ }
process.exit(ok ? 0 : 1);
