import { ArrowUp } from 'lucide-react';
import type { HourlyCondition } from '@/types/forecast';
import { degToCompass } from '@/scoring/scoreUtils';

// A still sketch of the sea right now: the wave profile (height sets the amplitude,
// period sets the spacing) over the still-water line, with the swell as a dashed line.
// Replaces the old animated ocean, which drew nothing. No motion, no colour.
const W = 640;
const H = 128;
const MID = H / 2;

function profile(height: number | undefined, period: number | undefined): string {
  const h = Math.max(0, Math.min(height ?? 0, 4));
  const amp = 3 + (h / 4) * (MID - 12);
  const wavelength = Math.max(60, Math.min((period ?? 6) * 18, 320));
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 4) {
    const y = MID - amp * Math.sin((2 * Math.PI * x) / wavelength);
    pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function Direction({ deg, label }: { deg?: number; label: string }) {
  if (deg == null) return null;
  // Forecast directions say where it comes FROM; the arrow points where it goes.
  return (
    <span className="inline-flex items-center gap-1 text-text-muted">
      <ArrowUp
        className="h-icon-sm w-icon-sm"
        strokeWidth={1.75}
        style={{ transform: `rotate(${(deg + 180) % 360}deg)` }}
        aria-hidden="true"
      />
      <span className="sr-only">{label} from </span>
      {degToCompass(deg)}
    </span>
  );
}

const fmt = (v: number | undefined, unit: string, digits = 1) => (v == null ? '—' : `${v.toFixed(digits)} ${unit}`);

export function SeaState({ current }: { current: HourlyCondition }) {
  const hasWaves = current.waveHeight != null;
  const hasSwell = current.swellHeight != null;
  return (
    <section className="card" aria-labelledby="sea-state-title">
      <div className="flex items-baseline justify-between gap-stack-md">
        <h2 id="sea-state-title" className="section-title">
          Sea state
        </h2>
        <span className="text-caption text-text-muted">Now</span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="mt-stack-lg h-24 w-full md:h-28"
        role="img"
        aria-label={`Waves ${fmt(current.waveHeight, 'metres')} every ${fmt(current.wavePeriod, 'seconds', 0)}; swell ${fmt(current.swellHeight, 'metres')}`}
      >
        <line x1="0" x2={W} y1={MID} y2={MID} stroke="var(--c-border-sub)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {hasSwell && (
          <path
            d={profile(current.swellHeight, current.swellPeriod)}
            fill="none"
            stroke="var(--c-text-5)"
            strokeWidth="1"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {hasWaves && (
          <path
            d={profile(current.waveHeight, current.wavePeriod)}
            fill="none"
            stroke="var(--c-text-1)"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>

      <dl className="mt-stack-lg grid grid-cols-1 gap-stack-md text-body sm:grid-cols-3">
        <div className="flex flex-col gap-0.5">
          <dt className="flex items-center gap-2 text-text-muted">
            <span className="inline-block h-[2px] w-4 bg-text-primary" aria-hidden="true" />
            Waves
          </dt>
          <dd className="tabular flex flex-wrap items-center gap-x-2 text-value text-text-primary">
            {fmt(current.waveHeight, 'm')}
            {current.wavePeriod != null && <span className="text-text-secondary">every {Math.round(current.wavePeriod)} s</span>}
            <Direction deg={current.waveDirection} label="Waves" />
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="flex items-center gap-2 text-text-muted">
            <span className="inline-block w-4 border-t border-dashed border-text-ghost" aria-hidden="true" />
            Swell
          </dt>
          <dd className="tabular flex flex-wrap items-center gap-x-2 text-value text-text-primary">
            {fmt(current.swellHeight, 'm')}
            {current.swellPeriod != null && <span className="text-text-secondary">every {Math.round(current.swellPeriod)} s</span>}
            <Direction deg={current.swellDirection} label="Swell" />
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-text-muted">Wind</dt>
          <dd className="tabular flex flex-wrap items-center gap-x-2 text-value text-text-primary">
            {current.windSpeed != null ? `${Math.round(current.windSpeed)} km/h` : '—'}
            {current.windGusts != null && <span className="text-text-secondary">gusts {Math.round(current.windGusts)}</span>}
            <Direction deg={current.windDirection} label="Wind" />
          </dd>
        </div>
      </dl>
    </section>
  );
}
