import type { Forecast, HourlyCondition, Mode } from '@/types/forecast';
import { hourOf, isDaylight, scoreHour } from './score';

/** A window must average at least this (FAIR) to be called "best"; below it there is none. */
export const MIN_BEST_WINDOW_SCORE = 50;
/** Longest window considered, in hours. */
const MAX_WINDOW = 6;

export type BestWindow = {
  /** Local hour (0-23) the window starts. */
  start: number;
  /** Local hour (0-23) of the window's last hour; always >= start (never wraps midnight). */
  end: number;
  /** Rounded average score over the window. */
  avg: number;
  /** Local date "YYYY-MM-DD" the window falls on. */
  date: string;
};

/**
 * Best run of consecutive daylight hours on a single day.
 *
 * The day and starting point come from the FIRST entry of `hours`: only hours on
 * that entry's date, at or after its time, are considered. So passing one day's
 * hours (00:00 first) searches the whole day, and passing `[currentHour, ...all]`
 * searches the rest of today. Duplicates are ignored, windows never cross a gap
 * or midnight, and night hours (Open-Meteo is_day, else 06-20h) are skipped.
 *
 * Returns null when no window averages at least `minScore`.
 */
export function findBestWindow(
  hours: HourlyCondition[],
  mode: Mode,
  beachOrientation?: number,
  minWindow = 2,
  minScore = MIN_BEST_WINDOW_SCORE,
): BestWindow | null {
  const anchor = hours[0];
  if (!anchor) return null;
  const date = anchor.time.slice(0, 10);
  const fromHour = hourOf(anchor.time);

  const byHour = new Map<number, HourlyCondition>();
  for (const h of hours) {
    if (!h.time.startsWith(date)) continue;
    const hr = hourOf(h.time);
    if (Number.isNaN(hr) || hr < fromHour || byHour.has(hr)) continue;
    if (!isDaylight(h)) continue;
    byHour.set(hr, h);
  }
  if (byHour.size === 0) return null;

  // Late in the day fewer than minWindow daylight hours may remain; still rate those.
  const minLen = Math.max(1, Math.min(minWindow, byHour.size));
  const scored = [...byHour.entries()]
    .sort(([a], [b]) => a - b)
    .map(([hr, h]) => ({ hr, score: scoreHour(h, mode, beachOrientation) }));

  let best: { start: number; end: number; avg: number; len: number } | null = null;
  for (let i = 0; i < scored.length; i++) {
    let sum = 0;
    for (let len = 1; len <= MAX_WINDOW && i + len <= scored.length; len++) {
      const cur = scored[i + len - 1];
      const prev = scored[i + len - 2];
      if (!cur) break;
      if (len > 1 && prev && cur.hr !== prev.hr + 1) break; // gap: window must be contiguous
      sum += cur.score;
      if (len < minLen) continue;
      const avg = sum / len;
      // Higher average wins; on a tie, the longer window is more useful.
      if (!best || avg > best.avg || (avg === best.avg && len > best.len)) {
        const first = scored[i];
        if (first) best = { start: first.hr, end: cur.hr, avg, len };
      }
    }
  }

  if (!best || best.avg < minScore) return null;
  return { start: best.start, end: best.end, avg: Math.round(best.avg), date };
}

/**
 * Best window for the rest of today at the beach, given the current hour
 * (from getCurrentHour). Null when nothing decent is left today.
 */
export function findBestWindowToday(
  forecast: Forecast,
  current: HourlyCondition | null,
  mode: Mode,
  beachOrientation?: number,
): BestWindow | null {
  const from = current ?? forecast.hourly[0];
  if (!from) return null;
  const rest = forecast.hourly.filter((h) => h.time >= from.time);
  return findBestWindow([from, ...rest], mode, beachOrientation);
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
    byHour.set(hourOf(h.time), h);
  });
  const result: { hour: number; score: number; condition: HourlyCondition | null }[] = [];
  for (let hr = 0; hr < 24; hr++) {
    const cond = byHour.get(hr) ?? null;
    const score = cond ? scoreHour(cond, mode, beachOrientation) : 0;
    result.push({ hour: hr, score, condition: cond });
  }
  return result;
}
