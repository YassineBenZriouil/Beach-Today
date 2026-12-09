const FAV_KEY = 'beach_today_favorites';

const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return localStorage.getItem(FAV_KEY);
  } catch {
    return null;
  }
}

/** Parses the stored favourites; anything malformed reads as an empty list. */
export function parseFavoriteIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const arr: unknown = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function getFavoriteIds(): string[] {
  return parseFavoriteIds(readRaw());
}

export function toggleFavorite(id: string): boolean {
  const ids = getFavoriteIds();
  const idx = ids.indexOf(id);
  let nowFav: boolean;
  if (idx >= 0) {
    ids.splice(idx, 1);
    nowFav = false;
  } else {
    ids.push(id);
    nowFav = true;
  }
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(ids));
  } catch {
    // ignore (storage full or unavailable)
  }
  listeners.forEach((l) => {
    l();
  });
  return nowFav;
}

/**
 * External-store API for useSyncExternalStore. The snapshot is the raw stored
 * string, so it is referentially stable until the favourites actually change.
 * Also listens for `storage` events so other tabs stay in sync.
 */
export function subscribeFavorites(onChange: () => void): () => void {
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
