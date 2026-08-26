import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { Forecast, Mode } from '@/types/forecast';
import { build24HourScores, findBestWindow } from '@/scoring/bestTime';
import { formatTime, levelColor, weatherCodeLabel } from '@/scoring/scoreUtils';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Waves, Wind, Thermometer, Sun, Droplets } from 'lucide-react';

type Props = {
  forecast: Forecast;
  mode: Mode;
  beachOrientation?: number;
};

export function BestTime({ forecast, mode, beachOrientation }: Props) {
  const reduced = useReducedMotion();
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [dayIndex, setDayIndex] = useState(0);

  const date = forecast.daily[dayIndex]?.date;
  const scores = build24HourScores(forecast.hourly, mode, beachOrientation, date);
  const window = findBestWindow(
    forecast.daily[dayIndex]?.hours ?? forecast.hourly,
    mode,
    beachOrientation,
  );

  const maxScore = Math.max(...scores.map((s) => s.score), 1);
  const selected = selectedHour != null ? scores[selectedHour] : null;

  return (
    <div className="glass rounded-3xl p-6 md:p-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-white md:text-3xl">Best time to go</h2>
          {window && (
            <p className="mt-1 text-ink-300">
              Best window:{' '}
              <span className="font-semibold text-ocean-300">
                {formatTime(window.start)} - {formatTime(window.end)}
              </span>
            </p>
          )}
        </div>

        {/* Day selector */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {forecast.daily.slice(0, 7).map((d, i) => (
            <button
              key={d.date}
              onClick={() => { setDayIndex(i); setSelectedHour(null); }}
              className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                i === dayIndex
                  ? 'bg-ocean-500 text-white'
                  : 'bg-ink-800/50 text-ink-400 hover:bg-ink-800'
              }`}
            >
              {i === 0 ? 'Today' : new Date(d.date + 'T00:00').toLocaleDateString('en', { weekday: 'short' })}
            </button>
          ))}
        </div>
      </div>

      {/* 24-hour timeline */}
      <div className="relative">
        <div className="flex items-end justify-between gap-1">
          {scores.map((s) => {
            const isBest = window && s.hour >= window.start && s.hour <= window.end;
            const isSelected = selectedHour === s.hour;
            const heightPct = (s.score / maxScore) * 100;
            return (
              <motion.button
                key={s.hour}
                onClick={() => setSelectedHour(s.hour)}
                className="group relative flex flex-1 flex-col items-center"
                aria-label={`Hour ${s.hour}, score ${s.score}`}
              >
                {/* Bar */}
                <div className="relative flex h-32 w-full items-end justify-center">
                  <motion.div
                    className="w-full max-w-[20px] rounded-t-md"
                    style={{
                      background: isBest
                        ? 'linear-gradient(to top, #06b6d4, #22d3ee)'
                        : `linear-gradient(to top, ${levelColor(s.score >= 50 ? 'GOOD' : 'POOR')}33, ${levelColor(s.score >= 50 ? 'GOOD' : 'POOR')}88)`,
                      height: s.condition ? `${heightPct}%` : '4px',
                      boxShadow: isBest ? '0 0 12px rgba(34,211,238,0.4)' : undefined,
                    }}
                    initial={reduced ? false : { height: 0 }}
                    whileInView={{ height: s.condition ? `${heightPct}%` : '4px' }}
                    viewport={{ once: true }}
                    transition={{ delay: s.hour * 0.01, duration: 0.5, ease: 'easeOut' }}
                    whileHover={{ filter: 'brightness(1.3)' }}
                  />
                  {isSelected && (
                    <motion.div
                      layoutId="hour-selector"
                      className="absolute -top-1 bottom-0 w-[120%] rounded-md border-2 border-ocean-400"
                    />
                  )}
                </div>
                {/* Hour label */}
                <span className={`mt-2 text-[10px] font-medium ${s.hour % 3 === 0 ? 'text-ink-300' : 'text-ink-600'}`}>
                  {s.hour % 3 === 0 ? formatTime(s.hour).slice(0, 2) : ''}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* BEST indicator */}
        {window && (
          <motion.div
            className="mt-2 flex justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div
              className="rounded-full bg-ocean-500/20 px-4 py-1 text-xs font-bold uppercase tracking-wider text-ocean-300"
            >
              Best · {formatTime(window.start)}–{formatTime(window.end)}
            </div>
          </motion.div>
        )}
      </div>

      {/* Detail panel */}
      <AnimatePresence mode="wait">
        {selected && selected.condition && (
          <motion.div
            key={selected.hour}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-ink-950/40 p-5 md:grid-cols-5"
          >
            <DetailItem icon={<Sun className="h-4 w-4" />} label="Score" value={`${selected.score}`} accent={levelColor(selected.score >= 70 ? 'GREAT' : selected.score >= 50 ? 'FAIR' : 'POOR')} />
            <DetailItem icon={<Waves className="h-4 w-4" />} label="Waves" value={selected.condition.waveHeight != null ? `${selected.condition.waveHeight.toFixed(1)} m` : '—'} />
            <DetailItem icon={<Wind className="h-4 w-4" />} label="Wind" value={selected.condition.windSpeed != null ? `${Math.round(selected.condition.windSpeed)} km/h` : '—'} />
            <DetailItem icon={<Thermometer className="h-4 w-4" />} label="Air" value={selected.condition.airTemperature != null ? `${Math.round(selected.condition.airTemperature)}°C` : '—'} />
            <DetailItem icon={<Droplets className="h-4 w-4" />} label="Weather" value={weatherCodeLabel(selected.condition.weatherCode)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailItem({ icon, label, value, accent = '#22d3ee' }: { icon: React.ReactNode; label: string; value: string; accent?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-xs text-ink-400">
        <span style={{ color: accent }}>{icon}</span>
        {label}
      </div>
      <span className="font-display text-lg font-bold text-white">{value}</span>
    </div>
  );
}
