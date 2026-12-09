export type HourlyCondition = {
  time: string;
  /** Undefined when the API has no value for the hour (it sends null). */
  airTemperature?: number;
  apparentTemperature?: number;
  waterTemperature?: number;
  waveHeight?: number;
  wavePeriod?: number;
  waveDirection?: number;
  swellHeight?: number;
  swellPeriod?: number;
  swellDirection?: number;
  windSpeed?: number;
  windDirection?: number;
  windGusts?: number;
  precipitation?: number;
  cloudCover?: number;
  uvIndex?: number;
  weatherCode?: number;
  /** True between sunrise and sunset (Open-Meteo `is_day`); undefined when unknown. */
  isDay?: boolean;
};

export type DailyCondition = {
  date: string;
  airTemperatureMax?: number;
  airTemperatureMin?: number;
  waterTemperature?: number;
  waveHeightMax?: number;
  wavePeriod?: number;
  swellHeightMax?: number;
  swellPeriod?: number;
  windSpeedMax?: number;
  windDirection?: number;
  precipitationSum?: number;
  cloudCover?: number;
  uvIndexMax?: number;
  weatherCode?: number;
  hours: HourlyCondition[];
};

export type Forecast = {
  latitude: number;
  longitude: number;
  timezone: string;
  hourly: HourlyCondition[];
  daily: DailyCondition[];
  fetchedAt: number;
};

export type Mode = 'swim' | 'surf';

export type ScoreLevel =
  | 'PERFECT'
  | 'EXCELLENT'
  | 'GREAT'
  | 'GOOD'
  | 'FAIR'
  | 'NOT IDEAL'
  | 'POOR';

export type ScoreBreakdownItem = {
  label: string;
  weight: number;
  value: number;
  rawValue?: string;
  contribution: number;
  note?: string;
};

export type ScoreResult = {
  score: number;
  level: ScoreLevel;
  breakdown: ScoreBreakdownItem[];
  bestWindow?: { start: number; end: number };
};
