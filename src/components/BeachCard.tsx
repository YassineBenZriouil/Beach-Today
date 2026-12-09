import { Thermometer, Waves } from 'lucide-react';
import type { Beach } from '@/types/beach';
import { levelFromScore } from '@/scoring/scoreUtils';
import { FavoriteButton } from './FavoriteButton';
import { levelLabel } from './scoreText';

type Props = {
  beach: Beach;
  /** Undefined when live conditions could not be loaded. */
  score?: number;
  waterTemp?: number;
  waveHeight?: number;
  onClick: (beach: Beach) => void;
};

// A beach with its score right now. The card opens the beach; the heart is its own button.
export function BeachCard({ beach, score, waterTemp, waveHeight, onClick }: Props) {
  return (
    <div className="panel card-link relative">
      <button
        type="button"
        onClick={() => onClick(beach)}
        className="block w-full rounded-card-mobile p-card-padding-mobile text-left md:rounded-card md:p-card-padding"
        aria-label={`${beach.name}, ${beach.city}, ${beach.country}${score != null ? `, score ${score}` : ''}`}
      >
        <div className="pr-10">
          <h3 className="truncate text-title text-text-primary">{beach.name}</h3>
          <p className="truncate text-caption text-text-muted">
            {beach.city}, {beach.country}
          </p>
        </div>

        <div className="mt-stack-xl flex items-end justify-between gap-stack-lg">
          <div>
            <div className="tabular text-display leading-none text-text-primary">{score ?? '—'}</div>
            <div className="mt-1 text-caption text-text-secondary">
              {score != null ? levelLabel(levelFromScore(score)) : 'No data right now'}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 text-caption text-text-secondary">
            {waterTemp != null && (
              <span className="tabular flex items-center gap-1.5">
                <Thermometer className="h-icon-sm w-icon-sm text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
                {Math.round(waterTemp)}°C water
              </span>
            )}
            {waveHeight != null && (
              <span className="tabular flex items-center gap-1.5">
                <Waves className="h-icon-sm w-icon-sm text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
                {waveHeight.toFixed(1)} m waves
              </span>
            )}
          </div>
        </div>

        {score != null && (
          <div className="progress-track mt-stack-lg" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${score}%` }} />
          </div>
        )}
      </button>
      <div className="absolute right-2 top-2 md:right-3 md:top-3">
        <FavoriteButton beachId={beach.id} beachName={beach.name} />
      </div>
    </div>
  );
}
