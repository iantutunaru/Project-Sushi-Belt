// SB-T12 (Done when 3): gameplay clips for the page's video, recorded from a build by the game's own browser.
// The page records itself: the game's canvas as the picture (canvas.captureStream) and the game's own sound,
// taken from Phaser's master volume node, as the sound track (MediaRecorder), so the clip is what the build
// draws and plays, at 1080 x 1920. A script plays each scene with real touch events at a person's pace; every
// tap's time and place is written beside the clip, so a tap mark can be drawn over it when the video is cut.
//
//   node tools/page_video.mjs <url> <out-folder> [scene ...]
//     e.g. npm run preview, then node tools/page_video.mjs http://localhost:4173/ art/work/page/video order
//   Each scene gives <scene>.webm (as recorded), <scene>.mp4 (H.264 and AAC, by ffmpeg) and <scene>.taps.json.
//
// Needs the page's ?test hook and ffmpeg on the PATH. Env: SB_CHROME, SB_HEADED=1 (a visible window, where the
// headless one draws too slowly), SB_SILENT=1 (Sound and Music off in the saved state: the clip must then fail; the
// scene `first` starts with no save, so it keeps its sound and passes),
// SB_NOMUSIC=1 (the music files are never downloaded, so a clip holds the effects alone and the cut lays one
// unbroken loop under them, tools/page_cut.py; a scene where a loop plays all the same fails) and SB_NOMUSIC=noblock
// (the same demand without the block: every scene must then fail), SB_SHORT=1 (every `until` step gets 2 s: a scene
// with one must then fail, since it never reaches its moment) and SB_SEND_LIMIT_MS (the time limit of a message to
// Chrome, default 30000; 1 is its fail case), SB_LIMIT_MS (a scene's time limit, default 60000; one shorter than the
// scene is its fail case) and SB_POOR=1 (every saved state holds 0 coins: `purchase` must then fail, the curtain
// is not bought). The window is muted; the sound still reaches the recording.
// Time limits: 60 s a scene, 30 s a message to Chrome. Exit 1 when a scene's clip has no picture or no sound, or
// when the scene did not reach its moment (an `until` or `owns` that ran out, a button or plate that was not there,
// a step cut short by the 60 s); exit 2 when Chrome or the game did not start.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [rawUrl, outDir, ...only] = process.argv.slice(2);
if (!rawUrl || !outDir) throw new Error('usage: node tools/page_video.mjs <url> <out-folder> [scene ...]');
const chrome = process.env.SB_CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const W = 360, H = 640, SCALE = 3;
const LIMIT_MS = Number(process.env.SB_LIMIT_MS ?? 60_000);
const SEND_LIMIT_MS = Number(process.env.SB_SEND_LIMIT_MS ?? 30_000);
/** SB_SHORT=1: every `until` step gets 2 s, the fail case of the check that a scene reached its moment. */
const SHORT = !!process.env.SB_SHORT;
/** SB_POOR=1: 0 coins in every saved state, the fail case of the `owns` step. */
const POOR = !!process.env.SB_POOR;
/** SB_SILENT=1 starts a scene with Sound and Music off: the fail case of the sound check below. */
const SILENT = !!process.env.SB_SILENT;
/** SB_NOMUSIC: no loop may play in a clip; '1' also blocks the music files, 'noblock' is the fail case. */
const NOMUSIC = process.env.SB_NOMUSIC ?? '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DISHES = ['california', 'salmonNigiri', 'salmonAvocado', 'philadelphia', 'shrimpTempura', 'dragon'];
const DECORATED = {
  owned: ['decor:lantern:0', 'decor:wallArt:1', 'decor:plant:1', 'decor:sign:1', 'deluxe:california'],
  placed: { lantern: 'decor:lantern:0', wallArt: 'decor:wallArt:1', plant: 'decor:plant:1', sign: 'decor:sign:1', curtain: null },
};
const STARTED = {
  owned: ['decor:lantern:0', 'decor:wallArt:0'],
  placed: { lantern: 'decor:lantern:0', wallArt: 'decor:wallArt:0', plant: null, sign: null, curtain: null },
};
const save = (level, coins, decor, inLevel) => ({
  v: 1,
  progress: {
    level, finished: false, coins: POOR ? 0 : coins, ...decor,
    settings: { sound: !SILENT, music: !SILENT, haptics: true, motion: true },
    noAds: false, guided: true, inLevel, cardsSeen: DISHES,
  },
});

// A scene: the saved state it starts from and its steps. Steps: ['wait', ms], ['play', ms] (the bot's plate every
// `gap` ms), ['idle', ms] (no taps: the belt fills), ['until', 'won' | 'warning', maxMs] (play or idle until then),
// ['tap', buttonId], ['tapPlate'] (any plate), ['owns', itemId, maxMs] (wait until the save holds the item).
const SCENES = {
  first: { fresh: true, gap: 900, steps: [['wait', 2600], ['play', 7000]] },
  order: { save: save(4, 60, STARTED, true), gap: 620, steps: [['wait', 600], ['play', 11000]] },
  blocker: { save: save(9, 150, DECORATED, true), gap: 620, steps: [['wait', 600], ['play', 16000]] },
  nearFail: { save: save(6, 90, DECORATED, true), gap: 420, steps: [['tapPlate'], ['until', 'warning', 40000], ['idle', 2500], ['play', 6000]] },
  win: { save: save(3, 45, STARTED, true), gap: 520, steps: [['until', 'won', 50000], ['wait', 4500]] },
  // SB-T12-Q18: one unbroken take of a whole early level at a person's pace (a tap every 1.2 s, the user's own
  // is 1.0 s a look, SB-T14-Q16), from its first tap to the Win panel.
  take5: { save: save(5, 75, STARTED, true), gap: 1150, steps: [['wait', 1300], ['until', 'won', 45000], ['wait', 3500]] },
  purchase: { save: save(9, 150, DECORATED, false), gap: 0, steps: [['wait', 1200], ['tap', 'collection'], ['wait', 900], ['tap', 'tabDecor'], ['wait', 900], ['tap', 'item:decor:curtain:0'], ['owns', 'decor:curtain:0', 3000], ['wait', 1500], ['tap', 'close'], ['wait', 2000]] },
};
const names = only.length ? only : Object.keys(SCENES);
for (const n of names) if (!SCENES[n]) throw new Error(`no such scene: ${n} (there are: ${Object.keys(SCENES).join(', ')})`);

const port = 9339;
const profile = mkdtempSync(join(tmpdir(), 'sbvideo-'));
const flags = [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--mute-audio', `--window-size=${W},${H}`,
  '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'];
if (!process.env.SB_HEADED) flags.unshift('--headless=new');
const proc = spawn(chrome, [...flags, 'about:blank'], { stdio: 'ignore' });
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
const evaluate = async (expr, awaitPromise = false) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise })).result?.value;
await send('Page.enable');
await send('Runtime.enable');
if (NOMUSIC === '1') { await send('Network.enable'); await send('Network.setBlockedURLs', { urls: ['*music_*'] }); }
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: SCALE, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

// The recorder, run inside the page once the game is up.
const RECORDER = `(() => {
  const game = __sb.game;
  const stream = game.canvas.captureStream(60);
  const snd = game.sound;
  const out = snd.context.createMediaStreamDestination();
  snd.masterVolumeNode.connect(out);
  for (const t of out.stream.getAudioTracks()) stream.addTrack(t);
  const types = ['video/webm;codecs=h264,opus', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus'];
  const mimeType = types.find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 16_000_000, audioBitsPerSecond: 192_000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  window.__rec = {
    mimeType, t0: performance.now(), bytes: null,
    stop: () => new Promise((res) => {
      rec.onstop = async () => {
        window.__rec.bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
        res(window.__rec.bytes.length);
      };
      rec.stop();
    }),
    // A piece of the recording as base64, for the tool to fetch it in parts.
    part: (from, to) => {
      let s = '';
      const b = window.__rec.bytes.subarray(from, to);
      for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
      return btoa(s);
    },
  };
  rec.start(500);
  return mimeType;
})()`;

const state = () => evaluate('__sb.state()');
const url = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'test';
mkdirSync(outDir, { recursive: true });
let scriptId = null;
const failed = [];
for (const name of names) {
  const sc = SCENES[name];
  const started = Date.now();
  const left = () => LIMIT_MS - (Date.now() - started);
  if (scriptId) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId });
  const seed = sc.fresh
    ? "try { if (!sessionStorage.getItem('sbShot')) { localStorage.clear(); sessionStorage.setItem('sbShot', '1'); } } catch {}"
    : `try { localStorage.setItem('sb.save', ${JSON.stringify(JSON.stringify(sc.save))}); } catch {}`;
  scriptId = (await send('Page.addScriptToEvaluateOnNewDocument', { source: seed })).identifier;
  await evaluate('try { sessionStorage.clear(); } catch {}');
  await send('Page.navigate', { url });
  let up = false;
  for (let i = 0; i < 150 && !up; i++) { up = !!(await evaluate("!!window.__sb && __sb.state().scene !== 'boot'")); if (!up) await sleep(100); }
  if (!up) { console.error(`the game did not start within 15 s at ${url}`); process.exit(2); }
  const mime = await evaluate(RECORDER);
  const taps = [];
  /** What the scene did not reach: an `until` that ran out, a missing button or plate, the scene's time limit. */
  const missed = [];
  let t0 = Date.now();
  const touch = async (p) => {
    taps.push({ t: +((Date.now() - t0) / 1000).toFixed(3), x: Math.round(p.x * SCALE), y: Math.round(p.y * SCALE) });
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
    await sleep(40);
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  // The automatic pause's overlay (a page that starts without focus): one tap resumes, as a player's would.
  if (await evaluate("!!document.querySelector('.sb-pause.on')")) { await touch({ x: W / 2, y: H / 2 }); await sleep(300); }
  const botTap = async () => { const p = await evaluate('__sb.botTarget()'); if (p) await touch(p); return !!p; };
  for (const [kind, a, b] of sc.steps) {
    if (left() <= 0) { missed.push(`the ${LIMIT_MS / 1000} s limit before step ${kind}`); break; }
    if (kind === 'wait' || kind === 'idle') { if (a > left()) missed.push(`the ${LIMIT_MS / 1000} s limit cut a ${kind} short`); await sleep(Math.max(0, Math.min(a, left()))); }
    else if (kind === 'tapPlate') { const p = await evaluate('__sb.anyPlate()'); if (p) await touch(p); else missed.push('no plate to tap'); }
    else if (kind === 'tap') {
      let t = null;
      for (let i = 0; i < 50 && !t?.enabled; i++) { t = (await evaluate('__sb.taps()'))[a]; if (!t?.enabled) await sleep(100); }
      if (t?.enabled) await touch(t); else missed.push(`no button ${a}`);
    } else if (kind === 'owns') {
      const has = `(() => { try { return JSON.parse(localStorage.getItem('sb.save')).progress.owned.includes(${JSON.stringify(a)}); } catch { return false; } })()`;
      const end = Date.now() + Math.min(b, left());
      let owned = false;
      while (!owned && Date.now() < end) { owned = !!(await evaluate(has)); if (!owned) await sleep(100); }
      if (!owned) missed.push(`${a} not owned`);
    } else if (kind === 'play') {
      if (a > left()) missed.push(`the ${LIMIT_MS / 1000} s limit cut a play short`);
      const end = Date.now() + Math.min(a, left());
      while (Date.now() < end) {
        const st = await state();
        if (st.phase === 'won' || st.phase === 'failed') break;
        await botTap();
        await sleep(sc.gap);
      }
    } else if (kind === 'until') {
      const end = Date.now() + Math.min(SHORT ? 2000 : b, left());
      let reached = false;
      while (Date.now() < end && !reached) {
        const st = await state();
        if (a === 'won' && st.phase === 'failed') break;
        reached = a === 'won' ? st.phase === 'won' : st.warning !== null && st.warning !== undefined;
        if (reached) break;
        if (a === 'won') await botTap();
        await sleep(a === 'won' ? sc.gap : 150);
      }
      if (!reached) missed.push(`until ${a} not reached`);
    }
  }
  const loop = await evaluate('(() => { const a = __sb.audio(); return a.music ?? (a.loaded.length ? "loaded:" + a.loaded.join("+") : null); })()');
  const size = await evaluate('__rec.stop()', true);
  const seconds = (Date.now() - t0) / 1000;
  const buf = Buffer.alloc(size);
  const PART = 3_000_000;
  for (let from = 0; from < size; from += PART) {
    Buffer.from(await evaluate(`__rec.part(${from}, ${Math.min(size, from + PART)})`), 'base64').copy(buf, from);
  }
  const webm = join(outDir, `${name}.webm`);
  const mp4 = join(outDir, `${name}.mp4`);
  writeFileSync(webm, buf);
  writeFileSync(join(outDir, `${name}.taps.json`), JSON.stringify({ scene: name, width: W * SCALE, height: H * SCALE, taps }, null, 1));
  // To MP4 at a steady 60 frames a second; ffmpeg's report gives the frames and the loudness.
  const conv = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', webm, '-r', '60', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', mp4], { encoding: 'utf8', timeout: 120_000 });
  const probe = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries',
    'stream=width,height,nb_read_frames,avg_frame_rate:format=duration', '-of', 'default=nw=1', webm], { encoding: 'utf8', timeout: 120_000 });
  const loud = spawnSync('ffmpeg', ['-v', 'info', '-i', webm, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8', timeout: 120_000 });
  const frames = Number(/nb_read_frames=(\d+)/.exec(probe.stdout)?.[1] ?? 0);
  const mean = /mean_volume: (-?[\d.]+|-inf) dB/.exec(loud.stderr)?.[1];
  const peak = /max_volume: (-?[\d.]+|-inf) dB/.exec(loud.stderr)?.[1];
  const sized = /width=(\d+)\s+height=(\d+)/.exec(probe.stdout);
  const hasSound = peak !== undefined && peak !== '-inf' && Number(peak) > -60;
  const musicOk = !NOMUSIC || loop === null;
  const ok = frames > seconds * 20 && hasSound && conv.status === 0 && musicOk && missed.length === 0;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${seconds.toFixed(1)} s, ${mime}, ${(size / 1e6).toFixed(1)} MB, ${sized ? sized[1] + ' x ' + sized[2] : '?'}, `
    + `${frames} frames (${(frames / seconds).toFixed(1)} a second), sound mean ${mean ?? 'none'} dB peak ${peak ?? 'none'} dB, loop ${loop ?? 'none'}, ${taps.length} taps`
    + (conv.status === 0 ? '' : `, ffmpeg: ${conv.stderr?.slice(0, 200)}`)
    + (missed.length ? `, missed: ${missed.join('; ')}` : ''));
  if (!ok) failed.push(name);
}
ws.close();
if (failed.length) console.error(`no picture, no sound${NOMUSIC ? ', a music loop' : ''} or a missed moment: ${failed.join(', ')}`);
process.exit(failed.length ? 1 : 0);
