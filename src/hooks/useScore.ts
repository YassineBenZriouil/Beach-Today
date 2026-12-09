import type { Beach } from '@/types/beach';
import type { Forecast, Mode, ScoreResult } from '@/types/forecast';
import { useMemo } from 'react';
import { getCurrentHour } from '@/services/openMeteo';
import { scoreSwim } from '@/scoring/swimScore';
import { scoreSurf } from '@/scoring/surfScore';

// Moved to src/scoring/score.ts (pure, no React); re-exported for existing imports.
export { scoreDay, scoreHour } from '@/scoring/score';

export function useScore(
  forecast: Forecast | null,
  mode: Mode,
  beach?: Beach,
): ScoreResult | null {
  return useMemo(() => {
    if (!forecast) return null;
    const current = getCurrentHour(forecast);
    if (!current) return null;
    if (mode === 'surf') {
      return scoreSurf(current, beach?.orientation);
    }
    return scoreSwim(current);
  }, [forecast, mode, beach]);
}
