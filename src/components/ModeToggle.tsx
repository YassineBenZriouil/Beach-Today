import { motion } from 'framer-motion';
import type { Mode } from '@/types/forecast';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Waves, PersonStanding } from 'lucide-react';

type Props = {
  mode: Mode;
  onChange: (mode: Mode) => void;
};

export function ModeToggle({ mode, onChange }: Props) {
  const reduced = useReducedMotion();
  const isSurf = mode === 'surf';

  return (
    <div className="relative flex h-10 w-[180px] rounded-full glass-light p-1">
      <motion.div
        layoutId="mode-toggle-pill"
        className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full"
        style={{
          background: isSurf
            ? 'linear-gradient(135deg, #f97316, #ea580c)'
            : 'linear-gradient(135deg, #22d3ee, #0891b2)',
        }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 26 }}
        animate={{ x: isSurf ? 'calc(100% + 4px)' : 0 }}
      />
      <button
        onClick={() => onChange('swim')}
        aria-pressed={!isSurf}
        className="relative z-10 flex flex-1 items-center justify-center gap-1.5 text-sm font-semibold transition-colors"
        style={{ color: !isSurf ? '#0a1c2e' : '#bcccdc' }}
      >
        <PersonStanding className="h-4 w-4" />
        Swim
      </button>
      <button
        onClick={() => onChange('surf')}
        aria-pressed={isSurf}
        className="relative z-10 flex flex-1 items-center justify-center gap-1.5 text-sm font-semibold transition-colors"
        style={{ color: isSurf ? '#0a1c2e' : '#bcccdc' }}
      >
        <Waves className="h-4 w-4" />
        Surf
      </button>
    </div>
  );
}
