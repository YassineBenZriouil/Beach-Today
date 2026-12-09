import { canonicalBeachId } from '@/data/beaches';

const FAV_KEY = 'beach_today_favorites';
/** Upper bound on stored ids, so a corrupted or hostile value cannot grow without limit. */
const MAX_FAVORITES = 200;

const listeners = new Set<() => void>();

/**
 * Session copy used when localStorage is unavailable or full (private mode,
 * quota exceeded, storage disabled). Favourites then still work until reload.
 */
let memoryRaw: string | null = null;
let storageBroken = false;

function readRaw(): string | null {
  if (storageBroken) return memoryRaw;
  try {
    return localStorage.getItem(FAV_KEY);
  } catch {
    storageBroken = true;
    return memoryRaw;
  }
}

/** Writes the list; returns false when it could only be kept in memory. */
function writeIds(ids: string[]): boolean {
  const raw = JSON.stringify(ids);
  memoryRaw = raw;
  if (storageBroken) return false;
  try {
    localStorage.setItem(FAV_KEY, raw);
    return true;
  } catch {
    // QuotaExceededError / SecurityError: fall back to memory for this session.
    storageBroken = true;
    return false;
  }
}

function notify(): void {
  listeners.forEach((l) => {
    l();
  });
}

/**
 * Parses the stored favourites. Anything malformed reads as an empty list;
 * non-string entries are dropped, renamed beach ids are mapped to their
 * current id, and duplicates are removed.
 */
export function parseFavoriteIds(raw: string | null): string[] {
  if (!raw) return [];
  let arr: unknown;
  try {
    arr = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(arr)) return [];
  const seen = new Set<string>();
  for (const x of arr) {
    if (typeof x !== 'string' || x.length === 0 || x.length > 100) continue;
    seen.add(canonicalBeachId(x));
    if (seen.size >= MAX_FAVORITES) break;
  }
  return [...seen];
}

export function getFavoriteIds(): string[] {
  return parseFavoriteIds(readRaw());
}

export function isFavorite(id: string): boolean {
  return getFavoriteIds().includes(canonicalBeachId(id));
}

export type ToggleFavoriteResult = {
  /** Whether the beach is a favourite after the toggle. */
  favorite: boolean;
  /** False when storage failed and the change only lasts for this session. */
  persisted: boolean;
};

/** Toggles a favourite and reports whether the change was saved to storage. */
export function toggleFavoriteDetailed(id: string): ToggleFavoriteResult {
  const canonical = canonicalBeachId(id);
  const ids = getFavoriteIds();
  const idx = ids.indexOf(canonical);
  const favorite = idx < 0;
  if (favorite) ids.push(canonical);
  else ids.splice(idx, 1);
  const persisted = writeIds(ids);
  notify();
  return { favorite, persisted };
}

/** Toggles a favourite; returns whether the beach is now a favourite. */
export function toggleFavorite(id: string): boolean {
  return toggleFavoriteDetailed(id).favorite;
}

/** Rewrites stored favourites once if they hold renamed ids, duplicates or junk. */
function migrateStored(): void {
  const raw = readRaw();
  if (raw == null) return;
  const ids = parseFavoriteIds(raw);
  if (JSON.stringify(ids) !== raw) writeIds(ids);
}

let migrated = false;

/**
 * External-store API for useSyncExternalStore. The snapshot is the raw stored
 * string, so it is referentially stable until the favourites actually change.
 * Also listens for `storage` events so other tabs stay in sync.
 */
export function subscribeFavorites(onChange: () => void): () => void {
  if (!migrated) {
    migrated = true;
    migrateStored();
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === FAV_KEY) onChange();
  };
  listeners.add(onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

export const getFavoritesSnapshot = readRaw;
