import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { Beach } from '@/types/beach';
import type { Forecast, Mode } from '@/types/forecast';
import { scoreDay } from '@/hooks/useScore';
import { levelColor, levelFromScore, weatherCodeLabel } from '@/scoring/scoreUtils';
import { HourlyForecast } from './HourlyForecast';
import { ChevronDown, Waves, Thermometer, Droplets, Crown } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type Props = {
  forecast: Forecast;
  mode: Mode;
  beach?: Beach;
};

export function Forecast7Days({ forecast, mode, beach }: Props) {
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = useState<number | null>(0);

  const scoredDays = forecast.daily.map((day) => ({ day, score: scoreDay(day, mode, beach?.orientation) }));
  const topScore = Math.max(...scoredDays.map((d) => d.score));
  const bestDayIdx = scoredDays.findIndex((d) => d.score === topScore);
  // Undefined when the API returned no days (used to crash on forecast.daily[-1].date).
  const bestDay = scoredDays[bestDayIdx]?.day;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-2">
        <h2 className="font-display text-2xl font-extrabold text-white md:text-3xl">Next 7 days</h2>
        <motion.div
          key={mode}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          <Crown className="h-5 w-5 text-amber-400" />
          <span className="font-semibold text-amber-400">
            Best day to {mode === 'surf' ? 'surf' : 'swim'}:{' '}
            <span className="text-white">
              {!bestDay
                ? '—'
                : bestDayIdx === 0
                  ? 'Today'
                  : new Date(bestDay.date + 'T00:00').toLocaleDateString('en', { weekday: 'long' })}
            </span>
          </span>
        </motion.div>
      </div>

      <div className="space-y-3">
        {scoredDays.map(({ day, score }, i) => {
          const level = levelFromScore(score);
          const color = levelColor(level);
          const isBest = i === bestDayIdx;
          const isOpen = expanded === i;
          const dayLabel = i === 0 ? 'TODAY' : new Date(day.date + 'T00:00').toLocaleDateString('en', { weekday: 'short', day: 'numeric' }).toUpperCase();

          return (
            <motion.div
              key={day.date}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20px' }}
              transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={`overflow-hidden rounded-2xl glass ${isBest ? 'ring-2 ring-amber-400/40' : ''}`}
            >
              <button
                onClick={() => setExpanded(isOpen ? null : i)}
                className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-white/5"
                aria-expanded={isOpen}
              >
                {/* Day */}
                <div className="w-20 shrink-0">
                  <div className="font-display text-sm font-bold text-white">{dayLabel.split(' ')[0]}</div>
                  {i !== 0 && (
                    <div className="text-xs text-ink-500">{dayLabel.split(' ')[1]}</div>
                  )}
                </div>

                {/* Score */}
                <div className="flex w-20 shrink-0 items-center gap-2">
                  <motion.div
                    key={score}
                    initial={reduced ? false : { scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    className="font-display text-2xl font-extrabold"
                    style={{ color }}
                  >
                    {score}
                  </motion.div>
                </div>

                {/* Level */}
                <div className="hidden flex-1 sm:block">
                  <span className="text-sm font-semibold" style={{ color }}>{level}</span>
                  {isBest && (
                    <span className="ml-2 rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-bold text-amber-400">
                      BEST
                    </span>
                  )}
                </div>

                {/* Mini stats */}
                <div className="flex flex-1 items-center justify-end gap-4 text-sm text-ink-300 sm:flex-none">
                  {day.waveHeightMax != null && (
                    <span className="flex items-center gap-1">
                      <Waves className="h-4 w-4 text-ocean-400" />
                      {day.waveHeightMax.toFixed(1)}m
                    </span>
                  )}
                  {day.airTemperatureMax != null && (
                    <span className="flex items-center gap-1">
                      <Thermometer className="h-4 w-4 text-orange-400" />
                      {Math.round(day.airTemperatureMax)}°
                    </span>
                  )}
                  <span className="hidden items-center gap-1 md:flex">
                    <Droplets className="h-4 w-4 text-ocean-400" />
                    {weatherCodeLabel(day.weatherCode)}
                  </span>
                </div>

                <motion.div animate={{ rotate: isOpen ? 180 : 0 }} className="text-ink-500">
                  <ChevronDown className="h-5 w-5" />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-white/5 p-4">
                      <HourlyForecast day={day} mode={mode} beachOrientation={beach?.orientation} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
