import { motion } from 'framer-motion';
import { ScoreRing } from './ScoreRing';
import type { ScoreResult, Mode } from '@/types/forecast';
import { bestWindowLabel } from '@/scoring/scoreUtils';
import { Clock } from 'lucide-react';

type Props = {
  result: ScoreResult;
  mode: Mode;
  bestWindow?: { start: number; end: number };
};

export function ScoreDisplay({ result, mode, bestWindow }: Props) {
  const modeLabel = mode === 'surf' ? 'surfing' : 'swimming';
  return (
    <div className="flex flex-col items-center gap-6">
      <motion.div
        key={mode}
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 18 }}
      >
        <ScoreRing score={result.score} level={result.level} />
      </motion.div>

      {bestWindow && (
        <motion.div
          key={`bw-${mode}-${bestWindow.start}-${bestWindow.end}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="glass flex items-center gap-3 rounded-2xl px-5 py-3"
        >
          <Clock className="h-5 w-5 text-ocean-400" />
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider text-ink-400">Best time to {modeLabel}</span>
            <span className="font-display text-lg font-bold text-white">
              {bestWindowLabel(bestWindow)}
            </span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
