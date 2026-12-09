import { ArrowLeft, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Beach } from '@/types/beach';
import type { Forecast, Mode } from '@/types/forecast';
import { getCurrentHour } from '@/services/openMeteo';
import { findBestWindowToday } from '@/scoring/bestTime';
import { scoreSwim } from '@/scoring/swimScore';
import { scoreSurf } from '@/scoring/surfScore';
import { ScoreDisplay } from '@/components/ScoreDisplay';
import { ConditionsGrid } from '@/components/ConditionsGrid';
import { SeaState } from '@/components/SeaState';
import { WhyScore } from '@/components/WhyScore';
import { BestTime } from '@/components/BestTime';
import { Forecast7Days } from '@/components/Forecast7Days';
import { LoadingOcean } from '@/components/LoadingOcean';
import { ErrorState } from '@/components/ErrorState';
import { FavoriteButton } from '@/components/FavoriteButton';
import { forecastErrorMessage, loadForecast } from '@/components/loadForecast';

type Props = {
  beach: Beach;
  mode: Mode;
  onBack: () => void;
};

/** Outcome of one fetch, tagged with the request it answers. */
type LoadResult = { requestKey: string } & (
  | { status: 'ready'; forecast: Forecast }
  | { status: 'error'; message: string | undefined }
);

export function BeachPage({ beach, mode, onBack }: Props) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);

  // A new beach or a retry is a new request; we are loading until its result arrives.
  const requestKey = `${beach.id}#${attempt}`;
  const { latitude, longitude, timezone } = beach;

  useEffect(() => {
    const controller = new AbortController();
    // A retry skips the 10-minute cache so it really asks again.
    loadForecast(latitude, longitude, timezone, { signal: controller.signal, force: attempt > 0 }).then(
      (forecast) => {
        if (!controller.signal.aborted) setResult({ requestKey, status: 'ready', forecast });
      },
      (e: unknown) => {
        // Our own cleanup aborted it (kind 'aborted'): a newer request owns the
        // screen. Checking our signal rather than the kind alone means a stray
        // 'aborted' from a shared request still ends in an error, never a hang.
        if (controller.signal.aborted) return;
        setResult({ requestKey, status: 'error', message: forecastErrorMessage(e) });
      },
    );
    return () => {
      controller.abort();
    };
  }, [latitude, longitude, timezone, requestKey, attempt]);

  const settled = result?.requestKey === requestKey ? result : null;
  const forecast = settled?.status === 'ready' ? settled.forecast : null;
  const current = forecast ? getCurrentHour(forecast) : null;
  const scoreResult = current ? (mode === 'surf' ? scoreSurf(current, beach.orientation) : scoreSwim(current)) : null;
  const bestWindow = forecast ? findBestWindowToday(forecast, current, mode, beach.orientation) : null;

  return (
    <div className="flow flex flex-col gap-stack-xl pt-stack-lg md:gap-stack-2xl md:pt-stack-xl">
      <div className="flex flex-col gap-stack-lg">
        <button type="button" onClick={onBack} className="btn btn-plain -ml-3 self-start">
          <ArrowLeft className="h-icon-button w-icon-button" strokeWidth={1.75} />
          All beaches
        </button>
        <div className="flex items-start justify-between gap-stack-lg">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-caption text-text-muted">
              <MapPin className="h-icon-sm w-icon-sm" strokeWidth={1.75} aria-hidden="true" />
              {beach.city}, {beach.country}
            </p>
            <h1 className="page-title mt-1">{beach.name}</h1>
          </div>
          <FavoriteButton beachId={beach.id} beachName={beach.name} />
        </div>
      </div>

      {settled === null && <LoadingOcean />}
      {settled?.status === 'error' && (
        <ErrorState message={settled.message} onRetry={() => setAttempt((a) => a + 1)} />
      )}
      {forecast && !current && (
        <div className="card text-body text-text-muted">This forecast has no reading for the current hour.</div>
      )}
      {forecast && current && scoreResult && (
        <>
          <ScoreDisplay
            result={scoreResult}
            mode={mode}
            headline={recommendation(scoreResult.score, mode, bestWindow?.avg)}
            bestWindow={bestWindow}
          />
          <WhyScore result={scoreResult} mode={mode} />
          <SeaState current={current} />
          <section aria-labelledby="now-title" className="flex flex-col gap-stack-lg">
            <h2 id="now-title" className="section-title">
              Conditions now
            </h2>
            <ConditionsGrid current={current} />
          </section>
          <BestTime forecast={forecast} mode={mode} beachOrientation={beach.orientation} />
          <Forecast7Days forecast={forecast} mode={mode} beach={beach} />
        </>
      )}
    </div>
  );
}

function recommendation(score: number, mode: Mode, bestAvg?: number): string {
  const verb = mode === 'surf' ? 'surf' : 'swim';
  if (score >= 80) return `Go now. It is a great time to ${verb}.`;
  if (score >= 70) return `Conditions look good for a ${verb}.`;
  if (score >= 60) return `Decent for a ${verb} if you are keen.`;
  if (score >= 50) return 'Fair: manageable, not ideal.';
  if (bestAvg != null && bestAvg >= 70) return 'Not right now, but a better window is coming today.';
  if (score >= 40) return 'Not ideal right now. The week ahead may be better.';
  return `Not a good day to ${verb}. See the next 7 days.`;
}
