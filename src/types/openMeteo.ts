/**
 * Raw response shapes of the Open-Meteo forecast and marine APIs, for the
 * variables this app requests. Every series is aligned with `time`, and any
 * entry may be null when the model has no value for that step.
 *
 * https://open-meteo.com/en/docs and https://open-meteo.com/en/docs/marine-weather-api
 */

export type HourlyWeatherVar =
  | 'temperature_2m'
  | 'apparent_temperature'
  | 'wind_speed_10m'
  | 'wind_direction_10m'
  | 'wind_gusts_10m'
  | 'precipitation'
  | 'cloud_cover'
  | 'uv_index'
  | 'weather_code'
  | 'is_day';

export type DailyWeatherVar =
  | 'temperature_2m_max'
  | 'temperature_2m_min'
  | 'precipitation_sum'
  | 'weather_code'
  | 'uv_index_max'
  | 'wind_speed_10m_max'
  | 'wind_direction_10m_dominant'
  | 'cloud_cover_mean';

export type HourlyMarineVar =
  | 'wave_height'
  | 'wave_direction'
  | 'wave_period'
  | 'swell_wave_height'
  | 'swell_wave_direction'
  | 'swell_wave_period'
  | 'sea_surface_temperature';

export type DailyMarineVar =
  | 'wave_height_max'
  | 'wave_direction_dominant'
  | 'wave_period_max'
  | 'swell_wave_height_max'
  | 'swell_wave_period_max';

/** One numeric series; null marks a missing value. */
export type OpenMeteoSeries = readonly (number | null)[];

/** An `hourly` or `daily` block: ISO timestamps plus one series per variable. */
export type OpenMeteoBlock<V extends string> = {
  readonly time: readonly string[];
} & Readonly<Record<V, OpenMeteoSeries>>;

export type WeatherResponse = {
  hourly?: OpenMeteoBlock<HourlyWeatherVar>;
  daily?: OpenMeteoBlock<DailyWeatherVar>;
};

export type MarineResponse = {
  hourly?: OpenMeteoBlock<HourlyMarineVar>;
  daily?: OpenMeteoBlock<DailyMarineVar>;
};
