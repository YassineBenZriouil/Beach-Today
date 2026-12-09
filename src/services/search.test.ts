import { describe, expect, it } from 'vitest';
import { searchBeaches, normalizeText } from './search';
import { beaches, findBeachById, searchBeaches as legacySearch } from '@/data/beaches';
import { parseFavoriteIds } from './favorites';

describe('searchBeaches', () => {
  it('ignores accents and case', () => {
    expect(normalizeText('Nazaré')).toBe('nazare');
    expect(searchBeaches('nazare')[0]?.id).toBe('nazare');
    expect(searchBeaches('NAZARÉ')[0]?.id).toBe('nazare');
    expect(searchBeaches('sao paulo')).toEqual([]);
    expect(searchBeaches('florianopolis')[0]?.id).toBe('floripa');
    expect(searchBeaches('portimao')[0]?.id).toBe('portimao');
  });

  it('matches multi-word queries across fields', () => {
    expect(searchBeaches('bondi sydney')[0]?.id).toBe('bondi');
  });

  it('keeps the data-module export working', () => {
    expect(legacySearch('lacanau ocean')[0]?.id).toBe('lacanau');
  });

  it('returns the first beaches for an empty query', () => {
    expect(searchBeaches('  ', 3)).toHaveLength(3);
  });
});

describe('beach data', () => {
  it('has unique ids and sane coordinates', () => {
    const ids = beaches.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of beaches) {
      expect(Math.abs(b.latitude)).toBeLessThanOrEqual(90);
      expect(Math.abs(b.longitude)).toBeLessThanOrEqual(180);
      if (b.orientation != null) expect(b.orientation).toBeGreaterThanOrEqual(0);
      if (b.orientation != null) expect(b.orientation).toBeLessThan(360);
    }
  });

  it('resolves renamed ids', () => {
    expect(findBeachById('cascias')?.id).toBe('carcavelos');
    expect(findBeachById('ittacare')?.id).toBe('itacare');
    expect(findBeachById('cannes')?.id).toBe('cagnes');
  });
});

describe('parseFavoriteIds', () => {
  it('survives corrupt or odd storage', () => {
    expect(parseFavoriteIds(null)).toEqual([]);
    expect(parseFavoriteIds('{not json')).toEqual([]);
    expect(parseFavoriteIds('{"a":1}')).toEqual([]);
    expect(parseFavoriteIds('"bondi"')).toEqual([]);
    expect(parseFavoriteIds('["bondi", 3, null, "bondi"]')).toEqual(['bondi']);
  });

  it('migrates renamed ids', () => {
    expect(parseFavoriteIds('["cascias", "carcavelos", "nazare"]')).toEqual(['carcavelos', 'nazare']);
  });
});
