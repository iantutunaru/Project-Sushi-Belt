// On-screen measurement panel that only the spikes show: load timings, frame rate (an automatic 30 s run),
// audio state, vibration checks, an event log, and a button that sends everything to the dev PC.
import './hud.css';

export const SCRIPT_START = performance.now();

export interface HudOptions {
  lib: string;
  version: string;
  /** AudioContext state as the library reports it ('none' before it exists). */
  audioState: () => string;
}

interface FpsRun {
  startedAtMs: number;
  seconds: number[]; // frames counted in each whole second
  frames: number;
  durationMs: number;
  avgFps: number;
  minSecond: number;
  longFrames25: number; // frame gaps over 25 ms (at least one 60 Hz frame missed)
  longFrames34: number; // over 34 ms (two or more missed)
  maxGapMs: number;
  aborted?: string;
}

const FPS_RUN_MS = 30_000;
const AUTO_RUN_DELAY_MS = 2_000;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, html?: string) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

export function browserLabel(ua = navigator.userAgent): string {
  const ios = /iPhone|iPad|iPod/.test(ua);
  const m = (re: RegExp) => ua.match(re)?.[1];
  if (ios) {
    if (m(/CriOS\/([\d.]+)/)) return `iOS-Chrome-${m(/CriOS\/([\d.]+)/)}`;
    if (m(/FxiOS\/([\d.]+)/)) return `iOS-Firefox-${m(/FxiOS\/([\d.]+)/)}`;
    if (m(/EdgiOS\/([\d.]+)/)) return `iOS-Edge-${m(/EdgiOS\/([\d.]+)/)}`;
    return `iOS-Safari-${m(/Version\/([\d.]+)/) ?? 'unknown'}`;
  }
  if (m(/Edg\/([\d.]+)/)) return `Edge-${m(/Edg\/([\d.]+)/)}`;
  if (m(/Firefox\/([\d.]+)/)) return `Firefox-${m(/Firefox\/([\d.]+)/)}`;
  if (m(/Chrome\/([\d.]+)/)) return `Chrome-${m(/Chrome\/([\d.]+)/)}`;
  if (m(/Version\/([\d.]+).*Safari/)) return `Safari-${m(/Version\/([\d.]+)/)}`;
  return 'unknown';
}

export const IN_IFRAME = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();

type Answer = '?' | 'yes' | 'no';

/** Phaser sets navigator.vibrate itself (to undefined where the browser has none), so test for a function. */
function hasVibrate(): boolean {
  return typeof (navigator as Navigator & { vibrate?: unknown }).vibrate === 'function';
}

export class Hud {
  readonly marks: Record<string, number> = { script: SCRIPT_START };
  private events: { t: number; kind: string; detail?: string }[] = [];
  private frameTimes: number[] = [];
  private lastFrame = 0;
  private run: { start: number; last: number; counts: number[]; frames: number; long25: number; long34: number; maxGap: number } | null = null;
  private runs: FpsRun[] = [];
  private audioStates: { t: number; state: string }[] = [];
  private lastAudio = '';
  private vibrateCalls: { t: number; result: string }[] = [];
  private answers: Record<string, Answer> = {
    heardLoop: '?',
    ringerOff: '?',
    feltVibrate: '?',
    feltSwitch: '?',
  };
  private paused = false;

  private root: HTMLDivElement;
  private body: HTMLDivElement;
  private lines: Record<string, HTMLDivElement> = {};
  private logBox: HTMLDivElement;
  private status: HTMLSpanElement;
  private storageKey: string;

  constructor(private opts: HudOptions) {
    this.storageKey = `sb-log-${opts.lib}`;
    try {
      const prev = sessionStorage.getItem(this.storageKey);
      if (prev) this.events.push({ t: 0, kind: 'earlier-load', detail: prev.slice(0, 2000) });
    } catch {
      /* storage blocked in some iframes */
    }

    this.root = el('div', 'sb-hud');
    const head = el('div', 'sb-head');
    this.lines.head = head;
    head.addEventListener('click', () => this.root.classList.toggle('min'));
    this.root.appendChild(head);
    this.body = el('div', 'sb-body');
    this.root.appendChild(this.body);
    for (const k of ['env', 'load', 'fps', 'audio']) {
      this.lines[k] = el('div', 'sb-line');
      this.body.appendChild(this.lines[k]);
    }

    const btns = el('div', 'sb-line');
    const runBtn = el('button', '', 'Run 30 s fps');
    runBtn.addEventListener('click', () => this.startRun());
    const vibBtn = el('button', '', 'Vibrate');
    vibBtn.addEventListener('click', () => this.tryVibrate());
    const sw = el('label', 'sb-switch', '<input type="checkbox" switch> switch');
    sw.querySelector('input')!.addEventListener('change', (e) =>
      this.log('switch', `checked=${(e.target as HTMLInputElement).checked}`),
    );
    btns.append(runBtn, vibBtn, sw);
    this.body.appendChild(btns);

    const checks = el('div', 'sb-line sb-checks');
    const labels: Record<string, string> = {
      heardLoop: 'heard loop',
      ringerOff: 'ringer off',
      feltVibrate: 'felt vibrate',
      feltSwitch: 'felt switch',
    };
    for (const key of Object.keys(this.answers)) {
      const b = el('button', '', `${labels[key]}: ?`);
      b.addEventListener('click', () => {
        const next: Answer = this.answers[key] === '?' ? 'yes' : this.answers[key] === 'yes' ? 'no' : '?';
        this.answers[key] = next;
        b.textContent = `${labels[key]}: ${next}`;
        this.log('answer', `${key}=${next}`);
      });
      checks.appendChild(b);
    }
    this.body.appendChild(checks);

    const send = el('div', 'sb-line');
    const sendBtn = el('button', 'sb-send', 'Send results to PC');
    sendBtn.addEventListener('click', () => void this.send('button'));
    this.status = el('span', 'sb-status');
    send.append(sendBtn, this.status);
    this.body.appendChild(send);

    this.logBox = el('div', 'sb-log');
    this.body.appendChild(this.logBox);

    // The panel must not start the game's taps or scrolls.
    for (const t of ['pointerdown', 'touchstart', 'touchend', 'mousedown']) {
      this.root.addEventListener(t, (e) => e.stopPropagation());
    }

    const attach = () => document.body.appendChild(this.root);
    if (document.body) attach();
    else document.addEventListener('DOMContentLoaded', attach);

    this.log('load', `${opts.lib} ${opts.version}, iframe=${IN_IFRAME}, ${browserLabel()}`);
    (window as unknown as { __sbHud: Hud }).__sbHud = this; // read by tools/spike_timing.mjs
    setInterval(() => this.render(), 250);
  }

  mark(name: string) {
    if (this.marks[name] === undefined) {
      this.marks[name] = performance.now();
      this.log('mark', `${name} ${Math.round(this.marks[name])} ms`);
      if (name === 'frame1') setTimeout(() => this.startRun(), AUTO_RUN_DELAY_MS);
    }
  }

  log(kind: string, detail?: string) {
    this.events.push({ t: Math.round(performance.now()), kind, detail });
    if (this.events.length > 400) this.events.splice(1, 1);
    try {
      sessionStorage.setItem(
        this.storageKey,
        this.events
          .slice(-30)
          .map((e) => `${e.t} ${e.kind} ${e.detail ?? ''}`)
          .join(' | '),
      );
    } catch {
      /* ignore */
    }
    if (this.logBox) this.renderLog();
  }

  setPaused(p: boolean) {
    this.paused = p;
    if (p && this.run) this.endRun('paused');
    this.lastFrame = 0;
    // Until one run has finished whole, a resume starts the automatic run again.
    if (!p && !this.runs.some((r) => !r.aborted)) setTimeout(() => this.startRun(), AUTO_RUN_DELAY_MS);
  }

  /** Call once per rendered frame from the library's own loop. */
  frame(now = performance.now()) {
    if (this.paused) return;
    this.frameTimes.push(now);
    while (this.frameTimes.length && this.frameTimes[0] < now - 1000) this.frameTimes.shift();
    const gap = this.lastFrame ? now - this.lastFrame : 0;
    this.lastFrame = now;
    const r = this.run;
    if (r) {
      const sec = Math.floor((now - r.start) / 1000);
      if (sec >= FPS_RUN_MS / 1000) {
        this.endRun();
        return;
      }
      r.counts[sec] = (r.counts[sec] ?? 0) + 1;
      r.frames++;
      r.last = now;
      if (gap > 25) r.long25++;
      if (gap > 34) r.long34++;
      r.maxGap = Math.max(r.maxGap, gap);
    }
  }

  private startRun() {
    if (this.run || this.paused) return;
    const now = performance.now();
    this.run = { start: now, last: now, counts: [], frames: 0, long25: 0, long34: 0, maxGap: 0 };
    this.log('fps-run', 'start');
  }

  private endRun(aborted?: string) {
    const r = this.run;
    if (!r) return;
    this.run = null;
    const durationMs = r.last - r.start;
    const whole = r.counts.slice(0, Math.floor(durationMs / 1000));
    const res: FpsRun = {
      startedAtMs: Math.round(r.start),
      seconds: whole.map((c) => c ?? 0),
      frames: r.frames,
      durationMs: Math.round(durationMs),
      avgFps: durationMs > 0 ? Math.round((r.frames / durationMs) * 100000) / 100 : 0,
      minSecond: whole.length ? Math.min(...whole.map((c) => c ?? 0)) : 0,
      longFrames25: r.long25,
      longFrames34: r.long34,
      maxGapMs: Math.round(r.maxGap * 10) / 10,
      aborted,
    };
    this.runs.push(res);
    this.log('fps-run', aborted ? `aborted (${aborted}) after ${res.durationMs} ms` : `avg ${res.avgFps}, min s ${res.minSecond}`);
    if (!aborted) void this.send('auto');
  }

  private tryVibrate() {
    let result: string;
    if (!hasVibrate()) result = 'navigator.vibrate missing';
    else {
      try {
        result = `returned ${navigator.vibrate(200)}`;
      } catch (e) {
        result = `threw ${String(e)}`;
      }
    }
    this.vibrateCalls.push({ t: Math.round(performance.now()), result });
    this.log('vibrate', result);
  }

  private nav() {
    const n = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (!n) return null;
    return {
      responseStart: Math.round(n.responseStart),
      responseEnd: Math.round(n.responseEnd),
      domContentLoaded: Math.round(n.domContentLoadedEventEnd),
      load: Math.round(n.loadEventEnd),
      transferSize: n.transferSize,
      type: n.type,
    };
  }

  private render() {
    const a = this.opts.audioState();
    if (a !== this.lastAudio) {
      this.lastAudio = a;
      this.audioStates.push({ t: Math.round(performance.now()), state: a });
      this.log('audio', a);
      if (a === 'running') this.mark('audioRunning');
    }
    const fpsNow = this.frameTimes.length;
    const r = this.run;
    const last = this.runs[this.runs.length - 1];
    const runText = r
      ? `30 s run: ${Math.floor((performance.now() - r.start) / 1000)}/30 s`
      : last
        ? last.aborted
          ? `last run aborted (${last.aborted})`
          : `30 s: avg ${last.avgFps}, min s ${last.minSecond}, gaps>25ms ${last.longFrames25}, max ${last.maxGapMs} ms`
        : '30 s run starts 2 s after first frame';
    this.lines.head.textContent = `${this.opts.lib} | ${this.paused ? 'paused' : fpsNow + ' fps'} | ${runText}${this.sentText ? ' | ' + this.sentText : ''}`;
    const n = this.nav();
    const m = (k: string) => (this.marks[k] === undefined ? '-' : Math.round(this.marks[k]));
    this.lines.env.textContent = `${this.opts.lib} ${this.opts.version} | ${browserLabel()} | dpr ${devicePixelRatio} | ${innerWidth}x${innerHeight} | iframe ${IN_IFRAME}`;
    this.lines.load.textContent = `ms from navigation: ttfb ${n?.responseStart ?? '-'} | dom ${n?.domContentLoaded ?? '-'} | script ${m('script')} | frame1 ${m('frame1')} | tap1 ${m('tap1')}`;
    this.lines.fps.textContent = `fps now ${fpsNow} | runs done ${this.runs.length}`;
    this.lines.audio.textContent = `audio ${a} | loaded ${m('soundLoaded')} | play ${m('soundPlay')} | running ${m('audioRunning')} | vibrate ${hasVibrate() ? 'present' : 'missing'}`;
  }

  private renderLog() {
    this.logBox.textContent = this.events
      .slice(-10)
      .reverse()
      .map((e) => `${e.t} ${e.kind}${e.detail ? ' ' + e.detail : ''}`)
      .join('\n');
  }

  private resources() {
    return (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).map((r) => ({
      name: r.name.replace(location.origin, ''),
      transferSize: r.transferSize,
      encodedBodySize: r.encodedBodySize,
      decodedBodySize: r.decodedBodySize,
      durationMs: Math.round(r.duration),
    }));
  }

  /** Everything the Send button posts; also read by tools/spike_timing.mjs. */
  summary() {
    return {
      lib: this.opts.lib,
      version: this.opts.version,
      browser: browserLabel(),
      ua: navigator.userAgent,
      mode: import.meta.env.DEV ? 'dev' : 'prod',
      iframe: IN_IFRAME,
      url: location.href,
      referrer: document.referrer,
      dpr: devicePixelRatio,
      viewport: { w: innerWidth, h: innerHeight, screenW: screen.width, screenH: screen.height },
      sentAtMs: Math.round(performance.now()),
      marks: Object.fromEntries(Object.entries(this.marks).map(([k, v]) => [k, Math.round(v)])),
      navigation: this.nav(),
      fpsRuns: this.runs,
      audioStates: this.audioStates,
      vibrate: { present: hasVibrate(), propertyExists: 'vibrate' in navigator, calls: this.vibrateCalls },
      switchSupported: 'switch' in HTMLInputElement.prototype,
      audioSession:
        'audioSession' in navigator ? String((navigator as unknown as { audioSession: { type: string } }).audioSession.type) : 'missing',
      answers: this.answers,
      events: this.events,
      resources: this.resources(),
    };
  }

  private sentText = '';

  private async send(how: 'auto' | 'button' = 'button') {
    const payload = { ...this.summary(), sentBy: how };
    this.status.textContent = 'sending...';
    try {
      const res = await fetch('/__report', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      this.status.textContent = res.ok ? `saved: ${await res.text()}` : `failed: HTTP ${res.status} (take a screenshot)`;
      this.sentText = res.ok ? `SENT (${how})` : 'SEND FAILED';
    } catch (e) {
      this.status.textContent = `no PC here (${String(e).slice(0, 40)}); take a screenshot`;
      this.sentText = 'NOT SENT: screenshot';
    }
  }
}
