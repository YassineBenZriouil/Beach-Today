import { useState } from 'react';
import { ChevronDown, Droplet, Thermometer, Waves } from 'lucide-react';
import type { Beach } from '@/types/beach';
import type { Forecast, Mode } from '@/types/forecast';
import { scoreDay } from '@/scoring/score';
import { levelFromScore, weatherCodeLabel } from '@/scoring/scoreUtils';
import { HourlyForecast } from './HourlyForecast';
import { levelLabel } from './scoreText';

type Props = {
  forecast: Forecast;
  mode: Mode;
  beach?: Beach;
};

export function Forecast7Days({ forecast, mode, beach }: Props) {
  const [expanded, setExpanded] = useState<number | null>(0);

  const scoredDays = forecast.daily.map((day) => ({ day, score: scoreDay(day, mode, beach?.orientation) }));
  const topScore = Math.max(...scoredDays.map((d) => d.score));
  const bestDayIdx = scoredDays.findIndex((d) => d.score === topScore);
  const bestDay = scoredDays[bestDayIdx]?.day;

  return (
    <section aria-labelledby="week-title">
      <div className="mb-stack-lg flex items-baseline justify-between gap-stack-md">
        <h2 id="week-title" className="section-title">
          Next 7 days
        </h2>
        <span className="text-body text-text-secondary">
          Best day to {mode === 'surf' ? 'surf' : 'swim'}:{' '}
          <span className="font-semibold text-text-primary">
            {!bestDay
              ? '—'
              : bestDayIdx === 0
                ? 'Today'
                : new Date(bestDay.date + 'T00:00').toLocaleDateString('en', { weekday: 'long' })}
          </span>
        </span>
      </div>

      <ul className="panel divide-y divide-border-subtle overflow-hidden">
        {scoredDays.map(({ day, score }, i) => {
          const isBest = i === bestDayIdx;
          const isOpen = expanded === i;
          const d = new Date(day.date + 'T00:00');
          const weekday = i === 0 ? 'Today' : d.toLocaleDateString('en', { weekday: 'short' });
          const dateLabel = d.toLocaleDateString('en', { day: 'numeric', month: 'short' });
          const panelId = `day-${day.date}`;

          return (
            <li key={day.date}>
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : i)}
                className="row-button min-h-touch-target gap-stack-lg px-stack-lg py-stack-md md:px-card-padding"
                aria-expanded={isOpen}
                aria-controls={panelId}
              >
                <span className="w-16 shrink-0">
                  <span className="block text-value font-medium text-text-primary">{weekday}</span>
                  <span className="block text-caption text-text-muted">{dateLabel}</span>
                </span>

                <span className="flex w-24 shrink-0 flex-col gap-1.5 sm:w-32">
                  <span className="flex items-baseline gap-2">
                    <span className="tabular text-title text-text-primary">{score}</span>
                    <span className="truncate text-caption text-text-secondary">{levelLabel(levelFromScore(score))}</span>
                  </span>
                  <span className="progress-track" aria-hidden="true">
                    <span className="progress-fill" style={{ width: `${score}%` }} />
                  </span>
                </span>

                <span className="flex min-w-0 flex-1 items-center justify-end gap-stack-lg text-body text-text-secondary">
                  {isBest && <span className="chip hidden sm:inline-flex">Best</span>}
                  {day.waveHeightMax != null && (
                    <span className="tabular flex items-center gap-1">
                      <Waves className="h-icon-sm w-icon-sm text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
                      {day.waveHeightMax.toFixed(1)} m
                    </span>
                  )}
                  {day.waterTemperature != null && (
                    <span className="tabular hidden items-center gap-1 sm:flex" title="Water temperature">
                      <Droplet className="h-icon-sm w-icon-sm text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
                      <span className="sr-only">Water</span>
                      {Math.round(day.waterTemperature)}°
                    </span>
                  )}
                  {day.airTemperatureMax != null && (
                    <span className="tabular hidden items-center gap-1 min-[400px]:flex" title="Air high">
                      <Thermometer className="h-icon-sm w-icon-sm text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
                      <span className="sr-only">Air high</span>
                      {Math.round(day.airTemperatureMax)}°
                    </span>
                  )}
                  <span className="hidden truncate md:inline">{weatherCodeLabel(day.weatherCode)}</span>
                </span>

                <ChevronDown className="chevron h-icon-md w-icon-md shrink-0 text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
              </button>

              {isOpen && (
                <div id={panelId} className="border-t border-border-subtle px-stack-lg py-stack-lg md:px-card-padding">
                  <HourlyForecast day={day} mode={mode} beachOrientation={beach?.orientation} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
