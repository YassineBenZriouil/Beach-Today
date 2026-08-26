import { motion } from 'framer-motion';
import { Waves, PersonStanding } from 'lucide-react';
import type { Mode } from '@/types/forecast';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type Props = {
  mode: Mode;
  onChange: (mode: Mode) => void;
  size?: 'lg' | 'sm';
};

export function ModeSelector({ mode, onChange, size = 'lg' }: Props) {
  const reduced = useReducedMotion();
  const isLg = size === 'lg';

  const options: { key: Mode; label: string; desc: string; icon: typeof Waves; color: string }[] = [
    {
      key: 'swim',
      label: 'SWIM',
      desc: 'I want to swim',
      icon: PersonStanding,
      color: '#22d3ee',
    },
    {
      key: 'surf',
      label: 'SURF',
      desc: 'I want to surf',
      icon: Waves,
      color: '#f97316',
    },
  ];

  return (
    <div className={`mx-auto flex ${isLg ? 'max-w-2xl' : 'max-w-xs'} gap-4`}>
      {options.map((opt) => {
        const selected = mode === opt.key;
        const Icon = opt.icon;
        return (
          <motion.button
            key={opt.key}
            onClick={() => onChange(opt.key)}
            whileHover={reduced ? {} : { scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="group relative flex-1 overflow-hidden rounded-3xl p-[1px] text-left"
            style={{
              background: selected
                ? `linear-gradient(135deg, ${opt.color}88, ${opt.color}22)`
                : 'rgba(255,255,255,0.06)',
            }}
          >
            {/* Selected glow */}
            {selected && (
              <motion.div
                layoutId={`mode-glow-${size}`}
                className="absolute inset-0 rounded-3xl"
                style={{
                  background: `radial-gradient(120% 100% at 50% 0%, ${opt.color}22, transparent 70%)`,
                }}
              />
            )}

            <div
              className={`relative flex items-center gap-4 rounded-[23px] bg-ink-900/80 p-5 ${isLg ? 'flex-col items-start gap-3' : ''}`}
            >
              <motion.div
                className="flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  background: selected ? `${opt.color}22` : 'rgba(255,255,255,0.06)',
                }}
                animate={reduced ? {} : selected ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Icon
                  className="h-6 w-6"
                  style={{ color: selected ? opt.color : '#9fb3c8' }}
                  strokeWidth={2.2}
                />
              </motion.div>

              <div>
                <div
                  className={`font-display ${isLg ? 'text-xl' : 'text-lg'} font-extrabold tracking-wide`}
                  style={{ color: selected ? opt.color : '#bcccdc' }}
                >
                  {opt.label}
                </div>
                {isLg && (
                  <div className="mt-1 text-sm text-ink-400">
                    {opt.key === 'swim'
                      ? 'Calm water, comfortable temperatures and pleasant conditions.'
                      : 'Waves, swell, wind and conditions optimized for surfing.'}
                  </div>
                )}
              </div>

              {selected && (
                <motion.div
                  layoutId={`mode-indicator-${size}`}
                  className="absolute bottom-0 left-0 right-0 h-1 rounded-full"
                  style={{ background: opt.color }}
                />
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
