import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const root = import.meta.dirname;

// SB-T04: the spikes POST their measurements here, and they land in spikes/results/ on the PC,
// so the phone's numbers need no reading out. Dev and preview servers only; nothing in the build.
function reportPlugin(): Plugin {
  const handler = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.method !== 'POST' || !req.url?.startsWith('/__report')) return next();
    let body = '';
    req.on('data', (chunk: Buffer) => {
      body += chunk;
      if (body.length > 2_000_000) req.destroy();
    });
    req.on('end', () => {
      try {
        const data = JSON.parse(body) as {
          kind?: string; lib?: string; browser?: string; mode?: string; iframe?: boolean;
          round?: string; level?: string; play?: number; loadedAt?: string; head?: object; lines?: object[];
        };
        const clean = (s: unknown) => String(s ?? 'x').replace(/[^a-zA-Z0-9.-]/g, '_').slice(0, 40);
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        // SB-T07: a guided round's tap files (src/analytics/tapFile.ts) go to docs/sessions/taps/.
        // SB-T14: a round's event log (src/platform/round.ts, EventsFile) goes to docs/sessions/events/, one file per
        // page load, overwritten by each send.
        // SB-T18: the frame probe's lines (src/platform/frameProbe.ts) go to docs/sessions/frames/, one file per page
        // load, each send appended as JSON lines under the file's head line.
        if (data.kind === 'frames') {
          const dir = resolve(root, 'docs/sessions/frames');
          const file = resolve(dir, `${clean(String(data.loadedAt).replace(/[:.]/g, '-').slice(0, 19))}_${clean(data.round)}_${clean(data.browser)}.jsonl`);
          mkdirSync(dir, { recursive: true });
          const head = existsSync(file) ? '' : JSON.stringify({ ...data.head, round: data.round, browser: data.browser, loadedAt: data.loadedAt }) + '\n';
          appendFileSync(file, head + (data.lines ?? []).map((l) => JSON.stringify(l) + '\n').join(''));
          res.setHeader('content-type', 'text/plain');
          res.end('ok');
          return;
        }
        const taps = data.kind === 'taps';
        const events = data.kind === 'events';
        const name = taps
          ? `${stamp}_${clean(data.round)}_${clean(data.level)}_p${clean(data.play)}_${clean(data.browser)}.json`
          : events
            ? `${clean(String(data.loadedAt).replace(/[:.]/g, '-').slice(0, 19))}_${clean(data.round)}_${clean(data.browser)}.json`
            : `${stamp}_${clean(data.lib)}_${clean(data.browser)}_${clean(data.mode)}${data.iframe ? '_iframe' : ''}.json`;
        const dir = resolve(root, taps ? 'docs/sessions/taps' : events ? 'docs/sessions/events' : 'spikes/results');
        mkdirSync(dir, { recursive: true });
        writeFileSync(resolve(dir, name), JSON.stringify(data, null, 2));
        res.setHeader('content-type', 'text/plain');
        res.end(name);
      } catch (e) {
        res.statusCode = 400;
        res.end(String(e));
      }
    });
  };
  // Every response is no-store, so each phone load is a cold load (the brief's load time is a first visit).
  const noStore = (_req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const set = res.setHeader.bind(res);
    res.setHeader = (name: string, value: number | string | readonly string[]) =>
      name.toLowerCase() === 'cache-control' || name.toLowerCase() === 'etag' ? res : set(name, value);
    set('Cache-Control', 'no-store');
    next();
  };
  return {
    name: 'sb-report',
    configureServer(server) {
      server.middlewares.use(noStore);
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(noStore);
      server.middlewares.use(handler);
    },
  };
}

// `npm run build` builds the game (root index.html). `npm run build:spikes` builds SB-T04's test pages instead
// (kept until the stage close, SB-T04-Q6); the dev server serves both.
const SPIKE_PAGES = {
  chooser: resolve(root, 'spikes/index.html'),
  pixi: resolve(root, 'spikes/pixi/index.html'),
  phaser: resolve(root, 'spikes/phaser/index.html'),
  probe: resolve(root, 'spikes/probe/index.html'),
  host: resolve(root, 'spikes/host/index.html'),
};

export default defineConfig(({ mode }) => ({
  base: './', // relative paths, so the build also runs from a subfolder (the itch.io zip)
  plugins: [reportPlugin()],
  server: { host: true },
  preview: { host: true },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    manifest: true,
    target: 'es2022',
    // Phaser's npm build is one pre-bundled 1.37 MB file (SB-T04), so the game is one chunk by design.
    chunkSizeWarningLimit: 1500,
    rolldownOptions: {
      input: mode === 'spikes' ? SPIKE_PAGES : { game: resolve(root, 'index.html') },
    },
  },
}));
