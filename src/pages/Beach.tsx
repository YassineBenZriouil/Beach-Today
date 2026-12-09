import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { Beach } from '@/types/beach';
import type { Forecast, Mode } from '@/types/forecast';
import { fetchForecast, getCurrentHour } from '@/services/openMeteo';
import { findBestWindow } from '@/scoring/bestTime';
import { scoreSwim } from '@/scoring/swimScore';
import { scoreSurf } from '@/scoring/surfScore';
import { OceanVisualization } from '@/components/OceanVisualization';
import { ScoreDisplay } from '@/components/ScoreDisplay';
import { ConditionsGrid } from '@/components/ConditionsGrid';
import { WhyScore } from '@/components/WhyScore';
import { BestTime } from '@/components/BestTime';
import { Forecast7Days } from '@/components/Forecast7Days';
import { LoadingOcean } from '@/components/LoadingOcean';
import { ErrorState } from '@/components/ErrorState';
import { FavoriteButton } from '@/components/FavoriteButton';
import { MapPin } from 'lucide-react';

type Props = {
  beach: Beach;
  mode: Mode;
};

/** Outcome of one fetch, tagged with the request it answers. */
type LoadResult = { requestKey: string } & (
  | { status: 'ready'; forecast: Forecast }
  | { status: 'error' }
);

export function BeachPage({ beach, mode }: Props) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);

  // A new beach or a retry is a new request; we are loading until its result arrives.
  const requestKey = `${beach.id}#${attempt}`;
  const { latitude, longitude, timezone } = beach;

  useEffect(() => {
    let cancelled = false;
    fetchForecast(latitude, longitude, timezone).then(
      (forecast) => {
        if (!cancelled) setResult({ requestKey, status: 'ready', forecast });
      },
      () => {
        if (!cancelled) setResult({ requestKey, status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [latitude, longitude, timezone, requestKey]);

  const settled = result?.requestKey === requestKey ? result : null;
  const loading = settled === null;
  const error = settled?.status === 'error';
  const forecast = settled?.status === 'ready' ? settled.forecast : null;
  const retry = () => {
    setAttempt((a) => a + 1);
  };

  const current = forecast ? getCurrentHour(forecast) : null;
  const scoreResult = current
    ? mode === 'surf'
      ? scoreSurf(current, beach.orientation)
      : scoreSwim(current)
    : null;

  const bestWindow = forecast
    ? findBestWindow(current ? [current, ...forecast.hourly] : forecast.hourly, mode, beach.orientation)
    : null;

  return (
    <div className="relative min-h-screen">
      {/* Atmospheric ocean header visual */}
      <div className="relative h-[50vh] min-h-[380px] w-full overflow-hidden">
        <OceanVisualization
          waveHeight={current?.waveHeight ?? (mode === 'surf' ? 1.5 : 0.6)}
          mode={mode}
          className="absolute inset-0"
          intensity="full"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-ink-950/20 to-ink-950" />

        {/* Beach title overlay */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="mx-auto max-w-7xl px-4 pb-8 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center gap-2 text-ocean-200">
                <MapPin className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wider">{beach.country}</span>
              </div>
              <h1 className="mt-2 font-display text-5xl font-extrabold text-white text-shadow-ocean md:text-7xl">
                {beach.name}
              </h1>
            </motion.div>
          </div>
        </div>

        {/* Favorite button */}
        <div className="absolute right-4 top-4 z-20 md:right-6">
          <FavoriteButton beachId={beach.id} size={24} />
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-16">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div key="loading" exit={{ opacity: 0 }}>
              <LoadingOcean />
            </motion.div>
          )}
          {error && !loading && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ErrorState onRetry={retry} />
            </motion.div>
          )}
          {forecast && scoreResult && current && !loading && !error && (
            <motion.div
              key={`content-${mode}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="space-y-12"
            >
              {/* Score section */}
              <section className="flex flex-col items-center gap-8 md:flex-row md:items-center md:justify-center md:gap-16">
                <ScoreDisplay result={scoreResult} mode={mode} bestWindow={bestWindow ?? undefined} />
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="max-w-md"
                >
                  <h2 className="font-display text-2xl font-bold text-white">
                    {generateRecommendation(scoreResult.score, mode, bestWindow?.avg)}
                  </h2>
                  <p className="mt-3 text-ink-300">
                    {mode === 'surf'
                      ? 'Surf conditions analyzed from wave height, swell, period, wind and direction.'
                      : 'Swim comfort analyzed from wave calmness, water temperature, wind and weather.'}
                  </p>
                </motion.div>
              </section>

              {/* Why this score */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mx-auto max-w-2xl"
              >
                <WhyScore result={scoreResult} mode={mode} />
              </motion.section>

              {/* Conditions */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="mb-5 font-display text-2xl font-extrabold text-white">Current conditions</h2>
                <ConditionsGrid current={current} />
              </motion.section>

              {/* Best time */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <BestTime forecast={forecast} mode={mode} beachOrientation={beach.orientation} />
              </motion.section>

              {/* 7-day forecast */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <Forecast7Days forecast={forecast} mode={mode} beach={beach} />
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function generateRecommendation(score: number, mode: Mode, bestAvg?: number): string {
  const verb = mode === 'surf' ? 'surf' : 'swim';
  if (score >= 80) return `Go now. It's a great time to ${verb}.`;
  if (score >= 70) return `Conditions look good for a ${verb}.`;
  if (score >= 60) return `It's decent for ${verb}ing if you're eager.`;
  if (score >= 50) return `Conditions are fair — manageable but not ideal.`;
  if (bestAvg && bestAvg >= 70) return `Not right now, but there's a better window today.`;
  if (score >= 40) return `Not ideal right now. Check the forecast for a better day.`;
  return `Today isn't a good day to ${verb}. Check the 7-day forecast.`;
}
