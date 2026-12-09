import type { HourlyCondition, ScoreBreakdownItem } from '@/types/forecast';
import { buildScoreResult } from './scoreUtils';

export const SWIM_WEIGHTS = {
  waveConditions: 35,
  waterTemperature: 20,
  wind: 15,
  weather: 10,
  airTemperature: 10,
  uv: 5,
  tide: 5,
};

export const swimWeights = { ...SWIM_WEIGHTS };

function waveScore(waveHeight?: number): { value: number; note: string } {
  if (waveHeight == null) return { value: 50, note: 'Wave data unavailable' };
  if (waveHeight < 0.5) return { value: 100, note: 'Calm, near-flat water' };
  if (waveHeight < 0.8) return { value: 92, note: 'Very gentle waves' };
  if (waveHeight < 1.2) return { value: 78, note: 'Mild waves, comfortable swimming' };
  if (waveHeight < 1.8) return { value: 58, note: 'Moderate waves for stronger swimmers' };
  if (waveHeight < 2.5) return { value: 35, note: 'Rough waves, not ideal for swimming' };
  return { value: 18, note: 'Heavy waves, dangerous for swimming' };
}

function waterTempScore(waterTemp?: number): { value: number; note: string } {
  if (waterTemp == null) return { value: 50, note: 'Water temperature unavailable' };
  if (waterTemp < 12) return { value: 25, note: 'Very cold water, wetsuit required' };
  if (waterTemp < 16) return { value: 50, note: 'Cold water, wetsuit recommended' };
  if (waterTemp < 19) return { value: 72, note: 'Cool but refreshing' };
  if (waterTemp < 23) return { value: 90, note: 'Comfortable water temperature' };
  if (waterTemp < 27) return { value: 100, note: 'Ideal water temperature' };
  if (waterTemp < 30) return { value: 90, note: 'Warm water' };
  return { value: 65, note: 'Hot water, stay hydrated' };
}

function windScore(windSpeed?: number): { value: number; note: string } {
  if (windSpeed == null) return { value: 50, note: 'Wind data unavailable' };
  if (windSpeed < 10) return { value: 100, note: 'Light breeze' };
  if (windSpeed < 20) return { value: 88, note: 'Gentle breeze' };
  if (windSpeed < 30) return { value: 65, note: 'Moderate wind' };
  if (windSpeed < 40) return { value: 40, note: 'Strong wind, less comfortable' };
  return { value: 20, note: 'Strong winds, not ideal' };
}

function weatherScore(weatherCode?: number, cloudCover?: number): { value: number; note: string } {
  if (weatherCode == null) {
    if (cloudCover != null) {
      if (cloudCover < 25) return { value: 88, note: 'Clear skies' };
      if (cloudCover < 60) return { value: 75, note: 'Some clouds' };
      return { value: 55, note: 'Overcast' };
    }
    return { value: 60, note: 'Weather data unavailable' };
  }
  if (weatherCode === 0) return { value: 95, note: 'Sunny conditions' };
  if (weatherCode === 1) return { value: 90, note: 'Mostly sunny' };
  if (weatherCode === 2) return { value: 78, note: 'Partly cloudy' };
  if (weatherCode === 3) return { value: 60, note: 'Overcast but dry' };
  if (weatherCode === 45 || weatherCode === 48) return { value: 45, note: 'Foggy conditions' };
  if (weatherCode >= 51 && weatherCode <= 57) return { value: 40, note: 'Drizzle' };
  if (weatherCode >= 61 && weatherCode <= 67) return { value: 25, note: 'Rain' };
  if (weatherCode >= 71 && weatherCode <= 77) return { value: 15, note: 'Snow' };
  // Thunderstorms first: they used to fall into the `>= 80` showers branch.
  if (weatherCode >= 95) return { value: 10, note: 'Thunderstorms, stay out of water' };
  if (weatherCode >= 85 && weatherCode <= 86) return { value: 15, note: 'Snow showers' };
  if (weatherCode >= 80 && weatherCode <= 82) return { value: 28, note: 'Rain showers' };
  return { value: 50, note: 'Mixed conditions' };
}

function airTempScore(airTemp?: number): { value: number; note: string } {
  if (airTemp == null) return { value: 50, note: 'Air temperature unavailable' };
  if (airTemp < 10) return { value: 25, note: 'Cold air' };
  if (airTemp < 18) return { value: 55, note: 'Cool air' };
  if (airTemp < 24) return { value: 85, note: 'Pleasant air temperature' };
  if (airTemp < 30) return { value: 92, note: 'Warm and inviting' };
  if (airTemp < 35) return { value: 75, note: 'Hot, stay hydrated' };
  return { value: 45, note: 'Very hot, avoid midday' };
}

function uvScore(uv?: number): { value: number; note: string } {
  if (uv == null) return { value: 60, note: 'UV data unavailable' };
  if (uv < 3) return { value: 90, note: 'Low UV' };
  if (uv < 6) return { value: 75, note: 'Moderate UV, use sunscreen' };
  if (uv < 8) return { value: 55, note: 'High UV, protect your skin' };
  if (uv < 11) return { value: 35, note: 'Very high UV, seek shade' };
  return { value: 15, note: 'Extreme UV, avoid sun exposure' };
}

function tideScore(waveHeight?: number): { value: number; note: string } {
  if (waveHeight == null) return { value: 50, note: 'Tide proxy unavailable' };
  const wave = waveScore(waveHeight);
  return { value: Math.round(wave.value * 0.7 + 30), note: 'Conditions stable' };
}

export function scoreSwimHour(hour: HourlyCondition): ScoreBreakdownItem[] {
  const wave = waveScore(hour.waveHeight);
  const water = waterTempScore(hour.waterTemperature);
  const wind = windScore(hour.windSpeed);
  const weather = weatherScore(hour.weatherCode, hour.cloudCover);
  const air = airTempScore(hour.airTemperature);
  const uv = uvScore(hour.uvIndex);
  const tide = tideScore(hour.waveHeight);

  return [
    {
      label: 'Wave conditions',
      weight: swimWeights.waveConditions,
      value: wave.value,
      rawValue: hour.waveHeight != null ? `${hour.waveHeight.toFixed(1)} m` : undefined,
      contribution: (wave.value * swimWeights.waveConditions) / 100,
      note: wave.note,
    },
    {
      label: 'Water temperature',
      weight: swimWeights.waterTemperature,
      value: water.value,
      rawValue: hour.waterTemperature != null ? `${Math.round(hour.waterTemperature)}°C` : undefined,
      contribution: (water.value * swimWeights.waterTemperature) / 100,
      note: water.note,
    },
    {
      label: 'Wind',
      weight: swimWeights.wind,
      value: wind.value,
      rawValue: hour.windSpeed != null ? `${Math.round(hour.windSpeed)} km/h` : undefined,
      contribution: (wind.value * swimWeights.wind) / 100,
      note: wind.note,
    },
    {
      label: 'Weather',
      weight: swimWeights.weather,
      value: weather.value,
      contribution: (weather.value * swimWeights.weather) / 100,
      note: weather.note,
    },
    {
      label: 'Air temperature',
      weight: swimWeights.airTemperature,
      value: air.value,
      rawValue: hour.airTemperature != null ? `${Math.round(hour.airTemperature)}°C` : undefined,
      contribution: (air.value * swimWeights.airTemperature) / 100,
      note: air.note,
    },
    {
      label: 'UV',
      weight: swimWeights.uv,
      value: uv.value,
      rawValue: hour.uvIndex != null ? `${hour.uvIndex}` : undefined,
      contribution: (uv.value * swimWeights.uv) / 100,
      note: uv.note,
    },
    {
      label: 'Tide',
      weight: swimWeights.tide,
      value: tide.value,
      contribution: (tide.value * swimWeights.tide) / 100,
      note: tide.note,
    },
  ];
}

export function scoreSwim(hour: HourlyCondition, bestWindow?: { start: number; end: number }) {
  return buildScoreResult(scoreSwimHour(hour), bestWindow);
}
