import { motion } from 'framer-motion';
import type { DailyCondition, Mode } from '@/types/forecast';
import { scoreHour } from '@/hooks/useScore';
import { levelColor, weatherCodeLabel, formatTime } from '@/scoring/scoreUtils';
import { Waves, Wind, Thermometer, Sun } from 'lucide-react';

type Props = {
  day: DailyCondition;
  mode: Mode;
  beachOrientation?: number;
};

export function HourlyForecast({ day, mode, beachOrientation }: Props) {
  const daytime = day.hours.filter((h) => {
    const hr = parseInt(h.time.slice(11, 13), 10);
    return hr >= 5 && hr <= 21;
  });
  const hours = daytime.length > 0 ? daytime : day.hours;

  return (
    <div className="no-scrollbar overflow-x-auto">
      <div className="flex gap-3 pb-2" style={{ minWidth: 'max-content' }}>
        {hours.map((hour, i) => {
          const hr = parseInt(hour.time.slice(11, 13), 10);
          const score = scoreHour(hour, mode, beachOrientation);
          const color = levelColor(score >= 70 ? 'GREAT' : score >= 50 ? 'FAIR' : 'POOR');
          return (
            <motion.div
              key={hour.time}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
              className="flex w-24 shrink-0 flex-col gap-2 rounded-xl bg-ink-950/40 p-3"
            >
              <div className="text-center text-xs font-semibold text-ink-400">
                {formatTime(hr)}
              </div>
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full font-display text-lg font-extrabold"
                style={{ background: `${color}22`, color }}
              >
                {score}
              </div>
              <div className="space-y-1.5 text-xs">
                <Row icon={<Waves className="h-3 w-3" />} value={hour.waveHeight != null ? `${hour.waveHeight.toFixed(1)}m` : '—'} />
                <Row icon={<Wind className="h-3 w-3" />} value={hour.windSpeed != null ? `${Math.round(hour.windSpeed)}` : '—'} />
                <Row icon={<Thermometer className="h-3 w-3" />} value={hour.airTemperature != null ? `${Math.round(hour.airTemperature)}°` : '—'} />
              </div>
              <div className="flex items-center justify-center gap-1 text-[10px] text-ink-500">
                <Sun className="h-3 w-3" />
                {weatherCodeLabel(hour.weatherCode).split(' ')[0]}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function Row({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <div className="flex items-center justify-between text-ink-300">
      <span className="text-ocean-400">{icon}</span>
      <span>{value}</span>
    </div>
  );
}
