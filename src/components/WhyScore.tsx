import { motion, AnimatePresence } from 'framer-motion';
import type { ScoreBreakdownItem, ScoreResult, Mode } from '@/types/forecast';
import { HelpCircle } from 'lucide-react';
import { useState } from 'react';

type Props = {
  result: ScoreResult;
  mode: Mode;
};

export function WhyScore({ result, mode }: Props) {
  const [open, setOpen] = useState(false);

  const topNotes = result.breakdown
    .filter((b): b is ScoreBreakdownItem & { note: string } => Boolean(b.note))
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 3)
    .map((b) => b.note)
    .join(' ');

  return (
    <div className="w-full">
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="glass flex w-full items-center gap-3 rounded-2xl px-5 py-4 text-left"
        aria-expanded={open}
      >
        <HelpCircle className="h-5 w-5 shrink-0 text-ocean-400" />
        <div className="flex-1">
          <div className="font-display text-lg font-bold text-white">Why this score?</div>
          {!open && (
            <p className="mt-0.5 line-clamp-1 text-sm text-ink-400">{topNotes}</p>
          )}
        </div>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-ink-400">
          ▾
        </motion.span>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="glass mt-3 rounded-2xl p-5">
              {/* Explanation paragraph */}
              <p className="text-ink-200 leading-relaxed">
                {buildExplanation(result, mode)}
              </p>

              {/* Breakdown bars */}
              <div className="mt-5 space-y-3">
                {result.breakdown.map((item, i) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink-300">{item.label}</span>
                      <span className="font-semibold text-white">
                        {item.rawValue ?? '—'}
                        <span className="ml-2 text-xs text-ink-500">{Math.round(item.value)}/100</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-800">
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background:
                            item.value >= 70 ? '#10b981' : item.value >= 50 ? '#fbbf24' : '#f87171',
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${item.value}%` }}
                        transition={{ delay: 0.1 + i * 0.05, duration: 0.6, ease: 'easeOut' }}
                      />
                    </div>
                    {item.note && (
                      <p className="mt-1 text-xs text-ink-500">{item.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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
    if (period && period.value >= 70) parts.push(`A ${period.rawValue ?? 'decent'} swell period means cleaner, more organized waves.`);
    if (wind && wind.value >= 70) parts.push(`Light wind (${wind.rawValue ?? ''}) is keeping the surface clean.`);
    if (wind && wind.value < 50) parts.push(`Wind is blowing at ${wind.rawValue ?? 'a strong pace'}, creating choppy conditions.`);
    if (wave && wave.value < 50) parts.push(`Wave height is low (${wave.rawValue ?? 'flat'}), limiting surf potential.`);

    if (parts.length === 0) {
      return `Conditions are mixed right now. Some factors favor surfing while others don't. Check the breakdown below for details.`;
    }
    return parts.join(' ');
  }

  const parts: string[] = [];
  const wave = result.breakdown.find((b) => b.label === 'Wave conditions');
  const water = result.breakdown.find((b) => b.label === 'Water temperature');
  const wind = result.breakdown.find((b) => b.label === 'Wind');
  const weather = result.breakdown.find((b) => b.label === 'Weather');
  const air = result.breakdown.find((b) => b.label === 'Air temperature');

  if (wave && wave.value >= 70) parts.push(`Calm waves (${wave.rawValue ?? ''}) are creating comfortable swimming conditions.`);
  if (wave && wave.value < 50) parts.push(`Waves are on the heavier side (${wave.rawValue ?? ''}), making swimming more challenging.`);
  if (water && water.value >= 70) parts.push(`The water temperature is pleasant at ${water.rawValue ?? 'a comfortable level'}.`);
  if (water && water.value < 50) parts.push(`Water temperature is on the cold side (${water.rawValue ?? ''}), consider a wetsuit.`);
  if (wind && wind.value >= 70) parts.push(`Light wind (${wind.rawValue ?? ''}) keeps the surface calm.`);
  if (wind && wind.value < 50) parts.push(`Wind is picking up (${wind.rawValue ?? ''}), which may affect comfort.`);
  if (weather && weather.value >= 70) parts.push(`Today's weather is favorable.`);
  if (weather && weather.value < 50) parts.push(`Weather conditions are less than ideal.`);
  if (air && air.value >= 70) parts.push(`Air temperature feels inviting (${air.rawValue ?? ''}).`);

  if (parts.length === 0) {
    return `Conditions are mixed right now. Some factors favor swimming while others don't. Check the breakdown below for details.`;
  }
  if (good.length > bad.length) {
    return `This is a good time for swimming. ${parts.join(' ')}`;
  }
  return parts.join(' ');
}
