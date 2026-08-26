import type { Beach } from '@/types/beach';
import type { Forecast, Mode, ScoreResult } from '@/types/forecast';
import { useMemo } from 'react';
import { getCurrentHour } from '@/services/openMeteo';
import { scoreSwim } from '@/scoring/swimScore';
import { scoreSurf } from '@/scoring/surfScore';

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

export function scoreHour(
  hour: import('@/types/forecast').HourlyCondition,
  mode: Mode,
  beachOrientation?: number,
): number {
  const r = mode === 'surf' ? scoreSurf(hour, beachOrientation) : scoreSwim(hour);
  return r.score;
}

export function scoreDay(
  day: import('@/types/forecast').DailyCondition,
  mode: Mode,
  beachOrientation?: number,
): number {
  if (day.hours.length === 0) return 0;
  const daytime = day.hours.filter((h) => {
    const hr = parseInt(h.time.slice(11, 13), 10);
    return hr >= 6 && hr <= 20;
  });
  const hours = daytime.length > 0 ? daytime : day.hours;
  const scores = hours.map((h) => scoreHour(h, mode, beachOrientation));
  const avg = scores.reduce((s, n) => s + n, 0) / scores.length;
  return Math.round(avg);
}
