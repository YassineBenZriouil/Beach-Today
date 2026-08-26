const FAV_KEY = 'beach_today_favorites';

export function getFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function isFavorite(id: string): boolean {
  return getFavoriteIds().includes(id);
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
    // ignore
  }
  return nowFav;
}
