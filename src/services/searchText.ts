import type { Beach } from '@/types/beach';

/**
 * Folds text for matching: lower case, accents stripped (Nazaré -> nazare,
 * São -> sao), punctuation and repeated spaces collapsed to one space.
 */
export function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function fieldScore(field: string, q: string, exact: number, prefix: number, wordPrefix: number, part: number): number {
  if (field === q) return exact;
  if (field.startsWith(q)) return prefix;
  if (field.includes(` ${q}`)) return wordPrefix;
  if (field.includes(q)) return part;
  return 0;
}

/**
 * Ranks beaches against a free-text query, ignoring case and accents. Name
 * matches beat city matches beat country matches; a multi-word query such as
 * "bondi sydney" also matches when every word appears somewhere.
 * An empty query returns the first `limit` beaches.
 */
export function rankBeaches(list: readonly Beach[], query: string, limit = 8): Beach[] {
  const q = normalizeText(query);
  if (!q) return list.slice(0, limit);
  const words = q.split(' ');
  return list
    .map((b, index) => {
      const name = normalizeText(b.name);
      const city = normalizeText(b.city);
      const country = normalizeText(b.country);
      let score =
        fieldScore(name, q, 100, 70, 55, 40) +
        fieldScore(city, q, 60, 50, 40, 30) +
        fieldScore(country, q, 45, 35, 25, 20);
      if (score === 0 && words.length > 1) {
        const hay = `${name} ${city} ${country}`;
        if (words.every((w) => hay.includes(w))) score = 25;
      }
      return { beach: b, score, index };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((r) => r.beach);
}
