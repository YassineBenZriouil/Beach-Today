import type { HourlyCondition } from '@/types/forecast';
import { ConditionCard } from './ConditionCard';
import { weatherCodeLabel, degToCompass } from '@/scoring/scoreUtils';
import { Waves, Thermometer, Wind, Sun, Cloud, Activity } from 'lucide-react';

type Props = {
  current: HourlyCondition;
};

export function ConditionsGrid({ current }: Props) {
  const waveLabel = current.waveHeight == null ? '—'
    : current.waveHeight < 0.5 ? 'Calm'
    : current.waveHeight < 1.0 ? 'Low'
    : current.waveHeight < 1.8 ? 'Moderate'
    : current.waveHeight < 2.5 ? 'High'
    : 'Rough';

  const waterLabel = current.waterTemperature == null ? '—'
    : current.waterTemperature < 12 ? 'Cold'
    : current.waterTemperature < 18 ? 'Cool'
    : current.waterTemperature < 23 ? 'Comfortable'
    : current.waterTemperature < 27 ? 'Warm'
    : 'Hot';

  const windLabel = current.windSpeed == null ? '—'
    : current.windSpeed < 10 ? 'Light'
    : current.windSpeed < 20 ? 'Gentle'
    : current.windSpeed < 30 ? 'Moderate'
    : current.windSpeed < 40 ? 'Strong'
    : 'Very strong';

  const uvLabel = current.uvIndex == null ? '—'
    : current.uvIndex < 3 ? 'Low'
    : current.uvIndex < 6 ? 'Moderate'
    : current.uvIndex < 8 ? 'High'
    : current.uvIndex < 11 ? 'Very high'
    : 'Extreme';

  const swellLabel = current.swellHeight == null ? '—'
    : current.swellHeight < 0.3 ? 'Minimal'
    : current.swellHeight < 0.6 ? 'Small'
    : current.swellHeight < 1.0 ? 'Moderate'
    : current.swellHeight < 1.8 ? 'Good'
    : current.swellHeight < 3.0 ? 'Strong'
    : 'Heavy';

  const icon = 'h-icon-button w-icon-button';
  return (
    <div className="grid grid-cols-2 gap-stack-md md:grid-cols-3">
      <ConditionCard
        icon={<Waves className={icon} strokeWidth={1.75} />}
        label="Waves"
        value={current.waveHeight != null ? `${current.waveHeight.toFixed(1)} m` : '—'}
        descriptor={waveLabel}
      />
      <ConditionCard
        icon={<Thermometer className={icon} strokeWidth={1.75} />}
        label="Water"
        value={current.waterTemperature != null ? `${Math.round(current.waterTemperature)}°C` : '—'}
        descriptor={waterLabel}
      />
      <ConditionCard
        icon={<Wind className={icon} strokeWidth={1.75} />}
        label="Wind"
        value={current.windSpeed != null ? `${Math.round(current.windSpeed)} km/h` : '—'}
        descriptor={`${windLabel} ${current.windDirection != null ? degToCompass(current.windDirection) : ''}`.trim()}
      />
      <ConditionCard
        icon={<Cloud className={icon} strokeWidth={1.75} />}
        label="Air"
        value={current.airTemperature != null ? `${Math.round(current.airTemperature)}°C` : '—'}
        descriptor={weatherCodeLabel(current.weatherCode)}
      />
      <ConditionCard
        icon={<Sun className={icon} strokeWidth={1.75} />}
        label="UV"
        value={current.uvIndex != null ? `${Math.round(current.uvIndex)}` : '—'}
        descriptor={uvLabel}
      />
      <ConditionCard
        icon={<Activity className={icon} strokeWidth={1.75} />}
        label="Swell"
        value={current.swellHeight != null ? `${current.swellHeight.toFixed(1)} m` : '—'}
        descriptor={swellLabel}
      />
    </div>
  );
}
