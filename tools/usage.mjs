// Token, cost and time report per Claude Code chat of this project. Copied from the user's Stalker RTS project
// (tools/usage.mjs) and adapted.
//
//   npm run usage                 # every chat, oldest first, with chat titles (console only)
//   npm run usage -- --write      # rewrite the table and totals in metrics.md
//
// Cost ($) is the estimate of ccusage (pinned below) from token counts, not a bill; it folds subagent transcripts
// into their parent chat. Every other column is read from the transcripts in ~/.claude/projects/<this project>*
// (main + subagents/, deduped by message id):
//   turns   = prompts typed in the chat          calls = API requests (main + subagents)
//   ctx     = average / max context per request in k tokens (cache read + cache write + input)
//   out     = output tokens in k
//   wall    = minutes from the first typed prompt to the last message of the main transcript (answer gaps included),
//             less the breaks; it is the sum of the split
//   split   = wall split by what each gap waited on (usage-split.mjs): model / tools / user
//   break   = minutes of gaps longer than USAGE_BREAK_MIN (default 60) between two messages: a chat left open
//             overnight or over a pause, not counted as work (SB-T13-Q4)
//
// metrics.md is public, so --write puts no chat title or prompt text in it, only the ticket id found in them.
//
// USAGE_ROOT (a transcripts folder) and USAGE_CCUSAGE_JSON (a saved ccusage report) replace the real sources, to
// try the script on made-up data.

import { execSync } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isTypedPrompt, splitKind, splitTimes, textOf } from './usage-split.mjs';

const CCUSAGE = 'ccusage@20.0.46';
const PROJECT_RE = /^E--Documents-Claude-Games-for-CV-Project-Sushi-Belt/;
const ROOT = process.env.USAGE_ROOT || join(homedir(), '.claude', 'projects');
const METRICS = process.env.USAGE_METRICS || fileURLToPath(new URL('../metrics.md', import.meta.url));
const START = '<!-- usage:start -->';
const END = '<!-- usage:end -->';
// Chats that name no ticket, by the first 8 characters of their id.
const LABELS = {
  f30433d3: 'setup',
  '5c7a374b': 'setup',
  cd792752: 'SB-T20',
  // The replanning chats: Stage 1's tickets rewritten (SB-Q16 to Q24), SB-T16 planned (SB-Q25).
  '93f5e022': 'plan',
  '03c2e3e6': 'plan',
};

const write = process.argv.includes('--write');
const BREAK_MIN = Number(process.env.USAGE_BREAK_MIN ?? 60);
if (!(BREAK_MIN > 0)) {
  console.error(`USAGE_BREAK_MIN must be a number of minutes above 0, not "${process.env.USAGE_BREAK_MIN}"`);
  process.exit(2);
}
const BREAK_MS = BREAK_MIN * 60000;

function ccusageSessions() {
  const out = process.env.USAGE_CCUSAGE_JSON
    ? readFileSync(process.env.USAGE_CCUSAGE_JSON, 'utf8')
    : execSync(`npx -y ${CCUSAGE} claude session --json`, { encoding: 'utf8', maxBuffer: 1 << 28 });
  const res = new Map();
  for (const s of JSON.parse(out).sessions) {
    const parts = s.projectPath.split(/[\\/]/);
    if (!PROJECT_RE.test(parts[0])) continue;
    const sid = parts.length > 1 ? parts[1] : s.sessionId;
    const r = res.get(sid) ?? { cost: 0, first: s.firstActivity, dir: parts[0] };
    r.cost += s.totalCost;
    if (s.firstActivity < r.first) r.first = s.firstActivity;
    res.set(sid, r);
  }
  return res;
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : n.endsWith('.jsonl') ? [p] : [];
  });
}

// seen = message keys already counted, shared across chats: a forked or resumed chat repeats its parent's messages
// and ccusage counts them once, for the chat it saw first, so chats are scanned in firstActivity order.
async function scan(dir, sid, seen) {
  const main = join(ROOT, dir, sid + '.jsonl');
  const files = [main, ...walk(join(ROOT, dir, sid, 'subagents'))];
  const st = {
    title: '',
    prompt: '',
    first: '',
    turns: 0,
    calls: 0,
    ctxSum: 0,
    ctxMax: 0,
    out: 0,
    models: new Set(),
    marks: [], // [timestamp, split kind] of each main-transcript message, in file order
  };
  const askIds = new Set();
  for (const f of files) {
    const isMain = f === main;
    for await (const line of createInterface({ input: createReadStream(f, 'utf8'), crlfDelay: Infinity })) {
      let e;
      try {
        e = JSON.parse(line);
      } catch {
        continue;
      }
      const t = e.type;
      const kind = isMain ? splitKind(e, askIds) : null;
      if (kind) st.marks.push([e.timestamp, kind]);
      if (isMain && (t === 'custom-title' || (t === 'ai-title' && !st.title)))
        st.title = e.customTitle || e.aiTitle || st.title;
      const msg = e.message || {};
      if (t === 'assistant') {
        const u = msg.usage;
        const key = `${msg.id}|${e.requestId}`;
        if (!u || seen.has(key)) continue;
        seen.add(key);
        const ctx = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
        st.calls++;
        st.ctxSum += ctx;
        st.ctxMax = Math.max(st.ctxMax, ctx);
        st.out += u.output_tokens || 0;
        if ((msg.model || '').startsWith('claude')) st.models.add(msg.model.replace('claude-', ''));
      } else if (t === 'user' && isMain && isTypedPrompt(e)) {
        const pk = 'prompt|' + e.uuid;
        if (seen.has(pk)) continue;
        seen.add(pk);
        st.turns++;
        if (!st.prompt) {
          st.prompt = textOf(msg.content).trim().split(/\s+/).join(' ');
          st.first = e.timestamp || '';
        }
      }
    }
  }
  return st;
}

/** The ticket a chat worked on: from its label, else the first ticket id in its title, else in its first prompt. */
function ticketOf(sid, st) {
  if (LABELS[sid.slice(0, 8)]) return LABELS[sid.slice(0, 8)];
  for (const text of [st.title, st.prompt]) {
    const m = text.match(/\b(?:SB-)?T(\d{2})\b/i);
    if (m) return `SB-T${m[1]}`;
  }
  return '?';
}

const costs = ccusageSessions();
const order = [...costs.keys()]
  .filter((s) => existsSync(join(ROOT, costs.get(s).dir, s + '.jsonl')))
  .sort((a, b) => costs.get(a).first.localeCompare(costs.get(b).first));
const seen = new Set();
const rows = [];
for (const sid of order) {
  const c = costs.get(sid);
  const st = await scan(c.dir, sid, seen);
  const first = st.first || c.first;
  const split = splitTimes(st.marks, first, BREAK_MS);
  const wall = split.model + split.tools + split.user;
  rows.push({ first, sid, cost: c.cost, wall, split, st, ticket: ticketOf(sid, st) });
}
rows.sort((a, b) => a.first.localeCompare(b.first));
if (!rows.length) {
  console.error('No chats found: check PROJECT_RE against the folder names in ' + ROOT);
  process.exit(1);
}

const min = (ms) => (ms / 60000).toFixed(0);
const head = ['date', 'chat', 'ticket', 'model', '$', 'turns', 'calls', 'avg ctx k', 'max ctx k', 'out k'];
head.push('wall min', 'model/tools/user min', 'break min');
const lines = rows.map(({ first, sid, cost, wall, split, st, ticket }) => [
  first.slice(0, 10),
  sid.slice(0, 8),
  ticket,
  [...st.models].sort().join(', ') || '-',
  cost.toFixed(2),
  String(st.turns),
  String(st.calls),
  (st.ctxSum / Math.max(st.calls, 1) / 1e3).toFixed(0),
  (st.ctxMax / 1e3).toFixed(0),
  (st.out / 1e3).toFixed(0),
  min(wall),
  `${min(split.model)}/${min(split.tools)}/${min(split.user)}`,
  min(split.break),
]);

const sum = (f) => rows.reduce((a, r) => a + f(r), 0);
const median = (v) => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const hours = (ms) => (ms / 3600000).toFixed(1);

// Per ticket: chats of one ticket add up; setup and unlabelled chats are left out.
const tickets = new Map();
for (const r of rows.filter((r) => r.ticket.startsWith('SB-'))) {
  const t = tickets.get(r.ticket) ?? { cost: 0, wall: 0 };
  t.cost += r.cost;
  t.wall += r.wall;
  tickets.set(r.ticket, t);
}
const totals = [
  `${rows.length} chats, $${sum((r) => r.cost).toFixed(2)}.`,
  `Wall time ${hours(sum((r) => r.wall))} h: model ${hours(sum((r) => r.split.model))} h, ` +
    `tools ${hours(sum((r) => r.split.tools))} h, user ${hours(sum((r) => r.split.user))} h; ` +
    `breaks over ${BREAK_MS / 60000} min left out: ${hours(sum((r) => r.split.break))} h.`,
];
if (tickets.size) {
  const t = [...tickets.values()];
  totals.push(
    `${tickets.size} tickets: median ${min(median(t.map((x) => x.wall)))} wall minutes, ` +
      `average $${(t.reduce((a, x) => a + x.cost, 0) / t.length).toFixed(2)} a ticket.`,
  );
}

const warnings = [];
for (const r of rows) {
  if (r.st.calls && !r.cost) warnings.push(`${r.sid.slice(0, 8)}: ccusage gives no cost (a model it can't price?)`);
  if (r.ticket === '?') warnings.push(`${r.sid.slice(0, 8)}: no ticket id; add it to LABELS in tools/usage.mjs`);
}

if (write) {
  const text = readFileSync(METRICS, 'utf8');
  const a = text.indexOf(START);
  const b = text.indexOf(END);
  if (a < 0 || b < a) throw new Error(`${METRICS} has no ${START} ... ${END} block`);
  const row = (r) => '| ' + r.map((x) => x.replaceAll('|', '/')).join(' | ') + ' |';
  const table = [row(head), '|' + head.map(() => '---').join('|') + '|', ...lines.map(row)];
  const block = [START, '', ...table, '', totals.join(' '), ''].join('\n');
  writeFileSync(METRICS, text.slice(0, a) + block + text.slice(b), 'utf8');
  console.log(`Wrote ${rows.length} rows to ${METRICS}`);
} else {
  const all = [[...head, 'title'], ...lines.map((l, i) => [...l, (rows[i].st.title || rows[i].st.prompt).slice(0, 50)])];
  const w = all[0].map((_, i) => Math.max(...all.map((r) => r[i].length)));
  for (const r of all) console.log(r.map((x, i) => x.padEnd(w[i])).join('  '));
}
console.log('\n' + totals.join('\n'));
for (const x of warnings) console.warn('warning: ' + x);
