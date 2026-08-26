import type { HourlyCondition, Mode } from '@/types/forecast';
import { scoreHour } from '@/hooks/useScore';

export function findBestWindow(
  hours: HourlyCondition[],
  mode: Mode,
  beachOrientation?: number,
  minWindow = 2,
): { start: number; end: number; avg: number } | null {
  if (hours.length === 0) return null;
  const daytime = hours.filter((h) => {
    const hr = parseInt(h.time.slice(11, 13), 10);
    return hr >= 5 && hr <= 21;
  });
  const pool = daytime.length > 0 ? daytime : hours;
  const scored = pool.map((h) => ({ hour: h, score: scoreHour(h, mode, beachOrientation) }));

  let bestStart = 0;
  let bestLen = minWindow;
  let bestAvg = 0;
  let found = false;

  for (let start = 0; start < scored.length; start++) {
    for (let len = minWindow; len <= Math.min(6, scored.length - start); len++) {
      const slice = scored.slice(start, start + len);
      const avg = slice.reduce((s, x) => s + x.score, 0) / slice.length;
      if (avg > bestAvg || (!found && avg >= 40)) {
        bestAvg = avg;
        bestStart = start;
        bestLen = len;
        found = true;
      }
    }
  }

  if (!found) return null;
  const startHour = parseInt(scored[bestStart].hour.time.slice(11, 13), 10);
  const endHour = parseInt(scored[bestStart + bestLen - 1].hour.time.slice(11, 13), 10);
  return { start: startHour, end: endHour, avg: Math.round(bestAvg) };
}

export function build24HourScores(
  hours: HourlyCondition[],
  mode: Mode,
  beachOrientation?: number,
  targetDate?: string,
): { hour: number; score: number; condition: HourlyCondition | null }[] {
  const date = targetDate ?? hours[0]?.time.slice(0, 10);
  if (!date) return [];
  const dayHours = hours.filter((h) => h.time.startsWith(date));
  const byHour = new Map<number, HourlyCondition>();
  dayHours.forEach((h) => {
    const hr = parseInt(h.time.slice(11, 13), 10);
    byHour.set(hr, h);
  });
  const result: { hour: number; score: number; condition: HourlyCondition | null }[] = [];
  for (let hr = 0; hr < 24; hr++) {
    const cond = byHour.get(hr) ?? null;
    const score = cond ? scoreHour(cond, mode, beachOrientation) : 0;
    result.push({ hour: hr, score, condition: cond });
  }
  return result;
}
