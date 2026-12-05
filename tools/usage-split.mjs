// The time split of a chat for tools/usage.mjs: each gap between two main-transcript messages is model, tools or
// user time, by what the later message is. Copied from the user's Stalker RTS project (tools/usage-split.mjs).

/** Tool calls whose result waits on the user, not on the tool. */
const ASKS = new Set(['AskUserQuestion']);

/** The text of a message's content: a string, or the text and nested content of its blocks. */
export const textOf = (c) =>
  typeof c === 'string'
    ? c
    : Array.isArray(c)
      ? c
          .filter((x) => x && typeof x === 'object')
          .map((x) => textOf(x.text ?? x.content ?? ''))
          .join(' ')
      : '';

/** A prompt the user typed: slash commands and pasted text count; reminders and notifications don't. */
export function isTypedPrompt(e) {
  const content = (e.message || {}).content;
  if (e.type !== 'user' || e.isMeta || e.isSidechain) return false;
  if (Array.isArray(content) && content.some((c) => c && c.type === 'tool_result')) return false;
  const txt = textOf(content).trim();
  return (
    txt !== '' &&
    (!txt.startsWith('<') || txt.includes('<command-name>') || txt.includes('<pasted_content'))
  );
}

/**
 * What the gap before a main-transcript entry waited on: 'model' (an assistant message, or a reminder, task
 * notification or session event arriving as a user message), 'tools' (a tool result) or 'user' (a typed prompt or
 * an AskUserQuestion answer). Null for entries that are no message. Records ask ids in `askIds` as it goes.
 */
export function splitKind(e, askIds) {
  const content = (e.message || {}).content;
  if (!e.timestamp || e.isSidechain) return null;
  if (e.type === 'assistant') {
    for (const c of content || []) {
      if (c && c.type === 'tool_use' && ASKS.has(c.name)) askIds.add(c.id);
    }
    return 'model';
  }
  if (e.type !== 'user') return null;
  const results = Array.isArray(content) ? content.filter((c) => c && c.type === 'tool_result') : [];
  if (results.length > 0) {
    return results.some((c) => askIds.has(c.tool_use_id)) ? 'user' : 'tools';
  }
  return isTypedPrompt(e) ? 'user' : 'model';
}

/**
 * Sums the gaps between `marks` ([timestamp, kind], file order) from timestamp `from` on, in milliseconds. A gap
 * longer than `breakMs` is a break (a chat left open overnight, SB-T13-Q4): it goes to `break`, not to the split.
 */
export function splitTimes(marks, from, breakMs = Infinity) {
  const split = { model: 0, tools: 0, user: 0, break: 0 };
  let prev = NaN;
  for (const [ts, kind] of marks) {
    const t = Date.parse(ts);
    if (ts < from || !Number.isFinite(t)) continue;
    if (Number.isFinite(prev) && t > prev) split[t - prev > breakMs ? 'break' : kind] += t - prev;
    if (!(t < prev)) prev = t;
  }
  return split;
}
