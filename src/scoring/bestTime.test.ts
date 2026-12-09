import { describe, expect, it } from 'vitest';
import type { HourlyCondition } from '@/types/forecast';
import { findBestWindow, findBestWindowToday, MIN_BEST_WINDOW_SCORE } from './bestTime';
import { scoreDay, scoreHour } from './score';

const GOOD_SWIM: Omit<HourlyCondition, 'time'> = {
  waveHeight: 0.3,
  waterTemperature: 24,
  windSpeed: 5,
  weatherCode: 0,
  airTemperature: 26,
  uvIndex: 2,
};
const BAD_SWIM: Omit<HourlyCondition, 'time'> = {
  waveHeight: 3,
  waterTemperature: 10,
  windSpeed: 50,
  weatherCode: 95,
  airTemperature: 5,
  uvIndex: 12,
};

function t(date: string, hour: number): string {
  return `${date}T${String(hour).padStart(2, '0')}:00`;
}

/** 24 hours of `date`, good between goodFrom..goodTo, bad otherwise. */
function day(date: string, goodFrom: number, goodTo: number, isDay = true): HourlyCondition[] {
  return Array.from({ length: 24 }, (_, h) => ({
    time: t(date, h),
    ...(h >= goodFrom && h <= goodTo ? GOOD_SWIM : BAD_SWIM),
    isDay: isDay ? h >= 7 && h <= 19 : undefined,
  }));
}

describe('scoring sanity', () => {
  it('rates good and bad swim hours apart', () => {
    expect(scoreHour({ time: t('2026-07-01', 12), ...GOOD_SWIM }, 'swim')).toBeGreaterThan(85);
    expect(scoreHour({ time: t('2026-07-01', 12), ...BAD_SWIM }, 'swim')).toBeLessThan(MIN_BEST_WINDOW_SCORE);
  });

  it('scores thunderstorms below plain rain showers (was unreachable)', () => {
    const base = { time: t('2026-07-01', 12), ...GOOD_SWIM };
    expect(scoreHour({ ...base, weatherCode: 95 }, 'swim')).toBeLessThan(
      scoreHour({ ...base, weatherCode: 80 }, 'swim'),
    );
  });

  it('scoreDay averages daylight hours only', () => {
    const hours = day('2026-07-01', 7, 19);
    expect(scoreDay({ date: '2026-07-01', hours }, 'swim')).toBeGreaterThan(85);
  });
});

describe('findBestWindow', () => {
  it('finds the good daylight run', () => {
    const w = findBestWindow(day('2026-07-01', 10, 13), 'swim');
    expect(w).not.toBeNull();
    expect(w?.start).toBeGreaterThanOrEqual(10);
    expect(w?.end).toBeLessThanOrEqual(13);
    expect(w?.end).toBeGreaterThan(w?.start ?? 99);
    expect(w?.date).toBe('2026-07-01');
  });

  it('returns null when nothing is decent', () => {
    expect(findBestWindow(day('2026-07-01', 99, 99), 'swim')).toBeNull();
  });

  it('skips night hours even when they score well', () => {
    // Good only at night (00-05 and 21-23), bad all day: no window.
    const hours = day('2026-07-01', 0, 5).map((h, i) => (i >= 21 ? { ...h, ...GOOD_SWIM } : h));
    expect(findBestWindow(hours, 'swim')).toBeNull();
  });

  it('falls back to 06-20h when is_day is missing', () => {
    const w = findBestWindow(day('2026-07-01', 4, 8, false), 'swim');
    expect(w?.start).toBe(6);
  });

  it('never wraps across midnight into the next day', () => {
    const today = day('2026-07-01', 99, 99);
    const tomorrow = day('2026-07-02', 7, 19);
    const w = findBestWindow([...today, ...tomorrow], 'swim');
    expect(w).toBeNull();
  });

  it('starts from the first entry when given [current, ...hourly]', () => {
    // Good 08-10 (already past at 12:00) and 15-17.
    const all = day('2026-07-01', 8, 10).map((h, i) => (i >= 15 && i <= 17 ? { ...h, ...GOOD_SWIM } : h));
    const current = all[12];
    if (!current) throw new Error('fixture');
    const w = findBestWindow([current, ...all], 'swim');
    expect(w?.start).toBeGreaterThanOrEqual(15);
  });

  it('findBestWindowToday only looks at the rest of today', () => {
    const hourly = [...day('2026-07-01', 8, 10), ...day('2026-07-02', 7, 19)];
    const current = hourly[14] ?? null;
    const forecast = { latitude: 0, longitude: 0, timezone: 'UTC', hourly, daily: [], fetchedAt: 0 };
    expect(findBestWindowToday(forecast, current, 'swim')).toBeNull();
  });

  it('handles empty input', () => {
    expect(findBestWindow([], 'surf')).toBeNull();
  });
});
