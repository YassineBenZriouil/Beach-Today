import type { ScoreLevel, ScoreResult, ScoreBreakdownItem } from '@/types/forecast';

export function levelFromScore(score: number): ScoreLevel {
  if (score >= 90) return 'PERFECT';
  if (score >= 80) return 'EXCELLENT';
  if (score >= 70) return 'GREAT';
  if (score >= 60) return 'GOOD';
  if (score >= 50) return 'FAIR';
  if (score >= 40) return 'NOT IDEAL';
  return 'POOR';
}

export function levelColor(level: ScoreLevel): string {
  switch (level) {
    case 'PERFECT':
      return '#10b981';
    case 'EXCELLENT':
      return '#14b8a6';
    case 'GREAT':
      return '#22d3ee';
    case 'GOOD':
      return '#38bdf8';
    case 'FAIR':
      return '#fbbf24';
    case 'NOT IDEAL':
      return '#fb923c';
    case 'POOR':
      return '#f87171';
  }
}

export function levelTextColor(level: ScoreLevel): string {
  switch (level) {
    case 'PERFECT':
      return 'text-emerald-400';
    case 'EXCELLENT':
      return 'text-teal-400';
    case 'GREAT':
      return 'text-cyan-400';
    case 'GOOD':
      return 'text-sky-400';
    case 'FAIR':
      return 'text-amber-400';
    case 'NOT IDEAL':
      return 'text-orange-400';
    case 'POOR':
      return 'text-red-400';
  }
}

export function clampScore(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function weightedScore(items: ScoreBreakdownItem[]): number {
  const totalWeight = items.reduce((s, i) => s + i.weight, 0) || 1;
  const total = items.reduce((s, i) => s + i.value * i.weight, 0);
  return clampScore(total / totalWeight);
}

export function buildScoreResult(
  breakdown: ScoreBreakdownItem[],
  bestWindow?: { start: number; end: number },
): ScoreResult {
  const score = weightedScore(breakdown);
  return { score, level: levelFromScore(score), breakdown, bestWindow };
}

export function formatTime(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  return `${String(h).padStart(2, '0')}:00`;
}

export function bestWindowLabel(window?: { start: number; end: number }): string {
  if (!window) return '';
  if (window.start === window.end) return formatTime(window.start);
  return `${formatTime(window.start)} - ${formatTime(window.end)}`;
}

export function degToCompass(deg?: number): string {
  if (deg == null) return '—';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  // Normalise first: a negative bearing used to produce a negative index (undefined).
  const normalised = ((deg % 360) + 360) % 360;
  return dirs[Math.round(normalised / 45) % 8] ?? '—';
}

export function weatherCodeLabel(code?: number): string {
  if (code == null) return '—';
  if (code === 0) return 'Sunny';
  if (code === 1) return 'Mostly sunny';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Foggy';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rainy';
  if (code >= 71 && code <= 77) return 'Snowy';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 85 && code <= 86) return 'Snow showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Unknown';
}

export function weatherCodeIcon(code?: number): string {
  if (code == null) return 'cloud';
  if (code === 0) return 'sun';
  if (code === 1) return 'sun';
  if (code === 2) return 'cloud-sun';
  if (code === 3) return 'cloud';
  if (code === 45 || code === 48) return 'cloud-fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code >= 61 && code <= 67) return 'rain';
  if (code >= 71 && code <= 77) return 'snow';
  if (code >= 80 && code <= 82) return 'rain';
  if (code >= 85 && code <= 86) return 'snow';
  if (code >= 95) return 'thunderstorm';
  return 'cloud';
}
