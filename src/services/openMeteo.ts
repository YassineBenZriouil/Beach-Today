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
  'is_day',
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
  'sea_surface_temperature',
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

function toIsDay(v: number | undefined): boolean | undefined {
  return v == null ? undefined : v !== 0;
}

/** Mean of the defined values, rounded to 0.1; undefined when there are none. */
function meanOf(values: (number | undefined)[]): number | undefined {
  const nums = values.filter((v): v is number => v != null);
  if (nums.length === 0) return undefined;
  return Math.round((nums.reduce((s, n) => s + n, 0) / nums.length) * 10) / 10;
}

/* ---------- Errors ---------- */

export type ForecastErrorKind =
  /** The caller's signal aborted the request. */
  | 'aborted'
  /** No answer within the timeout. */
  | 'timeout'
  /** Offline, DNS, CORS or similar: the request never got a response. */
  | 'network'
  /** Open-Meteo answered 429 Too Many Requests. */
  | 'rate-limit'
  /** Any other non-2xx answer. */
  | 'http'
  /** A 2xx answer whose body is not usable JSON. */
  | 'invalid';

/** Typed failure of fetchForecast; `message` is short and safe to show to users. */
export class ForecastError extends Error {
  readonly kind: ForecastErrorKind;
  readonly status: number | undefined;
  /** Seconds to wait before retrying, from Retry-After on a 429. */
  readonly retryAfter: number | undefined;
  /** The underlying error, if any. */
  readonly cause: unknown;

  constructor(
    kind: ForecastErrorKind,
    message: string,
    opts: { status?: number; retryAfter?: number; cause?: unknown } = {},
  ) {
    super(message);
    this.cause = opts.cause;
    this.name = 'ForecastError';
    this.kind = kind;
    this.status = opts.status;
    this.retryAfter = opts.retryAfter;
  }
}

export function isForecastError(e: unknown): e is ForecastError {
  return e instanceof ForecastError;
}

/** Retry-After as seconds (it may be a number of seconds or an HTTP date). */
function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const secs = Number(value);
  if (Number.isFinite(secs)) return Math.max(0, Math.round(secs));
  const date = Date.parse(value);
  if (Number.isNaN(date)) return undefined;
  return Math.max(0, Math.round((date - Date.now()) / 1000));
}

function httpError(res: Response, what: string): ForecastError {
  if (res.status === 429) {
    const retryAfter = parseRetryAfter(res.headers.get('Retry-After'));
    return new ForecastError(
      'rate-limit',
      retryAfter != null
        ? `Too many requests to the ${what} service. Try again in ${retryAfter}s.`
        : `Too many requests to the ${what} service. Try again in a minute.`,
      { status: 429, retryAfter },
    );
  }
  const reason = res.status >= 500 ? 'is having trouble' : 'refused the request';
  return new ForecastError('http', `The ${what} service ${reason} (HTTP ${res.status}).`, {
    status: res.status,
  });
}

/* ---------- Timeout + cancellation ---------- */

const DEFAULT_TIMEOUT_MS = 12_000;

/** One shared request's abort state: why it was aborted, if it was. */
type RequestCtx = {
  controller: AbortController;
  reason: 'timeout' | 'cancelled' | null;
};

function abortError(ctx: RequestCtx, what: string, cause: unknown): ForecastError | null {
  if (ctx.reason === 'timeout') {
    return new ForecastError('timeout', `The ${what} service took too long to answer.`, { cause });
  }
  if (ctx.reason === 'cancelled') return new ForecastError('aborted', 'Request cancelled.', { cause });
  return null;
}

async function getResponse(url: string, what: string, ctx: RequestCtx): Promise<Response> {
  try {
    return await fetch(url, { signal: ctx.controller.signal });
  } catch (cause) {
    throw (
      abortError(ctx, what, cause) ??
      new ForecastError('network', `Could not reach the ${what} service. Check your connection.`, { cause })
    );
  }
}

/* ---------- Cache + request sharing ---------- */

/** Fresh data is reused for this long without a request. */
const CACHE_TTL = 1000 * 60 * 10;

type CacheEntry = { data: Forecast; ts: number };

/** Keyed by place + the place's local date, so a new day never reuses yesterday's hours. */
const cache = new Map<string, CacheEntry>();

/** A request in flight, shared by concurrent callers for the same key. */
type Inflight = {
  promise: Promise<Forecast>;
  ctx: RequestCtx;
  /** Callers with a signal that have not aborted yet. */
  waiters: number;
  /** A caller without a signal joined: never cancel. */
  pinned: boolean;
};
const inflight = new Map<string, Inflight>();

function localDate(timezone: string, now = new Date()): string {
  try {
    return now.toLocaleDateString('sv-SE', { timeZone: timezone });
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

function cacheKey(latitude: number, longitude: number, timezone: string): string {
  return `${latitude.toFixed(3)},${longitude.toFixed(3)},${timezone},${localDate(timezone)}`;
}

/** Drops every cached forecast (e.g. for a manual refresh). */
export function clearForecastCache(): void {
  cache.clear();
}

export type FetchForecastOptions = {
  /**
   * Stops this caller's wait right away (rejects with kind 'aborted'). The
   * network request itself is cancelled once every caller sharing it has aborted.
   */
  signal?: AbortSignal;
  /** Timeout in ms for the whole load, body included (default 12 s). */
  timeoutMs?: number;
  /** Skip the fresh cache and refetch (stale data is still used if the refetch fails). */
  force?: boolean;
};

/**
 * Forecast for a point: 7 days of hourly + daily weather, plus marine data when
 * the point has any. Results are cached per place and local day for 10 minutes,
 * concurrent calls share one request, and when a refetch fails (429, offline, ...)
 * the last forecast from the same day is returned instead of an error.
 *
 * Rejects with a ForecastError.
 */
export function fetchForecast(
  latitude: number,
  longitude: number,
  timezone: string,
  options: FetchForecastOptions = {},
): Promise<Forecast> {
  const { signal } = options;
  if (signal?.aborted) return Promise.reject(new ForecastError('aborted', 'Request cancelled.'));

  const key = cacheKey(latitude, longitude, timezone);
  const cached = cache.get(key);
  if (cached && !options.force && Date.now() - cached.ts < CACHE_TTL) return Promise.resolve(cached.data);

  let entry = inflight.get(key);
  if (!entry) {
    const ctx: RequestCtx = { controller: new AbortController(), reason: null };
    const timer = setTimeout(() => {
      ctx.reason ??= 'timeout';
      ctx.controller.abort();
    }, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    const promise = loadForecast(latitude, longitude, timezone, ctx)
      .then((data) => {
        cache.set(key, { data, ts: Date.now() });
        return data;
      })
      .catch((e: unknown) => {
        // Stale-if-error: same-day data beats an error screen.
        const stale = cache.get(key);
        if (stale && ctx.reason !== 'cancelled') return stale.data;
        throw e instanceof Error ? e : new Error(String(e));
      })
      .finally(() => {
        clearTimeout(timer);
        if (inflight.get(key)?.ctx === ctx) inflight.delete(key);
      });
    entry = { promise, ctx, waiters: 0, pinned: false };
    inflight.set(key, entry);
  }

  if (!signal) {
    entry.pinned = true;
    return entry.promise;
  }

  const joined = entry;
  joined.waiters++;
  return new Promise<Forecast>((resolve, reject) => {
    const onAbort = () => {
      joined.waiters--;
      if (joined.waiters === 0 && !joined.pinned) {
        joined.ctx.reason ??= 'cancelled';
        joined.ctx.controller.abort();
        // A cancelled request must not be joined by the next caller.
        if (inflight.get(key) === joined) inflight.delete(key);
      }
      reject(new ForecastError('aborted', 'Request cancelled.'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    joined.promise.then(
      (v) => {
        signal.removeEventListener('abort', onAbort);
        resolve(v);
      },
      (e: unknown) => {
        signal.removeEventListener('abort', onAbort);
        reject(e instanceof Error ? e : new Error(String(e)));
      },
    );
  });
}

async function readJson(res: Response, what: string, ctx: RequestCtx): Promise<unknown> {
  try {
    return (await res.json()) as unknown;
  } catch (cause) {
    throw (
      abortError(ctx, what, cause) ??
      new ForecastError('invalid', `The ${what} service sent an unreadable answer.`, { cause })
    );
  }
}

async function loadForecast(
  latitude: number,
  longitude: number,
  timezone: string,
  ctx: RequestCtx,
): Promise<Forecast> {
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
    getResponse(`${WEATHER_URL}?${weatherParams.toString()}`, 'weather', ctx),
    getResponse(`${MARINE_URL}?${marineParams.toString()}`, 'marine', ctx),
  ]);

  if (weatherRes.status === 'rejected') {
    throw weatherRes.reason instanceof Error
      ? weatherRes.reason
      : new ForecastError('network', 'Could not reach the weather service.');
  }
  if (!weatherRes.value.ok) throw httpError(weatherRes.value, 'weather');
  const weather = parseWeather(await readJson(weatherRes.value, 'weather', ctx));
  if (!weather.hourly || weather.hourly.time.length === 0) {
    throw new ForecastError('invalid', 'The weather service sent no forecast for this place.');
  }

  // Marine data is optional (inland points have none); a bad body just means no
  // waves, unless the whole load timed out or was cancelled meanwhile.
  let marine: MarineResponse = {};
  if (marineRes.status === 'fulfilled' && marineRes.value.ok) {
    try {
      marine = parseMarine(await readJson(marineRes.value, 'marine', ctx));
    } catch (e) {
      if (ctx.reason) throw e;
      marine = {};
    }
  }

  const wh = weather.hourly;
  const mh = marine.hourly;
  const mTimes = mh?.time ?? [];

  const hourly: HourlyCondition[] = wh.time.map((time, i): HourlyCondition => {
    const m = mTimes.indexOf(time);
    return {
      time,
      airTemperature: at(wh.temperature_2m, i),
      apparentTemperature: at(wh.apparent_temperature, i),
      waterTemperature: at(mh?.sea_surface_temperature, m),
      waveHeight: at(mh?.wave_height, m),
      wavePeriod: at(mh?.wave_period, m),
      waveDirection: at(mh?.wave_direction, m),
      swellHeight: at(mh?.swell_wave_height, m),
      swellPeriod: at(mh?.swell_wave_period, m),
      swellDirection: at(mh?.swell_wave_direction, m),
      windSpeed: at(wh.wind_speed_10m, i),
      windDirection: at(wh.wind_direction_10m, i),
      windGusts: at(wh.wind_gusts_10m, i),
      precipitation: at(wh.precipitation, i),
      cloudCover: at(wh.cloud_cover, i),
      uvIndex: at(wh.uv_index, i),
      weatherCode: at(wh.weather_code, i),
      isDay: toIsDay(at(wh.is_day, i)),
    };
  });

  const wd = weather.daily;
  const md = marine.daily;
  const mDates = md?.time ?? [];

  const daily: DailyCondition[] = (wd?.time ?? []).map((date, i): DailyCondition => {
    const m = mDates.indexOf(date);
    const hours = hourly.filter((h) => h.time.startsWith(date));
    return {
      date,
      airTemperatureMax: at(wd?.temperature_2m_max, i),
      airTemperatureMin: at(wd?.temperature_2m_min, i),
      waterTemperature: meanOf(hours.map((h) => h.waterTemperature)),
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
      hours,
    };
  });

  return {
    latitude,
    longitude,
    timezone,
    hourly,
    daily,
    fetchedAt: Date.now(),
  };
}

/** The place's current local hour as Open-Meteo writes it: "YYYY-MM-DDTHH". */
export function localHourKey(timezone: string, now = new Date()): string {
  let local: string;
  try {
    // sv-SE formats as "YYYY-MM-DD HH:MM:SS"; Open-Meteo uses "YYYY-MM-DDTHH:MM".
    local = now.toLocaleString('sv-SE', { timeZone: timezone, hourCycle: 'h23' });
  } catch {
    local = now.toISOString();
  }
  return local.slice(0, 13).replace(' ', 'T');
}

/**
 * The forecast hour matching the place's current local time. Falls back to the
 * first hour only when "now" is outside the forecast range.
 */
export function getCurrentHour(forecast: Forecast, now = new Date()): HourlyCondition | null {
  const key = localHourKey(forecast.timezone, now);
  const match = forecast.hourly.find((h) => h.time.slice(0, 13) === key);
  return match ?? forecast.hourly[0] ?? null;
}
