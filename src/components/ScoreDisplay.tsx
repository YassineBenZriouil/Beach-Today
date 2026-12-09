import { Clock } from 'lucide-react';
import type { ScoreResult, Mode } from '@/types/forecast';
import { bestWindowLabel } from '@/scoring/scoreUtils';
import { ScoreRing } from './ScoreRing';
import { ScoreCount } from './reactbits/ScoreCount';
import { levelLabel } from './scoreText';

type Props = {
  result: ScoreResult;
  mode: Mode;
  headline: string;
  bestWindow?: { start: number; end: number } | null;
};

// The score right now: ring + number (React Bits CountUp) + level, and what it means.
export function ScoreDisplay({ result, mode, headline, bestWindow }: Props) {
  const activity = mode === 'surf' ? 'surf' : 'swim';
  return (
    <section className="card flex flex-col items-center gap-stack-xl sm:flex-row sm:items-center" aria-label="Score now">
      <ScoreRing score={result.score} size={176} label={`${activity} score ${result.score} out of 100, ${levelLabel(result.level)}`}>
        <ScoreCount score={result.score} className="text-score text-text-primary" />
        <span className="mt-2 text-caption text-text-secondary">{levelLabel(result.level)}</span>
      </ScoreRing>

      <div className="flex w-full min-w-0 flex-col gap-stack-md">
        <p className="eyebrow">{mode === 'surf' ? 'Surf' : 'Swim'} score now</p>
        <h2 className="text-display-mobile text-text-primary md:text-display">{headline}</h2>
        <p className="text-body text-text-muted">
          {mode === 'surf'
            ? 'From wave height, swell size and period, wind and its direction against the coast.'
            : 'From wave calmness, water temperature, wind and the weather.'}
        </p>
        <div className="flex items-center gap-2 text-value text-text-secondary">
          <Clock className="h-icon-button w-icon-button text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
          {bestWindow ? (
            <span>
              Best time to {activity} today: <span className="tabular font-semibold text-text-primary">{bestWindowLabel(bestWindow)}</span>
            </span>
          ) : (
            <span>No good window left today.</span>
          )}
        </div>
      </div>
    </section>
  );
}
