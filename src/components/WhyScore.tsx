import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import type { ScoreBreakdownItem, ScoreResult, Mode } from '@/types/forecast';

type Props = {
  result: ScoreResult;
  mode: Mode;
};

export function WhyScore({ result, mode }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const topNotes = result.breakdown
    .filter((b): b is ScoreBreakdownItem & { note: string } => Boolean(b.note))
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 3)
    .map((b) => b.note.trim().replace(/\.$/, ''))
    .join(' · ');

  return (
    <section className="panel overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="row-button min-h-touch-target px-card-padding-mobile py-stack-lg md:px-card-padding"
        aria-expanded={open}
        aria-controls={panelId}
      >
        <div className="min-w-0 flex-1">
          <h2 className="section-title">Why this score</h2>
          {!open && topNotes && <p className="mt-0.5 truncate text-body text-text-muted">{topNotes}</p>}
        </div>
        <ChevronDown className="chevron h-icon-md w-icon-md shrink-0 text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
      </button>

      {open && (
        <div id={panelId} className="border-t border-border-subtle px-card-padding-mobile pb-card-padding-mobile pt-stack-lg md:px-card-padding md:pb-card-padding">
          <p className="text-value text-text-secondary">{buildExplanation(result, mode)}</p>

          <ul className="mt-stack-xl flex flex-col gap-stack-lg">
            {result.breakdown.map((item) => (
              <li key={item.label}>
                <div className="flex items-baseline justify-between gap-stack-md text-body">
                  <span className="text-text-secondary">{item.label}</span>
                  <span className="tabular text-text-primary">
                    {item.rawValue ?? '—'}
                    <span className="ml-2 text-caption text-text-muted">{Math.round(item.value)}/100</span>
                  </span>
                </div>
                <div className="progress-track mt-1.5" aria-hidden="true">
                  <div className="progress-fill" style={{ width: `${Math.max(0, Math.min(100, item.value))}%` }} />
                </div>
                {item.note && <p className="mt-1 text-caption text-text-muted">{item.note}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function buildExplanation(result: ScoreResult, mode: Mode): string {
  const good = result.breakdown.filter((b) => b.value >= 70).map((b) => b.label.toLowerCase());
  const bad = result.breakdown.filter((b) => b.value < 50).map((b) => b.label.toLowerCase());

  if (mode === 'surf') {
    const parts: string[] = [];
    const wave = result.breakdown.find((b) => b.label === 'Wave height');
    const swell = result.breakdown.find((b) => b.label === 'Swell height');
    const period = result.breakdown.find((b) => b.label === 'Swell period');
    const wind = result.breakdown.find((b) => b.label === 'Wind');

    if (wave && wave.value >= 70) parts.push(`Solid ${wave.rawValue ?? 'wave'} height is delivering rideable surf.`);
    if (swell && swell.value >= 70) parts.push(`Good swell energy (${swell.rawValue ?? ''}) is pushing in.`);
    if (period && period.value >= 70) parts.push(`A ${period.rawValue ?? 'decent'} swell period means cleaner, more organised waves.`);
    if (wind && wind.value >= 70) parts.push(`Light wind (${wind.rawValue ?? ''}) is keeping the surface clean.`);
    if (wind && wind.value < 50) parts.push(`Wind is blowing at ${wind.rawValue ?? 'a strong pace'}, creating choppy conditions.`);
    if (wave && wave.value < 50) parts.push(`Wave height is low (${wave.rawValue ?? 'flat'}), limiting surf potential.`);

    if (parts.length === 0) {
      return 'Conditions are mixed right now. Some factors favour surfing while others do not. The breakdown below has the details.';
    }
    return parts.join(' ');
  }

  const parts: string[] = [];
  const wave = result.breakdown.find((b) => b.label === 'Wave conditions');
  const water = result.breakdown.find((b) => b.label === 'Water temperature');
  const wind = result.breakdown.find((b) => b.label === 'Wind');
  const weather = result.breakdown.find((b) => b.label === 'Weather');
  const air = result.breakdown.find((b) => b.label === 'Air temperature');

  if (wave && wave.value >= 70) parts.push(`Calm waves (${wave.rawValue ?? ''}) make for comfortable swimming.`);
  if (wave && wave.value < 50) parts.push(`Waves are on the heavier side (${wave.rawValue ?? ''}), making swimming harder.`);
  if (water && water.value >= 70) parts.push(`The water is pleasant at ${water.rawValue ?? 'a comfortable temperature'}.`);
  if (water && water.value < 50) parts.push(`The water is on the cold side (${water.rawValue ?? ''}); consider a wetsuit.`);
  if (wind && wind.value >= 70) parts.push(`Light wind (${wind.rawValue ?? ''}) keeps the surface calm.`);
  if (wind && wind.value < 50) parts.push(`Wind is picking up (${wind.rawValue ?? ''}), which may affect comfort.`);
  if (weather && weather.value >= 70) parts.push('The weather is favourable.');
  if (weather && weather.value < 50) parts.push('The weather is less than ideal.');
  if (air && air.value >= 70) parts.push(`The air feels inviting (${air.rawValue ?? ''}).`);

  if (parts.length === 0) {
    return 'Conditions are mixed right now. Some factors favour swimming while others do not. The breakdown below has the details.';
  }
  if (good.length > bad.length) return `This is a good time for swimming. ${parts.join(' ')}`;
  return parts.join(' ');
}
