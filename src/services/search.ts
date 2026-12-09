import type { Beach } from '@/types/beach';
import { beaches } from '@/data/beaches';
import { rankBeaches } from './searchText';

export { normalizeText } from './searchText';

/** Accent- and case-insensitive beach search ("nazare" finds Nazaré). */
export function searchBeaches(query: string, limit = 8): Beach[] {
  return rankBeaches(beaches, query, limit);
}
