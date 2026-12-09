import { useState } from 'react';
import type { Forecast, Mode } from '@/types/forecast';
import { build24HourScores, findBestWindow, findBestWindowToday } from '@/scoring/bestTime';
import { getCurrentHour } from '@/services/openMeteo';
import { formatTime, levelFromScore, weatherCodeLabel } from '@/scoring/scoreUtils';
import { levelLabel } from './scoreText';

type Props = {
  forecast: Forecast;
  mode: Mode;
  beachOrientation?: number;
};

const dayName = (date: string, i: number) =>
  i === 0 ? 'Today' : new Date(date + 'T00:00').toLocaleDateString('en', { weekday: 'short' });

// Hour-by-hour scores for one day. Bars inside the best window are primary, the rest grey.
export function BestTime({ forecast, mode, beachOrientation }: Props) {
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [dayIndex, setDayIndex] = useState(0);

  const days = forecast.daily.slice(0, 7);
  const date = days[dayIndex]?.date;
  const scores = build24HourScores(forecast.hourly, mode, beachOrientation, date);
  // Today: only the hours still ahead (matches the score card). Other days: the whole day.
  const window =
    dayIndex === 0
      ? findBestWindowToday(forecast, getCurrentHour(forecast), mode, beachOrientation)
      : findBestWindow(days[dayIndex]?.hours ?? forecast.hourly, mode, beachOrientation);
  const selected = selectedHour != null ? scores[selectedHour] : undefined;

  return (
    <section className="card" aria-labelledby="best-time-title">
      <div className="flex flex-col gap-stack-md">
        <div className="flex items-baseline justify-between gap-stack-md">
          <h2 id="best-time-title" className="section-title">
            Best time to go
          </h2>
          <span className="tabular text-body text-text-secondary">
            {window ? (window.start === window.end ? formatTime(window.start) : `${formatTime(window.start)} – ${formatTime(window.end)}`) : dayIndex === 0 ? 'No good window left today' : 'No good window this day'}
          </span>
        </div>

        <div className="no-scrollbar -mx-1 overflow-x-auto px-1 py-1">
          <div role="radiogroup" aria-label="Day" className="segmented min-w-max">
            {days.map((d, i) => (
              <label key={d.date} className={`segment ${i === dayIndex ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="best-time-day"
                  className="sr-only"
                  checked={i === dayIndex}
                  onChange={() => {
                    setDayIndex(i);
                    setSelectedHour(null);
                  }}
                />
                {dayName(d.date, i)}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-stack-xl flex h-32 items-end gap-[2px] md:gap-1">
        {scores.map((s) => {
          const isBest = window != null && s.hour >= window.start && s.hour <= window.end;
          const isSelected = selectedHour === s.hour;
          const height = s.condition ? Math.max(3, s.score) : 2;
          return (
            <button
              type="button"
              key={s.hour}
              onClick={() => setSelectedHour(isSelected ? null : s.hour)}
              disabled={!s.condition}
              className="group flex h-full flex-1 items-end rounded-[3px] disabled:cursor-default"
              aria-label={`${formatTime(s.hour)}, score ${s.score}${isBest ? ', best window' : ''}`}
              aria-pressed={isSelected}
            >
              <span
                className={`block w-full rounded-t-[3px] transition-colors duration-hover ${
                  isBest ? 'bg-chart-bar-best' : 'bg-chart-bar group-hover:bg-text-ghost'
                } ${isSelected ? 'outline outline-1 outline-offset-2 outline-text-primary' : ''}`}
                style={{ height: `${height}%` }}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex text-caption text-text-muted" aria-hidden="true">
        {scores.map((s) => (
          <span key={s.hour} className="tabular flex-1 text-left">
            {s.hour % 6 === 0 ? formatTime(s.hour).slice(0, 2) : ''}
          </span>
        ))}
      </div>

      {selected?.condition ? (
        <dl className="mt-stack-lg grid grid-cols-2 gap-stack-md rounded-control border border-border-subtle bg-bg-recessed p-stack-lg sm:grid-cols-3 lg:grid-cols-6">
          <Detail label={formatTime(selected.hour)} value={`${selected.score} · ${levelLabel(levelFromScore(selected.score))}`} />
          <Detail label="Waves" value={selected.condition.waveHeight != null ? `${selected.condition.waveHeight.toFixed(1)} m` : '—'} />
          <Detail label="Wind" value={selected.condition.windSpeed != null ? `${Math.round(selected.condition.windSpeed)} km/h` : '—'} />
          <Detail label="Water" value={selected.condition.waterTemperature != null ? `${Math.round(selected.condition.waterTemperature)}°C` : '—'} />
          <Detail label="Air" value={selected.condition.airTemperature != null ? `${Math.round(selected.condition.airTemperature)}°C` : '—'} />
          <Detail label="Weather" value={weatherCodeLabel(selected.condition.weatherCode)} />
        </dl>
      ) : (
        <p className="mt-stack-lg text-caption text-text-muted">Select an hour to see its conditions.</p>
      )}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="eyebrow">{label}</dt>
      <dd className="tabular text-value text-text-primary">{value}</dd>
    </div>
  );
}
