// SB-T14 round 2, the 5-minute pacing check (Done when 7; SB-T01-Q2): reads a round's event log files
// (docs/sessions/events/, sent by the game in a round, src/platform/round.ts) and prints, for each page load, the
// minute of each pacing moment counted from the first event of that load, plus every event in order.
// Moments: the core loop (first level won), the mechanics met (the level that teaches each one started: tray 3,
// full belt 4, stack 5, digging 6, linked pair 7, frozen plate 9), the first coin reward (the first win pays coins),
// the first shop or decor purchase (item_buy), the rewarded-ad moment (the first ad_offer whose mock ad opened).
// Run: node tools/pacing_read.mjs [round]   (default t14r2)
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const round = process.argv[2] ?? 't14r2';
const dir = resolve(import.meta.dirname, '../docs/sessions/events');
const MECHANICS = { 3: 'tray', 4: 'full belt', 5: 'stack', 6: 'digging', 7: 'linked pair', 9: 'frozen plate' };

if (!existsSync(dir)) {
  console.log(`no ${dir}`);
  process.exit(0);
}
const files = readdirSync(dir).filter((n) => n.endsWith('.json')).sort();
for (const n of files) {
  const f = JSON.parse(readFileSync(resolve(dir, n), 'utf-8'));
  if (f.kind !== 'events' || f.round !== round || !f.events.length) continue;
  const t0 = Date.parse(f.loadedAt);
  const at = (e) => (Date.parse(e.at) - t0) / 1000;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const first = (pred) => f.events.find(pred);
  const show = (label, e) => `  ${label}: ${e ? mmss(at(e)) : 'not reached'}`;
  console.log(`\n${n} (${f.browser}, loaded ${f.loadedAt}, ${f.events.length} events)`);
  console.log(show('first tap', first((e) => e.name === 'first_tap')));
  console.log(show('core loop, first level won', first((e) => e.name === 'level_complete')));
  for (const [lvl, name] of Object.entries(MECHANICS))
    console.log(show(`mechanic: ${name} (level ${lvl} started)`, first((e) => e.name === 'level_start' && e.data?.level === Number(lvl))));
  console.log(show('coin reward (first win)', first((e) => e.name === 'level_complete')));
  console.log(show('shop or decor purchase', first((e) => e.name === 'item_buy')));
  console.log(show('rewarded ad offered (x2 or Continue on screen)', first((e) => e.name === 'ad_offer')));
  console.log(show('rewarded ad opened', first((e) => e.name === 'ad_offer' && e.data?.shown)));
  console.log('  every event:');
  for (const e of f.events) console.log(`    ${mmss(at(e))} ${e.name} ${e.data ? JSON.stringify(e.data) : ''}`);
}
