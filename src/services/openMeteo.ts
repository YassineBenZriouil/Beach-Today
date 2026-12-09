import type { Forecast, HourlyCondition, DailyCondition } from '@/types/forecast';
import type {
  DailyMarineVar,
  DailyWeatherVar,
  HourlyMarineVar,
  HourlyWeatherVar,
  MarineResponse,
  OpenMeteoBlock,
  OpenMeteoSeries,
  WeatherResponse,
} from '@/types/openMeteo';

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const MARINE_URL = 'https://marine-api.open-meteo.com/v1/marine';

const HOURLY_WEATHER_VARS: readonly HourlyWeatherVar[] = [
  'temperature_2m',
  'apparent_temperature',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
  'precipitation',
  'cloud_cover',
  'uv_index',
  'weather_code',
];

const DAILY_WEATHER_VARS: readonly DailyWeatherVar[] = [
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_sum',
  'weather_code',
  'uv_index_max',
  'wind_speed_10m_max',
  'wind_direction_10m_dominant',
  'cloud_cover_mean',
];

const HOURLY_MARINE_VARS: readonly HourlyMarineVar[] = [
  'wave_height',
  'wave_direction',
  'wave_period',
  'swell_wave_height',
  'swell_wave_direction',
  'swell_wave_period',
];

const DAILY_MARINE_VARS: readonly DailyMarineVar[] = [
  'wave_height_max',
  'wave_direction_dominant',
  'wave_period_max',
  'swell_wave_height_max',
  'swell_wave_period_max',
];

/* ---------- Narrowing untrusted JSON ---------- */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function toSeries(v: unknown): OpenMeteoSeries {
  return Array.isArray(v)
    ? v.map((x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : null))
    : [];
}

function toTimes(v: unknown): string[] {
  return Array.isArray(v) ? v.map((x: unknown) => (typeof x === 'string' ? x : '')) : [];
}

/** Reads one `hourly`/`daily` block; a missing or malformed series becomes empty. */
function toBlock<V extends string>(v: unknown, vars: readonly V[]): OpenMeteoBlock<V> | undefined {
  if (!isRecord(v)) return undefined;
  // Every key of V is assigned in the loop below before the object is returned.
  const series = {} as Record<V, OpenMeteoSeries>;
  for (const name of vars) series[name] = toSeries(v[name]);
  return { time: toTimes(v.time), ...series };
}

function parseWeather(json: unknown): WeatherResponse {
  if (!isRecord(json)) return {};
  return {
    hourly: toBlock(json.hourly, HOURLY_WEATHER_VARS),
    daily: toBlock(json.daily, DAILY_WEATHER_VARS),
  };
}

function parseMarine(json: unknown): MarineResponse {
  if (!isRecord(json)) return {};
  return {
    hourly: toBlock(json.hourly, HOURLY_MARINE_VARS),
    daily: toBlock(json.daily, DAILY_MARINE_VARS),
  };
}

/** Value at index i of a series, or undefined when absent/null or the index is -1. */
function at(series: OpenMeteoSeries | undefined, i: number): number | undefined {
  if (i < 0) return undefined;
  return series?.[i] ?? undefined;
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
    hourly: HOURLY_WEATHER_VARS.join(','),
    daily: DAILY_WEATHER_VARS.join(','),
    forecast_days: '7',
    past_days: '0',
    wind_speed_unit: 'kmh',
    temperature_unit: 'celsius',
  });
  const marineParams = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    timezone,
    hourly: HOURLY_MARINE_VARS.join(','),
    daily: DAILY_MARINE_VARS.join(','),
    forecast_days: '7',
  });

  const [weatherRes, marineRes] = await Promise.allSettled([
    fetch(`${WEATHER_URL}?${weatherParams.toString()}`),
    fetch(`${MARINE_URL}?${marineParams.toString()}`),
  ]);

  if (weatherRes.status === 'rejected' || !weatherRes.value.ok) {
    throw new Error('Weather data unavailable');
  }
  const weatherJson: unknown = await weatherRes.value.json();
  const weather = parseWeather(weatherJson);

  // Marine data is optional (inland points have none); a bad body just means no waves.
  let marine: MarineResponse = {};
  if (marineRes.status === 'fulfilled' && marineRes.value.ok) {
    try {
      const marineJson: unknown = await marineRes.value.json();
      marine = parseMarine(marineJson);
    } catch {
      marine = {};
    }
  }

  const wh = weather.hourly;
  const mh = marine.hourly;
  const mTimes = mh?.time ?? [];

  const hourly: HourlyCondition[] = (wh?.time ?? []).map((time, i): HourlyCondition => {
    const m = mTimes.indexOf(time);
    return {
      time,
      airTemperature: at(wh?.temperature_2m, i),
      apparentTemperature: at(wh?.apparent_temperature, i),
      waterTemperature: undefined,
      waveHeight: at(mh?.wave_height, m),
      wavePeriod: at(mh?.wave_period, m),
      waveDirection: at(mh?.wave_direction, m),
      swellHeight: at(mh?.swell_wave_height, m),
      swellPeriod: at(mh?.swell_wave_period, m),
      swellDirection: at(mh?.swell_wave_direction, m),
      windSpeed: at(wh?.wind_speed_10m, i),
      windDirection: at(wh?.wind_direction_10m, i),
      windGusts: at(wh?.wind_gusts_10m, i),
      precipitation: at(wh?.precipitation, i),
      cloudCover: at(wh?.cloud_cover, i),
      uvIndex: at(wh?.uv_index, i),
      weatherCode: at(wh?.weather_code, i),
    };
  });

  const wd = weather.daily;
  const md = marine.daily;
  const mDates = md?.time ?? [];

  const daily: DailyCondition[] = (wd?.time ?? []).map((date, i): DailyCondition => {
    const m = mDates.indexOf(date);
    return {
      date,
      airTemperatureMax: at(wd?.temperature_2m_max, i),
      airTemperatureMin: at(wd?.temperature_2m_min, i),
      waterTemperature: undefined,
      waveHeightMax: at(md?.wave_height_max, m),
      wavePeriod: at(md?.wave_period_max, m),
      swellHeightMax: at(md?.swell_wave_height_max, m),
      swellPeriod: at(md?.swell_wave_period_max, m),
      windSpeedMax: at(wd?.wind_speed_10m_max, i),
      windDirection: at(wd?.wind_direction_10m_dominant, i),
      precipitationSum: at(wd?.precipitation_sum, i),
      cloudCover: at(wd?.cloud_cover_mean, i),
      uvIndexMax: at(wd?.uv_index_max, i),
      weatherCode: at(wd?.weather_code, i),
      hours: hourly.filter((h) => h.time.startsWith(date)),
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
