import type { Forecast } from '@/types/forecast';
import { fetchForecast, isForecastError } from '@/services/openMeteo';
import type { FetchForecastOptions } from '@/services/openMeteo';

/** fetchForecast for an effect that aborts on cleanup. */
export function loadForecast(
  latitude: number,
  longitude: number,
  timezone: string,
  options: FetchForecastOptions = {},
): Promise<Forecast> {
  return fetchForecast(latitude, longitude, timezone, options);
}

/** User-facing text for a failed forecast load; undefined keeps the generic copy. */
export function forecastErrorMessage(e: unknown): string | undefined {
  if (!isForecastError(e)) return undefined;
  if (e.kind === 'rate-limit' && e.retryAfter != null) {
    return `Too many requests, try again in ${String(e.retryAfter)} s.`;
  }
  return e.message;
}
