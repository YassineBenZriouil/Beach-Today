import { useMemo, useSyncExternalStore } from 'react';
import { getFavoritesSnapshot, parseFavoriteIds, subscribeFavorites } from '@/services/favorites';

function getServerSnapshot(): string | null {
  return null;
}

/** Live list of favourite beach ids; re-renders whenever favourites change. */
export function useFavoriteIds(): string[] {
  const raw = useSyncExternalStore(subscribeFavorites, getFavoritesSnapshot, getServerSnapshot);
  return useMemo(() => parseFavoriteIds(raw), [raw]);
}
