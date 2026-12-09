import type { DailyCondition, Mode } from '@/types/forecast';
import { scoreHour } from '@/hooks/useScore';
import { weatherCodeLabel, formatTime } from '@/scoring/scoreUtils';
import { Waves, Wind, Thermometer } from 'lucide-react';

type Props = {
  day: DailyCondition;
  mode: Mode;
  beachOrientation?: number;
};

// Daytime hours of one day, scrolled sideways: time, score, waves, wind, air.
export function HourlyForecast({ day, mode, beachOrientation }: Props) {
  const daytime = day.hours.filter((h) => {
    const hr = parseInt(h.time.slice(11, 13), 10);
    return hr >= 5 && hr <= 21;
  });
  const hours = daytime.length > 0 ? daytime : day.hours;

  return (
    <div className="no-scrollbar overflow-x-auto">
      <ol className="flex gap-stack-sm pb-1" style={{ minWidth: 'max-content' }}>
        {hours.map((hour) => {
          const hr = parseInt(hour.time.slice(11, 13), 10);
          const score = scoreHour(hour, mode, beachOrientation);
          return (
            <li key={hour.time} className="flex w-[84px] shrink-0 flex-col gap-stack-sm rounded-control border border-border-subtle bg-bg-recessed p-stack-md">
              <span className="tabular text-caption text-text-muted">{formatTime(hr)}</span>
              <span className="tabular text-title text-text-primary">{score}</span>
              <div className="progress-track" aria-hidden="true">
                <div className="progress-fill" style={{ width: `${score}%` }} />
              </div>
              <div className="flex flex-col gap-1 text-caption text-text-secondary">
                <Row icon={<Waves className="h-icon-sm w-icon-sm" strokeWidth={1.75} />} value={hour.waveHeight != null ? `${hour.waveHeight.toFixed(1)} m` : '—'} />
                <Row icon={<Wind className="h-icon-sm w-icon-sm" strokeWidth={1.75} />} value={hour.windSpeed != null ? `${Math.round(hour.windSpeed)} km/h` : '—'} />
                <Row icon={<Thermometer className="h-icon-sm w-icon-sm" strokeWidth={1.75} />} value={hour.airTemperature != null ? `${Math.round(hour.airTemperature)}°` : '—'} />
              </div>
              <span className="truncate text-caption text-text-muted">{weatherCodeLabel(hour.weatherCode)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Row({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <span className="tabular flex items-center justify-between gap-1">
      <span className="text-icon-inactive" aria-hidden="true">
        {icon}
      </span>
      {value}
    </span>
  );
}
