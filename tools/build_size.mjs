// SB-T04: download size of each spike's production build, raw, gzip (level 9) and brotli (quality 11),
// from Vite's manifest. "Static" is what the page needs before its first frame (HTML, entry chunk, its static
// imports, CSS, imported assets such as the sound); "dynamic" chunks are listed apart, since a page loads only
// the ones it asks for (the spike's resource list in spikes/results/ shows which ones it did).
// Run after `npm run build:spikes`: node tools/build_size.mjs   (MB = 10^6 bytes)
// SB-T15: `node tools/build_size.mjs game` (`npm run size`, after `npm run build`) measures the game's page instead;
// the art2 sheet is listed apart as "behind play", since it loads after the first tap (src/scenes/artGate.ts).
// With no pages named, every page the manifest has is measured (the game, the spikes); a missing page is skipped.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const manifest = JSON.parse(readFileSync(resolve(dist, '.vite/manifest.json'), 'utf8'));
const keyOf = (page) => (page === 'game' ? 'index.html' : `spikes/${page}/index.html`);
const named = process.argv.slice(2);
const pages = (named.length ? named : ['game', 'pixi', 'phaser', 'probe']).filter((p) => {
  if (manifest[keyOf(p)]) return true;
  console.log(`(no ${p} page in this build, skipped)`);
  return false;
});
/** Files the game loads behind play, after the first tap (SB-T15-Q4). */
// SB-T09: the music loops load after art2 (src/scenes/artGate.ts). Each loop ships as AAC and MP3 and a browser fetches
// only the first it can play (Phaser's loader), so the MP3 copies are listed apart as the fallback, outside the totals.
const behindPlay = (file) => /\/art2-[^/]+\.webp$/.test(file) || /\/music_[a-z]+-[^/]+\.m4a$/.test(file);
const fallback = (file) => /\/music_[a-z]+-[^/]+\.mp3$/.test(file);

function sizes(file) {
  const buf = readFileSync(resolve(dist, file));
  return {
    file,
    raw: buf.length,
    gzip: gzipSync(buf, { level: 9 }).length,
    brotli: brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
  };
}

function closure(key, seen, out) {
  if (seen.has(key)) return;
  seen.add(key);
  const m = manifest[key];
  if (!m) return;
  out.static.add(m.file);
  for (const c of m.css ?? []) out.static.add(c);
  for (const a of m.assets ?? []) out.static.add(a);
  for (const i of m.imports ?? []) closure(i, seen, out);
  for (const d of m.dynamicImports ?? []) out.dynamicKeys.add(d);
}

const mb = (n) => (n / 1e6).toFixed(3);
const report = {};
for (const page of pages) {
  const key = keyOf(page);
  const out = { static: new Set([key]), dynamicKeys: new Set() };
  closure(key, new Set(), out);
  const later = page === 'game' ? [...out.static].filter(behindPlay) : [];
  for (const f of later) out.static.delete(f);
  const spare = [...out.static].filter(fallback);
  for (const f of spare) out.static.delete(f);
  const staticFiles = [...out.static].map(sizes);
  const dynFiles = new Set();
  const seenDyn = new Set();
  for (const d of out.dynamicKeys) {
    const o = { static: new Set(), dynamicKeys: new Set() };
    closure(d, seenDyn, o);
    for (const f of o.static) if (!out.static.has(f)) dynFiles.add(f);
  }
  for (const f of later) dynFiles.add(f);
  for (const f of spare) dynFiles.delete(f);
  const dynamicFiles = [...dynFiles].map(sizes);
  const sum = (arr, k) => arr.reduce((a, b) => a + b[k], 0);
  report[page] = {
    static: { raw: sum(staticFiles, 'raw'), gzip: sum(staticFiles, 'gzip'), brotli: sum(staticFiles, 'brotli'), files: staticFiles },
    dynamic: { raw: sum(dynamicFiles, 'raw'), gzip: sum(dynamicFiles, 'gzip'), brotli: sum(dynamicFiles, 'brotli'), files: dynamicFiles },
  };
  console.log(`\n## ${page}`);
  console.log('| File | Raw | Gzip | Brotli |\n|---|---|---|---|');
  for (const f of staticFiles) console.log(`| ${f.file} | ${f.raw} | ${f.gzip} | ${f.brotli} |`);
  console.log(`| **static total (MB)** | ${mb(report[page].static.raw)} | ${mb(report[page].static.gzip)} | ${mb(report[page].static.brotli)} |`);
  for (const f of dynamicFiles) console.log(`| (${behindPlay(f.file) ? 'behind play' : 'dynamic'}) ${f.file} | ${f.raw} | ${f.gzip} | ${f.brotli} |`);
  if (dynamicFiles.length)
    console.log(`| **${page === 'game' ? 'behind play' : 'dynamic'} total (MB)** | ${mb(report[page].dynamic.raw)} | ${mb(report[page].dynamic.gzip)} | ${mb(report[page].dynamic.brotli)} |`);
  for (const f of spare.map(sizes)) console.log(`| (fallback, not fetched where AAC plays) ${f.file} | ${f.raw} | ${f.gzip} | ${f.brotli} |`);
}
// The game's numbers go to docs/research/, the spikes' to spikes/results/ (SB-T04), so neither run overwrites the other.
const outFile = pages.length === 1 && pages[0] === 'game' ? 'docs/research/build-size-game.json' : 'spikes/results/build-size.json';
mkdirSync(dirname(resolve(root, outFile)), { recursive: true });
writeFileSync(resolve(root, outFile), JSON.stringify(report, null, 2));
console.log(`\nwrote ${outFile}`);
