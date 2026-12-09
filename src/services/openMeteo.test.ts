import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearForecastCache, fetchForecast, ForecastError, getCurrentHour, localHourKey } from './openMeteo';
import type { Forecast } from '@/types/forecast';

const weatherBody = {
  hourly: {
    time: ['2026-07-01T00:00', '2026-07-01T01:00'],
    temperature_2m: [20, 21],
    is_day: [0, 1],
  },
  daily: { time: ['2026-07-01'], temperature_2m_max: [25] },
};

function json(body: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(body), { status: 200, ...init });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  clearForecastCache();
});

describe('fetchForecast', () => {
  it('parses, caches and shares requests', async () => {
    const fetchMock = vi.fn((url: string) =>
      Promise.resolve(url.includes('marine') ? json({}, { status: 400 }) : json(weatherBody)),
    );
    vi.stubGlobal('fetch', fetchMock);
    const [a, b] = await Promise.all([fetchForecast(1, 2, 'UTC'), fetchForecast(1, 2, 'UTC')]);
    expect(a).toBe(b);
    expect(a.hourly[1]).toMatchObject({ airTemperature: 21, isDay: true });
    expect(a.hourly[0]?.isDay).toBe(false);
    await fetchForecast(1, 2, 'UTC');
    expect(fetchMock).toHaveBeenCalledTimes(2); // one weather + one marine
  });

  it('reports 429 as a rate-limit error with Retry-After', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('', { status: 429, headers: { 'Retry-After': '30' } })));
    const err: unknown = await fetchForecast(3, 4, 'UTC').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ForecastError);
    expect(err).toMatchObject({ kind: 'rate-limit', status: 429, retryAfter: 30 });
  });

  it('reports server errors and offline clearly', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('', { status: 503 })));
    await expect(fetchForecast(5, 6, 'UTC')).rejects.toMatchObject({ kind: 'http', status: 503 });
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')));
    await expect(fetchForecast(5, 6, 'UTC')).rejects.toMatchObject({ kind: 'network' });
  });

  it('times out', async () => {
    vi.stubGlobal(
      'fetch',
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('aborted', 'AbortError'));
          });
        }),
    );
    await expect(fetchForecast(7, 8, 'UTC', { timeoutMs: 20 })).rejects.toMatchObject({ kind: 'timeout' });
  });

  it('cancels the request only when every caller has aborted', async () => {
    const aborted: boolean[] = [];
    vi.stubGlobal(
      'fetch',
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            aborted.push(true);
            reject(new DOMException('aborted', 'AbortError'));
          });
        }),
    );
    const a = new AbortController();
    const b = new AbortController();
    const pa = fetchForecast(9, 10, 'UTC', { signal: a.signal });
    const pb = fetchForecast(9, 10, 'UTC', { signal: b.signal });
    a.abort();
    await expect(pa).rejects.toMatchObject({ kind: 'aborted' });
    expect(aborted).toHaveLength(0); // b still waits
    b.abort();
    await expect(pb).rejects.toMatchObject({ kind: 'aborted' });
    expect(aborted).toHaveLength(2); // weather + marine cancelled
  });

  it('maps sea surface temperature to water temperature', async () => {
    vi.stubGlobal('fetch', (url: string) =>
      Promise.resolve(
        url.includes('marine')
          ? json({ hourly: { time: ['2026-07-01T00:00', '2026-07-01T01:00'], sea_surface_temperature: [18, 19] } })
          : json(weatherBody),
      ),
    );
    const f = await fetchForecast(13, 14, 'UTC');
    expect(f.hourly[0]?.waterTemperature).toBe(18);
    expect(f.daily[0]?.waterTemperature).toBe(18.5);
  });

  it('serves same-day stale data when a refetch fails', async () => {
    vi.stubGlobal('fetch', (url: string) => Promise.resolve(url.includes('marine') ? json({}) : json(weatherBody)));
    const first = await fetchForecast(11, 12, 'UTC');
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('', { status: 429 })));
    await expect(fetchForecast(11, 12, 'UTC', { force: true })).resolves.toBe(first);
  });
});

describe('getCurrentHour', () => {
  it('matches the local hour instead of falling back to midnight', () => {
    const now = new Date('2026-07-01T01:30:00Z');
    expect(localHourKey('UTC', now)).toBe('2026-07-01T01');
    const forecast: Forecast = {
      latitude: 0,
      longitude: 0,
      timezone: 'UTC',
      hourly: [{ time: '2026-07-01T00:00' }, { time: '2026-07-01T01:00' }],
      daily: [],
      fetchedAt: 0,
    };
    expect(getCurrentHour(forecast, now)?.time).toBe('2026-07-01T01:00');
  });
});
