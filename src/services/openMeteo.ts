import type { Forecast, HourlyCondition, DailyCondition } from '@/types/forecast';

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const MARINE_URL = 'https://marine-api.open-meteo.com/v1/marine';

const HOURLY_WEATHER_VARS = [
  'temperature_2m',
  'apparent_temperature',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
  'precipitation',
  'cloud_cover',
  'uv_index',
  'weather_code',
].join(',');

const DAILY_WEATHER_VARS = [
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_sum',
  'weather_code',
  'uv_index_max',
  'wind_speed_10m_max',
  'wind_direction_10m_dominant',
  'cloud_cover_mean',
].join(',');

const HOURLY_MARINE_VARS = [
  'wave_height',
  'wave_direction',
  'wave_period',
  'swell_wave_height',
  'swell_wave_direction',
  'swell_wave_period',
].join(',');

const DAILY_MARINE_VARS = [
  'wave_height_max',
  'wave_direction_dominant',
  'wave_period_max',
  'swell_wave_height_max',
  'swell_wave_period_max',
].join(',');

type AnyJson = Record<string, unknown> & { [k: string]: unknown };

function num(v: unknown): number | undefined {
  if (typeof v === 'number' && !Number.isNaN(v)) return v;
  return undefined;
}

function safeArr(arr: unknown): number[] {
  return Array.isArray(arr) ? arr.map((v) => (typeof v === 'number' ? v : NaN)) : [];
}

function safeStrArr(arr: unknown): string[] {
  return Array.isArray(arr) ? arr.map((v) => (typeof v === 'string' ? v : '')) : [];
}

const cache = new Map<string, { data: Forecast; ts: number }>();
const CACHE_TTL = 1000 * 60 * 10;

export async function fetchForecast(
  latitude: number,
  longitude: number,
  timezone: string,
): Promise<Forecast> {
  const key = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.data;

  const weatherParams = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    timezone,
    hourly: HOURLY_WEATHER_VARS,
    daily: DAILY_WEATHER_VARS,
    forecast_days: '7',
    past_days: '0',
    wind_speed_unit: 'kmh',
    temperature_unit: 'celsius',
  });
  const marineParams = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    timezone,
    hourly: HOURLY_MARINE_VARS,
    daily: DAILY_MARINE_VARS,
    forecast_days: '7',
  });

  const [weatherRes, marineRes] = await Promise.allSettled([
    fetch(`${WEATHER_URL}?${weatherParams.toString()}`),
    fetch(`${MARINE_URL}?${marineParams.toString()}`),
  ]);

  if (weatherRes.status === 'rejected' || !weatherRes.value.ok) {
    throw new Error('Weather data unavailable');
  }
  const weather = (await weatherRes.value.json()) as AnyJson;

  let marine: AnyJson | null = null;
  if (marineRes.status === 'fulfilled' && marineRes.value.ok) {
    marine = (await marineRes.value.json()) as AnyJson;
  }

  const wHourly = (weather.hourly ?? {}) as AnyJson;
  const wDaily = (weather.daily ?? {}) as AnyJson;
  const mHourly = marine ? (marine.hourly ?? {}) as AnyJson : null;
  const mDaily = marine ? (marine.daily ?? {}) as AnyJson : null;

  const times = safeStrArr(wHourly.time);
  const temp = safeArr(wHourly.temperature_2m);
  const apparent = safeArr(wHourly.apparent_temperature);
  const wind = safeArr(wHourly.wind_speed_10m);
  const windDir = safeArr(wHourly.wind_direction_10m);
  const windGusts = safeArr(wHourly.wind_gusts_10m);
  const precip = safeArr(wHourly.precipitation);
  const cloud = safeArr(wHourly.cloud_cover);
  const uv = safeArr(wHourly.uv_index);
  const wCode = safeArr(wHourly.weather_code);

  const mTimes = mHourly ? safeStrArr(mHourly.time) : [];
  const waveH = mHourly ? safeArr(mHourly.wave_height) : [];
  const waveDir = mHourly ? safeArr(mHourly.wave_direction) : [];
  const wavePer = mHourly ? safeArr(mHourly.wave_period) : [];
  const swellH = mHourly ? safeArr(mHourly.swell_wave_height) : [];
  const swellDir = mHourly ? safeArr(mHourly.swell_wave_direction) : [];
  const swellPer = mHourly ? safeArr(mHourly.swell_wave_period) : [];

  const hourly: HourlyCondition[] = times.map((time, i) => {
    const mIdx = mTimes.indexOf(time);
    return {
      time,
      airTemperature: temp[i] ?? NaN,
      apparentTemperature: num(apparent[i]),
      waterTemperature: undefined,
      waveHeight: mIdx >= 0 ? num(waveH[mIdx]) : undefined,
      wavePeriod: mIdx >= 0 ? num(wavePer[mIdx]) : undefined,
      waveDirection: mIdx >= 0 ? num(waveDir[mIdx]) : undefined,
      swellHeight: mIdx >= 0 ? num(swellH[mIdx]) : undefined,
      swellPeriod: mIdx >= 0 ? num(swellPer[mIdx]) : undefined,
      swellDirection: mIdx >= 0 ? num(swellDir[mIdx]) : undefined,
      windSpeed: num(wind[i]),
      windDirection: num(windDir[i]),
      windGusts: num(windGusts[i]),
      precipitation: num(precip[i]),
      cloudCover: num(cloud[i]),
      uvIndex: num(uv[i]),
      weatherCode: num(wCode[i]),
    };
  });

  const dates = safeStrArr(wDaily.time);
  const tMax = safeArr(wDaily.temperature_2m_max);
  const tMin = safeArr(wDaily.temperature_2m_min);
  const pSum = safeArr(wDaily.precipitation_sum);
  const dCode = safeArr(wDaily.weather_code);
  const dUv = safeArr(wDaily.uv_index_max);
  const dWind = safeArr(wDaily.wind_speed_10m_max);
  const dWindDir = safeArr(wDaily.wind_direction_10m_dominant);
  const dCloud = safeArr(wDaily.cloud_cover_mean);

  const mDates = mDaily ? safeStrArr(mDaily.time) : [];
  const dWaveH = mDaily ? safeArr(mDaily.wave_height_max) : [];
  const dWaveDir = mDaily ? safeArr(mDaily.wave_direction_dominant) : [];
  const dWavePer = mDaily ? safeArr(mDaily.wave_period_max) : [];
  const dSwellH = mDaily ? safeArr(mDaily.swell_wave_height_max) : [];
  const dSwellPer = mDaily ? safeArr(mDaily.swell_wave_period_max) : [];

  const daily: DailyCondition[] = dates.map((date, i) => {
    const mIdx = mDates.indexOf(date);
    const dayHours = hourly.filter((h) => h.time.startsWith(date));
    return {
      date,
      airTemperatureMax: num(tMax[i]),
      airTemperatureMin: num(tMin[i]),
      waterTemperature: undefined,
      waveHeightMax: mIdx >= 0 ? num(dWaveH[mIdx]) : undefined,
      wavePeriod: mIdx >= 0 ? num(dWavePer[mIdx]) : undefined,
      waveDirection: mIdx >= 0 ? num(dWaveDir[mIdx]) : undefined,
      swellHeightMax: mIdx >= 0 ? num(dSwellH[mIdx]) : undefined,
      swellPeriod: mIdx >= 0 ? num(dSwellPer[mIdx]) : undefined,
      windSpeedMax: num(dWind[i]),
      windDirection: num(dWindDir[i]),
      precipitationSum: num(pSum[i]),
      cloudCover: num(dCloud[i]),
      uvIndexMax: num(dUv[i]),
      weatherCode: num(dCode[i]),
      hours: dayHours,
    };
  });

  const forecast: Forecast = {
    latitude,
    longitude,
    timezone,
    hourly,
    daily,
    fetchedAt: Date.now(),
  };
  cache.set(key, { data: forecast, ts: Date.now() });
  return forecast;
}

export function getCurrentHour(forecast: Forecast): HourlyCondition | null {
  const now = new Date();
  const local = now.toLocaleString('sv-SE', { timeZone: forecast.timezone });
  const hourStr = local.slice(0, 13);
  const match = forecast.hourly.find((h) => h.time.slice(0, 13) === hourStr);
  return match ?? forecast.hourly[0] ?? null;
}
