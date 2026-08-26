import { motion } from 'framer-motion';
import type { HourlyCondition } from '@/types/forecast';
import { ConditionCard } from './ConditionCard';
import { weatherCodeLabel, degToCompass } from '@/scoring/scoreUtils';
import { Waves, Thermometer, Wind, Sun, Droplets, Sunrise } from 'lucide-react';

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

  return (
    <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible lg:grid-cols-6">
      <ConditionCard
        icon={<Waves className="h-5 w-5" />}
        label="Waves"
        value={current.waveHeight != null ? `${current.waveHeight.toFixed(1)} m` : '—'}
        descriptor={waveLabel}
        accentColor="#22d3ee"
        delay={0}
      />
      <ConditionCard
        icon={<Thermometer className="h-5 w-5" />}
        label="Water"
        value={current.waterTemperature != null ? `${Math.round(current.waterTemperature)}°C` : 'N/A'}
        descriptor={waterLabel}
        accentColor="#06b6d4"
        delay={0.06}
      />
      <ConditionCard
        icon={<Wind className="h-5 w-5" />}
        label="Wind"
        value={current.windSpeed != null ? `${Math.round(current.windSpeed)} km/h` : '—'}
        descriptor={`${windLabel} ${degToCompass(current.windDirection)}`.trim()}
        accentColor="#38bdf8"
        delay={0.12}
      />
      <ConditionCard
        icon={<Sun className="h-5 w-5" />}
        label="Weather"
        value={current.airTemperature != null ? `${Math.round(current.airTemperature)}°C` : '—'}
        descriptor={weatherCodeLabel(current.weatherCode)}
        accentColor="#fbbf24"
        delay={0.18}
      />
      <ConditionCard
        icon={<Droplets className="h-5 w-5" />}
        label="UV"
        value={current.uvIndex != null ? `${Math.round(current.uvIndex)}` : '—'}
        descriptor={uvLabel}
        accentColor="#f97316"
        delay={0.24}
      />
      <ConditionCard
        icon={<Sunrise className="h-5 w-5" />}
        label="Swell"
        value={current.swellHeight != null ? `${current.swellHeight.toFixed(1)} m` : '—'}
        descriptor={swellLabel}
        accentColor="#0e7490"
        delay={0.3}
      />
    </div>
  );
}
