import type { HourlyCondition, ScoreBreakdownItem } from '@/types/forecast';
import { buildScoreResult } from './scoreUtils';

export const SURF_WEIGHTS = {
  waveHeight: 25,
  swellHeight: 20,
  swellPeriod: 20,
  wind: 20,
  waveDirection: 10,
  weather: 5,
};

export const surfWeights = { ...SURF_WEIGHTS };

function waveHeightScore(h?: number): { value: number; note: string } {
  if (h == null) return { value: 50, note: 'Wave height unavailable' };
  if (h < 0.3) return { value: 15, note: 'Flat, no surfable waves' };
  if (h < 0.6) return { value: 40, note: 'Very small, beginner shore break' };
  if (h < 1.0) return { value: 65, note: 'Small waves, good for beginners' };
  if (h < 1.5) return { value: 82, note: 'Fun, rideable waves' };
  if (h < 2.5) return { value: 95, note: 'Great surf size' };
  if (h < 4.0) return { value: 88, note: 'Solid waves for experienced surfers' };
  if (h < 6.0) return { value: 60, note: 'Large surf, advanced only' };
  return { value: 35, note: 'Massive waves, experts only' };
}

function swellHeightScore(h?: number): { value: number; note: string } {
  if (h == null) return { value: 50, note: 'Swell height unavailable' };
  if (h < 0.3) return { value: 25, note: 'Minimal swell' };
  if (h < 0.6) return { value: 50, note: 'Small swell' };
  if (h < 1.0) return { value: 72, note: 'Moderate swell' };
  if (h < 1.8) return { value: 90, note: 'Good swell energy' };
  if (h < 3.0) return { value: 95, note: 'Strong swell' };
  if (h < 5.0) return { value: 75, note: 'Heavy swell' };
  return { value: 45, note: 'Massive swell' };
}

function swellPeriodScore(p?: number): { value: number; note: string } {
  if (p == null) return { value: 50, note: 'Swell period unavailable' };
  if (p < 5) return { value: 20, note: 'Choppy, short period' };
  if (p < 7) return { value: 45, note: 'Weak period' };
  if (p < 9) return { value: 65, note: 'Short period, wind swell' };
  if (p < 11) return { value: 80, note: 'Decent period' };
  if (p < 13) return { value: 90, note: 'Good groundswell period' };
  if (p < 16) return { value: 100, note: 'Excellent long-period swell' };
  return { value: 92, note: 'Long-period swell, powerful waves' };
}

function windScore(speed?: number): { value: number; note: string } {
  if (speed == null) return { value: 50, note: 'Wind data unavailable' };
  if (speed < 5) return { value: 100, note: 'Glassy, offshore-friendly' };
  if (speed < 10) return { value: 90, note: 'Light wind, clean conditions' };
  if (speed < 18) return { value: 68, note: 'Moderate wind' };
  if (speed < 28) return { value: 40, note: 'Strong wind, choppy surface' };
  return { value: 20, note: 'Strong winds, blown out' };
}

function directionScore(waveDir?: number, beachOrientation?: number): { value: number; note: string } {
  if (waveDir == null) return { value: 55, note: 'Wave direction unavailable' };
  if (beachOrientation == null) {
    return { value: 60, note: 'Swell approaching the coast' };
  }
  const diff = Math.abs(((waveDir - beachOrientation + 540) % 360) - 180);
  if (diff < 30) return { value: 90, note: 'Swell aligned with the beach' };
  if (diff < 60) return { value: 75, note: 'Good swell angle' };
  if (diff < 90) return { value: 55, note: 'Oblique swell angle' };
  return { value: 35, note: 'Swell angled away from beach' };
}

function weatherScore(weatherCode?: number): { value: number; note: string } {
  if (weatherCode == null) return { value: 60, note: 'Weather data unavailable' };
  if (weatherCode === 0 || weatherCode === 1) return { value: 90, note: 'Clear skies' };
  if (weatherCode === 2) return { value: 78, note: 'Partly cloudy' };
  if (weatherCode === 3) return { value: 65, note: 'Overcast but dry' };
  if (weatherCode >= 51 && weatherCode <= 57) return { value: 55, note: 'Drizzle' };
  if (weatherCode >= 61 && weatherCode <= 67) return { value: 35, note: 'Rain' };
  if (weatherCode >= 80 && weatherCode <= 82) return { value: 40, note: 'Rain showers' };
  if (weatherCode >= 95) return { value: 12, note: 'Thunderstorms, dangerous' };
  return { value: 55, note: 'Mixed conditions' };
}

export function scoreSurfHour(
  hour: HourlyCondition,
  beachOrientation?: number,
): ScoreBreakdownItem[] {
  const wave = waveHeightScore(hour.waveHeight);
  const swell = swellHeightScore(hour.swellHeight);
  const period = swellPeriodScore(hour.swellPeriod);
  const wind = windScore(hour.windSpeed);
  const dir = directionScore(hour.waveDirection, beachOrientation);
  const weather = weatherScore(hour.weatherCode);

  return [
    {
      label: 'Wave height',
      weight: surfWeights.waveHeight,
      value: wave.value,
      rawValue: hour.waveHeight != null ? `${hour.waveHeight.toFixed(1)} m` : undefined,
      contribution: (wave.value * surfWeights.waveHeight) / 100,
      note: wave.note,
    },
    {
      label: 'Swell height',
      weight: surfWeights.swellHeight,
      value: swell.value,
      rawValue: hour.swellHeight != null ? `${hour.swellHeight.toFixed(1)} m` : undefined,
      contribution: (swell.value * surfWeights.swellHeight) / 100,
      note: swell.note,
    },
    {
      label: 'Swell period',
      weight: surfWeights.swellPeriod,
      value: period.value,
      rawValue: hour.swellPeriod != null ? `${hour.swellPeriod}s` : undefined,
      contribution: (period.value * surfWeights.swellPeriod) / 100,
      note: period.note,
    },
    {
      label: 'Wind',
      weight: surfWeights.wind,
      value: wind.value,
      rawValue: hour.windSpeed != null ? `${Math.round(hour.windSpeed)} km/h` : undefined,
      contribution: (wind.value * surfWeights.wind) / 100,
      note: wind.note,
    },
    {
      label: 'Wave direction',
      weight: surfWeights.waveDirection,
      value: dir.value,
      rawValue: hour.waveDirection != null ? `${Math.round(hour.waveDirection)}°` : undefined,
      contribution: (dir.value * surfWeights.waveDirection) / 100,
      note: dir.note,
    },
    {
      label: 'Weather',
      weight: surfWeights.weather,
      value: weather.value,
      contribution: (weather.value * surfWeights.weather) / 100,
      note: weather.note,
    },
  ];
}

export function scoreSurf(
  hour: HourlyCondition,
  beachOrientation?: number,
  bestWindow?: { start: number; end: number },
) {
  return buildScoreResult(scoreSurfHour(hour, beachOrientation), bestWindow);
}
