// SB-T04: download size of each spike's production build, raw, gzip (level 9) and brotli (quality 11),
// from Vite's manifest. "Static" is what the page needs before its first frame (HTML, entry chunk, its static
// imports, CSS, imported assets such as the sound); "dynamic" chunks are listed apart, since a page loads only
// the ones it asks for (the spike's resource list in spikes/results/ shows which ones it did).
// Run after `npm run build:spikes`: node tools/build_size.mjs   (MB = 10^6 bytes)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const manifest = JSON.parse(readFileSync(resolve(dist, '.vite/manifest.json'), 'utf8'));
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['pixi', 'phaser', 'probe'];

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
  const key = `spikes/${page}/index.html`;
  const out = { static: new Set([key]), dynamicKeys: new Set() };
  closure(key, new Set(), out);
  const staticFiles = [...out.static].map(sizes);
  const dynFiles = new Set();
  const seenDyn = new Set();
  for (const d of out.dynamicKeys) {
    const o = { static: new Set(), dynamicKeys: new Set() };
    closure(d, seenDyn, o);
    for (const f of o.static) if (!out.static.has(f)) dynFiles.add(f);
  }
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
  for (const f of dynamicFiles) console.log(`| (dynamic) ${f.file} | ${f.raw} | ${f.gzip} | ${f.brotli} |`);
  if (dynamicFiles.length)
    console.log(`| **dynamic total (MB)** | ${mb(report[page].dynamic.raw)} | ${mb(report[page].dynamic.gzip)} | ${mb(report[page].dynamic.brotli)} |`);
}
mkdirSync(resolve(root, 'spikes/results'), { recursive: true });
writeFileSync(resolve(root, 'spikes/results/build-size.json'), JSON.stringify(report, null, 2));
console.log('\nwrote spikes/results/build-size.json');
