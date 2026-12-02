// The local save (rules section 6, Done when 5): the progress as JSON in the browser's local store, with a version
// number. Storage may be missing (private mode), blocked or cleared (Safari inside itch.io's frame,
// docs/research/itchio-html5.md): then the game starts fresh and runs without saving, never with an error.
import type { KeyValueStore } from '../analytics/log';
import { DISHES } from '../data/dishes';
import { DECOR_SLOTS, itemById } from './economy';
import { freshProgress, type Progress } from './progress';

export const SAVE_KEY = 'sb.save';
/** Raised when the saved shape changes; a save of another version is dropped and the game starts fresh. */
export const SAVE_VERSION = 1;

interface SaveFile {
  v: number;
  progress: Progress;
}

/** Read the save. `isLevel` says whether a level id exists in the table (a removed level falls back to the first). */
export function loadProgress(
  store: KeyValueStore | null,
  firstLevel: number,
  isLevel: (id: number) => boolean,
  /** The Motion switch where the save has none (a first visit, a save from before SB-T16): the device's setting. */
  motion = true,
): { progress: Progress; fresh: boolean } {
  const fresh = () => ({ progress: freshProgress(firstLevel, motion), fresh: true });
  let raw: string | null = null;
  try {
    raw = store?.getItem(SAVE_KEY) ?? null;
  } catch {
    return fresh();
  }
  if (!raw) return fresh();
  try {
    const file = JSON.parse(raw) as SaveFile;
    if (!file || file.v !== SAVE_VERSION || typeof file.progress !== 'object') return fresh();
    return { progress: sanitise(file.progress, firstLevel, isLevel, motion), fresh: false };
  } catch {
    return fresh();
  }
}

/** Write the save; a full or blocked store is ignored (the game goes on unsaved). */
export function saveProgress(store: KeyValueStore | null, p: Progress) {
  try {
    store?.setItem(SAVE_KEY, JSON.stringify({ v: SAVE_VERSION, progress: p } satisfies SaveFile));
  } catch {
    /* unsaved this time */
  }
}

/** Reset progress (Settings): the save is removed. */
export function clearProgress(store: KeyValueStore | null) {
  try {
    store?.removeItem(SAVE_KEY);
  } catch {
    /* nothing to clear */
  }
}

/** Every field checked against its type and the item table, so a hand-edited or damaged save cannot break the game. */
function sanitise(s: Partial<Progress>, firstLevel: number, isLevel: (id: number) => boolean, motion: boolean): Progress {
  const p = freshProgress(firstLevel, motion);
  if (typeof s.level === 'number' && isLevel(s.level)) {
    p.level = s.level;
    p.finished = s.finished === true;
  }
  if (typeof s.coins === 'number' && Number.isFinite(s.coins) && s.coins >= 0) p.coins = Math.floor(s.coins);
  if (Array.isArray(s.owned)) p.owned = [...new Set(s.owned.filter((id) => typeof id === 'string' && itemById(id)))];
  for (const slot of DECOR_SLOTS) {
    const id = s.placed?.[slot];
    const item = typeof id === 'string' ? itemById(id) : undefined;
    if (item?.kind === 'decor' && item.slot === slot && p.owned.includes(item.id)) p.placed[slot] = item.id;
  }
  for (const k of ['sound', 'music', 'haptics', 'motion'] as const) if (typeof s.settings?.[k] === 'boolean') p.settings[k] = s.settings[k];
  p.noAds = s.noAds === true;
  p.guided = s.guided === true;
  p.inLevel = s.inLevel === true;
  if (Array.isArray(s.cardsSeen)) p.cardsSeen = s.cardsSeen.filter((d) => typeof d === 'string' && d in DISHES);
  return p;
}
