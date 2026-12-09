import type { DailyCondition, HourlyCondition, Mode } from '@/types/forecast';
import { scoreSwim } from './swimScore';
import { scoreSurf } from './surfScore';

/** Hour of day (0-23) of an Open-Meteo local timestamp "YYYY-MM-DDTHH:MM". */
export function hourOf(time: string): number {
  return parseInt(time.slice(11, 13), 10);
}

/** Fallback daylight band when the API sent no is_day flag. */
const FALLBACK_FIRST_LIGHT = 6;
const FALLBACK_LAST_LIGHT = 20;

/** Whether an hour is in daylight: Open-Meteo's is_day, else 06:00-20:00 local. */
export function isDaylight(h: HourlyCondition): boolean {
  if (h.isDay != null) return h.isDay;
  const hr = hourOf(h.time);
  return hr >= FALLBACK_FIRST_LIGHT && hr <= FALLBACK_LAST_LIGHT;
}

export function scoreHour(hour: HourlyCondition, mode: Mode, beachOrientation?: number): number {
  const r = mode === 'surf' ? scoreSurf(hour, beachOrientation) : scoreSwim(hour);
  return r.score;
}

/** Average score over the day's daylight hours (all hours if none are daylight). */
export function scoreDay(day: DailyCondition, mode: Mode, beachOrientation?: number): number {
  if (day.hours.length === 0) return 0;
  const daytime = day.hours.filter(isDaylight);
  const hours = daytime.length > 0 ? daytime : day.hours;
  const scores = hours.map((h) => scoreHour(h, mode, beachOrientation));
  const avg = scores.reduce((s, n) => s + n, 0) / scores.length;
  return Math.round(avg);
}
