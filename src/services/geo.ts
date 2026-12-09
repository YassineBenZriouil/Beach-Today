import type { Beach } from '@/types/beach';
import { beaches } from '@/data/beaches';

function toRad(d: number): number {
  return (d * Math.PI) / 180;
}

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearbyBeaches(
  lat: number,
  lon: number,
  maxKm = 300,
  limit = 5,
): Beach[] {
  return beaches
    .map((b) => ({ beach: b, dist: haversineKm(lat, lon, b.latitude, b.longitude) }))
    .filter((r) => r.dist <= maxKm)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, limit)
    .map((r) => r.beach);
}

export type GeoErrorReason =
  /** The browser has no Geolocation API. */
  | 'unsupported'
  /** Geolocation needs a secure context (https or localhost). */
  | 'insecure'
  /** The user or a policy refused permission. */
  | 'denied'
  /** The device could not determine a position. */
  | 'unavailable'
  /** No position in time (including a permission prompt left unanswered). */
  | 'timeout';

const GEO_MESSAGES: Record<GeoErrorReason, string> = {
  unsupported: 'Your browser does not support location.',
  insecure: 'Location only works over a secure (https) connection.',
  denied: 'Location permission was denied. Allow it in your browser settings to find nearby beaches.',
  unavailable: 'Your location could not be determined right now.',
  timeout: 'Finding your location took too long. Try again.',
};

/** Typed geolocation failure; `message` is short and safe to show to users. */
export class GeoError extends Error {
  readonly reason: GeoErrorReason;
  /** The underlying GeolocationPositionError, if any. */
  readonly cause: unknown;

  constructor(reason: GeoErrorReason, cause?: unknown) {
    super(GEO_MESSAGES[reason]);
    this.cause = cause;
    this.name = 'GeoError';
    this.reason = reason;
  }
}

export function isGeoError(e: unknown): e is GeoError {
  return e instanceof GeoError;
}

export type GeolocationOptions = {
  /** Time allowed for the device to find a position once permitted (default 10 s). */
  timeoutMs?: number;
  /**
   * Overall limit including the permission prompt, which the browser's own
   * timeout does not cover (default 30 s).
   */
  overallTimeoutMs?: number;
};

/** Current position; rejects with a GeoError. */
export function getGeolocation(options: GeolocationOptions = {}): Promise<{ lat: number; lon: number }> {
  const { timeoutMs = 10_000, overallTimeoutMs = 30_000 } = options;
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      reject(new GeoError('unsupported'));
      return;
    }
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      reject(new GeoError('insecure'));
      return;
    }
    let settled = false;
    const guard = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new GeoError('timeout'));
    }, overallTimeoutMs);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        const reason: GeoErrorReason =
          err.code === err.PERMISSION_DENIED
            ? 'denied'
            : err.code === err.TIMEOUT
              ? 'timeout'
              : 'unavailable';
        reject(new GeoError(reason, err));
      },
      { timeout: timeoutMs, maximumAge: 60_000 },
    );
  });
}
